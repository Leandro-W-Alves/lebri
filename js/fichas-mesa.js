// Fichas da campanha em tempo real: painel lateral, ficha completa (só leitura) e privacidade
let painel = null, // {c: campanha, f: ficha}
  vista = null; // {c, f, aba}
const ladoFicha = document.createElement("aside");
ladoFicha.id = "painelFicha";
ladoFicha.hidden = true;
ladoFicha.setAttribute("aria-label", "Ficha rápida");
document.body.append(ladoFicha);

function nomeDono(c, f) {
  if (c.papel !== "mestre") return f.de || "";
  return f.dono === DB.eu.id
    ? "Mestre"
    : c.jogadores.find((j) => j.id === f.dono)?.nome || "Jogador";
}
const podeVer = (c, f) => c.papel === "mestre" || f.meu || f.pub;
const ehDono = (c, f) => (c.papel === "mestre" ? f.dono === DB.eu.id : f.meu);
const conectada = (c, f) =>
  rede.id === c.id &&
  (c.papel === "mestre"
    ? f.dono === DB.eu.id || noAr(f.dono)
    : !!rede.conns[0]?.open && (f.meu || f.noAr));
// a versão mais completa disponível aqui; inteira=false quando só há o resumo
function dadosFicha(c, f) {
  const local = ehDono(c, f) && DB.fichas.find((x) => x.id === f.id);
  const d = local
    ? fichaInteira(local)
    : c.papel === "mestre"
      ? f.f
      : cheias.get(f.id)?.f;
  return d
    ? { ...d, nome: f.nome, foto: f.foto, inteira: true }
    : { ...f, defs: [], skills: [], ident: [], inteira: false };
}
const selo = (f) =>
  `<span class="selo ${f.pub ? "pub" : ""}">${f.pub ? "🌐 Pública" : "🔒 Privada"}</span>`;
const bolinha = (c, f) =>
  `<i class="sinal ${conectada(c, f) ? "on" : ""}" title="${conectada(c, f) ? "Ao vivo" : "Desconectado: última versão recebida"}"></i>`;

function cartao(c, f) {
  const dono = ehDono(c, f),
    mestre = c.papel === "mestre",
    ve = podeVer(c, f);
  return `<article class="card fichaMesa"><div class="row">${f.foto ? `<img class="face" src="${esc(f.foto)}" alt="">` : `<span class="face">🧙</span>`}<div class="grow"><h2>${esc(f.nome || "Sem nome")}</h2><div class="info">${bolinha(c, f)} ${esc(nomeDono(c, f))}</div></div>${selo(f)}</div>
${ve ? `<p class="info">${f.attrs.map((a) => `${esc(a.n)} ${+a.v}`).join(", ")}</p>${f.bars.map((b) => `<div>${esc(b.n)}: ${+b.v}/${+b.m}</div>`).join("")}` : `<p class="info">Só o mestre e o dono veem esta ficha.</p>`}
<div class="row">${ve ? bt("tr-painel", "Ver rápido", f.id, "on") : ""}${dono && DB.fichas.some((x) => x.id === f.id) ? bt("c-abrirficha", "Abrir ficha", f.id) : ve ? bt("tr-completa", "Ficha completa", f.id) : ""}${dono || mestre ? bt("tr-visib", f.pub ? "Tornar privada" : "Tornar pública", f.id) + bt("c-tirar", "Desvincular", f.id) : ""}</div></article>`;
}

