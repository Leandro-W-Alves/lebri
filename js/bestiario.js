// Bestiário: criaturas, modelos de criatura por sistema e janela de criação
// Uma criatura é uma ficha com criatura:true, por isso usa o mesmo editor (ficha.js)
for (const l of ["criaturas", "modelosCriatura"])
  DB[l] = (Array.isArray(DB[l]) ? DB[l] : []).map((c) => ({
    ...structuredClone(base),
    ...c,
    criatura: true,
  }));

// Mesma ideia de T, PADRAO e abas em ficha.js, com nomes e ordem próprios de criatura
const T_CRI = {
  ...T,
  perfil: "Criatura",
  ident: "Características",
  armas: "Ataques",
  skills: "Testes e perícias",
  itens: "Itens e tesouro",
  estado: "Mazelas",
  extra: "Ações e descrição",
};
const PADRAO_CRI = {
  perfil: [0, 0, 4, 0],
  nivel: [0, 0.5, 4, 0],
  bars: [0, 1, 4, 0],
  defs: [0, 2, 4, 0],
  ident: [0, 3, 4, 0],
  attrs: [4, 0, 8, 0],
  armas: [4, 1, 8, 0],
  skills: [4, 2, 4, 0],
  habs: [8, 2, 4, 0],
  moedas: [4, 3, 4, 0],
  itens: [8, 3, 4, 0],
  estado: [0, 4, 12, 0],
  extra: [0, 5, 12, 0],
};
const ABAS_CRI = {
  transf: "Ações",
  passivas: "Reações",
  arvore: "Ações especiais",
  desc: "Descrição",
};
const OCULTOS_CRI = ["moedas", "itens"];

const semTesouro = (d) => ({
  criatura: true,
  moedas: [],
  ocultos: [...OCULTOS_CRI],
  ...d,
});
const MODELOS_CRI = {
  c_op: {
    nome: "Ordem Paranormal 1",
    dados: () =>
      semTesouro({
        sis: "rk",
        dado: "20",
        cor: "#8e44ad",
        nivel: { n: "VD", v: "" },
        ident: ident(
          "Tipo",
          "Elemento",
          "Tamanho",
          "Deslocamento",
          "Sentidos",
          "Resistências",
          "Imunidades",
          "Vulnerabilidades",
          "Presença: DT",
          "Presença: dano",
          "NEX imune",
        ),
        attrs: atr(1, "Agilidade", "Força", "Intelecto", "Presença", "Vigor"),
        bars: [barra("Pontos de Vida", 20, "#c0392b")],
        defs: num_({ Defesa: 10, "Machucado (PV)": 10 }),
        skills: peri(
          "Presença:Percepção;Agilidade:Iniciativa;Vigor:Fortitude;Agilidade:Reflexos;Presença:Vontade",
        ),
        armas: [{ n: "Ataque", dano: "1d6", d: 1, b: 0, t: "" }],
        habs: [
          { n: "Presença Perturbadora", t: "" },
          { n: "Enigma de Medo", t: "" },
        ],
      }),
  },
  c_dnd: {
    nome: "D&D 5.5",
    dados: () =>
      semTesouro({
        sis: "as",
        dado: "20",
        cor: "#a93226",
        nivel: { n: "ND", v: "" },
        ident: ident(
          "Tamanho",
          "Tipo",
          "Tendência",
          "Deslocamento",
          "Dados de Vida",
          "Resistências",
          "Imunidades",
          "Vulnerabilidades",
          "Sentidos",
          "Idiomas",
          "Equipamento",
        ),
        attrs: atr(
          10,
          "Força",
          "Destreza",
          "Constituição",
          "Inteligência",
          "Sabedoria",
          "Carisma",
        ),
        bars: [barra("Pontos de Vida", 10, "#c0392b")],
        defs: num_({
          "Classe de Armadura": 10,
          "Bônus de Proficiência": 2,
          "Percepção Passiva": 10,
          XP: 0,
        }),
        skills: peri(
          "Destreza:Iniciativa;Força:Salvaguarda de Força;Destreza:Salvaguarda de Destreza;Constituição:Salvaguarda de Constituição;Inteligência:Salvaguarda de Inteligência;Sabedoria:Salvaguarda de Sabedoria;Carisma:Salvaguarda de Carisma;Sabedoria:Percepção;Destreza:Furtividade",
        ),
        armas: [{ n: "Ataque", dano: "1d6", d: 0, b: 2, t: "" }],
        habs: [{ n: "Traço", t: "" }],
      }),
  },
  c_obl: { nome: "Oblívio RPG 1.4", dados: () => semTesouro(ameacaObl()) },
  c_livre: {
    nome: "Em branco",
    dados: () =>
      semTesouro({
        nivel: { n: "Nível", v: "" },
        skills: [],
        bars: [barra("Vida", 10, "#c0392b")],
        defs: num_({ Defesa: 0 }),
      }),
  },
};

