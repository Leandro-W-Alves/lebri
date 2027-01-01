function lerReceitas(v) {
  return lista(v)
    .map((r) => ({
      n: txt(r?.n),
      peso: limitarMesa(r?.peso),
      partes: lista(r?.partes)
        .map((p) => ({ n: txt(p?.n), q: limitarMesa(p?.q) }))
        .filter((p) => p.n && p.q),
    }))
    .filter((r) => r.n && r.partes.length);
}
function painelMochila() {
  const receitas = lerReceitas(S.receitas);
  modal(`<h2>Mochila · ${esc(S.nome)}</h2><input class="largo" id="filtrarItem" placeholder="Pesquisar item">
${S.itens.map((x, i) => `<div class="row" data-item="${esc(x.n.toLowerCase())}"><span class="grow">${esc(x.n)} × ${+x.q} · peso ${+x.p}</span>${bt("inv-usar", "Consumir", i) + bt("inv-enviar", "Transferir", i)}</div>`).join("") || "<p>Insira os materiais na mochila da ficha.</p>"}
<h3>Receitas</h3>${receitas.map((r, i) => `<article class="card"><b>${esc(r.n)}</b><p>${esc(r.partes.map((p) => p.q + " × " + p.n).join(", "))}</p>${bt("inv-criar", "Fabricar", i) + bt("inv-del", "Excluir", i)}</article>`).join("")}
<details class="campos"><summary>Nova receita</summary>
<label>Produto<input maxlength="60" id="produto"></label><label>Peso unitário<input id="pesoProduto" min="0" type="number" value="1"></label>
<p>Quantidade por material</p>
${S.itens.map((x, i) => `<label>${esc(x.n)}<input type="number" id="qtd${i}" min="0" value="0"></label>`).join("")}
${bt("inv-add", "Salvar receita")}</details>`);
}
document.addEventListener("input", (e) => {
  if (e.target.id === "filtrarItem")
    janela
      .querySelectorAll("[data-item]")
      .forEach(
        (el) =>
          (el.hidden = !el.dataset.item.includes(e.target.value.toLowerCase())),
      );
});
function fabricarItem(itens, r) {
  const copia = structuredClone(itens);
  for (const p of r.partes) {
    let falta = p.q;
    for (const x of copia)
      if (x.n === p.n && x.q > 0) {
        const qtd = Math.min(falta, x.q);
        x.q -= qtd;
        falta -= qtd;
      }
    if (falta > 0) return null;
  }
  copia.push({ n: r.n, q: 1, p: r.peso, t: "" });
  return copia;
}
function acaoMochila(b) {
  const { a, i } = b.dataset,
    x = S.itens[i],
    receitas = lerReceitas(S.receitas);
  if (a === "inv-add") {
    const n = campoMesa("produto"),
      peso = limitarMesa(campoMesa("pesoProduto")),
      partes = S.itens
        .slice(0, 100)
        .map((x, j) => ({ n: x.n, q: limitarMesa(campoMesa("qtd" + j)) }))
        .filter((p) => p.q && p.n);
    if (!n || !partes.length || receitas.length >= 100)
      return say("Escolha o produto e os materiais. Limite de 100 receitas.");
    receitas.push({ n, peso, partes });
  }
  if (a === "inv-del") receitas.splice(+i, 1);
  if (a === "inv-criar") {
    const itens = fabricarItem(S.itens, receitas[i]);
    if (!itens) return say("Materiais insuficientes.");
    S.itens = itens;
  }
  if (a === "inv-usar" || a === "inv-enviar" || a === "inv-ok") {
    if (!(x.q >= 1)) return say("Item indisponível.");
    if (a === "inv-enviar")
      return modal(
        `<h2>Transferir uma unidade</h2><p>${esc(x.n)}</p><select id="destinoItem">${DB.fichas
          .filter((f) => f !== S)
          .map((f) => `<option value="${esc(f.id)}">${esc(f.nome)}</option>`)
          .join(
            "",
          )}</select>${bt("inv-ok", "Entregar a outra ficha local", i)}`,
      );
    if (a === "inv-ok") {
      const f = DB.fichas.find(
        (f) => f.id === campoMesa("destinoItem") && f !== S,
      );
      if (!f) return say("Escolha outra ficha local.");
      f.itens.push({ n: x.n, q: 1, p: x.p, t: x.t || "" });
    }
    x.q--;
  }
  S.receitas = receitas;
  save();
  render();
  painelMochila();
}