// ---------- Painel lateral ----------
function pintarPainel() {
  const c = painel && DB.campanhas.find((c) => c.id === painel.c),
    f = c?.fichas.find((f) => f.id === painel.f);
  if (!f || !podeVer(c, f) || pagina !== "campanha" || campId !== c.id) {
    painel = null;
    ladoFicha.hidden = true;
    ladoFicha.innerHTML = "";
    document.body.classList.remove("comPainel");
    return;
  }
  const d = dadosFicha(c, f),
    mexe = c.papel === "mestre" || ehDono(c, f),
    vivo = conectada(c, f);
  const treinadas = d.skills.filter((s) => s.e || +s.b || +s.d);
  const secao = (t, h) => (h ? `<section><h3>${t}</h3>${h}</section>` : "");
  const html = `<div class="topoPainel">${f.foto ? `<img class="face" src="${esc(f.foto)}" alt="">` : `<span class="face">🧙</span>`}<div class="grow"><strong>${esc(f.nome || "Sem nome")}</strong><small>${bolinha(c, f)} ${esc(nomeDono(c, f))}${vivo ? "" : " · última versão recebida"}</small></div>${bt("tr-fechar", "✕")}</div>
<div class="corpoPainel">${secao(
    "Recursos",
    d.bars
      .map((b, i) => {
        const p = b.m > 0 ? Math.round((b.v / b.m) * 100) : 0,
          cor = /^#[0-9a-f]{6}$/i.test(b.c) ? b.c : "#2e86c1";
        return `<div class="recurso"><div class="row"><b class="grow">${esc(b.n)}</b><span><b>${+b.v}</b> / ${+b.m} <small>${p}%</small></span></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%;background:${cor}"></i></div>${mexe ? `<div class="passos">${[-5, -1, 1, 5].map((n) => `<button type="button" data-a="tr-barra" data-i="${i}" data-n="${n}" ${vivo ? "" : "disabled"} aria-label="${esc(b.n)} ${n > 0 ? "mais" : "menos"} ${Math.abs(n)}">${n > 0 ? "+" + n : "−" + -n}</button>`).join("")}</div>` : ""}</div>`;
      })
      .join(""),
  )}${secao(
    "Atributos",
    `<div class="blocosAttr">${d.attrs.map((a) => `<div title="${esc(a.n)}"><small>${esc(String(a.n).slice(0, 3).toUpperCase())}</small><b>${+a.v}</b></div>`).join("")}</div>`,
  )}${secao("Defesas", d.defs.map((x) => `<span class="pilula">${esc(x.n)}: <b>${+x.v}</b></span>`).join(""))}${secao(
    "Perícias treinadas",
    treinadas.length
      ? `<div class="treinadas">${treinadas.map((s) => `<div><span>${esc(s.n)} <small>${esc(String(s.a || "").slice(0, 3).toUpperCase())}</small></span><b>${sinal(+s.b || 0)}${+s.d ? ` <small>${sinal(+s.d)}D</small>` : ""}</b></div>`).join("")}</div>`
      : "",
  )}${d.inteira ? "" : `<p class="info">Só o resumo chegou até agora. O restante aparece quando o jogador abrir o site atualizado.</p>`}</div>
