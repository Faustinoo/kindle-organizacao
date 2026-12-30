import csv, json, sys, collections

entrada, saida = sys.argv[1], sys.argv[2]
with open(entrada, encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f, delimiter=";"))

data = []
counts = collections.Counter()
for r in rows:
    numero = int(r["Numero"])
    if numero <= 20:
        continue  # teste já incluído nas categorias
    principal = r["Categoria principal"].strip()
    adicional = r["Categoria adicional"].strip()
    sub = r["Subcategoria"].strip()
    colecoes = set()
    if principal == "Outros" and sub == "Crimes reais":
        colecoes.add("Outros - Crimes reais")
    elif principal:
        colecoes.add(principal)
    if adicional:
        colecoes.add(adicional)
    if sub == "Dark romance":
        colecoes.add("Romance - Dark romance")
    colecoes = sorted(colecoes)
    for c in colecoes:
        counts[c] += 1
    data.append([numero, r["Titulo"].strip(), colecoes])

colecoes = [{"nome": nome, "total": total}
            for nome, total in sorted(counts.items(), key=lambda kv: (kv[1], kv[0]))]
print("itens na varredura:", len(data))
for c in colecoes:
    print(c["total"], c["nome"])

template = r'''// ==UserScript==
// @name         Kindle - varredura por categorias
// @namespace    alan-kindle-organizacao
// @version      1.4
// @description  Seleciona, página por página, os livros de uma categoria da biblioteca Kindle para adicionar à coleção correspondente. Nunca confirma alterações sozinho.
// @match        https://www.amazon.com.br/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(() => {
  const DADOS = __DATA__;
  const COLECOES = __COLECOES__;
  const CHAVE = "kindleVarreduraCategoria";

  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const visivel = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  };
  const marcado = (cb) => cb.checked === true || cb.getAttribute("aria-checked") === "true";
  const lerEstado = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch { return null; } };
  const salvarEstado = (e) => localStorage.setItem(CHAVE, JSON.stringify(e));

  let painel, registro, seletor;
  const log = (msg) => {
    if (registro) {
      registro.textContent += msg + "\n";
      const linhas = registro.textContent.split("\n");
      if (linhas.length > 80) registro.textContent = linhas.slice(-80).join("\n");
      registro.scrollTop = registro.scrollHeight;
    }
    console.log("[varredura]", msg);
  };

  const faixaPagina = () => {
    const m = (document.body?.innerText || "").match(/Mostrando de (\d+) a (\d+) de (\d+) produtos/);
    return m ? { inicio: +m[1], fim: +m[2], total: +m[3] } : null;
  };
  const selecionadosNaTela = () => {
    const m = (document.body?.innerText || "").match(/(\d+)\s+selecionados/);
    return m ? +m[1] : 0;
  };
  const itensDaPagina = (colecao, faixa) =>
    DADOS.filter(([n, , cols]) => n >= faixa.inicio && n <= faixa.fim && cols.includes(colecao));
  const esperadoAcumulado = (colecao, paginas) =>
    paginas.reduce((soma, inicio) =>
      soma + itensDaPagina(colecao, { inicio, fim: Math.min(inicio + 24, 2657) }).length, 0);

  const acharCheckboxDoLivro = (titulo) => {
    const tituloNorm = norm(titulo);
    const todos = [...document.querySelectorAll("body *")].filter(visivel);
    let candidatos = todos.filter((el) => norm(el.textContent) === tituloNorm);
    if (!candidatos.length) {
      const inicio = tituloNorm.slice(0, 50);
      candidatos = todos.filter((el) => {
        const t = norm(el.textContent);
        return t.startsWith(inicio) && t.length <= tituloNorm.length + 40;
      });
    }
    if (!candidatos.length) return null;
    candidatos.sort((a, b) => a.querySelectorAll("*").length - b.querySelectorAll("*").length);
    let atual = candidatos[0];
    for (let i = 0; i < 12 && atual; i++) {
      const cbs = [...atual.querySelectorAll('input[type="checkbox"], span[role="checkbox"]')]
        .filter(visivel)
        .filter((cb) => !cb.closest("li")?.querySelector('[class*="action_list_value"]'));
      if (cbs.length === 1) return cbs[0];
      if (cbs.length > 1) return null;
      atual = atual.parentElement;
    }
    return null;
  };

  const linhasColecoesVisiveis = () =>
    [...document.querySelectorAll("li")]
      .filter(visivel)
      .map((li) => ({
        nome: norm(li.querySelector('[class*="action_list_value"]')?.textContent),
        cb: li.querySelector('span[role="checkbox"]')
      }))
      .filter((x) => x.nome && x.cb);

  const tentarMarcarColecao = (nome) => {
    const linhas = linhasColecoesVisiveis();
    if (!linhas.length) return false;
    log(`\n=== Marcando coleção "${nome}" ===`);
    const marcadasAntes = linhas.filter((x) => marcado(x.cb)).map((x) => x.nome);
    log("Já marcadas antes: " + (marcadasAntes.join("; ") || "nenhuma"));
    const alvo = linhas.filter((x) => x.nome === nome);
    if (alvo.length !== 1) {
      log(`✗ Esperava 1 linha visível de "${nome}", achei ${alvo.length}. NÃO clique em Fazer alterações; me envie um print.`);
      log("Coleções visíveis: " + linhas.map((x) => x.nome).join("; "));
      return true;
    }
    const cb = alvo[0].cb;
    if (!marcado(cb)) { cb.click(); if (!marcado(cb)) cb.click(); }
    if (!marcado(cb)) {
      log(`✗ Não consegui marcar "${nome}". NÃO clique em Fazer alterações; me envie um print.`);
      return true;
    }
    const desmarcadas = marcadasAntes.filter((n) => {
      const linha = linhasColecoesVisiveis().find((x) => x.nome === n);
      return linha && !marcado(linha.cb);
    });
    if (desmarcadas.length) {
      log("⚠ Coleções desmarcadas sem querer: " + desmarcadas.join("; ") + ". NÃO clique em Fazer alterações; cancele e me envie um print.");
      return true;
    }
    log(`✓ "${nome}" marcada e nenhuma coleção anterior foi desmarcada.`);
    log('Confira a janela e, se estiver certo, clique você em "Fazer alterações".');
    return true;
  };

  const armarMarcacao = (nome) => {
    if (tentarMarcarColecao(nome)) return;
    log(`\n⏳ Aguardando a janela Coleções abrir para marcar "${nome}"...`);
    log('Clique em "Adicionar às Coleções" na Amazon. Eu marco assim que a janela abrir.');
    clearInterval(window.__kindleVarreduraTimer);
    let tentativas = 0;
    window.__kindleVarreduraTimer = setInterval(() => {
      tentativas++;
      if (tentarMarcarColecao(nome) || tentativas >= 360) {
        clearInterval(window.__kindleVarreduraTimer);
        if (tentativas >= 360) log("⏰ Desisti de esperar a janela (3 minutos). Clique em Marcar coleção de novo quando for abrir.");
      }
    }, 500);
  };

  // O botão "Next" da Amazon pula 5 páginas; por isso clicamos no número exato da próxima página.
  const botaoPagina = (numero) => {
    const candidatos = [...document.querySelectorAll('a, button, [role="button"], li.page-item')]
      .filter(visivel)
      .filter((el) => !painel.contains(el))
      .filter((el) => norm(el.textContent) === String(numero))
      .filter((el) => !el.classList.contains("active"));
    if (!candidatos.length) return null;
    const alvo = candidatos[0];
    return alvo.querySelector("a, button") || alvo;
  };

  const processarPagina = () => {
    const estado = lerEstado();
    if (!estado?.ativo) return;
    const faixa = faixaPagina();
    if (!faixa) { log("✗ Não achei a faixa da página (Mostrando de X a Y). Varredura pausada."); estado.ativo = false; salvarEstado(estado); return; }
    if (estado.esperadaInicio && faixa.inicio !== estado.esperadaInicio) {
      estado.ativo = false; salvarEstado(estado);
      log(`⚠ A página pulou: esperava itens a partir de ${estado.esperadaInicio}, mas abriu ${faixa.inicio}-${faixa.fim}. Varredura pausada; NÃO confirme nada e me avise.`);
      return;
    }
    estado.esperadaInicio = null; salvarEstado(estado);
    const itens = itensDaPagina(estado.colecao, faixa);
    log(`\nPágina ${faixa.inicio}-${faixa.fim}: ${itens.length} livro(s) de "${estado.colecao}" nesta página.`);
    let falhas = 0;
    for (const [numero, titulo] of itens) {
      const cb = acharCheckboxDoLivro(titulo);
      if (!cb) { falhas++; log(`✗ nº ${numero}: caixa não encontrada ou ambígua.`); continue; }
      if (!marcado(cb)) { cb.click(); if (!marcado(cb) && cb.closest("label")) cb.closest("label").click(); }
      if (!marcado(cb)) { falhas++; log(`✗ nº ${numero}: clique não marcou.`); }
    }
    if (falhas) {
      estado.ativo = false; salvarEstado(estado);
      log(`⚠ Varredura pausada por ${falhas} falha(s) nesta página. NÃO confirme nada; me envie um print.`);
      return;
    }
    if (!estado.paginas.includes(faixa.inicio)) estado.paginas.push(faixa.inicio);
    estado.paginas.sort((a, b) => a - b);
    salvarEstado(estado);
    const esperado = esperadoAcumulado(estado.colecao, estado.paginas);
    const naTela = selecionadosNaTela();
    log(`Páginas processadas: ${estado.paginas.length}/107. Esperado acumulado: ${esperado}. Amazon mostra: ${naTela} selecionados.`);
    if (naTela !== esperado) {
      estado.ativo = false; salvarEstado(estado);
      log("⚠ A contagem da Amazon não bate com o esperado. Varredura pausada; NÃO confirme nada e me envie um print.");
      return;
    }
    if (faixa.fim >= faixa.total) {
      estado.ativo = false; salvarEstado(estado);
      if (estado.paginas.length < 107) {
        log(`⚠ Chegou ao fim, mas só ${estado.paginas.length}/107 páginas foram processadas. Faltam páginas; NÃO confirme ainda e me avise.`);
        return;
      }
      log(`\n✅ Varredura completa de "${estado.colecao}": ${esperado} livros selecionados nas 107 páginas.`);
      armarMarcacao(estado.colecao);
      return;
    }
    const paginaAtual = Math.ceil(faixa.inicio / 25);
    const proxima = botaoPagina(paginaAtual + 1);
    if (!proxima) {
      estado.ativo = false; salvarEstado(estado);
      log(`⚠ Não achei o botão da página ${paginaAtual + 1}. Varredura pausada; me envie um print da paginação.`);
      return;
    }
    estado.esperadaInicio = faixa.fim + 1; salvarEstado(estado);
    log(`Avançando para a página ${paginaAtual + 1}...`);
    setTimeout(() => {
      proxima.click();
      // A Amazon troca a lista sem recarregar a página; aguardamos a nova faixa aparecer e continuamos.
      let tentativas = 0;
      clearInterval(window.__kindleVarreduraPaginaTimer);
      window.__kindleVarreduraPaginaTimer = setInterval(() => {
        tentativas++;
        const nova = faixaPagina();
        if (nova && nova.inicio === estado.esperadaInicio) {
          clearInterval(window.__kindleVarreduraPaginaTimer);
          setTimeout(processarPagina, 400);
        } else if (tentativas >= 60) {
          clearInterval(window.__kindleVarreduraPaginaTimer);
          const e = lerEstado(); if (e) { e.ativo = false; salvarEstado(e); }
          log("⚠ A próxima página não carregou em 30 segundos. Varredura pausada; me envie um print.");
        }
      }, 500);
    }, 700);
  };

  const iniciar = () => {
    const colecao = seletor.value;
    const faixa = faixaPagina();
    if (!faixa) { log("✗ Abra a página Conteúdo digital (Documentos) antes de iniciar."); return; }
    let estado = lerEstado();
    if (!estado || estado.colecao !== colecao) estado = { colecao, ativo: true, paginas: [] };
    if (!estado.paginas.length) estado.esperadaInicio = null;
    estado.ativo = true;
    salvarEstado(estado);
    log(`\n▶ Varredura de "${colecao}" iniciada/retomada a partir dos itens ${faixa.inicio}-${faixa.fim}.`);
    if (faixa.inicio !== 1 && !estado.paginas.length)
      log("⚠ Você não está na página 1. Se a ideia é varrer tudo, volte para a página 1, limpe o progresso e inicie de novo.");
    processarPagina();
  };

  const montarPainel = () => {
    if (document.getElementById("painel-kindle-varredura")) return true;
    if (!faixaPagina()) return false;
    painel = document.createElement("div");
    painel.id = "painel-kindle-varredura";
    painel.style.cssText =
      "position:fixed;top:10px;right:10px;z-index:2147483647;width:370px;max-height:92vh;overflow:auto;" +
      "background:#fff;color:#111;border:2px solid #e47911;border-radius:10px;padding:12px;" +
      "font:13px/1.45 Arial,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.35)";
    painel.innerHTML = "<b>Kindle — varredura por categoria</b><br>" +
      "Escolha a coleção, volte para a página 1 e inicie. Eu seleciono os livros dela nas 107 páginas; você só confirma no final.<br><br>";
    seletor = document.createElement("select");
    seletor.style.cssText = "width:100%;padding:7px;margin:4px 0";
    for (const c of COLECOES) {
      const op = document.createElement("option");
      op.value = c.nome;
      op.textContent = `${c.nome} (${c.total} restantes)`;
      seletor.appendChild(op);
    }
    painel.appendChild(seletor);
    registro = document.createElement("pre");
    registro.style.cssText =
      "white-space:pre-wrap;background:#f6f6f6;border:1px solid #ddd;border-radius:6px;padding:8px;max-height:340px;overflow:auto";
    const botao = (texto, fn) => {
      const b = document.createElement("button");
      b.textContent = texto;
      b.style.cssText = "display:block;width:100%;margin:4px 0;padding:7px;cursor:pointer;text-align:left";
      b.onclick = () => { try { fn(); } catch (e) { log("ERRO: " + e.message); } };
      painel.appendChild(b);
    };
    botao("▶ Iniciar / retomar varredura da coleção escolhida", iniciar);
    botao("⏸ Pausar varredura", () => {
      const e = lerEstado(); if (e) { e.ativo = false; salvarEstado(e); }
      log("Varredura pausada. A seleção atual continua como está.");
    });
    botao("Marcar coleção escolhida (aguarda a janela)", () => armarMarcacao(seletor.value));
    botao("Limpar progresso (começar do zero)", () => {
      localStorage.removeItem(CHAVE);
      log('Progresso limpo. Use "Desmarcar tudo" na Amazon para limpar a seleção antes de recomeçar.');
    });
    botao("Limpar registro", () => { registro.textContent = ""; });
    botao("Fechar este painel", () => painel.remove());
    painel.appendChild(registro);
    document.body.appendChild(painel);
    const estado = lerEstado();
    if (estado?.colecao) {
      seletor.value = estado.colecao;
      log(`Progresso salvo: "${estado.colecao}", ${estado.paginas.length}/107 páginas${estado.ativo ? " (varredura ativa, continuando...)" : ""}.`);
      if (estado.ativo) setTimeout(processarPagina, 800);
    } else {
      log("Painel pronto. Comece por uma coleção pequena para validar.");
    }
    return true;
  };

  let tentativas = 0;
  const timer = setInterval(() => {
    tentativas++;
    if (montarPainel() || tentativas >= 20) clearInterval(timer);
  }, 700);
})();
'''

saida_js = template.replace("__DATA__", json.dumps(data, ensure_ascii=False)) \
                   .replace("__COLECOES__", json.dumps(colecoes, ensure_ascii=False))
with open(saida, "w", encoding="utf-8") as f:
    f.write(saida_js)
print("gerado:", saida, len(saida_js), "bytes")
