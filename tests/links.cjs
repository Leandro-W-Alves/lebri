const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const http = require("node:http");
const server = http.createServer((req, res) => {
  const path = req.url === "/" ? "index.html" : req.url.slice(1);
  if (
    !/^(index\.html|sw\.js|app\.webmanifest|forja\.svg|assets\/temas\/\w+\.(png|jpg|svg)|(js|css)\/[\w.-]+)$/.test(
      path,
    ) ||
    !fs.existsSync(path)
  ) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    "Content-Type",
    {
      jpg: "image/jpeg", png: "image/png", js: "text/javascript",
      css: "text/css",
      html: "text/html",
      webmanifest: "application/manifest+json",
      svg: "image/svg+xml",
    }[path.split(".").pop()] + ";charset=utf-8",
  );
  res.end(fs.readFileSync(path));
});

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const erros = [],
      base = "http://127.0.0.1:" + server.address().port + "/";
    async function pagina(url) {
      const p = await browser.newPage({
        viewport: { width: 1360, height: 850 },
      });
      p.on("pageerror", (e) => {
        console.error(e);
        erros.push(e.message);
      });
      p.setDefaultTimeout(6000);
      await p.route(/^https:/, (route) =>
        process.env.SDK &&
        route.request().url().startsWith("https://www.gstatic.com/firebasejs/")
          ? route.continue()
          : route.abort(),
      );
      await p.goto(url);
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      return p;
    }
    const m = await pagina(base);
    assert.equal(await m.title(), "LebriFichas");
    assert.equal(await m.textContent(".hero h1"), "LebriFichas");
    assert.equal(await m.textContent("#nav .marca .tx"), "Lebri");
    const snap = async (nome) => {
      if (process.env.CAPTURAR) {
        fs.mkdirSync("docs/previas", { recursive: true });
        await m.screenshot({ path: "docs/previas/" + nome + ".png" });
      }
    };
    await m.evaluate(
      'DB.eu.nome="Helena";DB.fichas.push(nova({nome:"Elara",desc:"Texto privado",itens:[{n:"Corda",p:1,q:2}]}));DB.favoritos=[DB.fichas[0].id];save();inicio()',
    );
    await snap("inicio");
    await m.setViewportSize({ width: 390, height: 844 });
    await snap("celular");
    assert(
      await m.evaluate("document.documentElement.scrollWidth<=innerWidth"),
    );
    await m.setViewportSize({ width: 1360, height: 850 });
    await m.click('#nav [data-v="personagens"]');
    await m.click('[data-a="abrir"]');
    await m.click('[data-a="jogo"]');
    await m.waitForFunction("S.jogo");
    await snap("ficha");
    await m.click('[data-a="link-gerar"]');
    await snap("compartilhar");
    const link = await m.inputValue("#enderecoLink");
    const j = await pagina(link);
    await j.waitForSelector('[data-a="link-importar"]');
    assert.equal(await j.evaluate("DB.fichas.length"), 0);
    await j.click('[data-a="link-importar"]');
    assert.equal(await j.evaluate("S.nome"), "Elara");
    assert.equal(await j.evaluate("S.desc"), "");
    assert.equal(await j.evaluate("S.itens[0].q"), 2);
    await m.keyboard.press("Escape");
    for (const sistema of ["op", "dnd", "obl"]) {
      const tamanho = await m.evaluate(async (sis) => {
        const f = nova({ ...MODELOS[sis].dados(), nome: "Mestre" });
        await criarLink(f, false);
        const tamanho = document.getElementById("enderecoLink")?.value.length;
        janela.close();
        return tamanho;
      }, sistema);
      console.log(sistema, tamanho);
      assert(tamanho > 100);
    }
    await m.click('#nav [data-v="campanhas"]');
    await m.click('[data-a="c-criar"]');
    await m.fill("#mn", "A Fortaleza do Eclipse");
    await m.click('[data-a="c-nova"]');
    await m.click('[data-a="c-convidar"]');
    const convite = await m.inputValue("#enderecoLink");
    await snap("convite");
    await j.goto(convite);
    assert.equal(await j.inputValue("#mc"), await m.evaluate("camp().codigo"));
    assert.equal(await j.evaluate("DB.campanhas.length"), 0);
    await m.keyboard.press("Escape");
    await m.evaluate(
      'Object.assign(camp(),{rodada:3,combate:["Elara","Guardião","Kael","Lyra"].map((n,i)=>({n,i:20-i*2,pv:18-i*3,max:20,pos:28+i*13,efeitos:[]}))});campAba="combate";campanhas()',
    );
    await snap("combate");
    await m.click('[data-a="c-owl"]');
    await snap("owlbear");
    await m.keyboard.press("Escape");
    await m.click('#nav [data-v="perfil"]');
    if (process.env.SDK) {
      await m.waitForFunction('conta.estado!=="carregando"');
      console.log("Firebase", await m.evaluate("conta.estado"));
      assert.equal(await m.evaluate("conta.estado"), "fora");
    } else await m.evaluate('conta.estado="fora";perfil()');
    await snap("perfil");
    await m.click('[data-a="p-criar"]');
    await m.fill("#pe", "teste@example.invalid");
    await m.fill("#ps", "exemplo-falso");
    await m.fill("#ps2", "diferente");
    await m.click('[data-a="p-criar"]');
    assert.match(await m.innerText("#log"), /iguais/);
    assert(
      await m.evaluate(
        '(()=>{arquivar(DB.fichas[0],"Manual");const d=locais();DB.versoes=[];DB.favoritos=[];for(const [k,json] of Object.entries(d))if(/^(versoes|preferencias)_/.test(k))aplicar(k,{json});return DB.versoes.length===1&&DB.favoritos[0]===DB.fichas[0].id})()',
      ),
    );
    await j.evaluate(async () => {
      DB.fichas[0].desc = "A".repeat(5500000);
      save();
      await filaBanco;
    });
    assert(await j.evaluate("bancoGrande"));
    await j.reload();
    await j.waitForSelector(".portal");
    assert.equal(await j.evaluate("DB.fichas[0].desc.length"), 5500000);
    assert.deepEqual(erros, []);
    console.log("Links, cadastro local e documentos OK");
  } finally {
    server.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
