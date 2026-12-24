// ═══ کلندی — سرویس‌ورکر (کارکرد آفلاین PWA) ═══
// نسخهٔ کش را با هر تغییر در دارایی‌ها بالا ببرید.

const CACHE = "calendi-v12";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css",
  "./js/app.js",
  "./js/i18n.js",
  "./js/literature.js",
  "./js/calc.js",
  "./js/feecalc.js",
  "./js/literature-data.js",
  "./js/weather.js",
  "./js/notes.js",
  "./js/personalize.js",
  "./js/games/index.js",
  "./js/games/ui.js",
  "./js/games/ludo.js",
  "./js/games/snl.js",
  "./js/games/tictactoe.js",
  "./js/games/chess.js",
  "./js/games/backgammon.js",
  "./js/games/hokm.js",
  "./js/games/domino.js",
  "./js/vendor/chess.min.js",
  "./pkg/calendi_wasm.js",
  "./pkg/calendi_wasm_bg.wasm",
  "./fonts/Shabnam-Regular.woff2",
  "./fonts/Shabnam-Medium.woff2",
  "./fonts/Shabnam-Bold.woff2",
  "./fonts/Lalezar-Regular.ttf",
  "./fonts/Gulzar-Regular.ttf",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./robots.txt",
  "./sitemap.xml",
  "./llms.txt",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(
      (cached) =>
        cached ||
        fetch(e.request)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return res;
          })
          .catch(() => caches.match("./index.html"))
    )
  );
});
