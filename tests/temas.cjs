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
    for (const nome of [
      "carne",
      "noite",
      "desejo",
      "realidade",
      "sangue",
      "conhecimento",
      "energia",
      "morte",
      "medo",
    ]) {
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
    for (const [i, n] of [10, 1, 4, 5, 10].entries()) {
      await p.click('[data-colecao="' + (i % 4) + '"]');
      assert.equal(await p.locator("[data-escolha]:visible").count(), n);
    }
    for (const nome of await p
      .locator("[data-escolha]")
      .evaluateAll((bs) => bs.map((b) => b.dataset.escolha))) {
      await p.click('[data-escolha="' + nome + '"]');
      assert.equal(await atual(), nome === "original" ? null : nome);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.click('[data-tema-acao="cancelar"]');
    }
    await p.selectOption('[data-opcao="nivel"]', "Imersivo");
    assert.equal(await p.locator("#poeira i").count(), 28);
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert(!(await p.locator("#poeira").isVisible()));
    await p.click('[data-tema-acao="cancelar"]');
    await p.click('[data-escolha="original"]');
    assert.equal(await atual(), null);
    await p.click('[data-tema-acao="cancelar"]');
    assert.equal(await atual(), "medo");
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.evaluate(() => scrollTo(0, 0));
    if (process.env.PREVIA)
      await p.screenshot({ path: process.env.PREVIA + "/perfil.jpg" });
    assert.deepEqual(erros, []);
    console.log("Temas OK");
  } finally {
    await browser.close();
  }
})();
