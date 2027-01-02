const ambientes = {
  original: "Lebri Original",
  carne: "Veias Carmesim",
  noite: "Noite Eterna",
  desejo: "Desejo Corrupto",
  realidade: "Fragmento Irreal",
  sangue: "Êxtase Escarlate",
  conhecimento: "Escrituras do Infinito",
  energia: "Ruptura Caótica",
  morte: "Espiral do Fim",
  medo: "Além da Membrana",
};
const elementosOrdem = {
  sangue: "Sangue",
  conhecimento: "Conhecimento",
  energia: "Energia",
  morte: "Morte",
  medo: "Medo",
};
const colecoesTema = ["Todos", "Lebri", "Elementos", "Ordem Paranormal"];
const arteOrdem = '<span class="arteOrdem" aria-hidden="true"></span>';
let filtroTema = 0;
function cartaoTema(id, p, salvo) {
  const elemento = elementosOrdem[id];
  const grupo = id === "original" ? 1 : elemento ? 3 : 2;
  const capa =
    id === "original"
      ? panorama()
      : `<img src="assets/temas/${id}.jpg" alt=""><img class="seloTema" src="assets/temas/${elemento ? "simbolos.svg#"+id : id+".png"}" alt="">`;
  return `<button type="button" data-escolha="${id}" data-grupo="${grupo}" ${filtroTema && grupo !== filtroTema ? "hidden" : ""} aria-pressed="${p.nome === id}">
  <span class="capaTema">${capa}</span><small>${elemento || colecoesTema[grupo]}</small><strong>${ambientes[id]}</strong>
  <small>${salvo.nome === id ? "✓ Aplicado" : p.nome === id ? "Em prévia" : "Visualizar"}</small></button>`;
}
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
 <div class="destaqueTema">${p.nome === "original" ? panorama() : elementosOrdem[p.nome] ? arteOrdem : ""}<small>${previaTema ? "Em prévia" : "Tema atual"}</small><strong>${ambientes[p.nome]}</strong></div>
 <div class="row filtrosTema" role="group" aria-label="Coleções">${colecoesTema.map((n, i) => `<button type="button" data-colecao="${i}" aria-pressed="${i === filtroTema}">${n}</button>`).join("")}</div>
 <div class="galeriaTemas">${Object.keys(ambientes)
   .map((id) => cartaoTema(id, p, salvo))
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
  if (painel && !redesenhar)
    painel.querySelector(".destaqueTema small").textContent = "Em prévia";
  faixa.id = "previaTema";
  faixa.innerHTML = `<strong>Prévia · ${ambientes[previaTema.nome]}</strong><button data-tema-acao="cancelar">Cancelar</button><button class="on" data-tema-acao="aplicar">Aplicar tema</button>`;
  document.body.append(faixa);
}
document.addEventListener("click", (e) => {
  const filtro = e.target.closest("#aparencia [data-colecao]");
  if (filtro) {
    filtroTema = Number(filtro.dataset.colecao);
    for (const btn of document.querySelectorAll("#aparencia [data-colecao]"))
      btn.setAttribute("aria-pressed", String(btn === filtro));
    for (const btn of document.querySelectorAll("#aparencia [data-grupo]"))
      btn.hidden = filtroTema !== 0 && Number(btn.dataset.grupo) !== filtroTema;
    return;
  }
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
    part.className = "fragmentoDado";
    if (p.nome === "conhecimento" || p.nome === "energia") {
      part.textContent = p.nome === "energia" ? String(i % 10) : "◇△☉✧"[i % 4];
      part.style.background = "transparent";
      part.style.color = "var(--ouro)";
    }
    part.animate(
      [
        {
          opacity: p.intensidade / 100,
          transform:
            p.nome === "morte"
              ? `rotate(${30 * i}deg) translate(70px,0)`
              : "none",
        },
        {
          transform:
            p.nome === "morte"
              ? `rotate(${30 * i + 270}deg) translate(0,0) scale(0)`
              : "translate(" +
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
