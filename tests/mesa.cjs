// Dois navegadores lógicos, armazenamento separado e transporte em memória.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  path = require("node:path");
function instalarPeer() {
  class Eventos {
    on(k, fn) {
      (this[k + "Fns"] ??= []).push(fn);
    }
    emit(k, v) {
      for (const fn of this[k + "Fns"] || []) fn(v);
    }
  }
  class Conexao extends Eventos {
    send(data) {
      window.entregar(data);
    }
  }
  window.Peer = class extends Eventos {
    constructor(id) {
      super();
      window.peerTeste = this;
      setTimeout(() => this.emit("open"), 10);
    }
    connect() {
      window.fio = new Conexao();
      setTimeout(() => {
        fio.open = true;
        fio.emit("open");
      }, 20);
      return fio;
    }
    destroy() {}
  };
  window.receberTeste = (d) => {
    if (!window.fio) {
      window.fio = new Conexao();
      fio.open = true;
      peerTeste.emit("connection", fio);
    }
    fio.emit("data", d);
  };
}
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const m = await browser.newPage(),
      j = await browser.newPage(),
      erros = [];
    for (const p of [m, j]) {
      p.on("pageerror", (e) => {
        console.error(e);
        erros.push(e.message);
      });
      p.setDefaultTimeout(3500);
      await p.route(/^https?:/, (r) => r.abort());
      await p.exposeFunction("entregar", (d) =>
        (p === m ? j : m).evaluate((msg) => window.receberTeste(msg), d),
      );
      await p.addInitScript(instalarPeer);
      await p.goto(
        require("url").pathToFileURL(path.resolve("index.html")).href,
      );
      await p.click('[data-v="campanhas"]:visible');
    }
    await m.click('[data-a="c-criar"]');
    await m.fill("#mn", "Sala");
    await m.fill("#introCamp","Um novo começo");
    await m.click('[data-a="c-nova"]');
    const codigo = await m.evaluate("camp().codigo");
    await m.evaluate(
      'camp().quadro=[{n:"Pista",secreto:false},{n:"Segredo",secreto:true}];camp().notas="Oculto";camp().privada=true;publicar(camp(),"Reservado")',
    );
    await j.click('[data-a="c-entrar"]');
    await j.fill("#mc", codigo);
    await j.fill("#mj", "Luna");
    await j.click('[data-a="c-ok"]');
    await j.waitForFunction(() => camp()?.nome==="Sala");
    await j.waitForFunction(()=>camp().introducao==="Um novo começo" && camp().sistema===MODELOS.op.nome);
    assert(
      !/Segredo|Oculto|Reservado/.test(
        await j.evaluate("JSON.stringify(camp())"),
      ),
    );
    await m.click('[data-i="combate"]');
    await m.fill("#nomeMesa", "Luna");
    await m.click('[data-a="mesa-add"]');
    await j.waitForFunction(() => camp().combate.length===1);
    await j.click('[data-i="combate"]');
    assert.equal(await j.locator('[data-a="mesa-dano"]').count(), 0);
    // digitado e sem ficha: o grupo não recebe os PV até o mestre liberar
    assert(!("pv" in (await m.evaluate("mesaPublica(camp()).combate[0]"))));
    await m.click('[data-a="mesa-grupo"]');
    await m.click('[data-a="mesa-dano"]');
    await j.waitForFunction(() => camp().combate[0].pv===9);
    await j.click('[data-i="testes"]');
    await j.click('[data-a="ses-rolar"]');
    await m.waitForFunction(() => camp().rolagens.length===1);
    assert.equal(await j.locator('[data-a="c-owl"]').count(),0);
    assert.equal(await m.locator('[data-i="mesa"]').count(),0);
    await m.click('[data-a="c-owl"]');
    await m.fill("#owlbear","https://owlbear.rodeo.example.org/room/teste");
    await m.click('[data-a="c-salvar"]');
    assert(await m.isVisible("#owlbear"));
    const link="https://www.owlbear.rodeo/room/teste?convite=1&x=2";
    await m.fill("#owlbear",link);
    await m.click('[data-a="c-salvar"]');
    await j.waitForSelector(".atalhoOwl a");
    assert.equal(await j.getAttribute(".atalhoOwl a","href"),link);
    assert.equal(await j.getAttribute(".atalhoOwl a","target"),"_blank");
    await m.click('[data-a="c-owl"]');
    await m.fill("#owlbear","");
    await m.click('[data-a="c-salvar"]');
    await j.waitForSelector(".atalhoOwl a",{state:"detached"});
    assert(await m.evaluate(()=>{
      const antigo={...camp(),mapa:"imagem",cenas:[{mapa:"imagem"}],area:[true],nevoa:[true],combate:[{n:"Segredo",grupo:false,pos:0}],anterior:{combate:[{pos:0}]},encontros:[{combate:[{pos:1}]}]};
      const dados=textoCampanha(antigo);
      return !/imagem|nevoa|cenas|"pos"|"area"/.test(dados)&&antigo.combate[0].oculto&&mesaPublica(antigo).combate.length===0;
    }));
    assert.deepEqual(erros, []);
    console.log("Dois clientes simulados OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
