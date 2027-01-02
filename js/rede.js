// Conexão da campanha: navegador do mestre <-> navegador de cada jogador (PeerJS).
// Ordem das mensagens: jogador "quem" (desafio) -> mestre "sou" (assinatura) -> jogador "oi" (perfil e fichas).
// Depois disso o mestre manda "estado" só com o que mudou para aquele jogador.
// Tudo que chega pela rede é limpo antes de ser guardado ou mostrado.
const LIMITE_REDE = {
  jogadores: 30,
  porJogador: 20,
  fichas: 100,
  espera: 40,
  ficha: 400000, // caracteres de uma ficha completa, sem a foto
  mensagens: 80, // por jogador a cada 10 segundos
};
const MOTIVO_FORA = {
  removido: "O mestre removeu você desta campanha.",
  link: "O mestre gerou um novo link. Peça o novo convite a ele.",
  cheia: "A campanha está cheia.",
};
const ESPERA_REDE = 10000;
const redeVazia = () => ({
  peer: null,
  id: null,
  conns: [],
  espera: new Set(), // conexões que ainda não se apresentaram
  estado: "",
  enviado: new Map(),
});
let rede = redeVazia();
// fichas públicas dos outros, só na memória do jogador: id -> {bruta, f}
let cheias = new Map();

function desligar() {
  const velha = rede;
  rede = redeVazia();
  cheias = new Map();
  for (const t of ["volta", "tDifusao", "tAviso"]) clearTimeout(velha[t]);
  velha.peer?.destroy();
}
function envia(k, m) {
  try {
    if (k?.open) {
      k.send(m);
      return true;
    }
  } catch (e) {
    console.warn("Envio falhou", e);
  }
  return false;
}
const redeCampanha = () => DB.campanhas.find((c) => c.id === rede.id);
const noAr = (pid) => rede.conns.some((k) => k.pid === pid && k.open);

// ---------- Identidade do mestre ----------
// Sem isto, quem tivesse o código poderia ocupar o lugar do mestre ausente e receber as fichas.
const CURVA = { name: "ECDSA", namedCurve: "P-256" },
  ASSINATURA = { name: "ECDSA", hash: "SHA-256" };
const paraB64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const textoProva = (codigo, desafio) =>
  new TextEncoder().encode(`lebri|${codigo}|${desafio}`);
const criandoChave = new Map();
async function chaveMestre(c) {
  if (c.chave) return c.chave;
  if (!criandoChave.has(c.id))
    criandoChave.set(
      c.id,
      (async () => {
        const par = await crypto.subtle.generateKey(CURVA, true, [
          "sign",
          "verify",
        ]);
        c.chave ??= {
          pub: paraB64(await crypto.subtle.exportKey("raw", par.publicKey)),
          priv: await crypto.subtle.exportKey("jwk", par.privateKey),
        };
        criandoChave.delete(c.id);
        save();
        return c.chave;
      })(),
    );
  return criandoChave.get(c.id);
}
// resumo curto da chave pública, levado no link de convite
async function marcaDaChave(pub) {
  const h = await crypto.subtle.digest("SHA-256", deB64(pub));
  return paraB64(h.slice(0, 12)).replaceAll("+", "-").replaceAll("/", "_");
}
async function provar(c, desafio) {
  const { pub, priv } = await chaveMestre(c);
  const k = await crypto.subtle.importKey("jwk", priv, CURVA, false, ["sign"]);
  return {
    t: "sou",
    pub,
    s: paraB64(
      await crypto.subtle.sign(ASSINATURA, k, textoProva(c.codigo, desafio)),
    ),
  };
}
async function conferirMestre(c, d, desafio) {
  try {
    const pub = txt(d.pub, 200);
    if (c.mpub && c.mpub !== pub) return false;
    if (!c.mpub && c.marca && c.marca !== (await marcaDaChave(pub)))
      return false;
    const k = await crypto.subtle.importKey("raw", deB64(pub), CURVA, false, [
      "verify",
    ]);
    return await crypto.subtle.verify(
      ASSINATURA,
      k,
      deB64(txt(d.s, 200)),
      textoProva(c.codigo, desafio),
    );
  } catch {
    return false;
  }
}

