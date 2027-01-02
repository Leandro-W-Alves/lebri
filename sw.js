// Apenas arquivos do aplicativo. Dados de usuários e chamadas externas nunca entram no cache.
const prefixo = "forja-core-" + self.registration.scope + "-",
  versao = prefixo + "12";
const url = (path) => new URL(path, self.registration.scope).href;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const pagina = await fetch(url("index.html"), { cache: "reload" });
      if (!pagina.ok) throw Error("Página indisponível");
      const html = await pagina.clone().text();
      const scripts = [
        ...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g),
      ].map((m) => url(m[1]));
      const cache = await caches.open(versao);
      await cache.addAll([
        ...scripts,
        ...["carne","desejo","realidade","noite"].flatMap(n=>["jpg","png"].map(ext=>url("assets/temas/"+n+"."+ext))),
        ...["sangue","conhecimento","energia","morte","medo"].map(n=>url("assets/temas/"+n+".jpg")),
        url("assets/temas/simbolos.svg"),
        url("forja.svg"),
        url("app.webmanifest"),
      ]);
      await cache.put(url("index.html"), pagina);
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefixo) && k !== versao) await caches.delete(k);
      await clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  const path =
    req.url.slice(self.registration.scope.length).split(/[?#]/)[0] || "index.html";
  if (
    !/^(index\.html|app\.webmanifest|forja\.svg|assets\/temas\/\w+\.(?:jpg|png|svg)|js\/[\w-]+\.js|css\/[\w-]+\.css)$/.test(
      path,
    )
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(versao);
      try {
        const res = await fetch(req);
        if (res.ok && !res.redirected)
          await cache.put(url(path), res.clone()).catch(() => {});
        return res;
      } catch {
        return (await cache.match(url(path))) || Response.error();
      }
    })(),
  );
});
