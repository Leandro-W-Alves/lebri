// O mestre controla o encontro. PV são cópias locais ao encontro.
const campoMesa = (id) => document.getElementById(id)?.value.trim() || "";
const limitarMesa = (x, max = 9999) =>
  Math.min(max, Math.max(0, Math.floor(+x || 0)));
// grupo: os jogadores veem os PV. Vale para fichas deles e para as que o mestre tornou públicas
const fichaDoGrupo = (f) => f.dono !== DB.eu.id || !!f.pub;
const nomeDoGrupo = (d, n) =>
  lista(d?.fichas).some((f) => f.nome === n && fichaDoGrupo(f));
// inimigo em casa coberta: o grupo não recebe nada sobre ele
const sobNevoa = (d, a) => !a.grupo && !!d.nevoa?.[a.pos];
const nomeDaVez = (d) =>
  d.combate[d.turno]?.n ||
  (d.combate.length ? "Vez do mestre" : "Aguardando iniciativa");
function lerMesa(d) {
  return {
    rodada: limitarMesa(d?.rodada) || 1,
    turno: limitarMesa(d?.turno, 99),
    mapa: /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(img(d?.mapa))
      ? d.mapa
      : "",
    area: Array.from({ length: 96 }, (_, i) => !!d?.area?.[i]),
    nevoa: Array.from({ length: 96 }, (_, i) => !!d?.nevoa?.[i]),
    combate: lista(d?.combate).map((a, j) => ({
      n: txt(a?.n),
      i: Math.max(-999, Math.min(999, +a?.i || 0)),
      pv: limitarMesa(a?.pv ?? 10),
      max: limitarMesa(a?.max ?? 10) || 1,
      pos: a?.pos === -1 ? -1 : limitarMesa(a?.pos ?? j, 95), // -1: casa não informada
      grupo: a?.grupo === undefined ? nomeDoGrupo(d, txt(a?.n)) : a.grupo === true,
      efeitos: lista(a?.efeitos)
        .slice(0, 10)
        .map((e) => ({ n: txt(e?.n), t: limitarMesa(e?.t, 99) })),
    })),
    quadro: lista(d?.quadro).map((x) => ({
      tipo: txt(x?.tipo),
      n: txt(x?.n),
      texto: txt(x?.texto, 1500),
      feito: !!x?.feito,
    })),
    registro: lista(d?.registro)
      .slice(0, 20)
      .map((x) => txt(x, 200)),
    // histórico que o grupo recebe
    publico: lista(d?.publico)
      .slice(0, 20)
      .map((x) => txt(x, 200)),
  };
}
function mesaPublica(c) {
  const d = lerMesa(c);
  d.quadro = lista(c.quadro).flatMap((q, i) =>
    q.secreto ? [] : [d.quadro[i]],
  );
  const vez = d.combate[d.turno],
    vistos = d.combate.filter((a) => !sobNevoa(d, a));
  // 99: a vez é de alguém que o grupo não vê
  d.turno = !vistos.length ? 0 : vistos.includes(vez) ? vistos.indexOf(vez) : 99;
  d.combate = vistos.map(({ pv, max, pos, ...a }) => ({
    ...a,
    pos: d.nevoa[pos] ? -1 : pos,
    ...(a.grupo && { pv, max }),
  }));
  d.registro = d.publico;
  delete d.publico;
  return d;
}
function proximoTurno(d) {
  if (!d.combate.length) return;
  if (++d.turno >= d.combate.length) {
    d.turno = 0;
    d.rodada++;
    for (const a of d.combate) a.efeitos = a.efeitos.filter((e) => --e.t > 0);
  }
}
let ferramentaMesa = "mover",
  tokenMesa = 0,
  zoomMesa = 1;
