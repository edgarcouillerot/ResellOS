/* ResellOS — service worker minimal : installation PWA et page hors ligne.
 * Les données ne sont jamais mises en cache ici : elles viennent toujours du serveur. */
const CACHE = "resellos-shell-v1";
const OFFLINE_HTML = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hors ligne</title><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;background:#faf9f7;color:#1b1a18"><div style="text-align:center;padding:24px"><p style="font-weight:600">Pas de connexion</p><p style="color:#6b665d">ResellOS a besoin d'internet pour afficher vos données à jour.</p></div></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.put("/__offline", new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } }))),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => caches.match("/__offline")));
});
