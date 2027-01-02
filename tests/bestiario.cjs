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
      jpg: "image/jpeg",
      png: "image/png",
      js: "text/javascript",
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
    const nav = () => m.click('#nav [data-v="bestiario"]');
    const click = (a) => m.click('[data-a="' + a + '"]');
    await nav();
    assert.equal(
      await m.evaluate(() => compendioCriaturas.map(fichaBest).length),
      162,
    );
    await m.selectOption("[data-filtro=sistema]", "D&D 5.5");
    assert.match(await m.textContent("#contBest"), /^63 /);
    await click("b-reset");
    await m.fill("input[type=search]", "aberracao de carne");
    await click("b-ver");
    await click("b-salvar");
    await nav();
    await click("b-pasta");
    await m.fill("#nomePastaBest", "Teste");
    await click("b-addp");
    await m.selectOption("[data-mover]", { label: "Teste" });
    await click("b-fav");
    await click("b-dup");
    await m.selectOption("[data-filtro=pasta]", { label: "Teste" });
    assert.equal(await m.locator("#cardsBest article").count(), 2);
    await m.reload();
    await nav();
    await click("b-pessoal");
    await m.selectOption("[data-filtro=pasta]", { label: "Teste" });
    await click("b-star");
    assert.equal(await m.locator("#cardsBest article").count(), 1);
    await m.setViewportSize({ width: 390, height: 800 });
    assert.equal(
      await m.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    await click("link-extra");
    const link = await m.inputValue("#enderecoLink");
    const j = await pagina(link);
    await j.click("[data-a=link-importar]");
    assert.equal(await j.evaluate(() => DB.criaturas[0].bars[0].v), 70);
    await j.click("#nav [data-v=bestiario]");
    await j.click("[data-a=b-nova]");
    await j.selectOption("#bm", "c_dnd");
    await j.fill("#bn", "Dragão");
    await j.fill("[name=nivel]", "1/2");
    await j.click("[data-a=b-criar]");
    assert.equal(await j.evaluate(() => DB.criaturas.at(-1).nivel.v), "1/2");

    assert.deepEqual(erros, []);
  } finally {
    await browser.close();
    server.close();
  }
})();
