const livrosBest = {
  op: "Ordem Paranormal RPG",
  sah: "Sobrevivendo ao Horror",
  dd: "D&D • Livro do Jogador 2024",
};
const sistemaBest = (x) => MODELOS_CRI[x.k === "dd" ? "c_dnd" : "c_op"].nome;
const fonteBest = (x) => livrosBest[x.k] + " · p. " + x.p;
function fichaBest(x) {
  const dd = x.k === "dd",
    f = (dd ? MODELOS_CRI.c_dnd : MODELOS_CRI.c_op).dados(),
    t = x.t;
  const campo = (nome, v) => {
    const c = f.ident.find((a) => a.n === nome);
    if (c && v) c.t = v;
  };
  f.nome = x.n;
  f.modelo = sistemaBest(x);
  f.nivel.v = x.v;
  f.attrs.forEach((a, i) => (a.v = Number(x.attrs[i])));
  f.bars[0].v = f.bars[0].m = +x.pv;
  f.defs[0].v = +x.def;
  campo("Tamanho", x.tam);
  campo("Deslocamento", x.des);
  campo(
    "Tipo",
    dd || ["Pessoa", "Animal"].includes(x.tipo) ? x.tipo : "Criatura",
  );
  f.ident.push({ n: "Fonte", t: fonteBest(x) });
  f.habs = [];
  f.armas = [];
  f.transf = [];
  f.passivas = [];
  if (dd) {
    campo("Tendência", t.match(/, (.*?) CA /)?.[1]);
    campo("Dados de Vida", t.match(/PV \d+ \(([^)]*d\d+[^)]*)\)/)?.[1]);
    f.defs[1].v = Number(t.match(/BP \+(\d+)/)?.[1] || 0);
    f.defs[2].v = Number(t.match(/Passiva (\d+)/)?.[1] || 0);
    f.defs[3].v = Number(t.match(/XP ([\d.]+)/)?.[1]?.replaceAll(".", "") || 0);
    for (const a of f.skills) {
      const i = f.attrs.findIndex((b) => b.n === a.a),
        mod = Math.floor((f.attrs[i].v - 10) / 2);
      const val = a.n.startsWith("Salvaguarda")
        ? t.match(
            new RegExp(
              ["For", "Des", "Con", "Int", "Sab", "Car"][i] +
                " \\d+ [+-]\\d+ ([+-]\\d+)",
            ),
          )?.[1]
        : t.match(new RegExp(a.n + " ([+-]\\d+)"))?.[1];
      if (val) a.b = Number(val) - mod;
    }
    for (const m of t.matchAll(
      /([\p{L} '-]+?)\s*\. Jogada de Ataque [^:]+: \+(\d+)[^.]*\. Dano: \d+ \(([\dd +\-]+)\)/gu,
    ))
      f.armas.push({
        n: m[1].trim().replace(/^Ações /, ""),
        b: +m[2],
        d: 0,
        dano: m[3].replaceAll(" ", ""),
        t: m[0],
      });
  } else {
    if (!["Pessoa", "Animal"].includes(x.tipo)) campo("Elemento", x.tipo);
    f.defs[1].v = Number(
      t.match(/Machucado (\d+)/)?.[1] ||
        t.match(/(\d+) machucado/)?.[1] ||
        Math.floor(+x.pv / 2),
    );
    const pres = t.match(/PRESENÇA PERTURBADORA (.*?) SENTIDOS/)?.[1];
    if (pres) {
      f.habs.push({ n: "Presença Perturbadora", t: pres });
      campo("Presença: DT", pres.match(/DT (\d+)/)?.[1]);
      campo("Presença: dano", pres.match(/\d+d\d+/)?.[0]);
      campo("NEX imune", pres.match(/\d+%/)?.[0]);
    }
    const testes = [
      ...(t.match(/SENTIDOS (.*?) PONTOS DE VIDA/)?.[1] || "").matchAll(
        /(\d+)?\s*d20(?:\s*([+-]\d+))?/g,
      ),
    ];
    if (testes.length === 5)
      f.skills.forEach((a, i) => {
        a.b = Number(testes[i][2] || 0);
        a.d = Number(testes[i][1] || 1) - f.attrs.find((b) => b.n === a.a).v;
      });
    for (const m of t.matchAll(
      /([A-ZÀ-Ú -]+) (Corpo a corpo|À distância)[^|]{0,45}?TESTE (\d*)\s*d20\s*([+-]\d+)? \| DANO ([\dd+\-]+)/gi,
    ))
      f.armas.push({
        n: m[1].replace(/^.*AGREDIR /i, "").trim(),
        d: Number(m[3] || 1),
        b: Number(m[4] || 0),
        dano: m[5],
        t: m[0],
      });
  }
  for (const m of t.matchAll(
    /(Resistências|Vulnerabilidades|Imunidades|Sentidos|Idiomas|Equipamento) (.+?)(?= (?:Resistências|Vulnerabilidades|Imunidades|Sentidos|Idiomas|Equipamento|ND |ATRIBUTOS|AGI |DESLOCAMENTO|DEFESA |PERÍCIAS|AÇÕES)|$)/gi,
  )) {
    if (!dd && m[1] === "SENTIDOS") {
      campo(
        "Sentidos",
        m[2]
          .split(/d20(?: *[+-]\d+)?/)
          .at(-1)
          .trim(),
      );
      continue;
    }
    campo(m[1][0] + m[1].slice(1).toLowerCase(), m[2]);
  }
  if (dd) {
    for (const m of t.matchAll(
      /(?:^| )((?:Ações(?: Bônus)?|Reações|Traços)) (.+?)(?= (?:Ações(?: Bônus)?|Reações|Traços) |$)/g,
    )) {
      (m[1] === "Traços"
        ? f.habs
        : m[1] === "Reações"
          ? f.passivas
          : f.transf
      ).push({ n: m[1], t: m[2] });
    }
  } else {
    for (const m of t.matchAll(
      /(PADRÃO|MOVIMENTO|REAÇÃO|LIVRE|COMPLETA) · ([A-ZÀ-Ú'-]+) (.+?)(?= (?:PADRÃO|MOVIMENTO|REAÇÃO|LIVRE|COMPLETA) ·| ENIGMA DE MEDO| SENTIDOS | VD \d+|$)/g,
    )) {
      (m[1] === "REAÇÃO" ? f.passivas : f.transf).push({
        n: m[2] + " · " + m[1],
        t: m[3],
      });
    }
  }

  f.aba = "desc";
  f.desc =
    fonteBest(x) +
    "\n\n" +
    t.replace(
      / (PRESENÇA PERTURBADORA|SENTIDOS|DEFESA |PONTOS DE VIDA|ATRIBUTOS|DESLOCAMENTO|AÇÕES|ENIGMA DE MEDO|(?:PADRÃO|MOVIMENTO|REAÇÃO|LIVRE|COMPLETA) ·|Ações|Traços|Reações|Perícias|Sentidos|Idiomas|Deslocamento|ND |CA |PV )/g,
      "\n\n$1",
    );
  return f;
}

let estadoBest = {};
function pessoalBest(pasta = "") {
  estadoBest = { pessoal: true, pasta };
}
function organizacaoBest() {
  return ((DB.colecoes ??= {}).criaturas ??= {
    pastas: [],
    locais: {},
    estrelas: [],
  });
}
function testesBest(x, linhas) {
  if (x.k === "dd") {
    const testes = [["Iniciativa", x.t.match(/Iniciativa ([+-]\d+)/)?.[1]]];
    for (const m of x.t.matchAll(
      /(For|Des|Con|Int|Sab|Car) \d+ [+-]\d+ ([+-]\d+)/g,
    ))
      testes.push(["Salvaguarda · " + m[1], m[2]]);
    return (
      linhas(testes) +
      esc(
        x.t.match(
          /Perícias (.*?)(?: Sentidos| Imunidades| Resistências| Idiomas| ND )/,
        )?.[1] || "",
      )
    );
  }
  const t = x.t.match(/SENTIDOS (.*?) PONTOS DE VIDA/)?.[1] || "";
  const dados = t.match(/(?:\d+ *)?d20(?: *[+-]\d+)?/g) || [];
  if (dados.length !== 5) return esc(t || "—");
  return linhas(
    ["Percepção", "Iniciativa", "Fortitude", "Reflexos", "Vontade"].map(
      (n, i) => [n, dados[i]],
    ),
  );
}

function bestiario() {
  const s = estadoBest,
    o = organizacaoBest(),
    p = s.pessoal;
  const lista = p
    ? DB.criaturas.map((c) => {
        const campo = (n) => c.ident.find((a) => a.n === n)?.t;
        return {
          n: c.nome || "Sem nome",
          v: c.nivel?.v,
          tipo: campo("Elemento") || campo("Tipo") || c.obl?.arq?.join?.(", "),
          tam: campo("Tamanho"),
          sistema: c.modelo || "Livre",
          fonte: campo("Fonte") || "Ficha pessoal",
          c,
        };
      })
    : compendioCriaturas.map((x, i) => ({
        ...x,
        i,
        sistema: sistemaBest(x),
        fonte: livrosBest[x.k],
      }));
  const filtro = (
    k,
    label,
    valores = [...new Set(lista.map((x) => x[k]).filter(Boolean))].sort(),
  ) => {
    if (!valores.includes(s[k])) s[k] = "";
    return `<select aria-label="${label}" data-filtro="${k}"><option value="">${label}</option>${valores.map((v) => `<option ${s[k] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`;
  };
  const pastas = (id) =>
    o.pastas
      .map(
        (a) =>
          `<option value="${esc(a.id)}" ${id === a.id ? "selected" : ""}>${esc(a.nome)}</option>`,
      )
      .join("");
  const root = document.getElementById("app");
  root.innerHTML = `<header><h1 class="grow">Bestiário</h1><label class="btn">Importar JSON<input type="file" id="impc" accept=".json" hidden></label><button data-a="nav" data-v="modeloscriatura">Modelos</button>${bt("b-nova", "+ Criar ficha", "", "on")}</header>
 <div class="bibliotecaBest"><aside><h2>Biblioteca</h2>${bt("b-catalogo", "Compêndio", "", "" + (p ? "" : "on"))}${bt("b-pessoal", "Minha coleção · " + DB.criaturas.length, "", p ? "on" : "")}
 ${p ? `<hr><select data-filtro="pasta" aria-label="Pasta"><option value="">Todas as pastas</option><option value="-" ${s.pasta === "-" ? "selected" : ""}>Sem pasta</option>${pastas(s.pasta)}</select>${bt("b-pasta", "+ Nova pasta")}${safeBestFolder() ? bt("b-removerp", "Remover pasta") : ""}${bt("b-star", "★ Favoritas", "", s.star ? "on" : "")}` : ""}</aside>
 <section><h2>${p ? "Minha coleção" : "Compêndio de ameaças e criaturas"}</h2>
 <div class="row"><input type="search" class="grow" placeholder="Buscar por nome…" aria-label="Buscar por nome" value="${esc(s.q || "")}">${filtro("sistema", "Todos os sistemas")}${filtro("tipo", "Tipos e elementos")}${filtro("tam", "Tamanhos")}${filtro("fonte", "Fontes")}${filtro("ordem", "Nome A–Z", ["Maior VD / ND", "Menor VD / ND", "Nome Z–A"])}${bt("b-reset", "Limpar")}</div>
 <p class="info" id="contBest"></p><div id="cardsBest"></div><div class="row" id="pagBest"></div></section></div>`;
  const nivel = (v) => {
    const [n, d = 1] = String(v).split("/");
    return Number(n) / d || 0;
  };
  function renderBest() {
    const dados = lista.filter(
      (x) =>
        semAc(x.n).includes(semAc(s.q || "")) &&
        ["tipo", "tam", "sistema", "fonte"].every(
          (k) => !s[k] || s[k] === x[k],
        ) &&
        (!p ||
          ((!s.star || o.estrelas.includes(x.c.id)) &&
            (!s.pasta || (o.locais[x.c.id] || "-") === s.pasta))),
    );
    dados.sort(
      (a, b) =>
        (s.ordem?.includes("VD")
          ? (nivel(a.v) - nivel(b.v)) * (s.ordem.startsWith("Maior") ? -1 : 1)
          : 0) ||
        a.n.localeCompare(b.n, "pt-BR") * (s.ordem === "Nome Z–A" ? -1 : 1),
    );
    const max = Math.max(1, Math.ceil(dados.length / 20)),
      pg = (s.pg = Math.min(max, s.pg || 1));
    root.querySelector("#contBest").textContent =
      `${dados.length} fichas · Página ${pg} de ${max}`;
    root.querySelector("#cardsBest").innerHTML =
      dados
        .slice((pg - 1) * 20, pg * 20)
        .map((x) => {
          const c = x.c,
            id = c?.id,
            nd = c?.nivel?.n || (x.k === "dd" ? "ND" : "VD");
          return `<article><button class="verBest" data-a="${p ? "b-abrir" : "b-ver"}" data-i="${esc(id ?? x.i)}"><span><small>${esc(x.sistema)}</small><b>${esc(nd)} ${esc(x.v || "—")}</b></span><strong>${esc(x.n)}</strong><span><em>${esc(x.tipo || "—")}</em>${esc(x.tam || "")}</span><small>${esc(x.fonte)}</small></button>
 ${p ? `<select aria-label="Mover ficha" data-mover="${esc(id)}"><option value="">Sem pasta</option>${pastas(o.locais[id])}</select><div class="row">${bt("b-fav", o.estrelas.includes(id) ? "★" : "☆", id)}${bt("link-extra", "Compartilhar", id)}${bt("b-dup", "Duplicar", id)}${bt("b-apagar", "Excluir", id)}</div>` : ""}</article>`;
        })
        .join("") || "<p>Nenhuma ficha encontrada.</p>";
    root.querySelector("#pagBest").innerHTML =
      (pg > 1 ? bt("b-pg", "← Anterior", pg - 1) : "") +
      (pg < max ? bt("b-pg", "Próxima →", pg + 1) : "");
  }
  root.querySelector(".bibliotecaBest").oninput = (e) => {
    const t = e.target;
    if (t.dataset.mover) {
      o.locais[t.dataset.mover] = t.value;
      save();
    } else if (t.dataset.filtro) s[t.dataset.filtro] = t.value;
    else if (t.type === "search") s.q = t.value;
    else return;
    s.pg = 1;
    if (t.dataset.filtro === "pasta") return bestiario();
    renderBest();
  };
  renderBest();
}
