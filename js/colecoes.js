function linkOwlbear(valor) {
  if (!valor || typeof valor !== "string" || valor.length > 2048) return "";
  try {
    const url = new URL(valor);
    if (
      !["https://www.owlbear.rodeo", "https://owlbear.rodeo"].includes(
        url.origin,
      ) ||
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.href.length > 2048
    )
      return "";
    return url.href;
  } catch {
    return "";
  }
}

function atalhoOwlbear(c, mestre) {
  const href = linkOwlbear(c.owlbear);
  if (!href && !mestre) return "";
  return `<div class="row atalhoOwl">${href ? `<a class="btn on" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Abrir Owlbear ↗</a>` : ""}${mestre ? bt("c-owl", href ? "Editar link do Owlbear" : "＋ Link do Owlbear") : ""}</div>`;
}

function modeloDaCampanha(c) {
  const padrao = Object.keys(MODELOS).find(
    (k) => MODELOS[k].nome === c.sistema,
  );
  const proprio = DB.modelos.find((m) => m.modelo === c.sistema);
  return padrao || (proprio ? "m:" + proprio.id : "op");
}
function formularioCampanha(c) {
  const sistemas = [
    ...new Set(
      [
        ...Object.values(MODELOS).map((m) => m.nome),
        ...DB.modelos.map((m) => m.modelo),
        c?.sistema,
        "Livre",
      ].filter(Boolean),
    ),
  ];
  const atual = c ? c.sistema || "Livre" : MODELOS.op.nome;
  modal(`<div id="formCamp"><h2>${c ? "Editar campanha" : "Criar campanha como mestre"}</h2>
 <label>Sistema<select id="sistemaCamp">${sistemas.map((t) => `<option ${t === atual ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
 <label>Título<input id="mn" maxlength="60" placeholder="Nome da campanha" value="${esc(c?.nome)}" autofocus></label>
 <label>Link do Owlbear (opcional)<input id="owlbear" type="url" maxlength="2048" placeholder="https://www.owlbear.rodeo/room/…" value="${esc(linkOwlbear(c?.owlbear))}"><small>Visível para os membros da campanha. Deixe em branco para remover.</small></label>
 <label>Introdução (opcional)<textarea id="introCamp" maxlength="2000" rows="4" placeholder="Apresente a aventura aos jogadores…">${esc(c?.introducao)}</textarea></label>
 <label>Capa (opcional)<span class="previewCamp"></span><span class="btn">Enviar capa</span><input hidden type="file" id="mf" accept="image/*"></label>
 <div class="row"><small class="grow">Até 5 MB</small><button type="button" id="tirarCapa">Remover capa</button></div>
 <footer><button>Cancelar</button>${bt(c ? "c-salvar" : "c-nova", c ? "Salvar" : "Criar campanha", "", "on")}</footer></div>`);
  const form = janela.querySelector("#formCamp"),
    input = form.querySelector("#mf"),
    remover = form.querySelector("#tirarCapa"),
    confirmar = form.querySelector(".on");
  form.parentElement.lastElementChild.remove();
  function previa(src) {
    form.capa = src;
    form.querySelector(".previewCamp").innerHTML = src
      ? `<img alt="Prévia da capa" src="${esc(src)}">`
      : icone("campanhas");
    remover.hidden = !src;
  }
  previa(c?.foto || "");
  remover.onclick = () => previa("");
  input.onchange = async () => {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024)
      return say("Escolha uma imagem de até 5 MB.");
    confirmar.disabled = true;
    try {
      const imagem = await editarFoto(file, 520);
      if (imagem) {
        if (!img(imagem))
          return say("A capa ficou grande demais. Tente um recorte menor.");
        previa(imagem);
      }
    } catch {
      say("Não foi possível ler a capa.");
    } finally {
      confirmar.disabled = false;
    }
  };
}
function salvarCampanha(c) {
  if (c && c.papel !== "mestre") return;
  const form = janela.querySelector("#formCamp"),
    nome = form.querySelector("#mn").value.trim();
  if (!nome) {
    form.querySelector("#mn").focus();
    return say("Dê um nome à campanha.");
  }
  const campo = form.querySelector("#owlbear"),
    owlbear = linkOwlbear(campo.value.trim());
  if (campo.value.trim() && !owlbear) {
    campo.setCustomValidity("Cole um link HTTPS do Owlbear Rodeo.");
    campo.oninput = () => campo.setCustomValidity("");
    campo.reportValidity();
    return;
  }
  const dados = {
    owlbear,
    nome,
    sistema: form.querySelector("#sistemaCamp").value,
    introducao: form.querySelector("#introCamp").value.trim(),
    foto: form.capa,
  };
  janela.close();
  if (c) {
    Object.assign(c, dados);
    return mudou(c);
  }
  const n = {
    id: uid(),
    codigo: novoCodigo(),
    ...dados,
    papel: "mestre",
    jogadores: [],
    fichas: [],
    meus: [],
    mundo: "",
    notas: "",
    agenda: [],
    combate: [],
    rolagens: [],
  };
  DB.campanhas.push(n);
  save();
  abrirCamp(n);
}

const vistasColecao = {};
function mostrarColecao(campanhas) {
  const chave = campanhas ? "campanhas" : "fichas",
    itens = DB[chave],
    app = document.getElementById("app");
  const estado = (vistasColecao[chave] ??= {
    busca: "",
    ordem: "recentes",
    pasta: "",
    filtro: "",
    lista: false,
    agrupar: false,
  });
  const org = ((DB.colecoes ??= {})[chave] ??= {
    pastas: [],
    arquivados: [],
    locais: {},
  });
  const pasta = (x) =>
    Object.hasOwn(org.locais, x.id) ? org.locais[x.id] : "";
  const arquivado = (x) => org.arquivados.includes(x.id);
  const favorito = (x) => DB.favoritos?.includes(x.id);
  const vinculos = (f) => DB.campanhas.filter((c) => c.meus?.includes(f.id));
  const nome = (x) => x.nome || "Sem nome";
  const foto = (x) =>
    x.foto?.startsWith?.("data:image/")
      ? `<img loading="lazy" alt="" src="${esc(x.foto)}">`
      : icone(campanhas ? "campanhas" : "personagens");
  const acao = (k, t, i = "", ativo = false) =>
    `<button type="button" data-col="${k}" data-i="${esc(i)}" aria-pressed="${ativo}">${t}</button>`;
  const select = (k, t, opcoes) =>
    `<select data-filtro="${k}" aria-label="${t}">${Object.entries(opcoes)
      .map(
        ([v, n]) =>
          `<option value="${v}" ${estado[k] === v ? "selected" : ""}>${n}</option>`,
      )
      .join("")}</select>`;
  const recentes = (DB.recentes || [])
    .map((id) => itens.find((x) => x.id === id))
    .filter((x) => x && !arquivado(x))
    .slice(0, 5);
  app.innerHTML = `<div class="colecao"><div class="colTopo"><div class="grow"><h1>${campanhas ? "Campanhas" : "Fichas"}</h1><small>${itens.length} ${campanhas ? "campanha" : "ficha"}${itens.length === 1 ? "" : "s"}</small></div>
 ${campanhas ? bt("c-entrar", "Entrar em campanha") + bt("c-criar", "＋ Criar campanha", "", "on") : `<label class="btn">Importar ficha<input type="file" id="imp" accept=".json" hidden></label><button data-a="nav" data-v="modelos">Modelos</button>${bt("novo", "＋ Criar personagem", "", "on")}`}</div>
 ${!campanhas && recentes.length ? `<details open class="colRecentes"><summary>Acessados recentemente</summary><div>${recentes.map((f) => `<button data-a="abrir" data-i="${esc(f.id)}"><span class="retrato">${foto(f)}</span><span>${esc(nome(f))}<small>${esc(vinculos(f)[0]?.nome || f.modelo || "Sem campanha")}</small></span></button>`).join("")}</div></details>` : ""}
 <section class="colFiltros"><div><input type="search" aria-label="Buscar" placeholder="Buscar ${campanhas ? "campanha" : "personagem"}…" value="${esc(estado.busca)}">
 ${select("filtro", "Filtrar", campanhas ? { "": "Todas", mestre: "Eu mestro", jogador: "Eu participo" } : { "": "Todas", fav: "Favoritas", com: "Com campanha", sem: "Sem campanha" })}
 ${select("ordem", "Ordenar", { recentes: "Mais recentes", az: "Nome A–Z", za: "Nome Z–A" })}
 ${acao("grade", "Grade", "", !estado.lista)}${acao("lista", "Lista", "", estado.lista)}</div>
 <div class="colPastas">${[["", "Todas"], ["-", "Sem pasta"], ["*", "Arquivadas"], ...org.pastas.map((p) => [p.id, p.nome])].map(([id, t]) => acao("pasta", esc(t) + " · " + itens.filter((x) => (id === "*" ? arquivado(x) : !arquivado(x) && (!id || (pasta(x) || "-") === id))).length, id, estado.pasta === id)).join("")}
 ${org.pastas.some((p) => p.id === estado.pasta) ? acao("editarPasta", "Editar pasta") : ""}
 ${acao("criar", "＋ Nova pasta")}</div></section>
 ${campanhas ? "" : `<div class="colGrupo">${acao("agrupar", "Agrupar por campanha", "", estado.agrupar)}</div>`}<div id="colResultados"></div></div>`;
  const raiz = app.querySelector(".colecao"),
    resultados = raiz.querySelector("#colResultados");
  function cartao(x) {
    const id = esc(x.id),
      links = campanhas
        ? DB.fichas.filter((f) => x.meus?.includes(f.id))
        : vinculos(x);
    const mover = acao("organizar", "Organizar", x.id);
    const rodape = `<footer>${bt(campanhas ? "c-abrir" : "abrir", campanhas ? "Abrir campanha" : "Abrir", x.id, "on grow")}${mover}</footer>`;
    const local = org.pastas.find((p) => p.id === pasta(x))?.nome;
    if (campanhas)
      return `<article class="colCard"><div class="colCapa">${foto(x)}</div><div class="colCorpo"><small>${esc(x.sistema || "Sistema livre")}</small><h3>${esc(nome(x))}</h3>
 <small>${x.papel === "mestre" ? "Você mestra · " + (x.jogadores?.length || 0) + (x.jogadores?.length === 1 ? " participante" : " participantes") : "Mestre · " + esc(x.mestre?.nome || "Aguardando conexão")}</small>
 ${x.introducao ? `<p>${esc(x.introducao)}</p>` : ""}${links.map((f) => `<button data-a="c-abrirficha" data-campanha="${id}" data-i="${esc(f.id)}">Abrir ficha · ${esc(nome(f))}</button>`).join("")}
 ${local ? "<small>" + esc(local) + "</small>" : ""}</div>${rodape}</article>`;
    const pares = (x.ident || [])
      .filter((v) => v.t)
      .slice(0, 3)
      .map((v) => [v.n, v.t]);
    if (x.obl?.papel) pares.unshift(["Papel", x.obl.papel]);
    if (!pares.length && x.nivel) pares.push([x.nivel.n, x.nivel.v]);
    pares.push(["Campanha", links.map(nome).join(", ") || "Nenhuma"]);
    return `<article class="colCard"><div class="colCorpo"><div class="colIdent"><span class="retrato">${foto(x)}</span><div class="grow"><h3>${esc(nome(x))}</h3><small>${esc(x.modelo || SIS[x.sis] || "Personalizada")}</small></div><button data-a="of-fav" aria-label="Favoritar ${esc(nome(x))}" aria-pressed="${!!favorito(x)}" data-i="${id}">${favorito(x) ? "★" : "☆"}</button></div>
 <dl>${pares.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>${local ? "<small>" + esc(local) + "</small>" : ""}</div>
 ${rodape}<div class="colAcoes">${bt("link-gerar", "Compartilhar", x.id)}${bt("dup", "Duplicar", x.id)}${bt("apagar", "Excluir", x.id)}</div></article>`;
  }
  function atualizarLista() {
    const filtrados = itens
      .filter((x) => {
        if (
          estado.pasta === "*"
            ? !arquivado(x)
            : arquivado(x) ||
              (estado.pasta && (pasta(x) || "-") !== estado.pasta)
        )
          return false;
        if (
          estado.filtro &&
          (campanhas
            ? x.papel !== estado.filtro
            : estado.filtro === "fav"
              ? !favorito(x)
              : !!vinculos(x).length !== (estado.filtro === "com"))
        )
          return false;
        return semAc(
          [
            x.nome,
            x.modelo,
            x.sistema,
            x.introducao,
            x.mestre?.nome,
            ...(campanhas ? [] : vinculos(x).map(nome)),
          ].join(" "),
        ).includes(semAc(estado.busca));
      })
      .reverse();
    if (estado.ordem !== "recentes")
      filtrados.sort(
        (a, b) =>
          nome(a).localeCompare(nome(b), "pt-BR") *
          (estado.ordem === "az" ? 1 : -1),
      );
    function secao(t, l) {
      return `<section><h2>${esc(t)} <small>${l.length}</small></h2>${l.length ? `<div class="colCards ${estado.lista ? "colLista" : ""}">${l.map(cartao).join("")}</div>` : `<div class="colVazio">${icone("busca")}<p>${itens.length ? "Nenhum resultado nesta seção." : campanhas ? "Crie ou entre em uma campanha para começar." : "Crie ou importe uma ficha para começar."}</p></div>`}</section>`;
    }
    resultados.innerHTML = campanhas
      ? ["mestre", "jogador"]
          .filter((k) => !estado.filtro || estado.filtro === k)
          .map((k) =>
            secao(
              k === "mestre"
                ? "Campanhas que eu mestro"
                : "Campanhas de que participo",
              filtrados.filter((c) => c.papel === k),
            ),
          )
          .join("")
      : estado.agrupar && filtrados.length
        ? [...DB.campanhas, null]
            .map((c) => {
              const l = filtrados.filter((f) =>
                c ? c.meus?.includes(f.id) : !vinculos(f).length,
              );
              return l.length ? secao(c?.nome || "Sem campanha", l) : "";
            })
            .join("")
        : secao("Meus personagens", filtrados);
  }
  raiz.querySelector("input[type=search]").oninput = (e) => {
    estado.busca = e.target.value;
    atualizarLista();
  };
  raiz.querySelectorAll("[data-filtro]").forEach(
    (el) =>
      (el.onchange = () => {
        estado[el.dataset.filtro] = el.value;
        atualizarLista();
      }),
  );
  raiz.onclick = (e) => {
    const b = e.target.closest("[data-col]");
    if (!b) return;
    const { col, i } = b.dataset;
    if (col === "pasta") estado.pasta = i;
    if (col === "editarPasta") {
      const atual = org.pastas.find((p) => p.id === estado.pasta);
      modal(`<h2>Editar pasta</h2><label>Nome<input class="largo" maxlength="48" autofocus value="${esc(atual.nome)}"></label>
      <p>Remover a pasta mantém todas as fichas e campanhas.</p>
      <button type="button" id="removerPasta">Remover pasta</button>
      <button type="button" class="on">Salvar</button>`);
      function concluir() {
        janela.close();
        save();
        mostrarColecao(campanhas);
      }
      janela.querySelector(".on").onclick = () => {
        const n = janela.querySelector("input").value.trim();
        if (!n) return;
        atual.nome = n;
        concluir();
      };
      janela.querySelector("#removerPasta").onclick = () => {
        org.pastas = org.pastas.filter((p) => p.id !== atual.id);
        for (const [id, p] of Object.entries(org.locais))
          if (p === atual.id) delete org.locais[id];
        estado.pasta = "";
        concluir();
      };
      return;
    }
    if (col === "lista" || col === "grade") estado.lista = col === "lista";
    if (col === "agrupar") estado.agrupar = !estado.agrupar;
    if (col === "criar" || col === "organizar") {
      const x = itens.find((x) => x.id === i);
      modal(
        col === "criar"
          ? '<h2>Nova pasta</h2><label>Nome<input class="largo" required maxlength="48" autofocus></label><button class="on" type="button">Criar pasta</button>'
          : `<h2>Organizar · ${esc(nome(x))}</h2><label>Pasta<select class="largo"><option value="">Sem pasta</option>${org.pastas.map((p) => `<option value="${esc(p.id)}" ${p.id === pasta(x) ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}</select></label><p><label><input type="checkbox" ${arquivado(x) ? "checked" : ""}> Arquivar</label></p><button class="on" type="button">Salvar</button>`,
      );
      janela.querySelector(".on").onclick = () => {
        if (col === "criar") {
          const n = janela.querySelector("input").value.trim();
          if (!n) return;
          org.pastas.push({ id: uid(), nome: n });
        } else {
          org.locais[i] = janela.querySelector("select").value;
          org.arquivados = org.arquivados.filter((id) => id !== i);
          if (janela.querySelector("input").checked) org.arquivados.push(i);
        }
        janela.close();
        save();
        mostrarColecao(campanhas);
      };
      return;
    }
    mostrarColecao(campanhas);
  };
  atualizarLista();
}