function janelaCriatura(modelo = "c_op") {
  modal(
    `<h2>Criar ficha</h2><label>Sistema ou modelo<select class="largo" id="bm">${opcoesModelo(modelo, true)}</select></label><p><label>Nome<input class="largo" id="bn" maxlength="60" autofocus></label></p><div id="camposBest"></div><p class="info">Continue na ficha para definir atributos, perícias, ataques e habilidades.</p>${bt("b-criar", "Criar e editar", "", "on")}`,
  );
  const seletor = janela.querySelector("#bm");
  seletor.onchange = () => {
    const op = seletor.value === "c_op";
    janela.querySelector("#camposBest").innerHTML =
      op || seletor.value === "c_dnd"
        ? `<div class="camposBest">
 <label>${op ? "VD" : "ND"}<input name="nivel" placeholder="${op ? "40" : "1/2"}" maxlength="12"></label>
 <label>Tamanho<input name="tam" maxlength="40"></label>
 <label>Tipo<input name="tipo" placeholder="${op ? "Criatura" : "Fera"}" maxlength="60"></label>
 <label>${op ? "Elemento" : "Tendência"}<input name="grupo" maxlength="60"></label>
 <label>PV<input type="number" name="pv" min="1" value="${op ? 20 : 10}"></label>
 <label>${op ? "Defesa" : "CA"}<input type="number" name="def" value="10"></label></div>`
        : "";
  };
  seletor.onchange();
}
function guardarBest(n) {
  const pasta = safeBestFolder();
  DB.criaturas.push(n);
  if (pasta) organizacaoBest().locais[n.id] = pasta;
  pessoalBest(pasta);
  save();
  janela.close();
  abrir(n);
}
function criarBest() {
  const form = janela.querySelector("form"),
    m = pegarModelo(form.querySelector("#bm").value);
  const nome = form.querySelector("#bn").value.trim();
  if (!nome) return say("Informe o nome da criatura.");
  if (!form.reportValidity()) return;
  const n = nova({ ...m.dados, criatura: true, nome, modelo: m.nome });
  const v = Object.fromEntries(new FormData(form));
  if (v.pv) {
    n.nivel.v = v.nivel.trim();
    n.bars[0].v = n.bars[0].m = +v.pv;
    n.defs[0].v = +v.def;
    if (n.sis === "rk") n.defs[1].v = Math.floor(+v.pv / 2);
    for (const a of n.ident)
      a.t =
        { Tipo: v.tipo, Tamanho: v.tam, Elemento: v.grupo, Tendência: v.grupo }[
          a.n
        ] || "";
  }
  guardarBest(n);
}

