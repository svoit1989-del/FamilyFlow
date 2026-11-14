/* FamilyFlow Service Worker
   Diese Datei muss nie wieder geändert werden.
   Updates: einfach nur index.html auf GitHub ersetzen – die App lädt sie
   beim nächsten Öffnen automatisch frisch (offline aus dem Speicher). */
const CACHE_NAME = 'familyflow-v2';
const PRECACHE = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Google, Trello usw. immer direkt ans Netz
  if (url.origin !== self.location.origin) return;

  // Eigene Dateien: Netz zuerst (immer aktuell), offline aus dem Speicher
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const kopie = res.clone();
          const ziel = req.mode === 'navigate' ? './index.html' : req;
          caches.open(CACHE_NAME).then((c) => c.put(ziel, kopie));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((r) => r || caches.match('./index.html'))
      )
  );
});