const cmdMesa = (a, t, i = "", cls = "") => bt("mesa-" + a, t, i, cls);
function painelMesa(c, m, aba) {
  const d = lerMesa(c),
    ativos = d.combate;
  const cab = `<div class="card row"><strong class="grow">Rodada ${d.rodada} · ${esc(nomeDaVez(d))}</strong>${m && ativos.length ? cmdMesa("vez", "Próximo turno →", "", "on") : ""}${m && c.anterior ? cmdMesa("voltar", "Desfazer") : ""}</div>`;
  const ordem =
    ativos
      .map(
        (
          a,
          i,
        ) => `<article class="card participante ${i === d.turno ? "emvez" : ""}"><div class="row"><b>${a.i}</b><strong class="grow">${esc(a.n)}</strong>${m || a.grupo ? `${a.pv}/${a.max} PV</div><progress max="${a.max}" value="${a.pv}"></progress>` : "</div>"}${m && sobNevoa(d, a) ? `<p class="info">Sob a névoa: o grupo não vê.</p>` : ""}
${a.efeitos.map((e, j) => (m ? cmdMesa("remover", esc(e.n) + " · " + e.t + " ×", i + "-" + j) : esc(e.n) + " (" + e.t + ") ")).join("")}
${m ? `<div class="row"><input aria-label="Quantidade de PV" class="num" type="number" min="1" value="1" id="pv${i}">${cmdMesa("dano", "Dano", i) + cmdMesa("cura", "Cura", i) + cmdMesa("efeito", "+ Condição", i) + cmdMesa("grupo", a.grupo ? "PV visíveis ao grupo" : "PV ocultos do grupo", i, a.grupo ? "on" : "") + cmdMesa("sair", "Remover", i)}</div>` : ""}</article>`,
      )
      .join("") || '<p class="info">Adicione participantes em Combate.</p>';
  const historico = `<details class="card"><summary>Histórico do encontro</summary>${d.registro.map((r) => `<p>${esc(r)}</p>`).join("")}</details>`;
  if (aba === "combate") {
    const fontes = [...c.fichas, ...DB.criaturas];
    return (
      cab +
      (m
        ? `<section class="card"><div class="row"><select id="fonteMesa" aria-label="Participante"><option value="">Novo participante</option>${fontes.map((x, i) => `<option value="${i}">${i < c.fichas.length ? "Ficha" : "Bestiário"} · ${esc(x.nome)}</option>`).join("")}</select><input id="nomeMesa" placeholder="Nome opcional" maxlength="60"><input id="vidaMesa" type="number" placeholder="PV"><input type="number" id="iniMesa" placeholder="Iniciativa ou d20">${cmdMesa("add", "Adicionar", "", "on")}</div>
<p class="info">PV independentes da ficha. Condições expiram ao fim da rodada. O grupo só vê os PV dos personagens dele. Use o botão de PV de cada participante para mudar.</p>
${cmdMesa("guardar", "Salvar encontro")}${(c.encontros || []).map((e, i) => cmdMesa("carregar", "Preparar " + esc(e.n), i)).join("")}${cmdMesa("fim", "Encerrar combate")}</section>`
        : "") +
      `<div class="ordemCombate">${ordem}</div>` + historico
    );
  }
  if (aba === "escudo")
    return (
      cab +
      `<div class="dupla"><section>${ordem}${historico}</section><section class="card"><h2>Grupo</h2>${c.fichas.map((f) => cartao(c, f)).join("")}<h2>Testes públicos</h2>${c.rolagens
        .filter((r) => r.q !== "Só você")
        .slice(0, 6)
        .map((r) => `<p>${esc(r.q)} · ${esc(r.t)}</p>`)
        .join(
          "",
        )}<h2>Notas privadas</h2><textarea rows="5" data-c="notas">${esc(c.notas)}</textarea></section></div>`
    );
  if (aba === "mesa") {
    return (
      cab +
      `<section class="card"><div class="row">${m ? `<label class="btn">Carregar mapa<input id="mapaMesa" type="file" accept="image/*" hidden></label><select id="tokenMesa" aria-label="Mover token">${ativos.map((x, i) => `<option value="${i}" ${i === tokenMesa ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select>${["mover", "névoa", "medir", "círculo", "quadrado", "linha", "cone"].map((t) => cmdMesa("modo", t, t, t === ferramentaMesa ? "on" : "")).join("")}${cmdMesa("limparArea", "Limpar área") + cmdMesa("cobrir", "Cobrir") + cmdMesa("revelar", "Revelar")}` : ""}${cmdMesa("zoom", "−", -0.25) + cmdMesa("zoom", "+", 0.25) + cmdMesa("tela", "Tela cheia") + bt("ses-projetar", "Projetar mapa")}</div>
<p class="info">${m ? "Clique numa casa para usar a ferramenta. Inimigos sob a névoa não são enviados ao grupo, mas a imagem do mapa vai completa." : "O mestre controla a mesa."}</p>
<div class="rolamapa"><div class="tabuleiro" style="width:${zoomMesa * 100}%;${d.mapa ? "background-image:url(" + d.mapa + ")" : ""}">${d.nevoa.map((oc, k) => `<button type="button" class="${oc ? "coberta" : d.area[k] ? "atingida" : ""}" data-a="mesa-casa" data-i="${k}" aria-label="Casa ${k + 1}">${oc && !m ? "" : ativos.map((a, i) => (a.pos === k ? `<span class="${i === d.turno ? "ativo" : ""}" title="${esc(a.n)}">${esc(a.n.slice(0, 2))}</span>` : "")).join("")}</button>`).join("")}</div></div><p>Na área: ${esc(
        ativos
          .filter((t) => d.area[t.pos] && !d.nevoa[t.pos])
          .map((t) => t.n)
          .join(", ") || "—",
      )}</p></section>` +
      (m ? botoesCena(c) + pintarSons() : "") +
      ordem
    );
  }
  return (
    (m
      ? `<div class="card"><div class="row"><select id="tipoQ">${["Missão", "Pista", "Diário", "Lugar", "NPC", "Facção", "Artefato", "Baú", "Relação", "Evento"].map((n) => "<option>" + n + "</option>").join("")}</select><input id="tituloQ" placeholder="Título" maxlength="60"><label><input type="checkbox" id="privQ" checked> Só mestre</label></div><textarea id="textoQ" placeholder="Descrição, objetivos ou evidências" maxlength="1500"></textarea>${cmdMesa("nota", "Adicionar cartão", "", "on")}</div>`
      : "") +
    `<div class="lista">${(c.quadro || []).map((q, i) => `<article class="card"><small>${esc(q.tipo)} · ${q.secreto ? "Privado" : "Grupo"}</small><h2>${q.feito ? "✓ " : ""}${esc(q.n)}</h2><p class="textoQ">${esc(q.texto)}</p>${m ? cmdMesa("publicar", q.secreto ? "Revelar" : "Ocultar", i) + cmdMesa("feito", q.feito ? "Reabrir" : "Concluir", i) + cmdMesa("excluir", "Excluir", i) : ""}</article>`).join("") || "Nenhum cartão disponível."}</div>`
  );
}
