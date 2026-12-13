// The app works fully offline:
//   - the app itself and the PDF viewer are saved on install (APP_SHELL + VIEWER);
//   - pages and scripts: network first (with a short wait), so a new version shows up at once, the saved copy otherwise;
//   - the viewer files never change inside one version: from the device first;
//   - the PDFs live in their own cache (offline.js — "aljawda-files-v1") that an update never deletes.
const CACHE_NAME = 'aljawda-pwa-v4';
const FILES_CACHE = 'aljawda-files-v1';
const NETWORK_WAIT_MS = 4000;

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './shared.js',
  './offline.js',
  './viewer.js',
  './app.js',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

const VIEWER = [
  './vendor/pdfjs/pdf.min.mjs',
  './vendor/pdfjs/pdf.worker.min.mjs',
  './vendor/pdfjs/iccs/CGATS001Compat-v2-micro.icc',
  './vendor/pdfjs/wasm/openjpeg.wasm',
  './vendor/pdfjs/wasm/openjpeg_nowasm_fallback.js',
  './vendor/pdfjs/wasm/jbig2.wasm',
  './vendor/pdfjs/wasm/jbig2_nowasm_fallback.js',
  './vendor/pdfjs/wasm/qcms_bg.wasm',
  ...[
    'FoxitDingbats.pfb', 'FoxitFixed.pfb', 'FoxitFixedBold.pfb', 'FoxitFixedBoldItalic.pfb', 'FoxitFixedItalic.pfb',
    'FoxitSerif.pfb', 'FoxitSerifBold.pfb', 'FoxitSerifBoldItalic.pfb', 'FoxitSerifItalic.pfb', 'FoxitSymbol.pfb',
    'LiberationSans-Regular.ttf', 'LiberationSans-Bold.ttf', 'LiberationSans-Italic.ttf', 'LiberationSans-BoldItalic.ttf'
  ].map((name) => `./vendor/pdfjs/standard_fonts/${name}`)
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([...APP_SHELL, ...VIEWER])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== FILES_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fromCache(request) {
  return caches.match(request, { ignoreSearch: request.mode === 'navigate' })
    .then((m) => m || (request.mode === 'navigate' ? caches.match('./index.html') : undefined));
}

// Network first, but a phone with a weak signal does not wait long: after a few seconds the saved copy answers,
// and the network answer (when it comes) still refreshes the saved copy for next time.
function networkFirst(event) {
  const { request } = event;
  const network = fetch(request, { cache: 'no-cache' }).then((res) => {
    if (res && res.status === 200) {
      const copy = res.clone();
      event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
    }
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_WAIT_MS)).then(() => fromCache(request));
  return Promise.race([network.catch(() => fromCache(request)), timeout])
    .then((res) => res || network)
    .catch(() => fromCache(request).then((res) => res || Response.error()));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Apps Script, Drive, etc. are never touched

  // The site's copies of the PDFs: offline.js downloads them once into its own cache — no second copy here
  if (url.pathname.includes('/files/')) return;

  // A saved PDF (offline.js)
  if (url.pathname.includes('/offline/')) {
    event.respondWith(caches.open(FILES_CACHE).then((cache) => cache.match(request)).then((m) => m || new Response('', { status: 404 })));
    return;
  }

  // The viewer: from the device first
  if (url.pathname.includes('/vendor/')) {
    event.respondWith(caches.match(request).then((m) => m || fetch(request)));
    return;
  }

  event.respondWith(networkFirst(event));
});
