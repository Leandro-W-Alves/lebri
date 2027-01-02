// Tela inicial: um cartão para cada área do MENU (app.js)
function inicio() {
  const qtd = (n, um, varios) => (n ? `${n} ${n === 1 ? um : varios}` : "");
  const info = {
    personagens:
      qtd(DB.fichas.length, "ficha", "fichas") || "Nenhuma ficha ainda",
    campanhas:
      qtd(DB.campanhas.length, "campanha", "campanhas") ||
      "Nenhuma campanha ainda",
    sistemas: qtd(DB.pdfs.length, "PDF", "PDFs") || "Nenhum PDF ainda",
    bestiario:
      qtd(DB.criaturas.length, "criatura", "criaturas") ||
      "Nenhuma criatura ainda",
    oficina: "Sistemas e versões",
    perfil: esc(
      DB.eu.nome ||
        (conta.user ? conta.user.email : "") ||
        "Nome, foto e conta",
    ),
  };
  const portas = Object.entries(MENU).filter(([k]) => k !== "inicio");
  const ids = [...new Set([...(DB.favoritos || []), ...(DB.recentes || [])])];
  const ultimas = ids
    .map((id) => DB.fichas.find((f) => f.id === id))
    .filter(Boolean)
    .slice(0, 6);
  const hoje = new Date().toLocaleDateString("sv-SE");
  const eventos = DB.campanhas
    .flatMap((c) =>
      c.agenda.filter((a) => a.d >= hoje).map((a) => ({ ...a, c })),
    )
    .sort((a, b) => a.d.localeCompare(b.d))
    .slice(0, 3);
  document.getElementById("app").innerHTML =
    `<div class="portal"><div class="topoPortal"><span>PAINEL DE AVENTURAS</span><button data-a="nav" data-v="perfil">${icone("perfil")} ${esc(DB.eu.nome|| (conta.user?"Minha conta":"Entrar"))}</button></div><section class="hero">${panorama()}${arteOrdem}<small>✦ &nbsp; RPG DE MESA</small><h1>LebriFichas</h1><p>${DB.eu.nome ? "Boas-vindas, " + esc(DB.eu.nome) + ". " : ""}Prepare sua próxima aventura.</p><div class="row">${botOf("guia", "＋ Criar personagem", "", "on")}<button data-a="nav" data-v="campanhas">Minhas campanhas →</button></div></section>
${ultimas.length ? '<h2>Favoritos e recentes</h2><div class="row">' + ultimas.map((f) => bt("abrir", (DB.favoritos?.includes(f.id) ? "★ " : "") + esc(f.nome || "Sem nome"), f.id)).join("") + "</div>" : ""}
<h2>Explorar LebriFichas</h2><div class="portas">${portas.map(([k, [i, t]]) => `<button class="porta" data-a="nav" data-v="${k}"><span class="simbolo" aria-hidden="true">${icone(k)}</span><strong>${t}</strong><small>${info[k]}</small></button>`).join("")}</div>
${eventos.length ? "<h2>Próximas sessões</h2>" + eventos.map((a) => bt("c-abrir", esc(a.d.split("-").reverse().join("/") + " · " + a.c.nome + " · " + a.t), a.c.id)).join("") : ""}</div>`;
}
