function estadoEncontro(c) {
  const { combate, rodada, turno, registro, publico } = lerMesa(c);
  return { combate, rodada, turno, registro, publico };
}
function acaoMesa(b) {
  const c = camp(),
    a = b.dataset.a.slice(5),
    i = b.dataset.i;
  if (!c || pagina !== "campanha") return;
  if (a === "tela")
    return document.fullscreenElement
      ? document.exitFullscreen()
      : document.querySelector(".rolamapa")?.requestFullscreen();
  if (a === "zoom") {
    zoomMesa = Math.max(1, Math.min(3, zoomMesa + Number(i)));
    return campanhas();
  }
  if (c.papel !== "mestre") return;
  if (["cena", "apagarCena", "gravarCena", "som", "loop", "parar"].includes(a))
    return acaoCena(a, c, i);
  if (a === "limparArea") {
    c.area = [];
    return mudou(c);
  }
  if (a === "modo") {
    ferramentaMesa = i;
    return campanhas();
  }
  if (a === "casa" || a === "cobrir" || a === "revelar") {
    const d = lerMesa(c);
    if (a !== "casa") c.nevoa = Array(96).fill(a === "cobrir");
    else if (ferramentaMesa === "névoa") {
      c.nevoa = d.nevoa;
      c.nevoa[i] = !c.nevoa[i];
    } else {
      const token = d.combate[tokenMesa];
      if (!token) return say("Escolha um participante do combate.");
      if (ferramentaMesa === "medir")
        return say(
          "Distância de " +
            token.n +
            ": " +
            Math.hypot(
              (token.pos % 12) - (i % 12),
              Math.floor(token.pos / 12) - Math.floor(i / 12),
            ).toFixed(1) +
            " casas",
        );
      if (ferramentaMesa === "mover") c.combate[tokenMesa].pos = +i;
      else {
        const raio = ["círculo", "quadrado"].includes(ferramentaMesa)
          ? limitarMesa(prompt("Raio em casas", "2"), 12)
          : 1;
        if (!raio) return;
        c.area = areaMesa(ferramentaMesa, token.pos, +i, raio);
      }
    }
    return mudou(c);
  }
  if (["nota", "publicar", "feito", "excluir"].includes(a)) {
    const q = (c.quadro ??= []);
    if (a === "nota") {
      if (!campoMesa("tituloQ") || q.length >= 100)
        return say("Informe o título. Limite de 100 cartões.");
      q.unshift({
        tipo: campoMesa("tipoQ"),
        n: campoMesa("tituloQ"),
        texto: campoMesa("textoQ"),
        secreto: document.getElementById("privQ").checked,
      });
    } else if (a === "publicar") q[i].secreto = !q[i].secreto;
    else if (a === "feito") q[i].feito = !q[i].feito;
    else if (confirm("Excluir cartão?")) q.splice(+i, 1);
    return mudou(c);
  }
  const antes = estadoEncontro(c),
    d = structuredClone(antes),
    grupo = d.combate,
    x = grupo[parseInt(i)];
  let log = "",
    quem = x;
  switch (a) {
    case "add": {
      if (grupo.length >= 96) return say("A mesa está cheia.");
      const fonte = campoMesa("fonteMesa"),
        f = fonte === "" ? null : [...c.fichas, ...DB.criaturas][+fonte];
      const n = campoMesa("nomeMesa") || f?.nome;
      if (!n) return say("Informe um nome ou escolha uma ficha.");
      const vida = f?.bars?.find((b) => /vida|^pv$/i.test(b.n)) || f?.bars?.[0];
      const max = limitarMesa(campoMesa("vidaMesa") || vida?.m) || 10;
      const pos = Array.from({ length: 96 }, (_, k) => k).find(
        (k) => !grupo.some((t) => t.pos === k),
      );
      const atual = grupo[d.turno];
      quem = {
        n,
        i: Math.max(-999, Math.min(999, +(campoMesa("iniMesa") || rnd(20)))),
        max,
        pv: campoMesa("vidaMesa")
          ? max
          : Math.min(max, limitarMesa(vida?.v ?? max)),
        pos,
        efeitos: [],
        // escolhido na lista: ficha do grupo ou não. Digitado: confere pelo nome
        grupo: f ? c.fichas.includes(f) && fichaDoGrupo(f) : nomeDoGrupo(c, n),
      };
      grupo.push(quem);
      grupo.sort((a, b) => b.i - a.i);
      if (atual && (d.turno || d.rodada > 1)) d.turno = grupo.indexOf(atual);
      log = n + " entrou";
      break;
    }
    case "grupo":
      x.grupo = !x.grupo;
      break;
    case "sair":
      grupo.splice(+i, 1);
      if (+i < d.turno) d.turno--;
      if (d.turno >= grupo.length) d.turno = 0;
      log = x.n + " saiu";
      break;
    case "dano":
    case "cura": {
      const valor = limitarMesa(campoMesa("pv" + i));
      if (!valor) return say("Informe a quantidade.");
      x.pv = Math.max(
        0,
        Math.min(x.max, x.pv + (a === "cura" ? valor : -valor)),
      );
      log = x.n + " · " + a + " · " + x.pv + "/" + x.max + " PV";
      break;
    }
    case "efeito": {
      if (x.efeitos.length >= 10) return say("Limite de dez condições.");
      const n = prompt("Nome da condição")?.trim();
      if (!n) return;
      const t = limitarMesa(
        prompt("Duração em rodadas, incluindo a atual", "1"),
        99,
      );
      if (!t) return;
      x.efeitos.push({ n: txt(n), t });
      log = x.n + " · " + n;
      break;
    }
    case "remover":
      x.efeitos.splice(+i.split("-")[1], 1);
      log = x.n + " · condição removida";
      break;
    case "vez":
      proximoTurno(d);
      quem = grupo[d.turno];
      log = "Turno de " + quem.n;
      break;
    case "guardar": {
      const n = prompt("Nome do encontro")?.trim();
      if (!n) return;
      (c.encontros ??= []).push({ n: txt(n), combate: grupo });
      return mudou(c);
    }
    case "carregar":
    case "fim":
      if (grupo.length && !confirm("Substituir o combate atual?")) return;
      d.combate = a === "fim" ? [] : structuredClone(c.encontros[i].combate);
      d.rodada = 1;
      d.turno = 0;
      d.registro = [];
      d.publico = [];
      break;
    case "voltar":
      if (!c.anterior) return;
      Object.assign(c, c.anterior);
      delete c.anterior;
      return mudou(c);
    default:
      return;
  }
  if (log) {
    const r = "R" + d.rodada + " · ";
    d.registro.unshift(r + log);
    if (!sobNevoa(c, quem))
      d.publico.unshift(
        r +
          (["dano", "cura"].includes(a) && !quem.grupo
            ? quem.n + " · " + a
            : log),
      );
  }
  for (const l of [d.registro, d.publico]) l.length = Math.min(20, l.length);
  c.anterior = antes;
  Object.assign(c, d);
  tokenMesa = Math.min(tokenMesa, Math.max(0, d.combate.length - 1));
  mudou(c);
}
document.addEventListener("change", async (e) => {
  if (e.target.id === "somMesa") return somLocal(e.target.files[0]);
  if (e.target.id === "tokenMesa") tokenMesa = +e.target.value;
  const c = camp();
  if (
    e.target.id !== "mapaMesa" ||
    c?.papel !== "mestre" ||
    !e.target.files.length
  )
    return;
  try {
    const arq = e.target.files[0];
    let src = await foto(arq, 1200);
    if (!img(src)) src = await foto(arq, 650);
    if (!img(src)) return say("Mapa muito grande. Use uma imagem menor.");
    if (c !== camp()) return;
    c.mapa = src;
    mudou(c);
  } catch {
    say("Não foi possível abrir o mapa.");
  }
});