<div class="pePainel">${d.inteira ? bt("tr-completa", "↗ Abrir ficha completa", f.id, "on") : ""}${bt("tr-retrato", "↗ Retrato", f.id)}${mexe ? bt("tr-visib", f.pub ? "🌐 Pública" : "🔒 Privada", f.id) + bt("c-tirar", "Desvincular", f.id, "perigo") : ""}</div>`;
  if (ladoFicha.hidden || painel.html !== html) {
    const y = ladoFicha.querySelector(".corpoPainel")?.scrollTop || 0,
      ativo = ladoFicha.contains(document.activeElement)
        ? { ...document.activeElement.dataset }
        : null;
    ladoFicha.innerHTML = html;
    painel.html = html;
    ladoFicha.querySelector(".corpoPainel").scrollTop = y;
    if (ativo?.a)
      [...ladoFicha.querySelectorAll("[data-a]")]
        .find(
          (b) =>
            b.dataset.a === ativo.a &&
            b.dataset.i === ativo.i &&
            b.dataset.n === ativo.n,
        )
        ?.focus();
  }
  ladoFicha.hidden = false;
  document.body.classList.add("comPainel");
}

// ---------- Ficha completa, só leitura ----------
function verFicha() {
  const c = vista && DB.campanhas.find((c) => c.id === vista.c),
    f = c?.fichas.find((f) => f.id === vista.f),
    d = f && podeVer(c, f) && dadosFicha(c, f);
  if (!d?.inteira) {
    vista = null;
    pagina = "campanha";
    say("Esta ficha não está mais disponível para você.");
    return mostrar();
  }
  // cópia solta: nada do que acontece aqui volta para a ficha do jogador
  S = {
    ...structuredClone(base),
    ...structuredClone(d),
    id: "",
    jogo: true,
    aba: vista.aba || "desc",
  };
  const y = scrollY,
    app = document.getElementById("app");
  render();
  app.classList.add("vista");
  app.querySelector("header").innerHTML =
    `${bt("tr-voltar", "← Voltar")}<h1 class="grow">${esc(f.nome || "Sem nome")}</h1><span class="info">${bolinha(c, f)} ${conectada(c, f) ? "Ao vivo" : "Última versão recebida"} · ${esc(nomeDono(c, f))} · só leitura</span>`;
  for (const e of app.querySelectorAll(".grid input,.grid select,.grid textarea")) {
    if (e.id === "busca") continue;
    if (e.tagName === "TEXTAREA") e.readOnly = true;
    else e.disabled = true;
    delete e.dataset.k;
  }
  for (const e of app.querySelectorAll(".grid [data-a]")) {
    if (e.dataset.a === "aba") continue;
    if (e.closest("svg")) {
      for (const a of ["role", "tabindex", "data-a"]) e.removeAttribute(a);
    } else e.remove();
  }
  place();
  scrollTo(0, y);
}

// ---------- Atualização ao vivo ----------
// resto=true quando mudou algo além das fichas citadas
function fichasMudaram(ids, resto = false) {
  if (resto || ["personagens", "escudo"].includes(campAba)) atualizar();
  else pintarPainel();
  if (pagina === "fichacamp" && ids.includes(vista?.f)) verFicha();
  atualizarProjecao();
}
// redesenha a ficha aberta sem tirar o cursor de quem está digitando
function redesenharFicha(f) {
  if (pagina !== "ficha" || S !== f) return;
  const k = document.activeElement?.dataset?.k;
  let pos;
  try {
    pos = document.activeElement.selectionStart;
  } catch {}
  render();
  if (!k) return;
  const e = document.querySelector(`[data-k="${CSS.escape(k)}"]`);
  e?.focus({ preventScroll: true });
  try {
    if (pos != null) e.setSelectionRange(pos, pos);
  } catch {}
}
function textoChip() {
  const c = DB.campanhas.findLast((c) => c.meus?.includes(S.id)),
    vivo = c && rede.id === c.id && (c.papel === "mestre" ? /^Online/.test(rede.estado) : rede.conns[0]?.open);
  return c ? { c, vivo, t: `${vivo ? "Ao vivo em" : "Sem conexão com"} ${c.nome}` } : null;
}
function chipMesa() {
  const x = DB.fichas.includes(S) && textoChip();
  return x
    ? `<button type="button" id="chipMesa" data-a="c-abrir" data-i="${esc(x.c.id)}" title="Abrir a campanha"><i class="sinal ${x.vivo ? "on" : ""}"></i> <span>${esc(x.t)}</span></button>`
    : "";
}
function pintarChip() {
  const el = document.getElementById("chipMesa"),
    x = el && textoChip();
  if (!x) return;
  el.querySelector("i").className = "sinal" + (x.vivo ? " on" : "");
  el.querySelector("span").textContent = x.t;
}

// ---------- Aba Jogadores ----------
function painelJogadores(c, m) {
  const mes = m ? DB.eu : c.mestre || {};
  return `<div class="card"><div class="row">${rosto(mes.foto, "🛡️")}<strong>${esc(mes.nome || "Mestre")}</strong><span class="info">Mestre</span></div>${
    c.jogadores
      .map((j) => {
        if (!m)
          return `<div class="row">${rosto(j.foto)}<span>${esc(j.nome)}</span></div>`;
        const dele = c.fichas.filter((f) => f.dono === j.id);
        return `<div class="row jogador">${rosto(j.foto)}<div class="grow"><span>${esc(j.nome)}</span><div class="info"><i class="sinal ${rede.id === c.id && noAr(j.id) ? "on" : ""}"></i> ${rede.id === c.id && noAr(j.id) ? "Conectado" : "Desconectado"}</div></div>${dele.map((f) => bt("tr-painel", esc(f.nome || "Sem nome"), f.id)).join("")}${bt("tr-expulsar", "Remover", j.id)}</div>`;
      })
      .join("") || `<p class="info">Nenhum jogador entrou ainda.</p>`
  }</div>${m && c.banidos?.length ? `<div class="card"><h2>Removidos</h2>${c.banidos.map((b) => `<div class="row"><span class="grow">${esc(b.nome)}</span>${bt("tr-readmitir", "Permitir de novo", b.id)}</div>`).join("")}</div>` : ""}`;
}

function acaoTempoReal(b) {
  const { a, i, n } = b.dataset,
    c = camp() || DB.campanhas.find((c) => c.id === vista?.c);
  if (!c) return;
  const m = c.papel === "mestre",
    f = c.fichas.find((f) => f.id === i);
  if (a === "tr-fechar") {
    painel = null;
    return pintarPainel();
  }
  if (a === "tr-voltar") {
    vista = null;
    pagina = "campanha";
    return mostrar();
  }
  if (a === "tr-aba") {
    vista.aba = b.dataset.v;
    return verFicha();
  }
  if (a === "tr-painel" && f) {
    painel = { c: c.id, f: i };
    pintarPainel();
    return ladoFicha.querySelector('[data-a="tr-fechar"]')?.focus();
  }
  if (a === "tr-completa" && f) {
    if (!dadosFicha(c, f).inteira)
      return say("A ficha completa ainda não chegou. Espere o jogador se conectar.");
    vista = { c: c.id, f: i };
    pagina = "fichacamp";
    mostrar();
    return scrollTo(0, 0);
  }
  if (a === "tr-retrato" && f) return abrirProjecao("retrato", i);
  if (a === "tr-barra") {
    const alvo = c.fichas.find((f) => f.id === painel?.f);
    if (!alvo || ![-5, -1, 1, 5].includes(+n)) return;
    const pedido = { id: alvo.id, i: +i, n: txt(dadosFicha(c, alvo).bars[i]?.n), v: +n };
    if (ehDono(c, alvo)) {
      const local = DB.fichas.find((x) => x.id === alvo.id);
      if (local && mexerBarra(local, pedido)) {
        save();
        pintarPainel();
      }
      return;
    }
    if (!m) return;
    // quem muda é o navegador do dono; o valor novo volta pela mesa
    const k = rede.conns.find((k) => k.pid === alvo.dono && k.open);
    if (!envia(k, { t: "barra", ...pedido }))
      say("O jogador está desconectado. Não dá para mudar a ficha agora.");
    return;
  }
  if (a === "tr-visib" && f) {
    if (!m && !f.meu) return;
    if (!f.pub && !b.dataset.ok)
      return modal(
        `<h2>Tornar ${esc(f.nome || "a ficha")} pública?</h2><p>Os outros jogadores poderão ler a ficha inteira, incluindo descrição e anotações. Eles não conseguem editar.</p><button type="button" class="on" data-a="tr-visib" data-i="${esc(i)}" data-ok="1">Tornar pública</button>`,
      );
    if (janela.open) janela.close();
    if (m) {
      f.pub = !f.pub;
      return mudou(c);
    }
    return enviar({ t: "visib", id: i, pub: !f.pub });
  }
  if (!m) return;
  if (a === "tr-expulsar") {
    const j = c.jogadores.find((j) => j.id === i);
    if (!j) return;
    if (!b.dataset.ok)
      return modal(
        `<h2>Remover ${esc(j.nome)}?</h2><p>A pessoa sai da campanha com as fichas dela e não volta com este perfil. As fichas continuam no aparelho dela.</p><p>Ela ainda conhece o código. Para impedir a entrada com outro perfil, gere também um novo link em Convidar por link.</p><button type="button" class="on" data-a="tr-expulsar" data-i="${esc(i)}" data-ok="1">Remover jogador</button>`,
      );
    janela.close();
    return removerJogador(c, i);
  }
  if (a === "tr-readmitir") {
    c.banidos = c.banidos.filter((b) => b.id !== i);
    return mudou(c);
  }
  if (a === "tr-novolink") {
    if (!b.dataset.ok)
      return modal(
        `<h2>Gerar um novo link?</h2><p>O link e o código atuais param de funcionar na hora e todos são desconectados. Você vai precisar enviar o novo link ao grupo. Quem entrar por ele mantém os personagens.</p><button type="button" class="on" data-a="tr-novolink" data-ok="1">Gerar novo link</button>`,
      );
    novoLink(c);
    campanhas();
    return mostrarConvite(c);
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && painel && !janela.open) {
    painel = null;
    pintarPainel();
  }
});