function bestiarioClick(b) {
  const { a, i } = b.dataset,
    c = DB.criaturas.find((x) => x.id === i);
  const s = estadoBest,
    o = organizacaoBest();
  if (a === "b-catalogo") estadoBest = {};
  if (a === "b-pessoal") pessoalBest();
  if (a === "b-reset") estadoBest = { pessoal: s.pessoal };
  if (a === "b-pg") {
    s.pg = +i;
    scrollTo(0, 0);
  }
  if (a === "b-star") {
    s.star = !s.star;
    s.pg = 1;
  }
  if (a === "b-fav") {
    o.estrelas = o.estrelas.includes(i)
      ? o.estrelas.filter((v) => v !== i)
      : [...o.estrelas, i];
    save();
  }
  if (a === "b-removerp" && safeBestFolder()) {
    if (!b.dataset.ok) {
      b.dataset.ok = "1";
      b.textContent = "Remover e manter fichas?";
      return;
    }
    o.pastas = o.pastas.filter((p) => p.id !== s.pasta);
    for (const id of Object.keys(o.locais))
      if (o.locais[id] === s.pasta) delete o.locais[id];
    s.pasta = "";
    save();
  }
  if (a === "b-pasta")
    return modal(
      `<h2>Nova pasta</h2><input id="nomePastaBest" aria-label="Nome da pasta" maxlength="50" autofocus>${bt("b-addp", "Criar pasta", "", "on")}`,
    );
  if (a === "b-addp") {
    const nome = janela.querySelector("input").value.trim();
    if (!nome || o.pastas.some((x) => semAc(x.nome) === semAc(nome)))
      return say("Escolha um nome novo para a pasta.");
    o.pastas.push({ nome, id: uid() });
    save();
    janela.close();
  }
  if (a === "b-ver" || a === "b-salvar") {
    const x = compendioCriaturas[i],
      f = fichaBest(x);
    if (a === "b-salvar") {
      const copia = nova(f);
      DB.criaturas.push(copia);
      pessoalBest();
      save();
      janela.close();
      return abrir(copia);
    }
    const bloco = (nome, html) =>
      `<details open><summary>${nome}</summary>${html}</details>`;
    const linhas = (itens) =>
      itens
        .map(
          ([n, v]) =>
            `<div><small>${esc(n)}</small><b>${esc(v || "—")}</b></div>`,
        )
        .join("");
    modal(`<div class="row"><h2 class="grow">${esc(x.n)}</h2>${bt("b-salvar", "+ Salvar na coleção", i, "on")}</div>
 <p>${esc(fonteBest(x))} · ${esc(x.tipo)} · ${esc(x.tam)} · ${f.nivel.n} ${esc(x.v || "—")}</p>
 ${x.v === "—" ? "<p>Confira os valores variáveis na magia e ajuste a cópia conforme o conjurador.</p>" : ""}
 <div class="prevBest">${bloco("Principal", linhas([["Pontos de vida", x.pv], [f.defs[0].n, x.def], ["Deslocamento", x.des], ...f.ident.filter((a) => a.t && ["Resistências", "Imunidades", "Vulnerabilidades", "Sentidos"].includes(a.n)).map((a) => [a.n, a.t])]))}
 ${bloco("Atributos", linhas(f.attrs.map((a, j) => [a.n, x.attrs[j]])))}
 ${bloco("Perícias e testes", esc(x.k === "dd" ? x.t.match(/Perícias (.*?)(?: Sentidos| Imunidades| Resistências| Idiomas| ND )/)?.[1] || "Consulte as salvaguardas no texto de referência." : x.t.match(/SENTIDOS (.*?) PONTOS DE VIDA/)?.[1] || "—"))}
 ${bloco("Combate", [...f.habs, ...f.transf, ...f.passivas].map((a) => `<details><summary>${esc(a.n)}</summary><p>${esc(a.t)}</p></details>`).join("") || "Consulte o texto de referência.")}

 ${bloco("Texto de referência e ações", `<p>${esc(f.desc)}</p>`)}</div>`);
    janela.querySelector("form>p:last-child button").textContent = "Voltar";
    return;
  }

  if (a === "b-nova")
    return janelaCriatura(
      s.sistema === MODELOS_CRI.c_dnd.nome ? "c_dnd" : "c_op",
    );
  if (a === "b-criar") return criarBest();
  if (a === "b-abrir") return abrir(c);
  if (a === "b-dup") {
    const dup = nova({
      ...structuredClone(c),
      nome: (c.nome || "Sem nome") + " (cópia)",
    });
    DB.criaturas.push(dup);
    o.locais[dup.id] = o.locais[i] || "";
    save();
  }
  if (a === "b-apagar") {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = "Excluir mesmo?";
      return;
    }
    delete o.locais[i];
    o.estrelas = o.estrelas.filter((v) => v !== i);
    DB.criaturas = DB.criaturas.filter((x) => x !== c);
    save();
  }
  bestiario();
}
document.addEventListener("change", async (e) => {
  const t = e.target;
  const f = t.files?.[0];
  if (t.id !== "impc" || !f) return;
  try {
    const d = await lerArquivo(f);
    t.value = "";
    if (d?.tipo === TIPO_MODELO)
      return say("Este arquivo é um modelo. Importe pelo botão Modelos.");
    if (!d?.criatura)
      return say(
        "Este arquivo é uma ficha de personagem. Importe em Personagens.",
      );
    const n = nova({
      ...limpaModelo(d),
      nome: txt(d.nome),
      foto: img(d.foto),
      modelo: txt(d.modelo),
    });
    guardarBest(n);
  } catch (x) {
    t.value = "";
    say(
      "Arquivo inválido. Escolha uma criatura .json exportada por este site.",
    );
  }
});

function safeBestFolder() {
  return organizacaoBest().pastas.some((p) => p.id === estadoBest.pasta)
    ? estadoBest.pasta
    : "";
}