// ---------- Fichas que vão para a mesa ----------
// A árvore fica de fora: o que ela dá já está na ficha.
function fichaInteira(f) {
  const { id, foto, skt, dnd, refs, calculos, receitas, jogo, ...r } = f;
  return { ...r, bars: f.bars.filter((b) => !b.oc) };
}
function limpaInteira(d) {
  try {
    if (!d || JSON.stringify(d).length > LIMITE_REDE.ficha) return null;
    const { skt, dnd, criatura, foto, ...resto } = d;
    return dadosLink(resto, false);
  } catch {
    return null;
  }
}
const minhasFichas = (c) =>
  (c.meus || [])
    .map((id) => DB.fichas.find((f) => f.id === id))
    .filter(Boolean);
function pacoteFicha(f) {
  const antes = rede.enviado.get(f.id),
    ficha = limpaFicha(f),
    inteira = JSON.parse(JSON.stringify(fichaInteira(f)));
  const j = JSON.stringify([{ ...ficha, foto: "" }, inteira]);
  if (antes?.j === j && antes.foto === ficha.foto) return null;
  rede.enviado.set(f.id, { j, foto: ficha.foto });
  const mesmaFoto = antes?.foto === ficha.foto;
  if (mesmaFoto) ficha.foto = "";
  return { ficha, inteira, mesmaFoto };
}
function guardarPropria(c, f) {
  const r = { ...limpaFicha(f), dono: DB.eu.id },
    i = c.fichas.findIndex((x) => x.id === f.id);
  if (i < 0) c.fichas.push({ ...r, pub: false });
  else if (c.fichas[i].dono === DB.eu.id)
    c.fichas[i] = { ...r, pub: !!c.fichas[i].pub };
}
// chamada a cada save(): a mesa recebe a edição em até meio segundo
function avisarMesa() {
  if (!rede.id || rede.tAviso) return;
  const r = rede;
  r.tAviso = setTimeout(() => {
    r.tAviso = 0;
    if (rede === r) enviarFichas();
  }, 350);
}
function enviarFichas() {
  const c = redeCampanha();
  if (!c) return;
  if (c.papel !== "mestre") {
    if (!rede.conns[0]?.open) return;
    for (const f of minhasFichas(c)) {
      const p = pacoteFicha(f);
      if (p) envia(rede.conns[0], { t: "ficha", ...p });
    }
    return;
  }
  const mudadas = minhasFichas(c).filter(pacoteFicha);
  if (!mudadas.length) return;
  mudadas.forEach((f) => guardarPropria(c, f));
  save();
  difundir(c);
  fichasMudaram(mudadas.map((f) => f.id));
}
function receberFicha(c, k, x, nova) {
  const r = limpaFicha(x?.ficha),
    pid = k.pid;
  if (!r.id) return null;
  if (c.tiradas?.includes(r.id)) {
    if (!nova) {
      envia(k, { t: "tirada", id: r.id });
      return null;
    }
    c.tiradas = c.tiradas.filter((id) => id !== r.id);
  }
  const i = c.fichas.findIndex((f) => f.id === r.id),
    velha = c.fichas[i];
  if (velha && velha.dono !== pid) return null;
  if (
    !velha &&
    (c.fichas.length >= LIMITE_REDE.fichas ||
      c.fichas.filter((f) => f.dono === pid).length >= LIMITE_REDE.porJogador)
  )
    return null;
  if (x.mesmaFoto) r.foto = velha?.foto || "";
  const e = {
    ...r,
    dono: pid,
    pub: !!velha?.pub,
    f: limpaInteira(x.inteira) || velha?.f,
  };
  if (velha) c.fichas[i] = e;
  else c.fichas.push(e);
  return velha ? "mudou" : "entrou";
}

