// Apresentação em segunda janela. Recria apenas a visão pública.
let projetor;
function abrirProjecao(tipo, ficha = S.id) {
  const janelaExterna = window.open(
    "",
    "_blank",
    "popup,width=1000,height=700",
  );
  if (!janelaExterna)
    return say("Permita a abertura da janela de apresentação.");
  projetor = {
    tipo,
    id: tipo === "retrato" ? ficha : campId,
    alvo: janelaExterna,
  };
  const doc = janelaExterna.document;
  doc.title = "Lebri · Apresentação";
  doc.documentElement.lang = "pt-BR";
  for (const href of ["css/estilo.css", "css/forja.css", "css/temas.css"]) {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(href, location.href);
    doc.head.append(link);
  }
  doc.documentElement.dataset.t = "escuro";
  pintarTema(doc);
  doc.body.className = "projecao " + tipo;
  atualizarProjecao();
}
function atualizarProjecao() {
  if (!projetor || projetor.alvo.closed) return;
  const { tipo, id, alvo } = projetor;
  let h = "";
  if (tipo === "retrato") {
    const c = redeCampanha(),
      daMesa = c?.fichas.find((f) => f.id === id),
      f =
        DB.fichas.find((f) => f.id === id) ||
        (daMesa && { transf: [], ...dadosFicha(c, daMesa) });
    if (f) {
      const vida = f.bars.find((x) => /vida|^pv$/i.test(x.n)) || f.bars[0];
      const estado = f.transf.some((t) => t.on)
        ? "Transformado"
        : vida && vida.v <= 0
          ? "Inconsciente"
          : vida && vida.v <= vida.m / 2
            ? "Ferido"
            : "";
      h = `<div class="card retrato"><div class="row">${rosto(f.foto)}<h1>${esc(f.nome)}</h1><strong>${estado}</strong></div>${f.bars
        .filter((b) => !b.oc)
        .map(
          (b) =>
            `<label>${esc(b.n)} · ${+b.v}/${+b.m}<progress value="${+b.v}" max="${+b.m || 1}"></progress></label>`,
        )
        .join("")}</div>`;
    }
  } else {
    const c = DB.campanhas.find((c) => c.id === id);
    if (c) {
      const d = mesaPublica(c);
      const tela = document.createElement("div");
      tela.innerHTML = painelMesa({ ...c, ...d }, false, "mesa");
      h = `<h1>${esc(c.nome)} · Rodada ${d.rodada} · ${esc(nomeDaVez(d))}</h1>${tela.querySelector(".tabuleiro").outerHTML}<div class="row">${d.combate.map((a) => `<strong>${esc(a.n)}${a.grupo ? ` · ${a.pv}/${a.max} PV` : ""}</strong>`).join("")}</div>`;
    }
  }
  try {
    if (h !== projetor.html) {
      alvo.document.body.innerHTML = h;
      projetor.html = h;
    }
  } catch {
    projetor = null;
  }
}
function painelDados(c) {
  return `<section class="card"><h2>Teste personalizado</h2><div class="row">
<input id="expDados" aria-label="Dados" maxlength="40" value="1d20+3">
<select id="tipoDados"><option>Soma</option><option>Vantagem</option><option>Desvantagem</option><option>Explosivos</option><option>Sucessos</option></select>
<label>Dificuldade <input type="number" class="num" id="dtDados" placeholder="DT"></label>
${bt("ses-rolar", c.privada ? "Rolar em privado" : "Rolar para a mesa", "", "on") + bt("ses-favorito", "☆ Salvar")}</div>
<p class="info">Vantagem e desvantagem comparam duas rolagens completas. Explosivos e sucessos usam uma reserva como 4d6, sem bônus.</p>
<div class="row">${(DB.dadosFav || []).map((f, i) => bt("ses-usar", esc(f.exp + " · " + f.tipo), i) + bt("ses-rem", "×", i)).join("")}</div></section>`;
}
function testeDados({ exp, tipo, dt }) {
  const primeira = rolarFormula(exp);
  if (!primeira) return;
  let valor = primeira.total,
    detalhe = primeira.dados.join(", ");
  if (["Vantagem", "Desvantagem"].includes(tipo)) {
    const outra = rolarFormula(exp);
    detalhe = valor + " / " + outra.total;
    valor =
      tipo === "Vantagem"
        ? Math.max(valor, outra.total)
        : Math.min(valor, outra.total);
  }
  if (["Explosivos", "Sucessos"].includes(tipo)) {
    const match = exp.match(/^(\d*)d(\d+)$/i);
    if (!match || +match[2] < 2) return;
    if (tipo === "Sucessos") {
      if (!(dt > 0)) return;
      valor = primeira.dados.filter((x) => x >= dt).length;
    } else {
      let fila = primeira.dados.filter((x) => x === +match[2]).length;
      for (let i = 0; fila && i < 100; i++) {
        const r = rnd(+match[2]);
        if (r !== +match[2]) fila--;
        valor += r;
        detalhe += " + " + r;
      }
      if (fila) detalhe += " (limite)";
    }
  }
  return (
    tipo +
    " · " +
    exp +
    " = " +
    valor +
    " [" +
    detalhe +
    "]" +
    (dt !== "" && tipo !== "Sucessos"
      ? " · DT " + dt + (valor >= +dt ? " ✓ Sucesso" : " · Falha")
      : "")
  );
}
function acaoSessao(b) {
  const { a, i } = b.dataset;
  if (a === "ses-projetar") return abrirProjecao("mapa");
  if (a === "ses-retrato") return abrirProjecao("retrato");
  if (a === "ses-plano") {
    const copia = nova(structuredClone(S));
    copia.nome = (S.nome || "Personagem") + " · Simulação";
    DB.fichas.push(copia);
    abrir(copia);
    return abrirArvore();
  }
  if (a === "ses-bio") {
    DB.eu.bio = txt(campoMesa("biografia"), 400);
    DB.eu.sistemas = txt(campoMesa("preferencias"), 120);
    perfilMudou();
    return say("Perfil salvo.");
  }
  const lista = (DB.dadosFav ??= []);
  if (a === "ses-rem") {
    lista.splice(+i, 1);
    save();
    return campanhas();
  }
  const dados =
    a === "ses-usar"
      ? lista[i]
      : {
          exp: campoMesa("expDados"),
          dt: campoMesa("dtDados"),
          tipo: campoMesa("tipoDados"),
        };
  if (a === "ses-favorito") {
    if (lista.length >= 30) return say("Até 30 favoritos.");
    lista.push(dados);
    save();
    return campanhas();
  }
  const resultado = testeDados(dados);
  if (!resultado) return say("Confira a fórmula e a dificuldade.");
  gaveta = true;
  say(resultado);
  publicar(camp(), resultado);
  campanhas();
}
function cartaoPerfil() {
  const medalhas = [
    [DB.fichas.length, "Primeira ficha"],
    [DB.campanhas.some((c) => c.papel === "mestre"), "Contador de histórias"],
    [DB.modelos.length, "Criador de sistemas"],
    [DB.criaturas.length >= 50, "Colecionador"],
    [DB.pdfs.length, "Arquivista"],
  ];
  return `<section class="card perfil campos"><h2>Meu RPG</h2><label>Biografia<textarea id="biografia" maxlength="400">${esc(DB.eu.bio)}</textarea></label><label>Sistemas favoritos<input id="preferencias" maxlength="120" value="${esc(DB.eu.sistemas)}"></label>${bt("ses-bio", "Salvar preferências")}<h2>Conquistas atuais</h2>${
    medalhas
      .filter(([ok]) => ok)
      .map(([, n]) => "<strong>✦ " + n + "</strong>")
      .join("") || "Crie um personagem para conquistar sua primeira medalha."
  }</section>`;
}
