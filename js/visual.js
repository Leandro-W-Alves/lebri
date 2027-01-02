const formas = {
  lapis: "M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4",
  inicio: "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
  personagens:
    "M12 2 5 6 3 15l4 5 5 2 5-2 4-5-2-9Z M6 14l6-7 6 7-6 5Z M10 13v1m4-1v1",
  campanhas: "M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3Z M8 2v17M16 5v17",
  bestiario:
    "M2 3l6 4 4-3 4 3 6-4-3 10 1 4-5 5H9l-5-5 1-4Z M7 12l3 2m7-2-3 2m-4 4h4",
  sistemas: "M2 4Q8 2 12 6Q16 2 22 4v16q-6-2-10 1-4-3-10-1Z M12 6v15",
  oficina: "M4 6l4-4 10 3 4 4-5 5-4-4-9 11-2-2 9-11Z",
  perfil: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a9 7 0 0 1 18 0Z",
  dado: "M12 2 22 8v9l-10 5-10-5V8Z M2 8h20L12 22Z M2 17 12 2l10 15Z",
  busca: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
};
function icone(k) {
  return `<svg class="icone" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${formas[k]}"/></svg>`;
}
function estadoVisual() {
  const el = document.getElementById("estadoConta");
  if (!el) return;
  el.textContent = conta.user
    ? conta.aviso
      ? "Verificar nuvem"
      : !pronto
        ? "Conectando"
        : pendentes()
          ? "Sincronizando"
          : "Sincronizado"
    : meta.uid
      ? "Retomar conta"
      : "Modo local";
  el.title = conta.user ? textoNuvem() : "Abrir perfil e login";
}
function menuVisual(n, atual) {
  n.hidden = false;
  pintarTema();
  document.body.dataset.pagina = pagina;
  if (!["ficha", "arvore"].includes(pagina)) {
    document.documentElement.dataset.t = "escuro";
    document.documentElement.style.removeProperty("--ac");
  }
  const nav = (k) =>
    `<button class="${k === atual ? "on" : ""}" data-a="nav" data-v="${k}" title="${MENU[k][1]}">${icone(k)}<span class="tx">${MENU[k][1]}</span></button>`;
  n.innerHTML = `<button class="marca menu" data-a="menu" aria-label="Alternar menu">${icone("dado")}<span class="tx">Lebri</span></button><small class="grupoNav tx">AVENTURA</small>${["inicio", "personagens", "campanhas", "bestiario"].map(nav).join("")}<small class="grupoNav tx">FERRAMENTAS</small>${nav("sistemas") + nav("oficina")}<div class="espacoNav"></div>${nav("perfil")}<button id="estadoConta" class="tx" data-a="nav" data-v="perfil"></button>`;
  estadoVisual();
}
// Panorama vetorial determinístico com a cidadela, montanhas e floresta.
function panorama() {
  let seed = 42;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let arte = `<defs><radialGradient id="ceu" cx="68%" cy="48%" r="65%"><stop stop-color="#ffcb8b"/><stop offset=".24" stop-color="#bd7780"/><stop offset=".53" stop-color="#494873"/><stop offset="1" stop-color="#12182b"/></radialGradient><linearGradient id="sombra"><stop stop-color="#10172a"/><stop offset=".26" stop-color="#10172a" stop-opacity=".9"/><stop offset=".65" stop-color="#10172a" stop-opacity="0"/></linearGradient></defs><rect width="1100" height="340" fill="url(#ceu)"/><circle cx="750" cy="137" r="81" fill="#ffe4af"/><g stroke="#ffe1ab" fill="none" opacity=".42"><circle cx="750" cy="137" r="90"/><circle cx="750" cy="137" r="95" stroke-dasharray="1 6"/></g>`;
  for (let i = 0; i < 100; i++)
    arte += `<circle cx="${400 + r() * 700}" cy="${r() * 130}" r="${r() * 1.2}" fill="#fff4d0" opacity="${r()}"/>`;
  for (let i = 0; i < 24; i++)
    arte += `<ellipse cx="${420 + r() * 700}" cy="${100 + r() * 115}" rx="${r() * 130}" ry="${r() * 4}" fill="#ffd393" opacity=".24"/>`;
  for (let j = 0; j < 3; j++) {
    let path = "M0 340";
    for (let x = 0; x <= 1110; x += 10)
      path +=
        "L" +
        x +
        " " +
        Math.floor(
          168 +
            j * 45 +
            Math.sin(x * 0.024 + j) * 29 +
            Math.cos(x * 0.046) * 13 +
            r() * 18 -
            Math.abs(780 - x) * 0.14,
        );
    arte += `<path fill="${["#70506b", "#3f395b", "#232842"][j]}" d="${path}V340Z"/>`;
  }
  arte +=
    '<path fill="#191c32" d="M539 340L647 279 688 262 703 224 760 211 785 174 866 168 897 205 941 219 1009 340Z"/>';
  function tour(x, y, w, h) {
    const haut = y - h;
    let t = `<path fill="#16182e" d="M${x} 232V${y}h-4l${w / 2 + 4} -${h} ${w / 2 + 4} ${h}h-4V232Z"/><path fill="#5c3b52" d="M${x} ${y}h${w * 0.25}V220h-${w * 0.25}Z"/><path stroke="#17192d" d="M${x + w / 2} ${haut}v-13"/>`;
    for (let a = y + 8; a < 203; a += 14)
      for (let b = x + 4; b < x + w - 3; b += 6)
        if (r() > 0.48)
          t += `<rect x="${b}" y="${a}" width="2" height="5" fill="#ffc881"/>`;
    return t;
  }
  for (const t of [
    [712, 203, 13, 23],
    [737, 164, 21, 35],
    [773, 136, 22, 49],
    [795, 108, 28, 67],
    [834, 129, 18, 36],
    [853, 171, 17, 42],
    [883, 193, 15, 24],
    [760, 181, 18, 29],
    [822, 155, 18, 36],
  ])
    arte += tour(...t);
  arte += '<path d="M809 31q10 8 30 0l-12 7 6 3q-12 5-24-1" fill="#9d3946"/>';
  for (let i = 0; i < 40; i++) {
    const x = 375 + r() * 740,
      h = (Math.abs(x - 768) * 0.58 + 20) * (0.36 + r() * 0.73);
    arte += `<g transform="translate(${x} 340) scale(${h / 100})" fill="#0d1424"><path d="M0-100L-7-75-4-77-12-58-6-60-16-38-9-40-22-15-14-19-24 0H24L13-19 21-16 9-40 16-38 6-60 12-58 4-77 7-75Z"/></g>`;
  }
  return `<svg class="paisagem" aria-hidden="true" viewBox="0 0 1100 340" preserveAspectRatio="xMaxYMid slice">${arte}<rect width="1100" height="340" fill="url(#sombra)"/></svg>`;
}