// ---------- Mestre ----------
// O que cada jogador pode ver, em pedaços. Notas, cartões e fichas privadas nunca entram aqui.
function visao(c, pid) {
  const p = {
    nome: c.nome,
    owlbear: linkOwlbear(c.owlbear),
    sistema: c.sistema || "",
    introducao: c.introducao || "",
    foto: c.foto || "",
    mundo: c.mundo,
    agenda: c.agenda,
    ...mesaPublica(c),
    rolagens: c.rolagens.filter((r) => r.q !== "Só você"),
    mestre: { nome: DB.eu.nome, foto: DB.eu.foto || "" },
    jogadores: c.jogadores.map((j) => ({ nome: j.nome, foto: j.foto || "" })),
    ids: c.fichas.map((f) => f.id),
  };
  for (const f of c.fichas) {
    const meu = f.dono === pid,
      ve = meu || !!f.pub;
    p["f:" + f.id] = {
      nome: f.nome,
      de: nomeDono(c, f),
      meu,
      pub: !!f.pub,
      noAr: f.dono === DB.eu.id || noAr(f.dono),
      ...(ve && { attrs: f.attrs, bars: f.bars }),
    };
    p["foto:" + f.id] = f.foto || "";
    if (ve && !meu) {
      const local = DB.fichas.find((x) => x.id === f.id),
        inteira =
          f.dono === DB.eu.id && local
            ? JSON.parse(JSON.stringify(fichaInteira(local)))
            : f.f;
      if (inteira) p["c:" + f.id] = inteira;
    }
  }
  return p;
}
function difundir(c) {
  if (c.papel !== "mestre" || rede.id !== c.id || rede.tDifusao) return;
  const r = rede;
  r.tDifusao = setTimeout(() => {
    r.tDifusao = 0;
    if (rede === r) for (const k of r.conns) mandarVisao(c, k);
  }, 60);
}
function mandarVisao(c, k) {
  if (!k.open) return;
  const agora = visao(c, k.pid),
    d = {},
    visto = (k.visto ??= new Map());
  for (const [x, v] of Object.entries(agora)) {
    const j = JSON.stringify(v);
    if (visto.get(x) === j) continue;
    d[x] = v;
    visto.set(x, j);
  }
  for (const x of [...visto.keys()])
    if (!(x in agora)) {
      d[x] = null;
      visto.delete(x);
    }
  if (Object.keys(d).length && !envia(k, { t: "estado", d })) k.visto = null;
}
function dispensar(k, m) {
  envia(k, { t: "fora", m });
  rede.conns = rede.conns.filter((x) => x !== k);
  setTimeout(() => k.close?.(), 600);
}
function receberJogador(c, k) {
  const { espera } = rede;
  if (espera.size >= LIMITE_REDE.espera) return k.close?.();
  espera.add(k);
  setTimeout(() => {
    espera.delete(k);
    if (!k.pid) k.close?.();
  }, 20000);
  let inicio = Date.now(),
    qtd = 0;
  k.on("data", async (d) => {
    if (Date.now() - inicio > ESPERA_REDE) {
      inicio = Date.now();
      qtd = 0;
    }
    if (++qtd > LIMITE_REDE.mensagens) return k.close?.();
    if (rede.id !== c.id) return;
    const t = d?.t;
    if (t === "quem") {
      if (k.provado) return;
      k.provado = true;
      return envia(k, await provar(c, txt(d.n, 80)));
    }
    if (t === "oi") return entrarJogador(c, k, d);
    if (!k.pid || !rede.conns.includes(k)) return;
    const j = c.jogadores.find((j) => j.id === k.pid);
    if (t === "ficha") {
      const r = receberFicha(c, k, d, d.nova === true);
      if (!r) return;
      save();
      difundir(c);
      return fichasMudaram([txt(d.ficha.id, 30)], r === "entrou");
    }
    if (t === "visib") {
      const f = c.fichas.find((f) => f.id === d.id && f.dono === k.pid);
      if (!f) return;
      f.pub = d.pub === true;
    } else if (t === "perfil" && j)
      Object.assign(j, { nome: txt(d.nome) || "Jogador", foto: img(d.foto) });
    else if (t === "tirar")
      c.fichas = c.fichas.filter((f) => !(f.id === d.id && f.dono === k.pid));
    else if (t === "rolar") anotar(c, j?.nome, txt(d.texto, 300));
    else return;
    mudou(c);
  });
  k.on("close", () => {
    rede.conns = rede.conns.filter((x) => x !== k);
    if (rede.id !== c.id) return;
    difundir(c);
    atualizar();
  });
}
function entrarJogador(c, k, d) {
  if (k.pid || !k.provado) return;
  const pid = txt(d.pid, 40);
  if (!/^[a-z0-9]{8,40}$/i.test(pid)) return;
  if (c.banidos?.some((b) => b.id === pid)) return dispensar(k, "removido");
  const nome = txt(d.nome) || "Jogador",
    j = c.jogadores.find((j) => j.id === pid);
  if (!j && c.jogadores.length >= LIMITE_REDE.jogadores)
    return dispensar(k, "cheia");
  k.pid = pid;
  rede.espera.delete(k);
  rede.conns.push(k);
  if (j) Object.assign(j, { nome, foto: img(d.foto) });
  else c.jogadores.push({ id: pid, nome, foto: img(d.foto) });
  for (const x of lista(d.fichas).slice(0, LIMITE_REDE.porJogador))
    receberFicha(c, k, x, false);
  mudou(c);
}

