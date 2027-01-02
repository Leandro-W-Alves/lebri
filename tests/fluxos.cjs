// NODE_PATH deve apontar para playwright-core, ou instale-o localmente.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || "chrome",
    headless: true,
  });
  try {
    const p = await browser.newPage(),
      erros = [];
    p.on("pageerror", (e) => {
      console.error(e);
      erros.push(e.message);
    });
    p.on("dialog", (d) => d.accept(d.type() === "prompt" ? "2" : undefined));
    await p.route(/^https?:/, (r) => r.abort());
    p.setDefaultTimeout(3000);
    const click = (a) =>
        p
          .locator('[data-a="' + a + '"]:visible')
          .first()
          .click(),
      nav = (v) =>
        p
          .locator('[data-v="' + v + '"]:visible')
          .first()
          .click(),
      get = (s) => p.evaluate(s);
    await p.goto(require("url").pathToFileURL(path.resolve("index.html")).href);
    await p.setViewportSize({ width: 375, height: 800 });
    assert(await get("document.documentElement.scrollWidth<=innerWidth"));
    await click("of-guia");
    await p.fill("#guiaN", "Ari");
    await p.selectOption("#guiaM", "livre");
    await click("of-atributos");
    await click("of-criar");
    await click("reg-abrir");
    await p.fill("#regNome", "Ímpeto");
    await p.fill("#regT", "1");
    await click("reg-add");
    await p.click('dialog [data-a="x-liga"]');
    assert.equal(await get("S.bars[0].v"), 9);
    assert.equal(await get("S.attrs[0].v"), 3);
    await click("reg-avancar");
    assert.equal(await get("S.attrs[0].v"), 1);
    await p.keyboard.press("Escape");
    await get('S.itens.push({n:"Ferro",q:2,p:1,t:""})');
    await click("inv-abrir");
    await p.click("dialog summary");
    await p.fill("#produto", "Chave");
    await p.fill("#qtd0", "2");
    await click("inv-add");
    await click("inv-criar");
    assert.equal(await get("S.itens[1].n"), "Chave");
    await click("inv-criar");
    assert.equal(await get("S.itens.length"), 2);
    await p.keyboard.press("Escape");
    await click("of-copia");
    await click("of-ficha");
    await p.fill("#calcExpr", "[Força] * 5 + (3 - 1)");
    await click("of-calc");
    assert.equal(await get("calcularCampo(S,S.calculos[0].expr)"), 7);
    await p.fill("#equipNome", "Anel");
    await click("of-equip");
    assert.equal(await get("S.attrs[0].v"), 2);
    await nav("personagens");
    await click("of-fav");
    await click("apagar");
    await click("apagar");
    await nav("oficina");
    await p.locator('[data-i="lixeira.0"]').first().click();
    assert.equal(await get("S.nome"), "Ari");
    await nav("oficina");
    await p.fill("#sNome", "Tempestade");
    await click("of-modelo");
    assert(await get("ehModelo()"));
    await nav("oficina");
    await click("pac-novo");
    await p.fill("#nomePac", "Coleção");
    await p.check("[data-pac]");
    const arquivo = p.waitForEvent("download");
    await click("pac-exp");
    await p.setInputFiles("#pacoteArquivo", await (await arquivo).path());
    await p.waitForFunction("DB.modelos.length===2");
    assert.equal(await get("DB.modelos[1].attrs[0].n"), "Corpo");
    await nav("campanhas");
    await click("c-criar");
    await p.fill("#mn", "Cripta");
    await click("c-nova");
    const aba = (x) =>
      p.locator('[data-a="c-aba"][data-i="' + x + '"]').click();
    await aba("combate");
    for (const n of ["Kael", "Luna"]) {
      await p.fill("#nomeMesa", n);
      await click("mesa-add");
    }
    await click("mesa-dano");
    assert.equal(await get("camp().combate[0].pv"), 9);
    await click("mesa-voltar");
    assert.equal(await get("camp().combate[0].pv"), 10);
    await click("mesa-efeito");
    await click("mesa-vez");
    await click("mesa-vez");
    assert.equal(await get("camp().combate[0].efeitos[0].t"), 1);
    await click("mesa-visivel");
    assert.equal(await get("mesaPublica(camp()).combate.length"),1);
    await click("mesa-visivel");
    assert.equal(await get("mesaPublica(camp()).combate.length"),2);
    await aba("quadro");
    await p.fill("#tituloQ", "segredo");
    await click("mesa-nota");
    await get(
      'camp().privada=true;publicar(camp(),"privado");camp().notas="confidencial"',
    );
    assert(
      !/segredo|privado|confidencial/.test(
        await get('JSON.stringify(visao(camp(),"j"))'),
      ),
    );
    await click("mesa-publicar");
    assert.equal(
      await get('lerMesa(visao(camp(),"j")).quadro[0].n'),
      "segredo",
    );
    await get('Object.assign(camp(),{mapa:"imagem antiga",cenas:[{mapa:"outra"}],nevoa:[true],area:[false]});gravarColecao()');
    await p.reload();
    assert.equal(await get("DB.campanhas[0].rodada"), 2);
    assert.equal(await get('Object.hasOwn(DB.campanhas[0],"mapa")'),false);
    assert.equal(await get('Object.hasOwn(JSON.parse(localStorage.getItem(chaveBanco)).campanhas[0],"cenas")'),false);
    await p.evaluate(async()=>{
      const c=DB.campanhas[0];
      c.mapa="imagem antiga";
      c.cenas=[{mapa:c.mapa}];
      await registroBanco("salvar",JSON.stringify(DB));
      localStorage.setItem(chaveBanco,JSON.stringify({armazenamento:"indexedDB"}));
    });
    await p.reload();
    await p.waitForFunction(()=>DB.campanhas.length && !gravacoesBanco);
    assert(await p.evaluate(async()=>{
      const c=JSON.parse(await registroBanco("ler")).campanhas[0];
      if(c.mapa || c.cenas || c.rodada!==2)return false;
      const k="campanha_"+c.id;
      receber([[k,{em:1,json:JSON.stringify({...c,mapa:"imagem antiga",cenas:[]})}]]);
      return meta.itens[k].sujo>1 && !vistos[k].includes("imagem antiga");
    }));
    assert.deepEqual(erros, []);
    console.log("Fluxos locais OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
