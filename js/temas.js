const ambientes = {
  original: "Lebri Original",
  carne: "Veias Carmesim",
  noite: "Noite Eterna",
  desejo: "Desejo Corrupto",
  realidade: "Fragmento Irreal",
};
let previaTema;
function preferenciasTema(p) {
  return {
    nome: Object.hasOwn(ambientes, p?.nome) ? String(p.nome) : "original",
    nivel: ["Essencial", "Equilibrado", "Imersivo"].includes(p?.nivel)
      ? p.nivel
      : "Equilibrado",
    fundo: p?.fundo !== false,
    fichas: p?.fichas !== false,
    particulas: p?.particulas !== false,
    mono: p?.mono === true,
    intensidade: Number.isInteger(p?.intensidade)
      ? Math.max(0, Math.min(100, p.intensidade))
      : 75,
  };
}
const temaAtual = () => previaTema || preferenciasTema(DB.aparencia);
function pintarTema(doc = document) {
  const p = temaAtual(),
    raiz = doc.documentElement;
  const ativo =
    p.nome !== "original" &&
    (doc !== document ||
      p.fichas ||
      !["ficha", "arvore", "fichacamp"].includes(pagina));
  if (ativo) raiz.dataset.ambiente = p.nome;
  else delete raiz.dataset.ambiente;
  raiz.dataset.nivel = p.nivel;
  raiz.toggleAttribute("data-sem-fundo", !p.fundo);
  raiz.toggleAttribute("data-mono", p.mono);
  raiz.style.setProperty("--forca", p.intensidade / 100);
  const metaCor = doc.querySelector('meta[name="theme-color"]');
  if (metaCor)
    metaCor.content = ativo
      ? getComputedStyle(raiz).getPropertyValue("--bg").trim()
      : "#14283e";
  if (doc !== document) return;
  if (typeof projetor !== "undefined" && projetor && !projetor.alvo.closed)
    pintarTema(projetor.alvo.document);
  let poeira = document.getElementById("poeira");
  const quantidade =
    ativo && p.particulas && p.nivel !== "Essencial"
      ? p.nivel === "Imersivo"
        ? 28
        : 10
      : 0;
  if (!quantidade) return poeira?.remove();
  if (!poeira) {
    poeira = document.createElement("div");
    poeira.id = "poeira";
    poeira.setAttribute("aria-hidden", "true");
    document.body.append(poeira);
  }
  if (poeira.childElementCount !== quantidade)
    poeira.innerHTML = Array.from(
      { length: quantidade },
      (_, i) =>
        `<i style="left:${(i * 37 + 3) % 100}%;animation-delay:-${i * 3.67}s;animation-duration:${12 + (i % 9)}s"></i>`,
    ).join("");
}
function painelTemas() {
  const p = temaAtual(),
    salvo = preferenciasTema(DB.aparencia);
  const opcao = (k, n) =>
    `<label><input type="checkbox" data-opcao="${k}" ${p[k] ? "checked" : ""}> ${n}</label>`;
  return `<section class="card" id="aparencia"><h2>Aparência</h2>
 <p class="dica">Escolha um cenário para experimentar em todo o site.</p>
 <div class="galeriaTemas">${Object.entries(ambientes)
   .map(
     ([id, nome]) =>
       `<button type="button" data-escolha="${id}" aria-pressed="${p.nome === id}"><span class="capaTema">${id === "original" ? panorama() : `<img src="assets/temas/${id}.jpg" alt=""><img class="seloTema" src="assets/temas/${id}.png" alt="">`}</span><strong>${nome}</strong><small>${salvo.nome === id ? "✓ Aplicado" : p.nome === id ? "Em prévia" : "Visualizar"}</small></button>`,
   )
   .join("")}</div>
 <div class="row"><label>Imersão <select data-opcao="nivel">${["Essencial", "Equilibrado", "Imersivo"].map((n) => `<option ${p.nivel === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
 <label>Intensidade <input type="range" data-opcao="intensidade" value="${p.intensidade}"></label>
 ${opcao("fundo", "Cenários")}${opcao("particulas", "Partículas")}${opcao("fichas", "Aplicar às fichas")}${opcao("mono", "Fotos sem cor em Noite Eterna")}
 <button type="button" data-tema-acao="restaurar">Restaurar padrão</button></div></section>`;
}
function atualizarTema(redesenhar = true) {
  pintarTema();
  const painel = document.getElementById("aparencia");
  if (redesenhar && painel) painel.outerHTML = painelTemas();
  const faixa =
    document.getElementById("previaTema") || document.createElement("aside");
  if (!previaTema) {
    faixa.remove();
    return;
  }
  faixa.id = "previaTema";
  faixa.innerHTML = `<strong>Prévia · ${ambientes[previaTema.nome]}</strong><button data-tema-acao="cancelar">Cancelar</button><button class="on" data-tema-acao="aplicar">Aplicar tema</button>`;
  document.body.append(faixa);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-escolha],[data-tema-acao]");
  if (!b) return;
  const { escolha, temaAcao } = b.dataset;
  if (escolha) previaTema = { ...temaAtual(), nome: escolha };
  else if (temaAcao === "restaurar") previaTema = preferenciasTema();
  else {
    if (temaAcao === "aplicar") {
      DB.aparencia = previaTema;
      save();
    }
    previaTema = undefined;
  }
  atualizarTema();
  if (escolha)
    document
      .querySelector('[data-escolha="' + escolha + '"]')
      ?.focus({ preventScroll: true });
});
document.addEventListener("input", (e) => {
  const el = e.target,
    k = el.dataset.opcao;
  if (!k || !el.closest("#aparencia")) return;
  previaTema = {
    ...temaAtual(),
    [k]:
      el.type === "checkbox"
        ? el.checked
        : el.type === "range"
          ? el.valueAsNumber
          : el.value,
  };
  atualizarTema(false);
});
function efeitoRolagem() {
  const p = temaAtual();
  if (
    p.nome === "original" ||
    p.nivel === "Essencial" ||
    !document.documentElement.dataset.ambiente ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const log = document.getElementById("log");
  log.animate(
    [
      { boxShadow: "0 0 35px var(--ouro)", transform: "translateY(6px)" },
      { boxShadow: "none", transform: "translateY(0)" },
    ],
    { duration: 480 },
  );
  const centro = log.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const part = document.createElement("i"),
      a = (i * Math.PI) / 6;
    part.style.cssText =
      "pointer-events:none;position:fixed;z-index:9999;background:var(--ouro);width:5px;height:9px;border-radius:var(--raio);left:" +
      (centro.x + centro.width / 2) +
      "px;top:" +
      (centro.y + centro.height / 2) +
      "px";
    log.parentElement.append(part);
    part.animate(
      [
        { opacity: p.intensidade / 100 },
        {
          transform:
            "translate(" +
            Math.cos(a) * 120 +
            "px," +
            Math.sin(a) * 90 +
            "px) rotate(145deg)",
          opacity: 0,
        },
      ],
      { duration: 650, easing: "ease-out" },
    ).onfinish = () => part.remove();
  }
}