// ---------- Jogador ----------
function ligarJogador(c, peer, estado, denovo) {
  const k = peer.connect(peerId(c.codigo), { reliable: true }),
    desafio = paraB64(crypto.getRandomValues(new Uint8Array(24))),
    partes = new Map();
  let certo = false,
    acabou = false;
  const prazo = setTimeout(() => {
    if (certo || acabou) return;
    estado("Mestre offline ou código errado");
    denovo();
  }, 12000);
  k.on("open", () => envia(k, { t: "quem", n: desafio }));
  k.on("data", async (d) => {
    if (rede.peer !== peer || acabou) return;
    if (d?.t === "sou" && !certo) {
      const ok = await conferirMestre(c, d, desafio);
      if (rede.peer !== peer || certo) return;
      clearTimeout(prazo);
      if (!ok) {
        acabou = true;
        estado("⚠️ Quem respondeu não é o mestre desta campanha.");
        k.close?.();
        return denovo(30000);
      }
      certo = true;
      c.mpub = txt(d.pub, 200);
      juntarAntiga(c);
      rede.conns = [k];
      rede.enviado = new Map();
      return envia(k, {
        t: "oi",
        pid: c.pid || DB.eu.id,
        nome: DB.eu.nome,
        foto: DB.eu.foto || "",
        fichas: minhasFichas(c).map(pacoteFicha),
      });
    }
    if (!certo) return;
    if (d?.t === "estado") return receberEstado(c, partes, d.d);
    if (d?.t === "barra") return barraPeloMestre(c, d);
    if (d?.t === "tirada" && c.meus?.includes(d.id)) {
      const f = DB.fichas.find((f) => f.id === d.id);
      c.meus = c.meus.filter((id) => id !== d.id);
      rede.enviado.delete(d.id);
      save();
      say(
        `O mestre desvinculou ${f?.nome || "uma ficha"} da campanha. A ficha continua em Personagens.`,
      );
      return atualizar();
    }
    if (d?.t === "fora" && Object.hasOwn(MOTIVO_FORA, d.m)) {
      acabou = true;
      c.fora = d.m;
      c.fichas = [];
      save();
      desligar();
      ligar(c);
      atualizar();
    }
  });
  k.on("close", () => {
    clearTimeout(prazo);
    if (rede.peer !== peer || acabou) return;
    acabou = true;
    rede.conns = [];
    estado("Mestre offline. Tentando reconectar…");
    denovo(3500);
  });
}
// o mesmo mestre com um link novo: aproveita os personagens da entrada antiga
function juntarAntiga(c) {
  const velha = DB.campanhas.find(
    (x) => x !== c && x.papel !== "mestre" && x.mpub === c.mpub,
  );
  if (!velha) return save();
  c.meus = [...new Set([...(velha.meus || []), ...(c.meus || [])])];
  if (velha.pid) c.pid = velha.pid;
  DB.campanhas = DB.campanhas.filter((x) => x !== velha);
  save();
}
function receberEstado(c, partes, d) {
  const chaves = Object.keys(d || {}).slice(0, 1000);
  for (const x of chaves)
    if (d[x] === null) partes.delete(x);
    else partes.set(x, d[x]);
  const g = Object.fromEntries(
    ["rodada", "turno", "combate", "quadro", "registro"].map(
      (x) => [x, partes.get(x)],
    ),
  );
  const antes = new Map(c.fichas.map((f) => [f.id, f]));
  const ids = [...new Set(lista(partes.get("ids")).map((id) => txt(id, 30)))];
  Object.assign(c, {
    nome: txt(partes.get("nome")),
    owlbear: linkOwlbear(partes.get("owlbear")),
    sistema: txt(partes.get("sistema"),100),
    introducao: txt(partes.get("introducao"),2000),
    foto: img(partes.get("foto")),
    mundo: txt(partes.get("mundo"), 5000),
    agenda: lista(partes.get("agenda")).map((a) => ({
      d: txt(a?.d, 10),
      t: txt(a?.t, 200),
    })),
    ...lerMesa(g),
    rolagens: lista(partes.get("rolagens")).map((r) => ({
      q: txt(r?.q),
      t: txt(r?.t, 300),
    })),
    jogadores: lista(partes.get("jogadores")).map((j) => ({
      nome: txt(j?.nome),
      foto: img(j?.foto),
    })),
    mestre: {
      nome: txt(partes.get("mestre")?.nome),
      foto: img(partes.get("mestre")?.foto),
    },
    fichas: ids.map((id) => {
      const r = partes.get("f:" + id);
      return {
        ...limpaFicha({ ...r, id, foto: partes.get("foto:" + id) }),
        de: txt(r?.de),
        meu: !!r?.meu,
        pub: !!r?.pub,
        noAr: !!r?.noAr,
      };
    }),
  });
  for (const id of new Set([...cheias.keys(), ...ids])) {
    const bruta = partes.get("c:" + id);
    if (!bruta) cheias.delete(id);
    else if (cheias.get(id)?.bruta !== bruta)
      cheias.set(id, { bruta, f: limpaInteira(bruta) });
  }
  for (const f of c.fichas) {
    const a = antes.get(f.id);
    if (!f.meu || !a?.meu || a.pub === f.pub) continue;
    say(
      `${f.nome || "Sua ficha"} agora está ${f.pub ? "pública: o grupo pode ler" : "privada"}.`,
    );
  }
  rede.estado = "Conectado ao mestre";
  save();
  const fichas = chaves.filter((x) => /^(f|foto|c):/.test(x));
  fichasMudaram(
    fichas.map((x) => x.slice(x.indexOf(":") + 1)),
    fichas.length < chaves.length,
  );
}
// só as barras, só das fichas que este jogador levou para a campanha
function barraPeloMestre(c, d) {
  const f =
    c.meus?.includes(d.id) && DB.fichas.find((f) => f.id === d.id);
  const b = f && mexerBarra(f, d);
  if (!b) return;
  save();
  redesenharFicha(f);
  say(`O mestre mudou ${b.n} de ${f.nome || "sua ficha"}: ${b.v}/${b.m}`);
}
function mexerBarra(f, { i, n, v }) {
  const b = f.bars.filter((b) => !b.oc)[i],
    q = Math.trunc(+v);
  if (!b || txt(b.n) !== n || !q || Math.abs(q) > 999) return null;
  b.v = Math.max(0, Math.min(+b.m || 0, (+b.v || 0) + q));
  return b;
}

