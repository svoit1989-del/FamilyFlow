/* FamilyFlow Service Worker
   Netz zuerst: index.html und posteingang.html werden bei jedem Öffnen frisch
   geladen und für offline im Speicher abgelegt.
   CACHE_NAME bei Änderungen an dieser Datei oder an der PRECACHE-Liste
   hochzählen – alte Speicher werden dann beim Aktivieren gelöscht.
   Texterkennung (Posteingang): Engine und deutsches Sprachpaket kommen beim
   ersten Foto vom CDN (feste Versionen) und liegen dann dauerhaft in
   OCR_CACHE – der wird beim Aktivieren NICHT gelöscht, damit nach einem
   App-Update nicht erneut ~5 MB geladen werden müssen. */
const CACHE_NAME = 'familyflow-v4';
const OCR_CACHE = 'familyflow-ocr-v1';
const PRECACHE = ['./', './index.html', './posteingang.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './vendor/tesseract/tesseract.min.js', './vendor/tesseract/worker.min.js'];
// Feste Versionen → Inhalt ändert sich nie → Speicher zuerst
const OCR_QUELLEN = [
  'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/',
  'https://cdn.jsdelivr.net/npm/@tesseract.js-data/deu@1.0.0/',
];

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
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== OCR_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Seitenaufrufe unter ihrer eigenen Adresse (ohne ?…) ablegen.
// Früher landete jede Seite unter "index.html" – das hätte den Posteingang
// offline als FamilyFlow ausgeliefert.
function cacheSchluessel(req) {
  if (req.mode !== 'navigate') return req;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  return url.href;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (OCR_QUELLEN.some((q) => req.url.startsWith(q))) {
    event.respondWith(
      caches.open(OCR_CACHE).then((c) => c.match(req.url).then((treffer) => treffer || fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) c.put(req.url, res.clone());
        return res;
      })))
    );
    return;
  }
  // Google, Trello usw. immer direkt ans Netz
  if (url.origin !== self.location.origin) return;

  // Eigene Dateien: Netz zuerst (immer aktuell), offline aus dem Speicher
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const kopie = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(cacheSchluessel(req), kopie));
        }
        return res;
      })
      .catch(() =>
        caches.match(cacheSchluessel(req), { ignoreSearch: true })
          .then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
          .then((r) => r || Response.error())
      )
  );
});
