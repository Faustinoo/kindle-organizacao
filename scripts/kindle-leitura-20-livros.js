// Kindle - leitura dos primeiros 20 livros (SOMENTE LEITURA)
// Não clica em nada, não altera coleções e não envia dados para nenhum servidor.
// Apenas lê o que está visível na página, mostra o resultado no Console
// e baixa um arquivo JSON para você enviar de volta na conversa.
(() => {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const chave = (s) => norm(s).toLowerCase();
  const genericos = new Set([
    "amazon", "kindle", "capa", "capa do livro", "selecionar", "selecionar tudo",
    "adicionar a coleções", "adicionar à coleção", "fazer alterações", "cancelar",
    "excluir", "remover", "baixar", "ler agora", "mais ações", "ações",
    "entrega", "dispositivos", "coleções", "livros", "documentos"
  ]);

  const visivel = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden" && st.opacity !== "0";
  };

  const linhasDe = (el) =>
    (el?.innerText || "")
      .split("\n")
      .map(norm)
      .filter((l) => l && !l.includes("@"))
      .slice(0, 12);

  // Sobe a partir do elemento até achar o "cartão/linha" do livro,
  // parando antes de pegar um bloco grande demais (que juntaria vários livros).
  const containerDe = (el) => {
    let atual = el;
    let melhor = el;
    for (let i = 0; i < 8 && atual?.parentElement; i++) {
      atual = atual.parentElement;
      const texto = norm(atual.innerText);
      const checkboxes = atual.querySelectorAll('input[type="checkbox"]').length;
      if (texto.length > 700 || checkboxes > 2) break;
      if (texto.length >= 3) melhor = atual;
    }
    return melhor;
  };

  const asinDe = (texto) => {
    const m = (texto || "").match(/\b(B[0-9A-Z]{9})\b/);
    return m ? m[1] : null;
  };

  const candidatos = new Map();
  const adicionar = (titulo, el, fonte, asin) => {
    titulo = norm(titulo);
    if (!titulo || titulo.length < 3 || genericos.has(chave(titulo))) return;
    const container = containerDe(el);
    const r = el.getBoundingClientRect();
    const k = chave(titulo);
    const existente = candidatos.get(k);
    const linhas = linhasDe(container);
    if (existente) {
      existente.fontes = [...new Set([...existente.fontes, fonte])];
      existente.linhas = [...new Set([...existente.linhas, ...linhas])].slice(0, 12);
      existente.asin = existente.asin || asin || asinDe(container.innerHTML);
      existente.topo = Math.min(existente.topo, Math.round(r.top + window.scrollY));
    } else {
      candidatos.set(k, {
        titulo,
        asin: asin || asinDe(container.innerHTML),
        fontes: [fonte],
        linhas,
        topo: Math.round(r.top + window.scrollY),
        esquerda: Math.round(r.left),
        estrutura: `${container.tagName.toLowerCase()}.${(container.className || "").toString().split(" ").slice(0, 3).join(".")}`
      });
    }
  };

  // 1) Capas visíveis: o texto alternativo costuma ser o título do livro.
  document.querySelectorAll("img[alt]").forEach((img) => {
    if (!visivel(img)) return;
    const r = img.getBoundingClientRect();
    if (r.width < 25 || r.height < 25) return;
    adicionar(img.alt, img, "capa", asinDe(img.src));
  });

  // 2) Links de produto visíveis.
  document.querySelectorAll('a[href*="/dp/"], a[href*="/gp/product/"], a[href*="asin="]').forEach((a) => {
    if (!visivel(a)) return;
    adicionar(a.innerText || a.getAttribute("aria-label") || a.title, a, "link", asinDe(a.href));
  });

  // 3) Linhas com caixa de seleção visível (fora do diálogo de coleções).
  document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    if (!visivel(cb)) return;
    if (cb.closest("li")?.querySelector('[class*="action_list_value"]')) return;
    const container = containerDe(cb);
    const linhas = linhasDe(container).filter((l) => !genericos.has(chave(l)));
    if (linhas.length) adicionar(linhas[0], cb, "linha", asinDe(container.innerHTML));
  });

  const ordenados = [...candidatos.values()]
    .sort((a, b) => a.topo - b.topo || a.esquerda - b.esquerda)
    .slice(0, 25)
    .map((item, i) => ({
      ordem: i + 1,
      papel: i < 20 ? "teste-20" : i === 20 ? "marcador-proximo" : "extra",
      titulo: item.titulo,
      asin: item.asin,
      fontes: item.fontes,
      linhasVisiveis: item.linhas,
      estrutura: item.estrutura
    }));

  // Coleções visíveis (só aparecem se o diálogo/lista de coleções estiver aberto).
  const colecoesVisiveis = [...new Set(
    [...document.querySelectorAll('[class*="action_list_value"]')]
      .filter(visivel)
      .map((el) => norm(el.textContent))
      .filter(Boolean)
  )];

  // Totais exibidos na página, ex.: "2.657 documentos".
  const textoPagina = document.body?.innerText || "";
  const totais = [...new Set(
    [...textoPagina.matchAll(/.{0,40}\b\d{1,3}(?:\.\d{3})*\s*(?:livros|documentos|itens|resultados|títulos)\b.{0,20}/gi)]
      .map((m) => norm(m[0]))
  )].slice(0, 10);

  const seletores = [...document.querySelectorAll("select")]
    .filter(visivel)
    .map((s) => ({
      rotulo: norm(s.getAttribute("aria-label") || s.name || s.id),
      valorSelecionado: norm(s.options[s.selectedIndex]?.textContent)
    }));

  const resultado = {
    tipo: "kindle-leitura-20-livros",
    somenteLeitura: true,
    geradoEm: new Date().toISOString(),
    pagina: location.origin + location.pathname,
    tituloPagina: document.title,
    titulosVisiveis: [...document.querySelectorAll("h1, h2")]
      .filter(visivel).map((h) => norm(h.textContent)).filter(Boolean).slice(0, 10),
    totaisExibidos: totais,
    ordenacaoEFiltros: seletores,
    colecoesVisiveis,
    quantidadeCandidatos: candidatos.size,
    livros: ordenados
  };

  const json = JSON.stringify(resultado, null, 2);
  console.log("=== KINDLE: LEITURA DOS 20 LIVROS (somente leitura) ===");
  console.table(ordenados.map(({ ordem, papel, titulo, asin }) => ({ ordem, papel, titulo, asin })));
  console.log(json);

  // Baixa o JSON para você anexar na conversa.
  const blob = new Blob([json], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "kindle-teste-20-livros.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);

  // Tenta copiar também para a área de transferência (pode ser bloqueado pelo navegador).
  navigator.clipboard?.writeText(json).then(
    () => console.log("Resultado copiado para a área de transferência e baixado como kindle-teste-20-livros.json"),
    () => console.log("Arquivo baixado: kindle-teste-20-livros.json (cópia automática bloqueada pelo navegador)")
  );

  return resultado;
})();