// ---------- Ligar ----------
function ligar(c) {
  if (rede.id === c.id && rede.peer && !rede.peer.destroyed) return;
  const texto = rede.id === c.id && rede.estado;
  desligar();
  rede.id = c.id;
  const mestre = c.papel === "mestre";
  if (!mestre && c.fora) {
    rede.estado = MOTIVO_FORA[c.fora] || MOTIVO_FORA.removido;
    return;
  }
  if (!window.Peer || !crypto.subtle) {
    rede.estado = "Sem conexão: recarregue com internet";
    return;
  }
  rede.estado = texto || "Conectando…";
  const peer = (rede.peer = mestre
    ? new Peer(peerId(c.codigo), window.PEER_OPTS)
    : new Peer(window.PEER_OPTS));
  const estado = (t) => {
    if (rede.peer !== peer || rede.estado === t) return;
    rede.estado = t;
    atualizar();
  };
  const denovo = (ms = ESPERA_REDE) => {
    if (rede.peer !== peer) return;
    clearTimeout(rede.volta);
    rede.volta = setTimeout(() => {
      if (rede.peer !== peer || !DB.campanhas.includes(c)) return;
      peer.destroy();
      ligar(c);
    }, ms);
  };
  peer.on("error", (e) => {
    if (rede.conns.some((k) => k.open)) return;
    estado(
      e.type === "unavailable-id"
        ? "Campanha já aberta em outra aba. Tentarei de novo."
        : e.type === "peer-unavailable"
          ? "Mestre offline ou código errado"
          : "Sem conexão. Tentarei de novo.",
    );
    denovo();
  });
  // caiu só o servidor de encontro: quem já está conectado continua
  peer.on("disconnected", () =>
    setTimeout(() => {
      if (rede.peer === peer && !peer.destroyed && peer.disconnected)
        peer.reconnect();
    }, 3000),
  );
  peer.on("open", () => {
    if (rede.peer !== peer) return;
    if (mestre) return estado("Online: jogadores podem entrar");
    if (!rede.conns.length) ligarJogador(c, peer, estado, denovo);
  });
  if (mestre) peer.on("connection", (k) => receberJogador(c, k));
}
// abrir a ficha de uma campanha já deixa o mestre acompanhar
function ligarPelaFicha(f) {
  const suas = DB.campanhas.filter(
    (c) => c.papel !== "mestre" && !c.fora && c.meus?.includes(f.id),
  );
  if (suas.length && !rede.id) ligar(suas.at(-1));
}

