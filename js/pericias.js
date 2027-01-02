// Os índices da ficha permanecem estáveis ao filtrar e ordenar a visualização.
const modosPericias = new WeakMap();
function opcoesPericias() {
  if (!modosPericias.has(S))
    modosPericias.set(S, { lista: false, busca: "", ocultar: false });
  return modosPericias.get(S);
}
const sinalPericia = (n) => (n > 0 ? "+" + n : String(n));
function regraPericia() {
  if (ehObl()) return "obl";
  if (S.sistemaArcano) return S.sistemaArcano;
  return fichaOP() ? "op" : fichaDD() ? "dnd" : "livre";
}
function dadosPericia(s, regra) {
  const obl = regra === "obl",
    dd = regra === "dnd",
    op = regra === "op";
  const arvore = (S.skt?.nos || [])
    .filter((n) => n.on)
    .flatMap((n) => n.ap || [])
    .filter((e) => e.alvo === s.n);
  const soma = (tp) =>
    arvore
      .filter((e) => e.tp === tp)
      .reduce((t, e) => t + Number(e.v || 0), 0) + bonusAtivo(tp, s.n);
  const classe = dd ? Number(S.dnd?.sk?.[perLivro(s.n)]) || 0 : 0;
  const treinoArvore = op
    ? arvore
        .filter((e) => e.tp === "skill" && e.tr)
        .reduce((t, e) => t + Number(e.v || 0), 0)
    : 0;
  const efeito = soma("skill") + classe - treinoArvore,
    extras = soma("skd");
  const base = (Number(s.b) || 0) - efeito,
    puro = base - (+s.adicional || 0);
  const passo = dd ? profDD(nivelFicha()) : op ? 5 : 2;
  const graus = op
    ? ["Destreinado", "Treinado", "Veterano", "Expert"]
    : dd && !classe
      ? ["Sem proficiência", "Proficiente", "Especialista"]
      : obl
        ? ["Comum", "Especializado"]
        : [];
  const grau = obl
    ? +!!s.e
    : op
      ? Math.max(0, Math.min(3, Math.floor(puro / 5)))
      : dd && !classe && [passo, 2 * passo].includes(puro)
        ? puro / passo
        : 0;
  const manual = obl ? base : base - grau * passo;
  const mod = (a) =>
    S.sis === "as"
      ? Math.floor(((+S.attrs.find((t) => t.n === a)?.v || 0) - 10) / 2)
      : 0;
  const total = manual + grau * passo + efeito + mod(s.a);
  const nivel = grau || Number(classe > 0);
  return {
    treinoArvore,
    graus,
    grau,
    manual,
    passo,
    efeito,
    extras,
    total,
    mod,
    classe,
    nivel,
  };
}
function itensPericias() {
  const modo = opcoesPericias(),
    regra = regraPericia();
  const itens = S.skills
    .map((s, i) => ({ s, i, ...dadosPericia(s, regra) }))
    .filter(
      ({ s, total }) =>
        semAc(s.n + " " + s.a).includes(semAc(modo.busca)) &&
        (!modo.ocultar || total !== 0 || s.d),
    );
  if (S.ordem === "az")
    itens.sort((a, b) => a.s.n.localeCompare(b.s.n, "pt-BR"));
  if (S.ordem === "bonus") itens.sort((a, b) => b.total - a.total);
  return (
    itens
      .map(({ s, i, total, nivel }) => {
        const nome = esc(s.n || "Sem nome"),
          rotulo = ehObl()
            ? s.e
              ? "Especializado"
              : "Comum"
            : (s.a || "—").slice(0, 3).toUpperCase();
        const titulo = ehObl() ? rotulo : s.a;
        return `<div class="perItem" data-grau="${nivel}">
 <button data-a="skill" data-i="${i}" title="Rolar ${nome}" aria-label="Rolar ${nome}, bônus ${sinalPericia(total)}"><strong>${icone("dado")}${sinalPericia(total)}</strong><span>${nome}</span><small title="${esc(titulo)}">${esc(rotulo)}${!ehObl() && s.d ? " · " + sinalPericia(+s.d) + "D" : ""}</small></button>
 <div><button data-per="consulta" data-i="${i}" title="Consultar ${nome}" aria-label="Consultar ${nome}">${icone("sistemas")}</button><button data-per="editar" data-i="${i}" title="Editar ${nome}" aria-label="Editar ${nome}">${icone("lapis")}</button></div></div>`;
      })
      .join("") || '<p class="info">Nenhum resultado.</p>'
  );
}
function blocoPericias(titulo) {
  const m = opcoesPericias(),
    obl = ehObl();
  const alternar = (acao, t, ativo) =>
    `<button data-per="${acao}" aria-pressed="${ativo}">${t}</button>`;
  return card(
    titulo,
    `<div class="painelPer">
 ${obl ? `<div class="row">${selDif()}${S.criatura ? "" : `<small title="3 do Papel + metade da Mente">Especializados: ${S.skills.filter((x) => x.e).length} de ${3 + Math.floor(valor("Mente") / 2)}</small>`}</div>` : ""}
 <div class="perBarra"><input type="search" placeholder="Buscar…" aria-label="Buscar em ${esc(titulo)}" value="${esc(m.busca)}"><select data-k="ordem" aria-label="Ordenar perícias">${Object.entries(
   { padrao: "Padrão", az: "A–Z", bonus: "Maior bônus" },
 )
   .map(
     ([v, t]) =>
       `<option value="${v}" ${S.ordem === v ? "selected" : ""}>${t}</option>`,
   )
   .join("")}</select></div>
 <div class="perBarra">${alternar("ocultar", "Ocultar sem bônus", m.ocultar)}<div>${alternar("grade", "Grade", !m.lista)}${alternar("lista", "Lista", m.lista)}</div></div>
 <div class="perItens ${m.lista ? "perLista" : ""}">${itensPericias()}</div>
 ${regraPericia() === "op" ? '<div class="perLegenda"><span data-grau="1">Treinado</span><span data-grau="2">Veterano</span><span data-grau="3">Expert</span></div>' : ""}
 <button class="ed" data-per="nova">＋ ${obl ? "Conhecimento" : "Perícia"}</button></div>`,
  );
}
document.addEventListener("input", (e) => {
  if (!e.target.matches(".painelPer input[type=search]")) return;
  opcoesPericias().busca = e.target.value;
  e.target.closest(".painelPer").querySelector(".perItens").innerHTML =
    itensPericias();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-per]");
  if (!b) return;
  const acao = b.dataset.per,
    m = opcoesPericias();
  if (["grade", "lista", "ocultar"].includes(acao)) {
    if (acao === "ocultar") m.ocultar = !m.ocultar;
    else m.lista = acao === "lista";
    const painel = b.closest(".painelPer");
    painel.querySelector(".perItens").classList.toggle("perLista", m.lista);
    painel.querySelector(".perItens").innerHTML = itensPericias();
    for (const [a, v] of Object.entries({
      ocultar: m.ocultar,
      grade: !m.lista,
      lista: m.lista,
    }))
      painel
        .querySelector('[data-per="' + a + '"]')
        .setAttribute("aria-pressed", v);
    return;
  }
  dialogoPericia(acao, +b.dataset.i);
});
function dialogoPericia(acao, i) {
  const nova = acao === "nova",
    consulta = acao === "consulta",
    regra = regraPericia(),
    obl = ehObl();
  const s = nova ? sk("", obl ? "" : S.attrs[0]?.n || "") : S.skills[i];
  const r = dadosPericia(s, regra),
    d = document.createElement("dialog");
  d.className = "perDialog";
  document.body.append(d);
  d.onclose = () => d.remove();
  const nome = esc(s.n),
    titulo = nova
      ? obl
        ? "Novo conhecimento"
        : "Nova perícia"
      : consulta
        ? nome
        : "Editar " + nome;
  const opcoes = (lista, v) =>
    lista
      .map(
        ([k, t]) =>
          `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(t)}</option>`,
      )
      .join("");
  const attrs = [...new Set([...S.attrs.map((a) => a.n), s.a].filter(Boolean))];
  const campo = (t, h) => `<label>${t}${h}</label>`;
  const numero = (n, v) =>
    `<input type="number" name="${n}" required value="${v}">`;
  const edicao =
    campo(
      "Nome",
      `<input name="nome" maxlength="60" required value="${nome}">`,
    ) +
    (obl
      ? ""
      : campo(
          "Atributo-base",
          `<select name="attr">${opcoes([["", "Sem atributo"], ...attrs.map((n) => [n, n])], s.a)}</select>`,
        )) +
    (r.graus.length
      ? campo(
          obl
            ? "Especialização"
            : regra === "op"
              ? "Grau de treinamento"
              : "Proficiência",
          `<select name="grau">${opcoes(
            r.graus
              .map((g, j) => [j, g + " (" + sinalPericia(j * r.passo) + ")"])
              .filter(
                ([j]) =>
                  j * r.passo >= Math.min(r.treinoArvore, r.grau * r.passo),
              ),
            r.grau,
          )}</select>`,
        )
      : "") +
    `<div class="perNumeros">${campo("Bônus adicional", numero("bonus", r.manual))}${obl ? "" : campo("Dados extras", numero("dados", (+s.d || 0) - r.extras))}</div>` +
    campo(
      "Descrição e regras personalizadas",
      `<textarea name="nota" rows="3" maxlength="4000" placeholder="Usos e regras da mesa…">${esc(s.nota || "")}</textarea>`,
    );
  d.innerHTML = `<form><h2>${titulo}</h2>${consulta ? "" : edicao}<div class="perSoma"></div>
 ${consulta ? `${referenciaPericia(regra, s.n)}<h3>Como testar</h3><p>${obl ? "Role 1d20 contra a dificuldade selecionada." : esc({ rk: "Use o maior resultado dos dados do atributo.", as: "Some o modificador do atributo e os bônus ao resultado do dado.", gather: "Some os dados do atributo e o bônus.", formula: S.formula }[S.sis] || "")} </p><h3>Descrição e regras</h3><p class="perNota">${esc(s.nota || "Use o lápis para adicionar uma descrição.")}</p>` : ""}
 <footer>${!nova && !consulta && !S.jogo ? '<button type="button" class="perExcluir">Excluir</button>' : ""}<button type="button" class="perFechar">${consulta ? "Fechar" : "Cancelar"}</button><button class="on">${consulta ? "Rolar " + nome : "Salvar"}</button></footer></form>`;
  const form = d.querySelector("form"),
    f = form.elements;
  function resumo() {
    const grau = +(f.grau?.value ?? r.grau),
      attr = f.attr?.value ?? s.a,
      manual = +(f.bonus?.value ?? r.manual);
    const bonus = manual + grau * r.passo + r.efeito;
    const linha = (k, v) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`;
    d.querySelector(".perSoma").innerHTML =
      (obl ? "" : linha("Atributo-base", attr || "—")) +
      (S.sis === "as" ? linha("Modificador", sinalPericia(r.mod(attr))) : "") +
      (r.graus.length
        ? linha(r.graus[grau], sinalPericia(grau * r.passo))
        : "") +
      (r.treinoArvore
        ? linha("Incluído pela árvore", sinalPericia(r.treinoArvore))
        : "") +
      linha("Adicional", sinalPericia(manual)) +
      linha(
        r.classe ? "Classe e efeitos ativos" : "Outros efeitos ativos",
        sinalPericia(r.efeito),
      ) +
      (obl
        ? ""
        : linha(
            "Dados extras",
            sinalPericia(
              +(f.dados?.value ?? (+s.d || 0) - r.extras) + r.extras,
            ),
          )) +
      linha("Bônus total", sinalPericia(bonus + r.mod(attr)));
    return { grau, attr, manual, bonus };
  }
  form.oninput = resumo;
  resumo();
  d.querySelector(".perFechar").onclick = () => d.close();
  const excluir = d.querySelector(".perExcluir");
  if (excluir)
    excluir.onclick = () => {
      if (!excluir.dataset.ok) {
        excluir.dataset.ok = "1";
        excluir.textContent = "Confirmar exclusão";
        return;
      }
      S.skills.splice(i, 1);
      d.close();
      save();
      render();
    };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (consulta) {
      d.close();
      return acaoFicha({ dataset: { a: "skill", i: String(i) } });
    }
    const n = f.nome.value.trim();
    if (!n) return f.nome.focus();
    if (
      (nova || n !== s.n) &&
      S.skills.some((x) => x !== s && semAc(x.n) === semAc(n))
    ) {
      f.nome.setCustomValidity("Já existe uma perícia com esse nome.");
      f.nome.reportValidity();
      f.nome.oninput = () => f.nome.setCustomValidity("");
      return;
    }
    const { grau, attr, manual, bonus } = resumo();
    if (!nova && s.n !== n) {
      renomeou("skills", s.n, n);
      renomeouNaArvore("skills", s.n, n);
    }
    Object.assign(s, {
      n,
      a: attr,
      nota: f.nota.value.trim(),
      b: obl ? bonus - grau * 2 : bonus,
    });
    if (obl) s.e = !!grau;
    else s.d = +f.dados.value + r.extras;
    if (regra === "op" || regra === "dnd") s.adicional = manual;
    if (regra === "dnd" && S.dnd && !r.classe) {
      const chave = perLivro(n);
      S.dnd.man ??= {};
      if (grau) S.dnd.man[chave] = grau * r.passo;
      else delete S.dnd.man[chave];
    }
    if (nova) {
      S.skills.push(s);
      Object.assign(opcoesPericias(), { busca: "", ocultar: false });
    }
    d.close();
    save();
    render();
  };
  d.showModal();
}

const guiaPericias = {
  op: {
    Acrobacia: [
      41,
      "Manter o equilíbrio, escapar de amarras e amortecer quedas.",
    ],
    Adestramento: [42, "Acalmar, conduzir ou treinar animais."],
    Artes: [42, "Criar, interpretar ou avaliar uma obra artística."],
    Atletismo: [42, "Correr, escalar, nadar e saltar."],
    Atualidades: [43, "Recordar notícias e informações sobre a sociedade."],
    Ciências: [43, "Aplicar conhecimentos científicos à investigação."],
    Crime: [43, "Abrir fechaduras, furtar objetos e desarmar dispositivos."],
    Diplomacia: [44, "Negociar, persuadir ou acalmar alguém."],
    Enganação: [
      44,
      "Mentir, disfarçar-se ou enganar um oponente com uma finta.",
    ],
    Fortitude: [45, "Resistir a efeitos físicos, como doenças e venenos."],
    Furtividade: [45, "Esconder-se ou se mover sem chamar atenção."],
    Iniciativa: [45, "Definir a ordem de ação no início de um conflito."],
    Intimidação: [45, "Coagir ou assustar alguém."],
    Intuição: [45, "Perceber intenções e identificar mentiras."],
    Investigação: [
      46,
      "Procurar pistas, reunir informações e relacionar evidências.",
    ],
    Luta: [46, "Atacar corpo a corpo ou realizar manobras de combate."],
    Medicina: [
      46,
      "Prestar primeiros socorros, diagnosticar e tratar ferimentos.",
    ],
    Ocultismo: [
      47,
      "Reconhecer fenômenos paranormais, identificar rituais e compreender o Outro Lado.",
    ],
    Percepção: [47, "Notar detalhes, sons ou presenças escondidas."],
    Pilotagem: [47, "Conduzir veículos em situações difíceis."],
    Pontaria: [47, "Realizar ataques à distância."],
    Profissão: [47, "Executar tarefas ligadas ao seu ofício."],
    Reflexos: [
      48,
      "Reagir a armadilhas e explosões ou evitar uma finta. O efeito determina a dificuldade do teste de resistência.",
    ],
    Religião: [48, "Reconhecer crenças, símbolos e práticas religiosas."],
    Sobrevivência: [
      48,
      "Orientar-se, seguir rastros e conseguir recursos na natureza.",
    ],
    Tática: [48, "Avaliar o terreno e planejar ações de combate."],
    Tecnologia: [
      48,
      "Operar equipamentos, computadores e sistemas eletrônicos.",
    ],
    Vontade: [49, "Resistir a efeitos mentais e manter o autocontrole."],
  },
  dd: {
    Acrobacia:
      "Manter-se em pé em uma situação complicada ou realizar uma acrobacia.",
    Arcanismo:
      "Recordar conhecimentos sobre magias, itens mágicos e planos de existência.",
    Atletismo:
      "Pular mais longe do que o normal, manter-se à tona em águas agitadas ou quebrar algo.",
    Atuação: "Atuar, contar uma história, tocar música ou dançar.",
    Enganação:
      "Contar uma mentira convincente ou usar um disfarce de forma convincente.",
    Furtividade:
      "Evitar ser notado movendo-se silenciosamente e se escondendo atrás de objetos.",
    História:
      "Relembrar fatos sobre eventos históricos, pessoas, nações e culturas.",
    Intimidação: "Atemorizar ou ameaçar alguém para que faça o que você quer.",
    Intuição: "Perceber o humor e as intenções de uma pessoa.",
    Investigação:
      "Encontrar informações obscuras em livros ou deduzir como algo funciona.",
    "Lidar com Animais":
      "Acalmar ou treinar um animal, ou fazer com que ele se comporte de uma determinada maneira.",
    Medicina:
      "Diagnosticar uma doença ou determinar o que matou uma pessoa que morreu recentemente.",
    Natureza:
      "Relembrar fatos sobre o terreno, as plantas, os animais e o clima.",
    Percepção:
      "Usando uma combinação de sentidos, notar algo que é fácil de passar despercebido.",
    Persuasão: "Convencer alguém de algo de forma honesta e graciosa.",
    Prestidigitação:
      "Furtar um bolso, ocultar um objeto portátil ou fazer truque com as mãos.",
    Religião:
      "Relembrar fatos sobre deuses, rituais religiosos e símbolos sagrados.",
    Sobrevivência:
      "Seguir rastros, procurar alimentos, encontrar uma trilha ou evitar perigos naturais.",
  },
};
function referenciaPericia(regra, nome) {
  const dd = regra === "dnd",
    lista = dd ? guiaPericias.dd : regra === "op" ? guiaPericias.op : null;
  const chave = dd ? perLivro(nome) : nome;
  if (!lista || !Object.hasOwn(lista, chave)) return "";
  const [pagina, uso] = dd ? [14, lista[chave]] : lista[chave];
  return `<h3>Referência de uso</h3><p>${esc(uso)}</p><small>${fonteArcana(!dd)} · p. ${pagina}</small>`;
}
