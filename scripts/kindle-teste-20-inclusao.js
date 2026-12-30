// Kindle - teste de inclusão dos 20 livros aprovados (página 1 do inventário)
// Como funciona: este script cria um painel na página.
// Para cada grupo: (1) clique em "Selecionar livros" no painel,
// (2) clique em "Marcar coleção" no painel (ele fica aguardando),
// (3) abra o diálogo Coleções pelo botão da própria Amazon e confira o registro,
// (4) só então clique você mesmo em "Fazer alterações" na Amazon.
// O script nunca clica em "Fazer alterações", nunca desmarca coleções
// e para se algo estiver ambíguo. A Bíblia nº 1 já está na coleção e ficou fora.
(() => {
  document.getElementById("painel-kindle-teste20")?.remove();

  const GRUPOS = [
    {
      colecao: "Religião e espiritualidade",
      livros: [
        [2, "Review- Bíblicos- Bíblia Sagrada Nova Tradução na Liguagem de Hoje- LETRA BB"],
        [3, "Review- Bíblicos- Bíblia Sagrada- Ed SBB- LETRA BB"],
        [4, "Review- Bíblicos- A Bíbia do Pregador- LETRA BB"],
        [7, "Review- Charles Haddon Spurgeon- Comentário Bíblico- LETRA CC"]
      ]
    },
    {
      colecao: "Fantasia",
      livros: [
        [6, "Review- Brandon Sanderson- Ritmo da Guerra- LETRA BB"],
        [8, "Review- Sr dos Anéis-8- A Sociedade do Anel- Review- LETRA SS"],
        [9, "Review- Sangue e Cinzas- 5- Uma Alma de Cinzas e Sangue- Jennifer L. Armentrout- LETRA SS"],
        [10, "Review- Santo Guerreiro- 2- Ventos do Norte- Eduardo Spohr- LETRA SS"],
        [11, "Review- Shannara- 2- As Pedras Elficas de Shannara- Terry Brooks- LETRA SS"],
        [13, "Review- Stephen King- Conto de Fadas- LETRA SS"],
        [14, "Review- Sangue e Cinzas- 3- A Coroa de Ossos Dourados- Jennifer L. Armentrout- LETRA SS"],
        [15, "Review- Sr dos Anéis- 2- Beren e Luthien - J. R. R. Tolkien- Review- LETRA SS"],
        [16, "Review- Shannara- 1- A Espada de Shannara- Terry Brooks- LETRA SS"],
        [17, "Review- Sangue e Cinzas- 2- Um Reino de Carne e Fogo- Jennifer L.Armentrout- LETRA SS"],
        [18, "Review- Sangue e Cinzas- 4- A Guerra das Duas Rainhas- Jennifer L. Armentrout- LETRA SS"],
        [19, "Review- Sr dos Anéis- 6- A Queda de Numenor_ e outros co - J.R.R Tolkien- Review- LETRA SS"]
      ]
    },
    {
      colecao: "Ficção científica",
      livros: [
        [12, "Review- George R. R. Martin- Wild Cards- 3- Apostas Mortais- LETRA GG- LETRA WW"],
        [20, "Review- George R. R. Martin- Wild Cards- 5- Jogo Sujo- Edição Suma- LETRA GG- LETRA WW"]
      ]
    },
    {
      colecao: "Outros - Crimes reais",
      livros: [
        [5, "Review- Serial Killers- Coleção Mulheres Assassinas Suzane, Flordelis, Elize Matsunaga- LETRA SS"]
      ]
    },
    {
      colecao: "Romance",
      livros: [
        [9, "Review- Sangue e Cinzas- 5- Uma Alma de Cinzas e Sangue- Jennifer L. Armentrout- LETRA SS"],
        [14, "Review- Sangue e Cinzas- 3- A Coroa de Ossos Dourados- Jennifer L. Armentrout- LETRA SS"],
        [17, "Review- Sangue e Cinzas- 2- Um Reino de Carne e Fogo- Jennifer L.Armentrout- LETRA SS"],
        [18, "Review- Sangue e Cinzas- 4- A Guerra das Duas Rainhas- Jennifer L. Armentrout- LETRA SS"]
      ]
    },
    {
      colecao: "Literatura clássica",
      livros: [
        [8, "Review- Sr dos Anéis-8- A Sociedade do Anel- Review- LETRA SS"],
        [15, "Review- Sr dos Anéis- 2- Beren e Luthien - J. R. R. Tolkien- Review- LETRA SS"],
        [19, "Review- Sr dos Anéis- 6- A Queda de Numenor_ e outros co - J.R.R Tolkien- Review- LETRA SS"]
      ]
    }
  ];

  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const visivel = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  };
  const marcado = (cb) => cb.checked === true || cb.getAttribute("aria-checked") === "true";

  // ---------- painel ----------
  const painel = document.createElement("div");
  painel.id = "painel-kindle-teste20";
  painel.style.cssText =
    "position:fixed;top:10px;right:10px;z-index:2147483647;width:360px;max-height:92vh;overflow:auto;" +
    "background:#fff;color:#111;border:2px solid #e47911;border-radius:10px;padding:12px;" +
    "font:13px/1.45 Arial,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.35)";
  painel.innerHTML =
    "<b>Kindle — teste dos 20 livros</b><br>" +
    "Para cada grupo: 1) Selecionar livros → 2) Marcar coleção (aguarda) → " +
    "3) abrir Coleções na Amazon → 4) conferir e clicar em <b>Fazer alterações</b>.<br><br>";
  const registro = document.createElement("pre");
  registro.style.cssText =
    "white-space:pre-wrap;background:#f6f6f6;border:1px solid #ddd;border-radius:6px;padding:8px;max-height:300px;overflow:auto";
  const log = (msg) => {
    registro.textContent += msg + "\n";
    registro.scrollTop = registro.scrollHeight;
    console.log("[teste-20]", msg);
  };
  const botao = (texto, fn) => {
    const b = document.createElement("button");
    b.textContent = texto;
    b.style.cssText = "display:block;width:100%;margin:4px 0;padding:7px;cursor:pointer;text-align:left";
    b.onclick = () => { try { fn(); } catch (e) { log("ERRO: " + e.message); } };
    painel.appendChild(b);
    return b;
  };

  // ---------- seleção dos livros na página ----------
  const acharCheckboxDoLivro = (titulo) => {
    const todos = [...document.querySelectorAll("body *")].filter(visivel);
    let candidatos = todos.filter((el) => norm(el.textContent) === titulo);
    if (!candidatos.length) {
      const inicio = titulo.slice(0, 50);
      candidatos = todos.filter((el) => {
        const t = norm(el.textContent);
        return t.startsWith(inicio) && t.length <= titulo.length + 40;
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
      if (cbs.length > 1) return null; // ambíguo: bloco com vários livros
      atual = atual.parentElement;
    }
    return null;
  };

  const selecionarLivros = (grupo) => {
    log(`\n=== Selecionando livros de "${grupo.colecao}" (${grupo.livros.length}) ===`);
    let ok = 0;
    for (const [numero, titulo] of grupo.livros) {
      const cb = acharCheckboxDoLivro(titulo);
      if (!cb) { log(`✗ nº ${numero}: caixa não encontrada ou ambígua — NÃO prossiga, me envie este registro.`); continue; }
      if (marcado(cb)) { log(`• nº ${numero}: já estava selecionado.`); ok++; continue; }
      cb.click();
      if (!marcado(cb) && cb.closest("label")) cb.closest("label").click();
      if (marcado(cb)) { log(`✓ nº ${numero}: selecionado.`); ok++; }
      else log(`✗ nº ${numero}: clique não marcou a caixa — NÃO prossiga, me envie este registro.`);
    }
    log(`Resultado: ${ok}/${grupo.livros.length} selecionados.`);
    if (ok === grupo.livros.length) {
      log("Confira visualmente se nenhum livro fora do grupo está selecionado.");
      log('Agora clique em "Marcar coleção" deste grupo no painel e depois abra o diálogo Coleções pelo botão da Amazon.');
    } else {
      log("PARE aqui e me envie o registro/print antes de abrir Coleções.");
    }
  };

  // ---------- marcação da coleção no diálogo aberto ----------
  const linhasColecoesVisiveis = () =>
    [...document.querySelectorAll("li")]
      .filter(visivel)
      .map((li) => ({
        li,
        nome: norm(li.querySelector('[class*="action_list_value"]')?.textContent),
        cb: li.querySelector('span[role="checkbox"]')
      }))
      .filter((x) => x.nome && x.cb);

  const listarColecoes = () => {
    const linhas = linhasColecoesVisiveis();
    log(`\nColeções visíveis no diálogo (${linhas.length}):`);
    linhas.forEach((x) => log(`- ${x.nome}${marcado(x.cb) ? " [marcada]" : ""}`));
    if (!linhas.length) log("Nenhuma: o diálogo Coleções está aberto?");
  };

  // Tenta marcar agora. Retorna true quando terminou (marcou, já estava
  // marcada ou encontrou um problema que exige parar). Retorna false apenas
  // quando o diálogo Coleções ainda não está aberto.
  const tentarMarcarColecao = (grupo) => {
    const nome = grupo.colecao;
    const linhas = linhasColecoesVisiveis();
    if (!linhas.length) return false; // diálogo ainda fechado
    log(`\n=== Marcando coleção "${nome}" ===`);
    const marcadasAntes = linhas.filter((x) => marcado(x.cb)).map((x) => x.nome);
    log("Já marcadas antes: " + (marcadasAntes.join("; ") || "nenhuma"));
    const alvo = linhas.filter((x) => x.nome === nome);
    if (alvo.length === 0) {
      log(`✗ Coleção "${nome}" não existe/não está visível no diálogo.`);
      log("NÃO clique em Fazer alterações. Feche o diálogo, crie essa coleção na Amazon (ou me envie a lista abaixo) e tente de novo.");
      listarColecoes();
      return true;
    }
    if (alvo.length > 1) {
      log(`✗ ${alvo.length} linhas visíveis com o nome "${nome}". Ambíguo: NÃO clique em Fazer alterações e me envie um print.`);
      return true;
    }
    const cb = alvo[0].cb;
    if (marcado(cb)) {
      log(`• "${nome}" já estava marcada para estes livros. Nada a fazer neste grupo; pode fechar o diálogo sem alterações.`);
      return true;
    }
    cb.click();
    if (!marcado(cb)) cb.click(); // estado intermediário (parte dos livros já na coleção)
    if (!marcado(cb)) {
      log(`✗ Não consegui marcar "${nome}" (aria-checked=${cb.getAttribute("aria-checked")}). NÃO clique em Fazer alterações; me envie um print.`);
      return true;
    }
    const desmarcadas = marcadasAntes.filter((n) => {
      const linha = linhasColecoesVisiveis().find((x) => x.nome === n);
      return linha && !marcado(linha.cb);
    });
    if (desmarcadas.length) {
      log("⚠ ATENÇÃO: estas coleções estavam marcadas e foram desmarcadas: " + desmarcadas.join("; "));
      log("NÃO clique em Fazer alterações. Cancele o diálogo e me envie um print.");
      return true;
    }
    log(`✓ "${nome}" marcada e nenhuma coleção anterior foi desmarcada.`);
    log('Confira a janela e, se estiver certo, clique você em "Fazer alterações".');
    return true;
  };

  // A janela Coleções da Amazon é modal e pode bloquear cliques no painel.
  // Por isso o botão "2)" pode ser clicado ANTES de abrir a janela: ele fica
  // aguardando e marca a coleção sozinho assim que a janela abrir.
  const marcarColecao = (grupo) => {
    if (tentarMarcarColecao(grupo)) return;
    log(`\n⏳ Aguardando a janela Coleções abrir para marcar "${grupo.colecao}"...`);
    log('Agora clique em "Adicionar às Coleções" na Amazon. Eu marco a coleção assim que a janela abrir.');
    clearInterval(window.__kindleTeste20Timer);
    let tentativas = 0;
    window.__kindleTeste20Timer = setInterval(() => {
      tentativas++;
      if (tentarMarcarColecao(grupo) || tentativas >= 240) {
        clearInterval(window.__kindleTeste20Timer);
        if (tentativas >= 240) log("⏰ Desisti de esperar a janela Coleções (2 minutos). Clique no botão 2) de novo quando for abrir.");
      }
    }, 500);
  };

  for (const grupo of GRUPOS) {
    botao(`1) Selecionar livros — ${grupo.colecao} (${grupo.livros.length})`, () => selecionarLivros(grupo));
    botao(`2) Marcar coleção — ${grupo.colecao}`, () => marcarColecao(grupo));
  }
  botao("Listar coleções visíveis no diálogo", listarColecoes);
  botao("Fechar este painel", () => painel.remove());
  painel.appendChild(registro);
  document.body.appendChild(painel);
  log("Painel pronto. Comece pelo grupo Religião e espiritualidade, na página 1 da biblioteca.");
})();
