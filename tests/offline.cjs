const http = require("node:http"),
  fs = require("node:fs"),
  assert = require("node:assert/strict"),
  { chromium } = require("playwright-core");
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
      jpg:"image/jpeg", png:"image/png", js: "text/javascript",
      css: "text/css",
      html: "text/html",
      webmanifest: "application/manifest+json",
      svg: "image/svg+xml",
    }[path.split(".").pop()] + ";charset=utf-8",
  );
  res.end(fs.readFileSync(path));
});
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const p = await browser.newPage();
    p.setDefaultTimeout(5000);
    await p.route(/^https:/, (r) => r.abort());
    await p.goto("http://127.0.0.1:" + server.address().port + "/");
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.context().setOffline(true);
    await p.reload();
    await p.click('#nav [data-v="perfil"]');
    const imagens = p.locator(".capaTema img");
    assert.equal(await imagens.count(), 18);
    await imagens.evaluateAll(lista => Promise.all(lista.map(img => img.decode())));
    await p.click('[data-escolha="noite"]');
    await p.click('[data-tema-acao="aplicar"]');
    await p.click('#nav [data-v="inicio"]');
    await p.click('[data-a="of-guia"]');
    assert(await p.locator("#guiaN").isVisible());
    console.log("Recarga offline OK");
  } finally {
    server.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
