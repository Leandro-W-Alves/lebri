const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 800 } });
    p.setDefaultTimeout(3500);
    const erros = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      erros.push(e.message);
    });
    await p.route(/^https:/, (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("index.html")).href,
    );
    const click = (a) => p.click('[data-a="' + a + '"]'),
      next = () => click("of-atributos");
    for (const m of ["op", "dnd", "obl"]) {
      await p.click('#nav [data-v="personagens"]');
      await click("novo");
      await p.fill("#guiaN", "Teste " + m);
      await p.selectOption("#guiaM", m);
      await next();
      if (m === "op") {
        await p.check("#guia-pd");
        await p.check("#guia-separar");
        await p.selectOption("#guia-nivel", "2");
      }
      await next();
      if (process.env.PREVIA)
        await p.screenshot({
          path: process.env.PREVIA + "/guia-" + m + ".jpg",
        });
      if (m !== "dnd") {
        await next();
        assert(await p.isVisible("#ga0"));
        for (const [i, n] of (m === "op"
          ? [3, 2, 1, 1, 2]
          : [3, 2, 3, 2, 0]
        ).entries())
          await p.fill("#ga" + i, String(n));
      }
      await next();
      assert(await p.isVisible("#gconta"));
      assert(
        await p.evaluate(() => janela.scrollWidth <= janela.clientWidth + 1),
      );
      const escolhas = await p.evaluate(() => {
        const { q, papel, lista } = treinosGuia();
        return (papel.length ? papel : lista).slice(0, q);
      });
      for (const x of escolhas) await p.check('[data-treino="' + x + '"]');
      await click("of-criar");
      const f = await p.evaluate(() => DB.fichas.at(-1));
      assert.equal(f.nome, "Teste " + m);
      if (m === "op") {
        assert.equal(f.bars[0].m, 28);
        assert.equal(f.bars[1].m, 11);
        assert.equal(f.skills.filter((x) => x.b === 5).length, 6);
      }
      if (m === "obl") {
        assert.equal(f.skills.filter((x) => x.e).length, 3);
        assert.equal(
          f.bars.slice(0, 5).reduce((s, b) => s + b.m, 0),
          18,
        );
      }
      if (m === "dnd") assert.equal(f.bars[0].m, 13);
      console.log(m, "OK");
    }
    await p.setViewportSize({ width: 1200, height: 850 });
    await p.click('#nav [data-v="personagens"]');
    await p.click('[data-v="modelos"]');
    await p.click('[data-a="m-usar"][data-i="dnd"]');
    assert.equal(await p.inputValue("#guiaM"), "dnd");
    await p.fill("#guiaN", "Mara");
    await next();
    await p.selectOption("#guia-dd", "mag");
    await next();
    await p.selectOption("#guia-metodo", "Compra de pontos");
    await p.click('[data-passo="sugerir"]');
    assert.equal(await p.inputValue("#ga3"), "15");
    await p.click('[data-passo="voltar"]');
    assert.equal(await p.inputValue("#guia-dd"), "mag");
    if (process.env.PREVIA)
      await p.screenshot({ path: process.env.PREVIA + "/guia.jpg" });
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => DB.fichas.length), 3);
    await p.click('#nav [data-v="campanhas"]');
    await click("c-criar");
    await p.fill("#mn", "Mesa");
    await click("c-nova");
    await click("c-add");
    await p.click('[data-a="c-por"][data-i=""]');
    await p.fill("#guiaN", "Lua");
    await next();
    await p.check("#guia-manual");
    await next();
    await next();
    await p.fill('[data-recurso="PV"]', "37");
    await click("of-criar");
    assert(
      await p.evaluate(
        () =>
          camp().meus.includes(DB.fichas.at(-1).id) &&
          DB.fichas.at(-1).bars[0].m === 37,
      ),
    );
    assert.deepEqual(erros, []);
  } finally {
    await browser.close();
  }
})();
