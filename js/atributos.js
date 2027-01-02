// Coordenadas da prévia. Cada anel distribui os centros em intervalos angulares iguais.
function rodaAtributos(g,min,max) {
  const lista = (g ? g.f.attrs : S.attrs).map((a, i) => ({ ...a, i, v:g ? g.valores[i] : a.v }));
  const ordem = ["Agilidade", "Intelecto", "Vigor", "Presença", "Força"];
  if (
    lista.some((a) => a.n === "Intelecto") &&
    lista.some((a) => a.n === "Presença")
  ) {
    const posicao = (a) =>
      ordem.includes(a.n) ? ordem.indexOf(a.n) : ordem.length;
    lista.sort((a, b) => posicao(a) - posicao(b));
  }
  const ponto = (i, n, r) => [
    Math.sin((i * 2 * Math.PI) / n) * r,
    -Math.cos((i * 2 * Math.PI) / n) * r,
  ];
  const hex = (r) =>
    Array.from({ length: 6 }, (_, i) => ponto(i, 6, r).join(",")).join(" ");
  const texto = (y, v, tam, cor, cls = "") =>
    `<text class="${cls}" y="${y}" font-size="${tam}" fill="${cor}">${esc(v)}</text>`;
  const anel = (r, cor, w = 1) =>
    `<circle r="${r}" stroke="${cor}" stroke-width="${w}" fill="none"/>`;
  const titulo = g ? "Distribuir" : S.jogo ? (ehModelo() ? S.modelo : S.nome) : "Modo edição";
  let fundo = "",
    pecas = "",
    r = 195;
  for (let inicio = 0; inicio < lista.length;) {
    const faltam = lista.length - inicio;
    if (inicio) r += 176;
    const capacidade =
      inicio === 0 ? 8 : Math.floor(Math.PI / Math.asin(87 / r));
    const n =
      faltam <= capacidade
        ? faltam
        : Math.min(capacidade, Math.ceil(faltam / 2));
    const escala = n <= 6 ? 1 : Math.min(1, (r * Math.sin(Math.PI / n)) / 87);
    fundo +=
      anel(r + 50, "#283c51") +
      anel(r + 8, "#4a5863") +
      anel(r, "#ae9363", 1.5) +
      anel(r - 10, "#796b54");
    for (let k = 0; k < 120; k++)
      fundo += `<path transform="rotate(${3 * k})" stroke="${k % 5 ? "#506173" : "#b99b6d"}" d="M0 -${r + (k % 5 ? 42 : 36)}V-${r + 47}"/>`;
    for (let j = 0; j < n; j++) {
      const a = lista[inicio + j],
        i = a.i,
        [x, y] = ponto(j, n, r);
      const nome = String(a.n || "Atributo"),
        sigla = nome.trim().slice(0, 3).toLocaleUpperCase("pt-BR");
      fundo += `<g transform="rotate(${(j * 360) / n})"><path stroke="#ad9164" d="M0 -104V-${r}"/><path transform="rotate(${180 / n}) translate(0 -${r})" d="M0 10L7 0 0 -10 -7 0Z" fill="#e1bc7f" stroke="#141e2d" stroke-width="2"/></g>`;
      const botao = (acao, label, classe, conteudo) =>
        `<g role="button" tabindex="0" data-a="${acao}" data-i="${i}" aria-label="${esc(label)}" class="${classe}"><title>${esc(label)}</title>${conteudo}</g>`;
      const rotulo = texto(
        37,
        nome.length > 16 ? nome.slice(0, 15) + "…" : nome,
        Math.min(15, 192 / Math.min(16, nome.length)),
        "white",
        "rotuloHex",
      );
      pecas += `<g transform="translate(${x} ${y}) scale(${escala})">
${g ? `<polygon points="${hex(80)}" fill="url(#hexBase)" stroke="#6fc9ba" stroke-width="2"/>${texto(-35,sigla,18,"#8ce3ce")}${rotulo}<foreignObject x="-70" y="-26" width="140" height="50"><div xmlns="http://www.w3.org/1999/xhtml" class="ajusteHex"><button type="button" data-ajuste="-1" data-pos="${i}" aria-label="Diminuir ${esc(nome)}">−</button><input id="ga${i}" aria-label="${esc(nome)}" data-valor="${i}" type="number" required min="${min}" max="${max}" value="${a.v}"/><button type="button" data-ajuste="1" data-pos="${i}" aria-label="Aumentar ${esc(nome)}">+</button></div></foreignObject>` : botao("attr", (ehObl() ? "Consultar " : "Rolar ") + nome + " · " + a.v, "rodaTeste", `<rect x="-73" y="-73" width="146" height="146" rx="12"/><polygon points="${hex(84)}" fill="#0e1626" stroke="#49727e" stroke-width="1.5"/><polygon points="${hex(78)}" fill="url(#hexBase)" stroke="#6fc9ba" stroke-width="2"/>${texto(-36, sigla, 17, "#8ce3ce", "sigla") + texto(13, a.v, Math.min(51, 165 / String(a.v).length), "#fffaf0", "valor") + (S.jogo ? rotulo : "")}`)}
${g || S.jogo ? "" : botao("atrib-editar", "Editar " + nome, "rodaNome", '<rect x="-62" y="16" width="124" height="45" fill="transparent"/>' + rotulo) + botao("atrib-remover", "Remover " + nome, "rodaMenos", '<circle cx="58" cy="-34" r="25" fill="transparent"/><circle cx="58" cy="-34" r="15" fill="#412c38" stroke="#e1928b"/><path d="M52 -34h12" stroke="#ffb3a5" stroke-width="2"/>')}
</g>`;
    }
    inicio += n;
  }
  const lado = 2 * (r + 90);
  return `<div class="rodaArea"><svg class="rodaAttr" viewBox="-${lado / 2} -${lado / 2} ${lado} ${lado}" style="max-width:${lado}px;min-width:${Math.round(lado * 0.45)}px" role="group" aria-label="Atributos">
<defs><linearGradient id="hexBase" x2=".15" y2="1"><stop stop-color="#1b5059"/><stop offset="1" stop-color="#102b3a"/></linearGradient><linearGradient id="hexAtivo" x2=".15" y2="1"><stop stop-color="#48e1c6"/><stop offset="1" stop-color="#17746e"/></linearGradient></defs>
${fundo + anel(117, "#495668") + anel(104, "#bc9962") + anel(98, "#61533e")}
<g stroke="#edc685" stroke-width="1.6" fill="none" transform="translate(0 -39)"><path d="M0 -17 16 -9V9L0 18 -16 9V-9ZM-16 -9H16L0 18ZM-16 9 0 -17 16 9Z"/></g>
${texto(12, "Atributos", 31, "#f2cd90", "valor") + texto(43, (titulo || "Lebri").slice(0, 18).toUpperCase(), 12, "#b3bfd0", "sigla")}
<path d="M-33 63H-7L0 59 7 63H33M-7 63L0 67 7 63" fill="none" stroke="#ae9160"/>${pecas}</svg></div>` + (g ? "" : `<div class="rodaFim">${S.jogo ? `<span>${ehObl() ? "Teste pelos Conhecimentos ou Regiões do corpo" : "Clique no valor para rolar o teste"}</span><small id="regraAttr">${esc(dicaAttr(lista[0]?.i))}</small>` : bt("atrib-adicionar", "＋ Adicionar atributo", "", "on") + "<small>Clique no nome para editar o atributo.</small>"}</div>`);
}
function dicaAttr(i) {
  const a = S.attrs[i];
  if (!a) return "Adicione atributos no modo de edição.";
  const qtd = Math.max(1, Math.min(50, +a.v || 0)),
    d = "d" + S.dado;
  const mod = Math.floor((a.v - 10) / 2);
  return (
    a.n +
    " · " +
    {
      rk: qtd + d + " · use o maior resultado",
      as: "1" + d + " " + (mod >= 0 ? "+" : "−") + " " + Math.abs(mod),
      gather: qtd + d + " · some os resultados",
      formula: S.formula,
      obl: "Oblívio",
    }[S.sis]
  );
}
function acaoAtributo(b) {
  const { a, i } = b.dataset,
    x = S.attrs[i];
  if (S.jogo) return;
  if (a === "atrib-remover")
    return modal(
      `<h2>Remover ${esc(x.n)}?</h2><p>Confira as perícias e os efeitos que usam este atributo.</p>${bt("atrib-excluir", "Remover", i, "on")}`,
    );
  if (a === "atrib-excluir") {
    S.attrs.splice(+i, 1);
  } else if (a === "atrib-salvar") {
    const n = document.getElementById("nomeAttr").value.trim(),
      v = document.getElementById("valorAttr").valueAsNumber;
    if (!n || !Number.isFinite(v)) return say("Preencha o nome e o valor.");
    if (i === "") S.attrs.push({ n, v });
    else {
      if (x.n !== n) {
        S.skills.forEach((s) => {
          if (s.a === x.n) s.a = n;
        });
        renomeou("attrs", x.n, n);
        renomeouNaArvore("attrs", x.n, n);
      }
      Object.assign(x, { n, v });
    }
  } else
    return modal(
      `<h2>${x ? "Editar" : "Adicionar"} atributo</h2><p><label>Nome<input class="largo" id="nomeAttr" value="${esc(x?.n)}" autofocus></label></p><p><label>Valor<input class="largo" id="valorAttr" type="number" value="${esc(x?.v ?? (ehObl() ? 0 : 1))}"></label></p>${bt("atrib-salvar", "Salvar", i, "on")}`,
    );
  janela.close();
  save();
  render();
}
document.addEventListener("keydown", (e) => {
  if (
    e.target.closest?.(".rodaAttr [role=button]") &&
    ["Enter", " "].includes(e.key)
  ) {
    e.preventDefault();
    if (!e.repeat)
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
for (const evento of ["pointerover", "focusin"])
  document.addEventListener(evento, (e) => {
    const b = e.target.closest?.(".rodaTeste"),
      d = document.getElementById("regraAttr");
    if (b && d) d.textContent = dicaAttr(b.dataset.i);
  });
