const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 960 } }),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4000);
    await p.route(/^https?:/, (r) => r.abort());
    await p.goto(require("url").pathToFileURL(path.resolve("index.html")).href);
    await p.evaluate(() => {
      const f = nova({ ...MODELOS.op.dados(), nome: "Elara", jogo: true });
      f.attrs.forEach((x, i) => (x.v = [3, 4, 2, 1, 2][i]));
      DB.fichas.push(f);
      abrir(f);
    });
    const click = (a) =>
      p
        .locator('[data-a="' + a + '"]')
        .first()
        .click();
    const card = p.locator('[data-id="attrs"]');
    const snap = async (n) => {
      if (process.env.CAPTURAR)
        await card.screenshot({ path: "docs/previas/atributos-" + n + ".png" });
    };
    const rodas = p.locator(".rodaTeste");
    await rodas.first().hover();
    await snap(5);
    await click("attr");
    assert.match(await p.innerText("#log"), /Agilidade/);
    await click("jogo");
    await click("atrib-remover");
    await click("atrib-excluir");
    assert.equal(await rodas.count(), 4);
    await p.evaluate('document.getElementById("log").style.display="none"');
    await snap(4);
    for (const n of ["Agilidade", "Sorte"]) {
      await click("atrib-adicionar");
      await p.fill("#nomeAttr", n);
      await p.fill("#valorAttr", "3");
      await click("atrib-salvar");
    }
    assert.equal(await rodas.count(), 6);
    await snap(6);
    await p.click('[data-a="atrib-editar"][data-i="0"]');
    await p.fill("#nomeAttr", "Potência");
    await click("atrib-salvar");
    assert.equal(await p.evaluate("S.attrs[0].n"), "Potência");
    await p.setViewportSize({ width: 375, height: 812 });
    await snap("celular");
    for (const n of [0, 1, 2, 4, 5, 6, 7, 8, 9, 15, 25]) {
      await p.evaluate((n) => {
        S.attrs = Array.from({ length: n }, (_, i) => ({
          n: "Atributo " + i,
          v: i,
        }));
        render();
      }, n);
      assert.equal(await rodas.count(), n);
      assert(
        await p.evaluate(() => {
          const rects = [...document.querySelectorAll(".rodaTeste")].map((el) =>
            el.getBoundingClientRect(),
          );
          return rects.every((a, i) =>
            rects
              .slice(i + 1)
              .every((b) => Math.hypot(a.x - b.x, a.y - b.y) >= a.height - 0.1),
          );
        }),
      );
    }
    for (const sis of ["as", "formula", "gather", "obl"]) {
      await p.evaluate((s) => {
        S.sis = s;
        S.jogo = true;
        render();
      }, sis);
      await rodas.first().press("Enter");
      assert.match(
        await p.innerText("#log"),
        sis === "obl" ? /Oblívio/ : /Atributo 0/,
      );
    }
    assert.deepEqual(errors, []);
    console.log("Atributos OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
