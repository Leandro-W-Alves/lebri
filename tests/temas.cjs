const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1150, height: 800 } });
    p.setDefaultTimeout(4000);
    const erros = [];
    p.on("pageerror", (e) => erros.push(e.message));
    await p.route(/^https:/, (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("index.html")).href,
    );
    const nav = (v) => p.click('#nav [data-v="' + v + '"]');
    const atual = () => p.getAttribute("html", "data-ambiente");
    for (const nome of ["carne", "noite", "desejo", "realidade"]) {
      await nav("perfil");
      await p.click('[data-escolha="' + nome + '"]');
      await nav("inicio");
      assert.equal(await atual(), nome);
      await p.click('[data-tema-acao="aplicar"]');
      await p.reload();
      assert.equal(await atual(), nome);
      if (process.env.PREVIA)
        await p.screenshot({ path: process.env.PREVIA + "/" + nome + ".jpg" });
    }
    await p.setViewportSize({ width: 375, height: 800 });
    await nav("perfil");
    await p.click('[data-escolha="original"]');
    assert.equal(await atual(), null);
    await p.click('[data-tema-acao="cancelar"]');
    assert.equal(await atual(), "realidade");
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.PREVIA)
      await p.screenshot({ path: process.env.PREVIA + "/perfil.jpg" });
    assert.deepEqual(erros, []);
    console.log("Temas OK");
  } finally {
    await browser.close();
  }
})();
