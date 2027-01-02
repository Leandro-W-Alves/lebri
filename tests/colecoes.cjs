const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1200, height: 850 } });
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
    const nav = (k) => p.click('#nav [data-v="' + k + '"]'),
      click = (k) =>
        p
          .locator('[data-a="' + k + '"]')
          .first()
          .click(),
      col = (k) =>
        p
          .locator('[data-col="' + k + '"]')
          .first()
          .click();
    await nav("campanhas");
    await click("c-criar");
    await p.selectOption("#sistemaCamp", { label: "D&D 5.5" });
    await p.fill("#mn", "A Torre de Âmbar");
    await p.fill(
      "#introCamp",
      "As portas se abrem ao amanhecer. Encontre o mapa antes que os guardas retornem.",
    );
    await p.setInputFiles("#mf", "assets/temas/energia.jpg");
    await p.click("#aplicarFoto:enabled");
    await p.waitForSelector(".previewCamp img");
    await click("c-nova");
    await click("c-editar");
    assert.equal(await p.inputValue("#mn"), "A Torre de Âmbar");
    await click("c-salvar");
    await p.evaluate(() => {
      const c = DB.campanhas[0];
      for (const [i, nome] of [
        "Yara",
        "Lúcio",
        "Elise",
        "Helena",
        "Milo",
      ].entries()) {
        const f = nova({
          ...MODELOS.op.dados(),
          nome,
          modelo: MODELOS.op.nome,
        });
        f.ident[0].t = "Investigador";
        f.ident[1].t = "Especialista";
        DB.fichas.push(f);
        DB.recentes ??= [];
        DB.recentes.push(f.id);
        if (i < 3)
          DB.campanhas.push({
            ...c,
            id: uid(),
            nome: ["Fragmentos", "Cidade Invisível", "Ruínas de Sal"][i],
            foto: i === 0 ? c.foto : "",
            papel: "jogador",
            mestre: { nome: "Ana" },
            meus: [f.id],
          });
      }
      save();
    });
    await nav("campanhas");
    assert.equal(await p.locator(".colCard").count(), 4);
    if (process.env.CAPTURAS)
      await p.screenshot({ path: "node_modules/camp.png" });
    await p.fill(".colFiltros input", "ruinas");
    await click("c-abrirficha");
    assert.equal(await p.evaluate(() => S.nome), "Elise");
    await nav("personagens");
    if (process.env.CAPTURAS)
      await p.screenshot({ path: "node_modules/fichas.png" });
    await col("criar");
    await p.fill("dialog[open] input", "Equipe");
    await p.click("dialog[open] .on");
    await col("organizar");
    await p.selectOption("dialog[open] select", { label: "Equipe" });
    await p.click("dialog[open] .on");
    await p.click('[data-col=pasta]:has-text("Equipe")');
    await col("editarPasta");
    await p.fill("dialog[open] input", "Exploradores");
    await p.click("dialog[open] .on");
    await p.waitForSelector('[data-col=pasta]:has-text("Exploradores")');
    assert.equal(await p.locator(".colCard").count(), 1);
    await col("organizar");
    await p.check("dialog[open] input");
    await p.click("dialog[open] .on");
    await p.click('[data-col=pasta]:has-text("Arquivadas")');
    assert.equal(await p.locator(".colCard").count(), 1);
    await p.click('[data-col=pasta]:has-text("Exploradores")');
    await col("editarPasta");
    await p.click("#removerPasta");
    assert.equal(await p.evaluate(() => DB.fichas.length), 5);
    await p.setViewportSize({ width: 375, height: 810 });
    for (let k of ["personagens", "campanhas"]) {
      await nav(k);
      await col("lista");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await col("grade");
    }
    assert.deepEqual(erros, []);
    console.log("Coleções OK");
  } finally {
    await browser.close();
  }
})();
