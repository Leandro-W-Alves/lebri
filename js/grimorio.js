const camposArcanos = (op) => ({
  nome: "Nome",
  tipo: op ? "Elemento" : "Escola",
  circulo: "Círculo",
  livro: "Livro ou fonte",
  pagina: "Página",
  tempo: op ? "Execução" : "Tempo de conjuração",
  alcance: "Alcance",
  duracao: "Duração",
  alvo: "Alvo, área ou efeito",
  resistencia: "Resistência",
  ...(!op && { componentes: "Componentes", classes: "Classes" }),
  dano: "Dano ou cura",
  descricao: "Descrição",
  ...(op
    ? {
        discente: "Discente · PE, requisitos e efeito",
        verdadeiro: "Verdadeiro · PE, requisitos e efeito",
        evolucoes: "Evoluções · custos, requisitos e efeitos",
      }
    : {
        superior: "Aprimoramento do truque ou do círculo",
        estatisticas: "Bloco de estatísticas",
      }),
});
function limparGrimorio(d, estrutura) {
  const dados = ["op", "dnd"].includes(d.sistemaArcano)
    ? { sistemaArcano: d.sistemaArcano }
    : {};
  for (const k of ["rituais", "magias"]) {
    if (estrutura || !Array.isArray(d[k])) continue;
    const campos = Object.keys(camposArcanos(k === "rituais"));
    dados[k] = d[k]
      .slice(0, 600)
      .map((x) => ({
        ...(x?.revisado === true && { revisado: true }),
        ...Object.fromEntries(
          campos.map((c) => [c, txt(x?.[c], textoArcano(c) ? 16000 : 200)]),
        ),
      }))
      .filter((x) => x.nome);
  }
  return dados;
}
const selecaoArcana = new WeakMap();
function tituloCirculo(x) {
  if (x.circulo === "manifestacao") return "Manifestação · Comunidade";
  return String(x.circulo) === "0" ? "Truque" : esc(x.circulo) + "º círculo";
}
const fonteArcana = (op) =>
  op ? "Ordem Paranormal RPG v1.3" : "D&D · Livro do Jogador 2024";
