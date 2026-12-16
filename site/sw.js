/* Guaratiba Shopping · service worker
   Depois da primeira visita o site abre na hora e funciona mesmo com sinal fraco na varanda:
   - páginas: rede primeiro (para pegar a versão nova), cache se a rede falhar
   - arquivos do site (css, js, fontes, imagens): cache primeiro, atualiza em segundo plano
   - arquivos com ?v= (css, js, mascote): nunca mudam (a versão nova ganha outro número), então saem do aparelho
     sem perguntar à rede; com muita gente ao mesmo tempo, cada visita de volta faz bem menos pedidos
   - previsão do tempo e maré (outros domínios): sempre direto da rede */
const VERSAO = "__VERSAO__";
const CACHE = "guaratiba-" + VERSAO;
const ESSENCIAL = __ESSENCIAL__;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ESSENCIAL.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("guaratiba-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html"))));
    return;
  }
  const fixo = url.searchParams.has("v");
  e.respondWith(caches.match(req).then(hit => {
    if (hit && fixo) return hit;
    const rede = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; }).catch(() => hit);
    return hit || rede;
  }));
});
