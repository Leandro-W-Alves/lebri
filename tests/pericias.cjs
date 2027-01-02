const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
  });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 820 } });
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
    for (const m of ["op", "dnd", "obl", "livre"]) {
      await p.evaluate((m) => {
        const f = nova(
          m === "livre"
            ? {
                sis: "gather",
                attrs: [{ n: "Foco", v: 2 }],
                skills: [sk("Voo", "Foco")],
              }
            : MODELOS[m].dados(),
        );
        f.jogo = false;
        DB.fichas.push(f);
        abrir(f);
      }, m);
      if (m === "op") {
        const info = await p.evaluate(() => {
          const skill = S.skills[0],
            n = {
              on: true,
              ap: [{ tp: "skill", alvo: skill.n, v: 5, tr: true }],
            };
          S.skt.nos.push(n);
          S.passivas.push({
            on: true,
            ap: [{ tp: "skill", alvo: skill.n, v: 3 }],
          });
          skill.b = 8;
          const { grau, total, manual, efeito } = dadosPericia(skill, "op");
          S.skt.nos.pop();
          S.passivas.pop();
          skill.b = 0;
          return [grau, total, manual, efeito];
        });
        assert.deepEqual(info, [1, 8, 0, 3]);
      }
      const per = (a) =>
        p
          .locator('[data-per="' + a + '"]')
          .first()
          .click();
      const nome = await p.evaluate(() => S.skills[0].n);
      await p.fill(".perBarra input", nome);
      await per("lista");
      await per("editar");
      if (m !== "livre") await p.selectOption("[name=grau]", "1");
      if (m !== "obl") await p.fill("[name=dados]", "2");
      await p.fill("[name=bonus]", "3");
      await p.fill("[name=nota]", "Teste <b>");
      const total = await p.textContent(".perSoma div:last-child b");
      await p.click(".perDialog .on");
      const s = await p.evaluate(() => limpaModelo(S).skills[0]);
      assert.equal(s.b, { op: 8, dnd: 5, obl: 3, livre: 3 }[m]);
      assert.equal(s.nota, "Teste <b>");
      if (m === "obl") assert.equal(s.e, true);
      else assert.equal(s.d, 2);
      assert.equal(
        await p.locator(".perItem strong").first().textContent(),
        total,
      );
      await per("consulta");
      assert.equal(await p.textContent(".perNota"), s.nota);
      if (["op", "dnd"].includes(m))
        assert.match(await p.textContent(".perDialog"), /Referência de uso/);
      await p.click(".perDialog .on");
      await per("grade");
      await per("ocultar");
      await p.fill(".perBarra input", "");
      assert.ok(await p.locator(".perItem").count());
      await per("nova");
      await p.fill(".perDialog [name=nome]", "Criada");
      await p.click(".perDialog .on");
      assert.equal(await p.evaluate(() => S.skills.at(-1).n), "Criada");
      await p.evaluate(() => {
        S.jogo = true;
        render();
      });
      await per("editar");
      await p.click(".perFechar");
      assert.ok(
        await p
          .locator(".painelPer")
          .evaluate((el) => el.clientWidth >= el.scrollWidth),
      );
      console.log(m, "OK");
    }
    assert.deepEqual(erros, []);
  } finally {
    await browser.close();
  }
})();