// Fichas anteriores ao catálogo detalhado podem ter anotações próprias.
function entradaArcana(x, op) {
  if (!x || x.revisado || x.livro !== fonteArcana(op)) return x;
  const original = catalogoArcano[op ? "op" : "dd"].find(
    (v) => v.nome === x.nome && String(v.pagina) === String(x.pagina),
  );
  if (!original) return x;
  const item = { ...x };
  for (const [campo, valor] of Object.entries(original)) {
    if ((textoArcano(campo) || campo === "classes") && !item[campo])
      item[campo] = valor;
  }
  return item;
}
function grimorio(k) {
  const op = k === "rituais",
    lista = S[k] || [],
    i = selecaoArcana.get(S) ?? 0,
    x = entradaArcana(lista[i] || lista[0], op);
  const botao = (a, t, cls = "") =>
    `<button type="button" data-arcano="${a}" class="${cls}">${t}</button>`;
  const cab = `<div class="row"><h2 class="grow">${op ? "Rituais" : "Magias"} · ${lista.length}</h2>${botao("biblioteca", "＋ Biblioteca", "on")}${botao("novo", op ? "Criar ritual" : "Criar magia")}</div>`;
  if (!x)
    return (
      cab + '<p class="info">Escolha uma opção da biblioteca ou crie a sua.</p>'
    );
  const itens = lista
    .map((v, j) => [v, j])
    .sort(([a], [b]) => a.nome.localeCompare(b.nome, "pt-BR"));
  return (
    cab +
    `<div class="grimorio"><div class="indiceArcano">${itens.map(([v, j]) => botao(j, esc(v.nome) + "<small>" + tituloCirculo(v) + "</small>", (v === x ? "on " : "") + (op ? Object.keys(elementosOrdem).find(k=>elementosOrdem[k]===v.tipo)||"" : ""))).join("")}</div>
 <article><div class="row"><h3 class="grow">${esc(x.nome)}</h3>${botao("editar", "Editar")}${botao("remover", "Remover")}</div>
 <div class="selos">${[
   esc(x.tipo),
   tituloCirculo(x),
   esc(x.livro || "Autoral") + (x.pagina ? " · p. " + esc(x.pagina) : ""),
 ]
   .filter(Boolean)
   .map((t) => "<span>" + t + "</span>")
   .join("")}</div>
 <dl>${Object.entries(camposArcanos(op))
   .slice(5)
   .filter(([c]) => x[c])
   .map(
     ([c, t]) =>
       `<div class="${textoArcano(c) ? "extenso" : ""}"><dt>${t}</dt><dd>${esc(x[c])}</dd></div>`,
   )
   .join("")}</dl></article></div>`
  );
}
function textoArcano(c) {
  return [
    "descricao",
    "discente",
    "evolucoes",
    "verdadeiro",
    "superior",
    "estatisticas",
  ].includes(c);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-arcano]");
  if (!b) return;
  const k = b.closest("[data-id]").dataset.id,
    op = k === "rituais",
    a = b.dataset.arcano;
  const lista = S[k] || [],
    i = selecaoArcana.get(S) ?? 0;
  function atualizar(j) {
    selecaoArcana.set(S, j);
    S[k] = lista;
    save();
    render();
  }
  if (/^\d+$/.test(a)) {
    selecaoArcana.set(S, +a);
    render();
    return;
  }
  const d = document.createElement("dialog");
  d.className = "painelArcano";
  document.body.append(d);
  d.onclose = () => d.remove();
  function abrir(html) {
    d.innerHTML =
      html + '<button type="button" class="voltarArcano">Cancelar</button>';
    d.querySelector(".voltarArcano").onclick = () => d.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  if (a === "remover") {
    abrir(
      `<h2>Remover ${esc(lista[i].nome)}?</h2><button class="on">Remover da ficha</button>`,
    );
    d.querySelector(".on").onclick = () => {
      lista.splice(i, 1);
      d.close();
      atualizar(0);
    };
    return;
  }
  function editar(x = {}) {
    const manifestacao = op && x.circulo === "manifestacao";
    abrir(
      `<h2>${a === "editar" ? "Editar" : "Adicionar"} ${manifestacao ? "manifestação · Comunidade" : op ? "ritual" : "magia"}</h2><form class="camposArcanos">${Object.entries(
        camposArcanos(op),
      )
        .filter(([c]) =>
          manifestacao
            ? !["discente", "verdadeiro"].includes(c)
            : c !== "evolucoes",
        )
        .map(([c, t]) => {
          if (manifestacao && c === "circulo")
            return '<input type="hidden" name="circulo" value="manifestacao">';
          const v = esc(x[c] ?? "");
          return `<label class="${textoArcano(c) ? "extenso" : ""}">${t}${
            c === "circulo"
              ? `<select name="circulo">${Array.from(
                  { length: op ? 4 : 10 },
                  (_, j) => j + Number(op),
                )
                  .map(
                    (n) =>
                      `<option value="${n}" ${String(x.circulo) === String(n) ? "selected" : ""}>${tituloCirculo({ circulo: n })}</option>`,
                  )
                  .join("")}</select>`
              : textoArcano(c)
                ? `<textarea maxlength="16000" rows="3" name="${c}">${v}</textarea>`
                : `<input name="${c}" maxlength="200" value="${v}" ${c === "nome" ? "required" : ""}>`
          }</label>`;
        })
        .join("")}<button class="on extenso">Salvar na ficha</button></form>`,
    );
    d.querySelector("form").onsubmit = (ev) => {
      ev.preventDefault();
      const obj = Object.fromEntries(new FormData(ev.target));
      obj.nome = obj.nome.trim();
      if (!obj.nome) return ev.target.elements.nome.focus();
      const j = a === "editar" ? i : lista.length;
      lista[j] = { ...obj, revisado: true };
      d.close();
      atualizar(j);
    };
  }
  if (a !== "biblioteca")
    return editar(a === "editar" ? entradaArcana(lista[i], op) : {});
  const livros = fonteArcana(op);
  const dados = op
    ? [...catalogoArcano.op, ...suplementosOrdem].sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR"),
      )
    : catalogoArcano.dd;
  const fontes = [...new Set(dados.map((x) => x.livro || livros))];
  const filtros = op
    ? `<div class="row"><select class="grow" aria-label="Categoria"><option value="rituais">Todos os rituais</option><option value="oficial">Rituais oficiais</option><option value="comunidade">Rituais da comunidade</option><option value="manifestacao">Manifestações da comunidade</option></select><select class="grow" aria-label="Livro"><option value="">Todos os livros</option>${fontes.map((f) => `<option>${esc(f)}</option>`).join("")}</select></div>`
    : `<p>${livros}</p>`;
  const tipos = [...new Set(dados.flatMap((x) => x.tipo.split(" / ")))].sort();
  abrir(
    `<h2>Biblioteca de ${k}</h2>${filtros}<div class="row"><input type="search" class="grow" placeholder="Pesquisar por nome"><select aria-label="Tipo"><option value="">${op ? "Todos os elementos" : "Todas as escolas"}</option>${tipos.map((t) => "<option>" + esc(t) + "</option>").join("")}</select><select aria-label="Círculo"><option value="">Todos os círculos</option>${Array.from(
      { length: op ? 4 : 10 },
      (_, j) => j + Number(op),
    )
      .map(
        (n) => `<option value="${n}">${tituloCirculo({ circulo: n })}</option>`,
      )
      .join("")}</select></div><div class="indiceArcano"></div>`,
  );
  const q = d.querySelector("input"),
    t = d.querySelector('[aria-label="Tipo"]'),
    c = d.querySelector('[aria-label="Círculo"]'),
    categoria = d.querySelector('[aria-label="Categoria"]'),
    livro = d.querySelector('[aria-label="Livro"]'),
    alvo = d.querySelector(".indiceArcano");
  function pesquisar() {
    const modo = categoria?.value,
      manifestacao = modo === "manifestacao";
    if (op) {
      c.disabled = manifestacao;
      if (manifestacao) c.value = "";
      for (const option of livro.options) {
        option.disabled =
          !!option.value &&
          modo !== "rituais" &&
          option.value.includes("Comunidade") !== (modo !== "oficial");
      }
      if (livro.selectedOptions[0]?.disabled) livro.value = "";
    }
    alvo.innerHTML =
      dados
        .map((v, j) =>
          (!op ||
            ((v.circulo === "manifestacao") === manifestacao &&
              (modo === "rituais" ||
                Boolean(v.livro?.includes("Comunidade")) ===
                  (modo !== "oficial")) &&
              (!livro.value || livro.value === (v.livro || livros)))) &&
          semAc(v.nome).includes(semAc(q.value)) &&
          v.tipo.includes(t.value) &&
          (!c.value || String(v.circulo) === c.value)
            ? `<button data-item="${j}">${esc(v.nome)}<small>${esc(v.tipo)} · ${tituloCirculo(v)} · p. ${v.pagina}</small>${op ? `<small>${esc(v.livro || livros)}</small>` : ""}</button>`
            : "",
        )
        .join("") || "Nenhum resultado.";
    alvo.scrollTop = 0;
  }
  d.oninput = pesquisar;
  pesquisar();
  q.focus();
  alvo.onclick = (ev) => {
    const el = ev.target.closest("[data-item]");
    if (el) {
      d.oninput = null;
      editar({ livro: livros, ...dados[el.dataset.item] });
    }
  };
});
