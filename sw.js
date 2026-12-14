// Агродневник: работа без интернета. Страница берётся из сети (так приходят обновления),
// а если сети нет - из кэша. Шрифты кэшируются при первом показе.
//
// ВАЖНО. При КАЖДОМ обновлении приложения увеличивайте CACHE_VERSION на 1 (2 -> 3 -> 4 ...).
// Браузер ставит новую версию у тех, кто уже установил приложение, только если сам файл sw.js
// изменился хотя бы на один символ. Номер версии нужен именно для этого: он же сбрасывает старый кэш.
// Файл sw.js НЕЛЬЗЯ переименовывать и переносить в другую папку: с другим именем браузер
// никогда не получит новую версию, и пользователи так и останутся на старой.
const CACHE_VERSION = 2;
const V = 'agro-v' + CACHE_VERSION;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r)
        .then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); return res; })
        .catch(() => caches.match(r).then((m) => m || caches.match('index.html')))
    );
  } else if (/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) {
    e.respondWith(
      caches.match(r).then((m) => m || fetch(r).then((res) => {
        const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); return res;
      }))
    );
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then((l) => (l.length ? l[0].focus() : clients.openWindow('./'))));
});
