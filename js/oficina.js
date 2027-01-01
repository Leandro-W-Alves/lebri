const botOf = (a, t, i = "", cls = "") => bt("of-" + a, t, i, cls);
function arquivar(f, motivo) {
  const destino = motivo === "Exclusão" ? "lixeira" : "versoes";
  (DB[destino] ??= []).unshift({ em: Date.now(), f: structuredClone(f) });
  if (destino === "versoes") DB.versoes.splice(12);
}
function oficina() {
  const listaVersoes = (k) =>
    (DB[k] || [])
      .map(
        ({ em, f }, i) =>
          `<div class="row"><span class="grow">${esc(f.nome || "Sem nome")} · ${new Date(em).toLocaleString("pt-BR")}</span>${botOf("restaurar", "Recuperar cópia", k + "." + i) + botOf("descartar", "Excluir", k + "." + i)}</div>`,
      )
      .join("") || '<p class="info">Nenhum registro local.</p>';
  document.getElementById("app").innerHTML =
    `<header><h1 class="grow">Oficina</h1>${botOf("guia", "Criação guiada", "", "on")}<button data-a="nav" data-v="modelos">Meus modelos</button></header>
<div class="dupla"><article class="card campos"><h2>Novo sistema</h2><p class="info">Separe os nomes por vírgula. Depois, personalize as regras e a árvore no editor de modelos.</p>
<label>Nome<input id="sNome" maxlength="60" placeholder="Reinos da bruma"></label>
<label>Atributos<input id="sAtr" value="Corpo, Mente, Espírito"></label>
<label>Perícias do primeiro atributo<input id="sPer" value="Luta, Atletismo"></label>
<label>Recursos<input id="sRec" value="Vida, Energia"></label>
<label>Identidade<input id="sIde" value="Classe, Origem, Espécie"></label>
<label>Faces do dado<input id="sDado" type="number" value="20"></label>
<label>Teste<select id="sTeste"><option value="formula">Dado + atributo + bônus</option><option value="rk">Maior dado da reserva + bônus</option><option value="gather">Soma da reserva + bônus</option><option value="as">Dado + modificador + bônus</option></select></label>
${botOf("modelo", "Criar modelo", "", "on")}</article>
<section><article class="card"><h2>Pacotes da comunidade</h2><p>Troque modelos de personagens e criaturas por arquivo, com versão e créditos.</p>${bt("pac-novo","Montar pacote")} <label class="btn">Importar .forja<input type="file" hidden id="pacoteArquivo" accept=".forja"></label></article><article class="card"><h2>Arquivo local</h2><p>O arquivo contém dados privados, incluindo notas e códigos. Guarde em local seguro. PDFs e credenciais ficam de fora.</p>${botOf("backup", "Baixar dados em JSON")}</article>
<article class="card"><h2>Últimas 12 versões manuais</h2>${listaVersoes("versoes")}</article><article class="card"><h2>Lixeira de personagens</h2>${listaVersoes("lixeira")}</article></section></div>`;
}
// Expressões aritméticas limitadas, sem executar código do usuário.
function calcularCampo(f, expr) {
  const tokens = String(expr).match(/\[[^\]]+\]|\d+(?:[.,]\d+)?|[^\s]/g) || [];
  let p = 0;
  function erro() {
    throw Error("Confira os nomes e operadores.");
  }
  function termo() {
    const t = tokens[p++];
    if (t === "-") return -termo();
    if (t === "(") {
      const v = soma();
      if (tokens[p++] !== ")") erro();
      return v;
    }
    if (t?.startsWith("[")) {
      const n = t.slice(1, -1);
      const valor =
        n === "Nível"
          ? parseFloat(f.nivel.v)
          : [...f.attrs, ...f.bars, ...f.defs].find((x) => x.n === n)?.v;
      if (!Number.isFinite(+valor)) erro();
      return +valor;
    }
    if (!/^\d/.test(t)) erro();
    return Number(t.replace(",", "."));
  }
  function produto() {
    let v = termo();
    while (["*", "/"].includes(tokens[p]))
      v = tokens[p++] === "*" ? v * termo() : v / termo();
    return v;
  }
  function soma() {
    let v = produto();
    while (["+", "-"].includes(tokens[p]))
      v = tokens[p++] === "+" ? v + produto() : v - produto();
    return v;
  }
  if (tokens.length > 100) erro();
  const v = soma();
  if (p !== tokens.length || !Number.isFinite(v)) erro();
  return Math.round(v * 100) / 100;
}
function ferramentasFicha() {
  const linhas = (S.calculos || [])
    .map((r, i) => {
      let valor;
      try {
        valor = calcularCampo(S, r.expr);
      } catch {
        valor = "Verifique a fórmula";
      }
      return `<p>${esc(r.n)} · ${esc(r.expr)} = <b>${valor}</b> ${botOf("delcalc", "×", i)}</p>`;
    })
    .join("");
  modal(`<h2>Ferramentas de ${esc(S.nome)}</h2><div class="campos"><h3>Valores calculados</h3>${linhas}
<label>Nome<input id="calcNome" maxlength="60" placeholder="Capacidade de carga"></label>
<label>Expressão<input id="calcExpr" maxlength="200" placeholder="[Força] * 5"></label>
<small>Use + − * / e parênteses. Campos disponíveis: ${[...S.attrs, ...S.bars, ...S.defs, { n: "Nível" }].map((x) => "[" + esc(x.n) + "]").join(", ")}</small>
${botOf("calc", "Adicionar cálculo")}
<h3>Equipamento com bônus</h3>
<label>Item<input id="equipNome" maxlength="60"></label>
<label>Atributo<select id="equipAtr">${S.attrs.map((x) => `<option>${esc(x.n)}</option>`).join("")}</select></label>
<label>Modificador<input id="equipMod" type="number" value="1"></label>
${botOf("equip", "Equipar como passiva")}
<h3>Referências</h3>
${(S.refs || []).map((x, i) => botOf("livro", esc(x.n) + " · p. " + Number(x.pag), i) + botOf("delref", "×", i)).join("")}
${DB.pdfs.length ? `<select id="refPdf">${DB.pdfs.map((p) => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join("")}</select><input id="refNome" placeholder="Habilidade ou assunto"><input type="number" id="refPag" min="1" value="1">${botOf("ref", "Vincular página")}` : "Envie um PDF em Sistemas para vincular uma página."}</div>`);
}
let rascunhoFicha;
function acaoOficina(b) {
  const a = b.dataset.a.slice(3),
    i = b.dataset.i,
    v = campoMesa;
  if (a === "fav") {
    const fav = new Set(DB.favoritos || []);
    if (!fav.delete(i)) fav.add(i);
    DB.favoritos = [...fav];
    save();
    return mostrar();
  }
  if (a === "guia")
    return modal(
      `<h2>1 de 2 · Identidade</h2><div class="campos"><label>Personagem<input id="guiaN" maxlength="60"></label><label>Sistema<select id="guiaM">${opcoesModelo("op")}</select></label>${botOf("atributos", "Continuar", "", "on")}</div>`,
    );
  if (a === "atributos") {
    if (!v("guiaN")) return say("Escolha um nome.");
    const m = pegarModelo(v("guiaM"));
    rascunhoFicha = nova({ ...m.dados, nome: v("guiaN"), modelo: m.nome });
    return modal(
      `<h2>2 de 2 · ${esc(rascunhoFicha.nome)}</h2><p>${esc(m.nome)} · Ajuste os valores conforme sua mesa. Conclua as escolhas de progressão na árvore.</p><div class="campos">${["ident", "attrs"].map((k) => rascunhoFicha[k].map((x, j) => `<label>${esc(x.n)}<input id="${k}${j}" type="${k === "attrs" ? "number" : "text"}" value="${esc(x.t ?? x.v)}"></label>`).join("")).join("")}${botOf("criar", "Concluir e abrir", "", "on")}</div>`,
    );
  }
  if (a === "criar") {
    const f = rascunhoFicha;
    f.attrs.forEach((x, j) => (x.v = +v("attrs" + j) || 0));
    f.ident.forEach((x, j) => (x.t = v("ident" + j)));
    DB.fichas.push(f);
    janela.close();
    return abrir(f);
  }
  if (a === "modelo") {
    const nomes = (id) =>
      [
        ...new Set(
          v(id)
            .split(",")
            .map((n) => txt(n.trim()))
            .filter(Boolean),
        ),
      ].slice(0, 40);
    const attrs = nomes("sAtr"),
      d = limitarMesa(v("sDado"), 1000);
    if (!v("sNome") || !attrs.length || d < 2)
      return say("Informe nome, atributos e um dado de 2 a 1000 faces.");
    const m = nova({
      modelo: v("sNome"),
      attrs: atr(v("sTeste") === "as" ? 10 : 1, ...attrs),
      skills: nomes("sPer").map((n) => sk(n, attrs[0])),
      ident: ident(...nomes("sIde")),
      bars: nomes("sRec").map((n) => barra(n, 10, "#0f7c78")),
      sis: v("sTeste"),
      dado: String(d),
    });
    DB.modelos.push(m);
    save();
    return abrir(m);
  }
  if (a === "backup") {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ tipo: "forja-arquivo", versao: 1, dados: DB })],
        { type: "application/json" },
      ),
    );
    link.download = "LebriFichas-" + new Date().toISOString().slice(0, 10) + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return;
  }
  if (a === "restaurar" || a === "descartar") {
    const [k, j] = i.split(".");
    if (a === "restaurar") {
      const f = nova(structuredClone(DB[k][j].f));
      DB.fichas.push(f);
      if (k === "lixeira") DB[k].splice(j, 1);
      return abrir(f);
    }
    if (confirm("Excluir definitivamente esta cópia?")) {
      DB[k].splice(j, 1);
      save();
      oficina();
    }
    return;
  }
  if (a === "copia") {
    arquivar(S, "Manual");
    if (!save()) return filaBanco.then(()=>{if(document.getElementById("erroLocal").hidden)say("Versão salva no banco local.")});
    return say("Versão local disponível na Oficina.");
  }
  if (a === "equip") {
    if (
      !v("equipNome") ||
      !v("equipAtr") ||
      !+v("equipMod") ||
      Math.abs(+v("equipMod")) > 999
    )
      return say("Verifique o item e o bônus.");
    const x = {
      n: v("equipNome"),
      t: "Equipamento",
      ef: [{ tp: "attr", alvo: v("equipAtr"), v: +v("equipMod") }],
    };
    S.passivas.push(x);
    ligarAtivo("passivas", x);
    janela.close();
    save();
    render();
    return say("Equipado. Desative em Passivas para retirar o bônus.");
  }
  if (a === "calc") {
    try {
      calcularCampo(S, v("calcExpr"));
    } catch (e) {
      return say(e.message);
    }
    (S.calculos ??= []).push({ n: v("calcNome"), expr: v("calcExpr") });
  }
  if (a === "delcalc") S.calculos.splice(+i, 1);
  if (a === "delref") S.refs.splice(+i, 1);
  if (a === "ref") {
    const p = DB.pdfs.find((p) => p.id === v("refPdf"));
    (S.refs ??= []).push({
      n: txt(v("refNome") || p.nome),
      livro: p.nome,
      pag: limitarMesa(v("refPag")) || 1,
    });
  }
  if (a === "livro") {
    const ref = S.refs[i],
      p = DB.pdfs.find((p) => p.nome === ref.livro);
    if (!p) return say("Envie " + ref.livro + " em Sistemas.");
    janela.close();
    pagina = "sistemas";
    sisAba = "pdfs";
    mostrar();
    return abrirPdf(p.id, ref.pag);
  }
  save();
  ferramentasFicha();
}
