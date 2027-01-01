// As durações da ficha avançam manualmente, inclusive fora da campanha.
function painelRegras() {
  const passivas = S.passivas
    .map((x, i) =>
      x.regra
        ? `<article class="card"><b>${esc(x.n)}</b> · ${esc(x.regra.b)} −${x.regra.c} · ${x.on ? x.restante : x.regra.t} turno(s)
<p>${esc(x.t)}</p>${bt("x-liga", x.on ? "Interromper" : "Ativar", "passivas." + i)}</article>`
        : "",
    )
    .join("");
  modal(`<h2>Regras por turno</h2>${passivas ? bt("reg-avancar", "Finalizar meu turno", "", "on") + passivas : ""}
<div class="campos"><p>O contador é manual e independente da campanha. Configure outros bônus na aba de passivas.</p><label>Nome<input id="regNome" maxlength="60" placeholder="Fúria"></label>
<label>Recurso<select id="regBar">${S.bars
    .filter((b) => !b.oc)
    .map((x) => `<option>${esc(x.n)}</option>`)
    .join("")}</select></label>
<label>Custo ao ativar<input id="regC" type="number" min="0" value="1"></label>
<label>Atributo<select id="regAtr">${S.attrs.map((x) => `<option>${esc(x.n)}</option>`).join("")}</select></label>
<label>Bônus ou penalidade<input id="regV" type="number" value="2"></label>
<label>Turnos<input id="regT" type="number" min="1" max="99" value="3"></label>
${bt("reg-add", "Criar passiva temporária", "", "on")}</div>`);
}
function aplicarRegra(b) {
  if (b.dataset.a === "reg-add") {
    const n = campoMesa("regNome"),
      t = limitarMesa(campoMesa("regT"), 99),
      c = limitarMesa(campoMesa("regC")),
      barra = campoMesa("regBar"),
      alvo = campoMesa("regAtr"),
      v = +campoMesa("regV");
    if (!n || !t || !alvo || !v || Math.abs(v) > 999 || (c && !barra))
      return say("Confira os valores da regra.");
    S.passivas.push({
      n,
      t: alvo + " " + (v > 0 ? "+" : "") + v,
      regra: { b: barra, t, c },
      ef: [{ tp: "attr", alvo, v }],
    });
  }
  if (b.dataset.a === "reg-avancar") {
    for (const x of S.passivas)
      if (x.on && x.regra && --x.restante <= 0) desligarAtivo(x);
  }
  save();
  render();
  painelRegras();
}
function pagarRegra(x) {
  const r = x.regra,
    barra = S.bars.find((b) => b.n === r.b);
  if (r.c && (!barra || barra.v < r.c)) {
    say("Recurso insuficiente: " + r.b);
    return false;
  }
  if (r.c) barra.v -= r.c;
  x.restante = r.t;
  return true;
}
