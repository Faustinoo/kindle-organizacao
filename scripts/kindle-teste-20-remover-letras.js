// Kindle - remover os 20 livros do teste das coleções LETRA/NÚMEROS
// Eles já foram adicionados às categorias de gênero. Este script:
// 1) seleciona os 20 livros na página 1;
// 2) fica aguardando a janela Coleções abrir;
// 3) desmarca SOMENTE as coleções LETRA A-Z e NÚMEROS, conferindo o estado final;
// 4) verifica que nenhuma coleção de gênero mudou de estado.
// Ele nunca clica em "Fazer alterações": quem confirma é você, depois de conferir.
(() => {
  document.getElementById("painel-kindle-remover-letras")?.remove();

  const LIVROS = [
    [1, "Review- Bíblicos- Bíblia Sagrada Almeida Revista e Corrigida- LETRA BB"],
    [2, "Review- Bíblicos- Bíblia Sagrada Nova Tradução na Liguagem de Hoje- LETRA BB"],
    [3, "Review- Bíblicos- Bíblia Sagrada- Ed SBB- LETRA BB"],
    [4, "Review- Bíblicos- A Bíbia do Pregador- LETRA BB"],
    [5, "Review- Serial Killers- Coleção Mulheres Assassinas Suzane, Flordelis, Elize Matsunaga- LETRA SS"],
    [6, "Review- Brandon Sanderson- Ritmo da Guerra- LETRA BB"],
    [7, "Review- Charles Haddon Spurgeon- Comentário Bíblico- LETRA CC"],
    [8, "Review- Sr dos Anéis-8- A Sociedade do Anel- Review- LETRA SS"],
    [9, "Review- Sangue e Cinzas- 5- Uma Alma de Cinzas e Sangue- Jennifer L. Armentrout- LETRA SS"],
    [10, "Review- Santo Guerreiro- 2- Ventos do Norte- Eduardo Spohr- LETRA SS"],
    [11, "Review- Shannara- 2- As Pedras Elficas de Shannara- Terry Brooks- LETRA SS"],
    [12, "Review- George R. R. Martin- Wild Cards- 3- Apostas Mortais- LETRA GG- LETRA WW"],
    [13, "Review- Stephen King- Conto de Fadas- LETRA SS"],
    [14, "Review- Sangue e Cinzas- 3- A Coroa de Ossos Dourados- Jennifer L. Armentrout- LETRA SS"],
    [15, "Review- Sr dos Anéis- 2- Beren e Luthien - J. R. R. Tolkien- Review- LETRA SS"],
    [16, "Review- Shannara- 1- A Espada de Shannara- Terry Brooks- LETRA SS"],
    [17, "Review- Sangue e Cinzas- 2- Um Reino de Carne e Fogo- Jennifer L.Armentrout- LETRA SS"],
    [18, "Review- Sangue e Cinzas- 4- A Guerra das Duas Rainhas- Jennifer L. Armentrout- LETRA SS"],
    [19, "Review- Sr dos Anéis- 6- A Queda de Numenor_ e outros co - J.R.R Tolkien- Review- LETRA SS"],
    [20, "Review- George R. R. Martin- Wild Cards- 5- Jogo Sujo- Edição Suma- LETRA GG- LETRA WW"]
  ];

  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const visivel = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  };
  const estado = (cb) => cb.checked === true ? "true" : (cb.getAttribute("aria-checked") || "false");
  const ehLetra = (nome) => /^LETRA [A-Z]$/.test(nome) || nome === "NÚMEROS";

  const painel = document.createElement("div");
  painel.id = "painel-kindle-remover-letras";
  painel.style.cssText =
    "position:fixed;top:10px;right:10px;z-index:2147483647;width:360px;max-height:92vh;overflow:auto;" +
    "background:#fff;color:#111;border:2px solid #067d62;border-radius:10px;padding:12px;" +
    "font:13px/1.45 Arial,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.35)";
  painel.innerHTML =
    "<b>Kindle — tirar os 20 do teste das letras</b><br>" +
    "1) Selecionar os 20 → 2) Preparar remoção (aguarda) → " +
    "3) abrir Coleções na Amazon → 4) conferir e clicar em <b>Fazer alterações</b>.<br><br>";
  const registro = document.createElement("pre");
  registro.style.cssText =
    "white-space:pre-wrap;background:#f6f6f6;border:1px solid #ddd;border-radius:6px;padding:8px;max-height:340px;overflow:auto";
  const log = (msg) => {
    registro.textContent += msg + "\n";
    registro.scrollTop = registro.scrollHeight;
    console.log("[remover-letras]", msg);
  };
  const botao = (texto, fn) => {
    const b = document.createElement("button");
    b.textContent = texto;
    b.style.cssText = "display:block;width:100%;margin:4px 0;padding:7px;cursor:pointer;text-align:left";
    b.onclick = () => { try { fn(); } catch (e) { log("ERRO: " + e.message); } };
    painel.appendChild(b);
  };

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
      if (cbs.length > 1) return null;
      atual = atual.parentElement;
    }
    return null;
  };

  const selecionar20 = () => {
    log("\n=== Selecionando os 20 livros do teste ===");
    let ok = 0;
    for (const [numero, titulo] of LIVROS) {
      const cb = acharCheckboxDoLivro(titulo);
      if (!cb) { log(`✗ nº ${numero}: caixa não encontrada ou ambígua. PARE e me envie este registro.`); continue; }
      if (estado(cb) === "true") { log(`• nº ${numero}: já estava selecionado.`); ok++; continue; }
      cb.click();
      if (estado(cb) !== "true" && cb.closest("label")) cb.closest("label").click();
      if (estado(cb) === "true") { log(`✓ nº ${numero}: selecionado.`); ok++; }
      else log(`✗ nº ${numero}: clique não marcou. PARE e me envie este registro.`);
    }
    log(`Resultado: ${ok}/20 selecionados.`);
    if (ok === 20) log('Confira se o topo mostra "20 selecionados". Depois clique em "2) Preparar remoção" e abra Coleções na Amazon.');
  };

  const linhasColecoesVisiveis = () =>
    [...document.querySelectorAll("li")]
      .filter(visivel)
      .map((li) => ({
        nome: norm(li.querySelector('[class*="action_list_value"]')?.textContent),
        cb: li.querySelector('span[role="checkbox"]')
      }))
      .filter((x) => x.nome && x.cb);

  // Retorna true quando terminou; false só quando a janela ainda não abriu.
  const tentarRemoverLetras = () => {
    const linhas = linhasColecoesVisiveis();
    if (!linhas.length) return false;
    log("\n=== Removendo das coleções LETRA/NÚMEROS ===");
    const generosAntes = new Map(
      linhas.filter((x) => !ehLetra(x.nome)).map((x) => [x.nome, estado(x.cb)])
    );
    const letras = linhas.filter((x) => ehLetra(x.nome));
    if (!letras.length) {
      log("✗ Nenhuma coleção LETRA visível na janela. NÃO clique em Fazer alterações; me envie um print.");
      return true;
    }
    let problema = false;
    for (const { nome, cb } of letras) {
      const antes = estado(cb);
      let cliques = 0;
      while (estado(cb) !== "false" && cliques < 3) { cb.click(); cliques++; }
      if (estado(cb) === "false") {
        if (antes !== "false") log(`✓ ${nome}: estava "${antes}", agora desmarcada.`);
      } else {
        problema = true;
        log(`✗ ${nome}: não consegui desmarcar (estado "${estado(cb)}").`);
      }
    }
    const generosMudaram = [...generosAntes.entries()].filter(([nome, antes]) => {
      const linha = linhasColecoesVisiveis().find((x) => x.nome === nome);
      return linha && estado(linha.cb) !== antes;
    });
    if (generosMudaram.length) {
      problema = true;
      log("⚠ ATENÇÃO: coleções de gênero mudaram de estado: " +
        generosMudaram.map(([n, a]) => `${n} (era "${a}")`).join("; "));
    }
    if (problema) {
      log("NÃO clique em Fazer alterações. Cancele a janela e me envie um print.");
    } else {
      log("✓ Todas as coleções LETRA/NÚMEROS desmarcadas e nenhuma de gênero foi alterada.");
      log('Confira a janela e, se estiver certo, clique você em "Fazer alterações".');
    }
    return true;
  };

  const prepararRemocao = () => {
    if (tentarRemoverLetras()) return;
    log("\n⏳ Aguardando a janela Coleções abrir para remover das letras...");
    log('Agora clique em "Adicionar às Coleções" na Amazon. Eu desmarco as letras assim que a janela abrir.');
    clearInterval(window.__kindleRemoverLetrasTimer);
    let tentativas = 0;
    window.__kindleRemoverLetrasTimer = setInterval(() => {
      tentativas++;
      if (tentarRemoverLetras() || tentativas >= 240) {
        clearInterval(window.__kindleRemoverLetrasTimer);
        if (tentativas >= 240) log("⏰ Desisti de esperar a janela Coleções (2 minutos). Clique no botão 2) de novo quando for abrir.");
      }
    }, 500);
  };

  botao("1) Selecionar os 20 livros do teste", selecionar20);
  botao("2) Preparar remoção das letras (aguarda a janela)", prepararRemocao);
  botao("Fechar este painel", () => painel.remove());
  painel.appendChild(registro);
  document.body.appendChild(painel);
  log("Painel pronto. Na página 1, clique em 1) para selecionar os 20.");
})();
