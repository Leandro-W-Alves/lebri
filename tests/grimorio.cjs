const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 800 } });
    p.setDefaultTimeout(3000);
    const erros = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      erros.push(e.message);
    });
    await p.route(/^https:/, (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("index.html")).href,
    );
    assert.deepEqual(
      await p.evaluate(() => {
        const { op, dd } = catalogoArcano;
        const anterior = {
          nome: "Cicatrização",
          pagina: "126",
          livro: fonteArcana(true),
          descricao: "Nota pessoal",
        };
        const item = entradaArcana(anterior, true);
        const copia = limparGrimorio({ rituais: op, magias: dd }, false);
        return [
          op.length,
          dd.length,
          op.every(
            (x, i) => x.descricao && copia.rituais[i].descricao === x.descricao,
          ),
          dd.every(
            (x, i) =>
              x.classes &&
              x.descricao &&
              copia.magias[i].descricao === x.descricao,
          ),
          op.filter((x) => x.discente).length,
          op.filter((x) => x.verdadeiro).length,
          dd.filter((x) => x.superior).length,
          dd.filter((x) => x.estatisticas).length,
          item.descricao,
          item.discente.includes("5d8+5"),
          item.verdadeiro.includes("7d8+7"),
        ];
      }),
      [82, 391, true, true, 57, 68, 154, 12, "Nota pessoal", true, true],
    );
    for (const [m, k, n] of [
      ["op", "rituais", "Alterar Destino"],
      ["dnd", "magias", "Bola de Fogo"],
    ]) {
      await p.evaluate((m) => {
        const f = nova(MODELOS[m].dados());
        DB.fichas.push(f);
        abrir(f);
      }, m);
      assert.equal(
        await p.locator('[data-id="rituais"],[data-id="magias"]').count(),
        1,
      );
      const acao = (a) => p.click('[data-arcano="' + a + '"]');
      await p.check(".detalharPericias");
      await p.fill('[data-k="skills.0.d"]', "2");
      await p.press('[data-k="skills.0.d"]', "Tab");
      assert.equal(await p.evaluate(() => S.skills[0].d), 2);
      await acao("biblioteca");
      if (m === "op") {
        const categoria = '.painelArcano [aria-label="Categoria"]';
        const resultados = p.locator("[data-item]");
        assert.equal(await resultados.count(), 483);
        await p.selectOption(categoria, "oficial");
        assert.equal(await resultados.count(), 98);
        await p.selectOption('[aria-label="Livro"]', {
          label: "Sobrevivendo ao Horror v1.3",
        });
        assert.equal(await resultados.count(), 16);
        await p.selectOption(categoria, "comunidade");
        assert.equal(await resultados.count(), 385);
        await p.selectOption(categoria, "manifestacao");
        assert.equal(await resultados.count(), 90);
        await p.fill(".painelArcano input", "Adaptar Corpo");
        await resultados.first().click();
        assert.match(await p.inputValue("[name=evolucoes]"), /QUARTA EVOLUÇÃO/);
        await p.click(".camposArcanos button");
        assert.match(await p.textContent(".grimorio article"), /Comunidade/);
        assert.equal(
          await p.evaluate(() => {
            const r = limparGrimorio(
              { rituais: suplementosOrdem },
              false,
            ).rituais;
            return (
              r.length === 491 &&
              r.every(
                (e, i) =>
                  e.descricao &&
                  Object.entries(suplementosOrdem[i]).every(
                    ([k, v]) => e[k] === String(v),
                  ) &&
                  (e.circulo !== "manifestacao" ||
                    e.evolucoes === suplementosOrdem[i].evolucoes),
              )
            );
          }),
          true,
        );
        await acao("remover");
        await p.click(".painelArcano .on");
        await acao("biblioteca");
      }
      await p.fill(".painelArcano input", n);
      await p.locator("[data-item]").first().click();
      assert.ok((await p.inputValue("[name=descricao]")).length > 40);
      assert.ok(
        (
          await p.inputValue(
            m === "op" ? "[name=verdadeiro]" : "[name=superior]",
          )
        ).length > 10,
      );
      await p.click(".camposArcanos button");
      assert.equal(
        await p.evaluate((k) => dadosLink(S, false)[k][0].nome, k),
        n,
      );
      await acao("novo");
      await p.fill("[name=nome]", "Teste");
      await p.click(".camposArcanos button");
      await acao("editar");
      await p.fill("[name=descricao]", "Descrição");
      await p.click(".camposArcanos button");
      assert.equal(await p.textContent(".grimorio dd:last-child"), "Descrição");
      await acao("remover");
      await p.click(".painelArcano .on");
      assert.equal(await p.evaluate((k) => S[k].length, k), 1);
      await p.setInputFiles("#foto", "assets/temas/energia.jpg");
      await p.waitForSelector("#aplicarFoto:enabled");
      await p.click('[data-giro="90"]');
      await p.click('[data-ratio="1:1"]');
      await p.click("#aplicarFoto");
      await p.waitForFunction(() => S.foto.startsWith("data:image/jpeg"));
      const id = await p.evaluate(() => S.id);
      await p.reload();
      await p.evaluate((id) => abrir(DB.fichas.find((f) => f.id === id)), id);
      assert.equal(await p.evaluate((k) => S[k][0].nome, k), n);
      console.log(m, "OK");
    }
    assert.deepEqual(erros, []);
  } finally {
    await browser.close();
  }
})();
