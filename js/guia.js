// Rascunho independente da ficha aberta. Só a confirmação grava a coleção.
const origensGuia = Object.fromEntries(
  `Acadêmico|Ciências|Investigação
Agente de Saúde|Intuição|Medicina
Amnésico
Artista|Artes|Enganação
Atleta|Acrobacia|Atletismo
Chef|Fortitude|Profissão
Criminoso|Crime|Furtividade
Cultista Arrependido|Ocultismo|Religião
Desgarrado|Fortitude|Sobrevivência
Engenheiro|Profissão|Tecnologia
Executivo|Diplomacia|Profissão
Investigador|Investigação|Percepção
Lutador|Luta|Reflexos
Magnata|Diplomacia|Pilotagem
Mercenário|Iniciativa|Intimidação
Militar|Pontaria|Tática
Operário|Fortitude|Profissão
Policial|Percepção|Pontaria
Religioso|Religião|Vontade
Servidor Público|Intuição|Vontade
Teórico da Conspiração|Investigação|Ocultismo
T.I.|Investigação|Tecnologia
Trabalhador Rural|Adestramento|Sobrevivência
Trambiqueiro|Crime|Enganação
Universitário|Atualidades|Investigação
Vítima|Reflexos|Vontade`
    .split("\n")
    .map((l) => {
      const [n, ...s] = l.split("|");
      return [n, s];
    }),
);
const profGuia = {
  c: "Armas simples, armas táticas e proteções leves",
  e: "Armas simples e proteções leves",
  o: "Armas simples",
};
let guia;
function janelaFicha(c = null, modelo = "op") {
  guia = { c, modelo, passo: 0, nome: "", foto: "", idade: "", local: "" };
  desenharGuia();
}
function iniciarModelo() {
  const g = guia,
    m = pegarModelo(g.modelo);
  for (const k of ["sub", "habilidade", "alinhamento", "rolados", "aumento"])
    delete g[k];
  const f = nova({ ...m.dados, modelo: m.nome });
  Object.assign(g, {
    f,
    manual: false,
    nex: 5,
    nivel: 1,
    exposicao: 0,
    classe: "c",
    origem: "Acadêmico",
    trilha: "",
    patente: "Recruta",
    pd: false,
    separar: false,
    ataque: "Luta",
    resistencia: "Fortitude",
    dd: "bar",
    especie: "Humano",
    antecedente: "Soldado",
    metodo: "Conjunto padrão",
    papel: "Quem Age",
    motiv: MOTIVOS[0],
    est: "Carne",
    inv: "Carne",
    treino: [],
    regioes: [],
    extras: {},
    valores: f.attrs.map((a) => a.v),
  });
  if (g.modelo === "dnd") g.valores = [15, 14, 13, 12, 10, 8];
  f.ident.forEach((a, i) => (g["id" + i] = a.t));
}
const etapasGuia = () => [
  "Identidade",
  ...(["op", "dnd", "obl"].includes(guia.modelo)
    ? ["Conceito", "Atributos", "Recursos"]
    : ["Ficha"]),
];
function campoGuia(k, n, op, tipo = "text", lim = "") {
  const valor = guia[k] ?? "";
  const props = `id="${k === "nome" ? "guiaN" : "guia-" + k}" data-guia="${k}"`;
  if (tipo === "checkbox")
    return `<label class="gcheck"><input type="checkbox" ${props} ${valor ? "checked" : ""}>${n}</label>`;
  return `<label>${n}${
    op
      ? `<select ${props}>${op
          .map((item) => {
            const [v, t] = Array.isArray(item) ? item : [item, item];
            return `<option value="${esc(v)}" ${String(v) === String(valor) ? "selected" : ""}>${esc(t)}</option>`;
          })
          .join("")}</select>`
      : `<input ${props} type="${tipo}" value="${esc(valor)}" maxlength="${k === "nome" ? 60 : 120}" ${lim}>`
  }</label>`;
}
function identidadeGuia() {
  const g = guia;
  return `<div class="gfoto">${rosto(g.foto)}<label>Retrato opcional<input type="file" accept="image/*" id="guiaFoto"></label>${g.foto ? '<button type="button" data-passo="remover">Remover</button>' : ""}</div>
 <div class="gcampos">${campoGuia("nome", "Nome do personagem *", null, "text", "required")}
 <label>Sistema ou modelo<select id="guiaM" data-guia="modelo">${opcoesModelo(g.modelo)}</select></label>
 ${campoGuia("idade", "Idade (opcional)")}${campoGuia("local", "Local de nascimento (opcional)")}</div>`;
}
function conceitoGuia() {
  const g = guia,
    c = campoGuia,
    classes = (lista) => Object.entries(lista).map(([k, x]) => [k, x.n]);
  let campos, dica;
  if (g.modelo === "op") {
    const K = CLASSES_OP[g.classe];
    campos =
      c("origem", "Origem", Object.keys(origensGuia)) +
      c("classe", "Classe", classes(CLASSES_OP)) +
      c("separar", "Separar nível e exposição", null, "checkbox") +
      c("pd", "Usar Determinação no lugar de PE e SAN", null, "checkbox") +
      (g.separar
        ? c(
            "nivel",
            "Nível",
            Array.from({ length: 20 }, (_, i) => i + 1),
          ) +
          c(
            "exposicao",
            "Exposição (%)",
            null,
            "number",
            "min=0 max=100 required",
          )
        : c(
            "nex",
            "NEX",
            NEXES.slice(1).map((n) => [n, n + "%"]),
          )) +
      (nivelGuia() >= 2
        ? c("trilha", "Trilha", [
            ["", "Escolher na árvore"],
            ...TRILHAS_OP[g.classe].map((x) => x.n),
          ])
        : "") +
      c("patente", "Patente", [
        "Recruta",
        "Operador",
        "Agente Especial",
        "Oficial de Operações",
        "Agente de Elite",
      ]) +
      (g.classe === "c"
        ? c("ataque", "Treino de ataque", ["Luta", "Pontaria"]) +
          c("resistencia", "Treino de defesa", ["Fortitude", "Reflexos"])
        : "");
    dica =
      K.ini.t +
      " Origem: " +
      (origensGuia[g.origem].join(" e ") ||
        "duas perícias a combinar com o mestre") +
      ". Proficiências: " +
      profGuia[g.classe] +
      ".";
  } else if (g.modelo === "dnd") {
    const K = CLASSES_DD[g.dd];
    campos =
      c("dd", "Classe", classes(CLASSES_DD)) +
      c(
        "nivel",
        "Nível",
        Array.from({ length: 20 }, (_, i) => i + 1),
      ) +
      c(
        "especie",
        "Espécie",
        ESPECIES_DD.map((x) => x.n),
      ) +
      c(
        "antecedente",
        "Antecedente",
        ANTECEDENTES_DD.map((x) => x.n),
      ) +
      c("alinhamento", "Alinhamento (opcional)") +
      (+g.nivel >= 3
        ? c("sub", "Subclasse", [
            ["", "Escolher na roda"],
            ...K.subs.map((x) => x.n),
          ])
        : "");
    dica = `Priorize ${K.at.join(" e ")}. Dado de vida d${K.d}. ${K.eq}. ${ESPECIES_DD.find((x) => x.n === g.especie).t} Antecedente: ${anteGuia().t}.`;
  } else {
    const p = PAPEIS[g.papel];
    campos =
      c("papel", "Papel", Object.keys(PAPEIS)) +
      c("motiv", "Motivação", MOTIVOS) +
      c("id0", "Objetivo") +
      c("id1", "Descrição") +
      c("est", "Estresse baseado em", ["Carne", "Determinação"]) +
      c("inv", "Inventário baseado em", ["Carne", "Força"]) +
      c("habilidade", "Habilidade única ou geral (opcional)");
    dica = `${p.hab} é sua habilidade inicial. Limite de Estresse: ${p.est} + ${g.est}. Escolha três especializações entre ${p.con}.`;
  }
  return `<div class="gcampos">${campos}</div><p class="gnota">${esc(dica)}</p>${c("manual", "Modo manual • permitir valores e treinos fora do padrão", null, "checkbox")}${g.manual ? '<p class="dica">Informe os valores finais e marque todos os treinos, inclusive os recebidos pelo personagem.</p>' : ""}`;
}
const nivelGuia = () => (guia.separar ? +guia.nivel : nivelOP(+guia.nex));
const anteGuia = () => ANTECEDENTES_DD.find((a) => a.n === guia.antecedente);
const somaGuia = (a) => a.reduce((s, v) => s + v, 0);
function aumentosGuia() {
  const a = anteGuia().at;
  return [
    ...a.flatMap((x) =>
      a.filter((y) => x !== y).map((y) => `+2 ${x}, +1 ${y}`),
    ),
    a.map((x) => "+1 " + x).join(", "),
  ];
}
function sugerirGuia() {
  const g = guia;
  if (g.modelo === "op")
    g.valores = { c: [2, 3, 1, 1, 2], e: [2, 1, 3, 2, 1], o: [1, 1, 2, 3, 2] }[
      g.classe
    ];
  if (g.modelo === "obl")
    g.valores = g.est === "Carne" ? [3, 2, 2, 1, 2] : [1, 2, 2, 3, 2];
  if (g.modelo === "dnd") {
    const ordem = [
      ...new Set([
        ...CLASSES_DD[g.dd].at,
        "Constituição",
        "Destreza",
        ...g.f.attrs.map((x) => x.n),
      ]),
    ];
    const v =
      g.metodo === "4d6 sem o menor"
        ? [...g.rolados].sort((a, b) => b - a)
        : [15, 14, 13, 12, 10, 8];
    g.valores = g.f.attrs.map((x) => v[ordem.indexOf(x.n)]);
  }
  g.regioes = [];
  desenharGuia();
}
function regraGuia() {
  const { modelo: m, valores: v, manual, metodo, rolados } = guia;
  if (manual || !["op", "obl", "dnd"].includes(m))
    return ["Valores livres conforme sua mesa.", true, manual ? 0 : -999, 999];
  if (m === "dnd") {
    if (metodo === "Compra de pontos") {
      const saldo =
        27 - somaGuia(v.map((n) => [0, 1, 2, 3, 4, 5, 7, 9][n - 8] ?? 99));
      return [
        saldo + " de 27 pontos restantes. Valores de 14 e 15 custam 7 e 9.",
        saldo >= 0,
        8,
        15,
      ];
    }
    const lista =
      metodo === "Conjunto padrão" ? [15, 14, 13, 12, 10, 8] : rolados;
    return [
      "Use cada valor uma vez: " + lista.join(" · ") + ".",
      String([...v].sort()) === String([...lista].sort()),
      3,
      18,
    ];
  }
  const op = m === "op",
    saldo = (op ? 9 : 10) - somaGuia(v),
    zeros = v.filter((x) => x === 0).length;
  return [
    saldo +
      " pontos restantes. " +
      (op
        ? "Comece com 1 em cada atributo e distribua 4. Só um pode cair a 0. Máximo inicial de 3."
        : "Distribua 10 pontos entre os cinco atributos."),
    saldo === 0 && (!op || zeros <= 1),
    0,
    op ? 3 : 10,
  ];
}
function atributosGuia() {
  const g = guia,
    [txt, , min, max] = regraGuia(),
    dd = g.modelo === "dnd" && !g.manual;
  return (
    (dd
      ? campoGuia("metodo", "Método", [
          "Conjunto padrão",
          "Compra de pontos",
          "4d6 sem o menor",
        ]) +
        campoGuia("aumento", "Aumento de " + g.antecedente, [
          ["", "Escolher depois"],
          ...aumentosGuia(),
        ]) +
        '<p class="dica">Defina os valores base. O aumento de antecedente será aplicado ao confirmar o ramo na roda de classes.</p>'
      : "") +
    (g.passo === 2 && !g.manual
      ? '<button type="button" data-passo="sugerir">Usar distribuição sugerida</button>'
      : "") +
    `<p class="gnota" id="saldoGuia" aria-live="polite">${txt}</p><div class="gatrib">${g.f.attrs.map((a, i) => `<div><label for="ga${i}">${esc(a.n)}</label><div><button type="button" data-ajuste="-1" data-pos="${i}" aria-label="Diminuir ${esc(a.n)}">−</button><input id="ga${i}" data-valor="${i}" type="number" required min="${min}" max="${max}" value="${g.valores[i]}"><button type="button" data-ajuste="1" data-pos="${i}" aria-label="Aumentar ${esc(a.n)}">+</button></div></div>`).join("")}</div>` +
    (dd && g.metodo !== "Compra de pontos"
      ? "<p class='dica'>Troque os valores entre os campos para reorganizá-los.</p>"
      : "")
  );
}
function treinosGuia() {
  const g = guia,
    todos = g.f.skills.map((x) => x.n);
  let fixos = [],
    lista = todos,
    q = 0,
    papel = [];
  if (g.modelo === "op") {
    fixos = [
      ...new Set([
        ...origensGuia[g.origem],
        ...(g.classe === "c"
          ? [g.ataque, g.resistencia]
          : g.classe === "o"
            ? ["Ocultismo", "Vontade"]
            : []),
      ]),
    ];
    q = { c: 5, e: 9, o: 7 }[g.classe] + g.valores[2] - fixos.length;
  } else if (g.modelo === "dnd") {
    const K = CLASSES_DD[g.dd];
    fixos = anteGuia().per;
    q = K.pq;
    if (K.pl !== "*") lista = K.pl.split(",");
  } else {
    papel = PAPEIS[g.papel].con.split(/, | e /);
    q = 3 + Math.floor(g.valores[4] / 2);
  }
  if (g.manual) return { fixos: [], lista: todos, q: null, papel: [] };
  return { fixos, lista: lista.filter((x) => !fixos.includes(x)), q, papel };
}
function recursosGuia() {
  const g = guia,
    v = g.valores;
  if (g.modelo === "op") {
    const n = nivelGuia(),
      out = {};
    for (const k of ["PV", "PE", "SAN", "PD"]) {
      const [ini, mais] = GANHOS_OP[g.classe][k],
        at = k === "PV" ? v[4] : k === "SAN" ? 0 : v[3];
      let total = ini + at + (n - 1) * (mais + at);
      if (
        (k === "PV" && g.origem === "Desgarrado") ||
        (k === "SAN" && g.origem === "Vítima")
      )
        total += n;
      if (k === "PE" && g.origem === "Universitário") total += Math.ceil(n / 2);
      if (k === "SAN" && g.origem === "Cultista Arrependido")
        total -= Math.ceil(ini / 2);
      out[k] = total;
    }
    return out;
  }
  if (g.modelo === "dnd") {
    const d = CLASSES_DD[g.dd].d,
      con = Math.floor((v[2] - 10) / 2);
    return {
      PV:
        Math.max(1, d + con) +
        (g.nivel - 1) * Math.max(1, d / 2 + 1 + con) +
        (g.especie === "Anão" ? +g.nivel : 0),
    };
  }
  return { Estresse: PAPEIS[g.papel].est + v[g.est === "Carne" ? 0 : 3] };
}
function revisaoGuia() {
  const g = guia,
    { fixos, lista, q, papel } = treinosGuia(),
    r = recursosGuia(),
    obl = g.modelo === "obl",
    op = g.modelo === "op";
  g.treino = g.treino.filter((x) => lista.includes(x));
  let campos = "";
  if (obl) {
    if (!g.regioes.length)
      g.regioes = Array.from(
        { length: 5 },
        (_, i) => Math.floor(r.Estresse / 5) + (i < r.Estresse % 5 ? 1 : 0),
      );
    campos = `<p class="gnota">${g.f.defs.map((d) => d.n + " " + aspectoGuia(d)).join(" · ")} · Espaços ${5 + g.valores[g.inv === "Carne" ? 0 : 1]}</p><p>Distribua ${r.Estresse} de Estresse. Cada região precisa de pelo menos 1.</p><div class="gcampos">${g.regioes.map((x, i) => `<label>${g.f.bars[i].n}<input type="number" min="1" required data-regiao="${i}" value="${x}"></label>`).join("")}</div><p id="greg"></p>`;
  } else {
    campos =
      '<div class="gcampos">' +
      (op ? (g.pd ? ["PV", "PD"] : ["PV", "PE", "SAN"]) : ["PV"])
        .map(
          (k) =>
            `<label>${op ? BARRA_OP[k][0] : "Pontos de Vida"}<input type="number" min="0" max="9999" required data-recurso="${k}" value="${g.extras[k] ?? r[k]}" ${g.manual ? "" : "readonly"}></label>`,
        )
        .join("") +
      "</div>";
  }
  return `<h3>${esc(g.nome)} · ${esc(g.f.modelo)}</h3>${campos}
 <p class="gnota">${op ? "Valores iniciais pela classe e progressão. Confirme os poderes, rituais e avanços na árvore de habilidades." : obl ? "Conhecimentos especializados recebem +2. Selecione pelo menos três do papel, indicados por ★." : "PV com valor fixo por nível. Na roda de classes, confirme antecedente, espécie e níveis para aplicar aumentos, talentos e habilidades."}</p>
 <h3>${obl ? "Conhecimentos" : "Perícias treinadas"}</h3>
 ${fixos.length ? "<p>Incluídas: " + esc(fixos.join(", ")) + ".</p>" : ""}
 <p id="gconta" aria-live="polite"></p><div class="gper">${lista.map((x) => `<label><input type="checkbox" data-treino="${esc(x)}" ${g.treino.includes(x) ? "checked" : ""}>${papel.includes(x) ? "★ " : ""}${esc(x)}</label>`).join("")}</div>`;
}
function resumoGuia() {
  const g = guia,
    { q, papel } = treinosGuia();
  const falta = q - g.treino.length;
  document.getElementById("gconta").textContent =
    q === null
      ? "Escolha livre"
      : `${g.treino.length} de ${q} escolhidas · ${falta < 0 ? "remova " + -falta : "faltam " + falta}`;
  if (g.modelo === "obl") {
    const saldo = recursosGuia().Estresse - somaGuia(g.regioes);
    document.getElementById("greg").textContent =
      saldo + " de Estresse restantes";
    if (!g.manual && saldo) return "Distribua exatamente o limite de Estresse.";
    if (papel.length && g.treino.filter((x) => papel.includes(x)).length < 3)
      return "Escolha pelo menos três conhecimentos com ★.";
  }
  if (q !== null && falta)
    return (
      "Escolha exatamente " + q + " especializações ou perícias adicionais."
    );
}
function aspectoGuia(d) {
  return Math.floor(
    somaGuia(
      d.de.map((n) => guia.valores[guia.f.attrs.findIndex((a) => a.n === n)]),
    ) / 2,
  );
}
function desenharGuia() {
  const g = guia,
    i = g.passo,
    etapas = etapasGuia(),
    fim = i === etapas.length - 1;
  const conteudo = !i
    ? identidadeGuia()
    : etapas.length === 2
      ? '<div class="gcampos">' +
        g.f.ident.map((x, j) => campoGuia("id" + j, esc(x.n))).join("") +
        "</div>" +
        atributosGuia()
      : i === 1
        ? conceitoGuia()
        : i === 2
          ? atributosGuia()
          : revisaoGuia();
  const html = `<div id="guia"><div class="row"><h2 class="grow">Criar personagem</h2><span>Etapa ${i + 1} de ${etapas.length}</span></div>
 <div class="gpassos">${etapas.map((x, j) => `<span class="${j <= i ? "feito" : ""}" ${j === i ? 'aria-current="step"' : ""}>${x}</span>`).join("")}</div>
 ${conteudo}<p role="alert" id="gerro"></p><div class="row gfim">${i ? '<button type="button" data-passo="voltar">← Voltar</button>' : ""}${bt(fim ? "of-criar" : "of-atributos", fim ? "Criar personagem" : "Continuar para " + etapas[i + 1] + " →", "", "on")}</div></div>`;
  modal(html);
  const form = janela.querySelector("form");
  const cancelar = form.querySelector("p:last-child > button");
  cancelar.type = "button";
  cancelar.onclick = () => janela.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    passoGuia();
  };
  janela.scrollTop = 0;
  if (!i) document.getElementById("guiaN").focus();
  if (i === 3) resumoGuia();
}
function passoGuia() {
  const g = guia;
  if (
    !janela.querySelector("#guia") ||
    !janela.querySelector("form").reportValidity()
  )
    return;
  const erro = (t) => (document.getElementById("gerro").textContent = t);
  if (g.carregando) return erro("Aguarde a leitura do retrato.");
  if (!g.passo) {
    if (!g.nome.trim()) return erro("Informe o nome do personagem.");
    if (!g.f) iniciarModelo();
  }
  if (g.passo === 2 && !regraGuia()[1])
    return erro("Revise a distribuição de atributos antes de continuar.");
  if (g.passo === 3) {
    const msg = resumoGuia();
    if (msg) return erro(msg);
  }
  if (g.passo === etapasGuia().length - 1) return concluirGuia();
  g.passo++;
  desenharGuia();
}
function concluirGuia() {
  const g = guia,
    f = g.f;
  f.nome = g.nome.trim();
  if (g.foto) f.foto = g.foto;
  f.attrs.forEach((x, i) => (x.v = g.valores[i]));
  f.ident.forEach((x, i) => (x.t = g["id" + i]));
  if (g.modelo === "op") {
    f.ident = ident("Origem", "Classe", "Trilha", "Patente");
    [
      g.origem,
      CLASSES_OP[g.classe].n,
      nivelGuia() >= 2 ? g.trilha : "",
      g.patente,
    ].forEach((v, i) => (f.ident[i].t = v));
    f.nivel = g.separar
      ? { n: "Nível", v: String(g.nivel) }
      : { n: "NEX", v: g.nex + "%" };
    f.op = g.separar ? { nex: +g.exposicao } : {};
    f.ident.push({ n: "Proficiências", t: profGuia[g.classe] });
    f.defs[0].v = 10 + g.valores[0] + (g.origem === "Policial" ? 2 : 0);
    const r = recursosGuia(),
      total = (k) => g.extras[k] ?? r[k];
    f.bars = ["PV", g.pd ? "PD" : "PE", "SAN"].map((k) =>
      barra(BARRA_OP[k][0], total(k), BARRA_OP[k][1]),
    );
    if (g.pd) {
      f.bars[2].oc = true;
      f.op.pd = {
        n: BARRA_OP.PE[0],
        c: BARRA_OP.PE[1],
        v: r.PE,
        m: r.PE,
        ref: r.PE,
        san: r.SAN,
        pdm: total("PD"),
      };
    }
    f.op.ex = {};
    for (const k of Object.keys(r)) {
      const [ini, mais] = GANHOS_OP[g.classe][k],
        at = k === "PV" ? g.valores[4] : k === "SAN" ? 0 : g.valores[3];
      f.op.ex[k] = total(k) - ini - at - (nivelGuia() - 1) * (mais + at);
    }
  } else if (g.modelo === "dnd") {
    const K = CLASSES_DD[g.dd],
      mod = (i) => Math.floor((g.valores[i] - 10) / 2),
      bp = profDD(+g.nivel);
    f.nivel.v = String(g.nivel);
    [K.n, +g.nivel >= 3 ? g.sub || "" : "", g.especie, g.antecedente].forEach(
      (v, i) => (f.ident[i].t = v),
    );
    if (g.alinhamento) f.ident.push({ n: "Alinhamento", t: g.alinhamento });
    const pv = g.extras.PV ?? recursosGuia().PV;
    f.bars[0].v = f.bars[0].m = pv;
    f.bars[1].v = f.bars[1].m = +g.nivel;
    f.defs[0].v = 10 + mod(1);
    f.defs[1].v = bp;
    f.defs[3].v =
      10 +
      mod(4) +
      ([...treinosGuia().fixos, ...g.treino].includes("Percepção") ? bp : 0);
    const preparar = (id, r) => (f.skt.nos.find((n) => n.dd === id).ed = { r });
    preparar("ant", {
      ant: [g.antecedente],
      atr: g.aumento ? [g.aumento] : [],
    });
    preparar("esp", { esp: [g.especie] });
    preparar(g.dd + "1", { cl: g.treino });
    if (g.sub && +g.nivel >= 3) preparar(g.dd + "3", { sub: [g.sub] });
  } else if (g.modelo === "obl") {
    Object.assign(f.obl, {
      papel: g.papel,
      motiv: g.motiv,
      est: g.est,
      inv: g.inv,
    });
    f.habs[0].n = PAPEIS[g.papel].hab;
    if (g.habilidade) f.habs[1].n = g.habilidade;
    g.regioes.forEach((n, i) => (f.bars[i].m = n));
    if (g.manual) f.obl.mais = somaGuia(g.regioes) - recursosGuia().Estresse;
    f.defs.forEach((d) => (d.v = aspectoGuia(d)));
    for (const b of f.bars)
      if (b.asp) b.v = b.m = f.defs.find((d) => d.n === b.asp).v;
  }
  if (g.passo === 3) {
    const escolhidas = [...treinosGuia().fixos, ...g.treino];
    for (const s of f.skills)
      if (escolhidas.includes(s.n)) {
        if (g.modelo === "obl") s.e = true;
        else s.b = g.modelo === "op" ? 5 : profDD(+g.nivel);
      }
  }
  if (g.idade) f.ident.push({ n: "Idade", t: g.idade });
  if (g.local) f.ident.push({ n: "Local de nascimento", t: g.local });
  DB.fichas.push(f);
  janela.close();
  if (g.c) {
    const anterior = S;
    try { S = f; recalcular(); } finally { S = anterior; }
    entrarFicha(g.c, f.id);
    campAba = "personagens";
    save();
    return campanhas();
  }
  abrir(f);
}
janela.addEventListener("input", (e) => {
  const el = e.target,
    g = guia;
  if (!el.closest("#guia")) return;
  const { guia: k, valor, regiao, recurso, treino } = el.dataset;
  document.getElementById("gerro").textContent = "";
  if (k) {
    g[k] = el.type === "checkbox" ? el.checked : el.value;
    if (k === "modelo") g.f = null;
    if (k === "classe") g.trilha = "";
    if (k === "dd") g.sub = "";
    if (k === "antecedente") g.aumento = "";
    if (k === "metodo") {
      if (g.metodo === "4d6 sem o menor")
        g.rolados ??= Array.from({ length: 6 }, () =>
          somaGuia(
            Array.from({ length: 4 }, () => rnd(6))
              .sort()
              .slice(1),
          ),
        );
      g.valores =
        g.metodo === "Compra de pontos"
          ? Array(6).fill(8)
          : g.metodo === "Conjunto padrão"
            ? [15, 14, 13, 12, 10, 8]
            : [...g.rolados];
    }
    if (["papel", "est", "manual"].includes(k)) g.regioes = [];
    if (
      ["classe", "origem", "dd", "antecedente", "manual", "papel"].includes(k)
    )
      g.treino = [];
    if (k === "manual") g.extras = {};
    if (
      [
        "manual",
        "modelo",
        "classe",
        "origem",
        "dd",
        "especie",
        "antecedente",
        "papel",
        "est",
        "separar",
        "nivel",
        "nex",
        "metodo",
      ].includes(k)
    ) {
      const pos = janela.scrollTop;
      desenharGuia();
      janela.scrollTop = pos;
      document.getElementById(el.id)?.focus({ preventScroll: true });
    }
  }
  if (valor !== undefined) {
    g.valores[valor] = +el.value;
    g.regioes = [];
    document.getElementById("saldoGuia").textContent = regraGuia()[0];
  }
  if (regiao !== undefined) g.regioes[regiao] = +el.value;
  if (recurso) g.extras[recurso] = +el.value;
  if (treino)
    g.treino = Array.from(
      janela.querySelectorAll("[data-treino]:checked"),
      (x) => x.dataset.treino,
    );
  if (treino || regiao !== undefined) resumoGuia();
});
janela.addEventListener("change", async (e) => {
  if (e.target.id !== "guiaFoto" || !e.target.files[0]) return;
  const g = guia;
  g.carregando = true;
  try {
    g.foto = await foto(e.target.files[0]);
    if (g === guia && janela.open && janela.querySelector("#guia"))
      desenharGuia();
  } catch {
    say("Não consegui ler a imagem.");
  } finally {
    g.carregando = false;
  }
});
janela.addEventListener("click", (e) => {
  const b = e.target.closest("#guia button");
  if (!b) return;
  if (b.dataset.passo === "sugerir") return sugerirGuia();
  if (b.dataset.passo === "voltar") {
    guia.passo--;
    desenharGuia();
  }
  if (b.dataset.passo === "remover") {
    guia.foto = "";
    desenharGuia();
  }
  if (b.dataset.ajuste) {
    const input = document.getElementById("ga" + b.dataset.pos);
    if (+b.dataset.ajuste > 0) input.stepUp();
    else input.stepDown();
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
});
