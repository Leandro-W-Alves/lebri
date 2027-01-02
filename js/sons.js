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
function acaoSom(a, i) {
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