// ---------- Controles do mestre ----------
function removerJogador(c, pid) {
  const j = c.jogadores.find((j) => j.id === pid);
  if (!j) return;
  c.banidos = [
    ...(c.banidos || []).filter((b) => b.id !== pid),
    { id: pid, nome: j.nome },
  ].slice(-200);
  c.jogadores = c.jogadores.filter((x) => x !== j);
  c.fichas = c.fichas.filter((f) => f.dono !== pid);
  rede.conns.filter((k) => k.pid === pid).forEach((k) => dispensar(k, "removido"));
  mudou(c);
}
function novoLink(c) {
  rede.conns.forEach((k) => envia(k, { t: "fora", m: "link" }));
  c.codigo = novoCodigo();
  save();
  // dá tempo de o aviso chegar antes de fechar a conexão antiga
  const r = rede;
  setTimeout(() => {
    if (rede !== r) return;
    desligar();
    ligar(c);
    atualizar();
  }, 700);
}
function desvincular(c, id) {
  const f = c.fichas.find((f) => f.id === id);
  c.meus = (c.meus || []).filter((x) => x !== id);
  rede.enviado.delete(id);
  if (c.papel !== "mestre") {
    save();
    return enviar({ t: "tirar", id });
  }
  c.fichas = c.fichas.filter((x) => x !== f);
  if (f && f.dono !== DB.eu.id) {
    c.tiradas = [...new Set([...(c.tiradas || []), id])].slice(-200);
    rede.conns
      .filter((k) => k.pid === f.dono)
      .forEach((k) => envia(k, { t: "tirada", id }));
  }
  mudou(c);
}
