const sonsLocais = [];
function somLocal(file) {
  if (!file?.type.startsWith("audio/")) return;
  const src = URL.createObjectURL(file),
    audio = new Audio(src);
  audio.volume = 0.5;
  sonsLocais.push({ audio, src, n: file.name });
  campanhas();
}
function pintarSons() {
  return `<details class="card" ${sonsLocais.length ? "open" : ""}><summary>Áudio deste dispositivo</summary><p class="info">Os sons ficam nesta aba até você removê-los ou fechar a página. Use arquivos próprios ou autorizados.</p>
<label class="btn">Adicionar áudio<input type="file" accept="audio/*" hidden id="somMesa"></label>
${sonsLocais.map(({ audio, n }, i) => `<div class="row"><b class="grow">${esc(n)}</b>${cmdMesa("som", audio.paused ? "Reproduzir" : "Pausar", i) + cmdMesa("loop", "Repetir", i, audio.loop ? "on" : "") + cmdMesa("parar", "Remover", i)}<input id="volume${i}" data-som="${i}" aria-label="Volume" type="range" min="0" max="100" value="${audio.volume * 100}"></div>`).join("")}</details>`;
}
function limparSons() {
  for (const s of sonsLocais) {
    s.audio.pause();
    URL.revokeObjectURL(s.src);
  }
  sonsLocais.length = 0;
}
document.addEventListener("input", (e) => {
  const som = sonsLocais[e.target.dataset.som];
  if (som) som.audio.volume = e.target.value / 100;
});
function botoesCena(c) {
  return `<details class="card"><summary>Mapas e cenas da campanha</summary><p>Salva a imagem, a névoa e as posições pelo nome de cada participante. As imagens usam o espaço de armazenamento da campanha.</p>
${cmdMesa("gravarCena", "Salvar cena atual")}${(c.cenas || []).map((x, i) => cmdMesa("cena", esc(x.n), i) + cmdMesa("apagarCena", "×", i)).join("")}</details>`;
}
function acaoCena(a, c, i) {
  if (["som", "loop", "parar"].includes(a)) {
    const s = sonsLocais[i];
    if (a === "som") {
      if (s.audio.paused) {
        s.audio
          .play()
          .then(campanhas)
          .catch(() => say("Formato de áudio indisponível."));
        s.audio.onended = () => {
          if (pagina === "campanha") campanhas();
        };
      } else s.audio.pause();
    }
    if (a === "loop") s.audio.loop = !s.audio.loop;
    if (a === "parar") {
      s.audio.pause();
      URL.revokeObjectURL(s.src);
      sonsLocais.splice(i, 1);
    }
    return campanhas();
  }
  const cenas = (c.cenas ??= []);
  if (a === "gravarCena") {
    const n = prompt("Nome da cena")?.trim();
    if (!n) return;
    const d = lerMesa(c),
      cena = {
        n: txt(n),
        mapa: d.mapa,
        nevoa: d.nevoa,
        tokens: d.combate.map(({ n, pos }) => ({ n, pos })),
      };
    if (JSON.stringify([...cenas, cena]).length > 400000)
      return say("Limite de cenas da campanha. Use mapas menores.");
    cenas.push(cena);
  }
  if (a === "apagarCena" && confirm("Apagar a cena salva?"))
    cenas.splice(+i, 1);
  if (a === "cena") {
    const s = cenas[i];
    c.mapa = s.mapa;
    c.nevoa = structuredClone(s.nevoa);
    c.area = [];
    const tokens = s.tokens.slice();
    for (const x of c.combate) {
      const j = tokens.findIndex((t) => t.n === x.n);
      if (j >= 0) x.pos = tokens.splice(j, 1)[0].pos;
    }
  }
  mudou(c);
}
function areaMesa(modo, origem, alvo, raio) {
  const x = alvo % 12,
    y = Math.floor(alvo / 12),
    dx = x - (origem % 12),
    dy = y - Math.floor(origem / 12),
    dist = Math.hypot(dx, dy);
  return Array.from({ length: 96 }, (_, k) => {
    const u = (k % 12) - x,
      v = Math.floor(k / 12) - y;
    if (modo === "círculo") return Math.hypot(u, v) <= raio;
    if (modo === "quadrado") return Math.max(Math.abs(u), Math.abs(v)) <= raio;
    if (!dist) return k === alvo;
    const eixo = ((u + dx) * dx + (v + dy) * dy) / dist,
      lateral = Math.abs(u * dy - v * dx) / dist;
    return (
      eixo > 0 &&
      eixo <= dist + 0.01 &&
      lateral <= (modo === "cone" ? eixo / 2 : 0.55)
    );
  });
}
