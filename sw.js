/* Notesy Offline-Ready Service Worker v38 (Network-First for fresh updates) */
const CACHE_NAME = "notesy-pwa-v38";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles/tokens.css?v=15",
  "./styles/app.css?v=38",
  "./js/icons.js?v=37",
  "./js/store.js?v=37",
  "./js/supabase-sync.js?v=37",
  "./js/themes.js?v=1",
  "./js/motion.js?v=2",
  "./js/flashcard-importer.js?v=27",
  "./js/screens/auth.js?v=37",
  "./js/screens/home.js?v=19",
  "./js/screens/workspaces.js?v=33",
  "./js/screens/social.js?v=38",
  "./js/screens/life-os.js?v=2",
  "./js/screens/life-extra.js?v=2",
  "./js/screens/bloom-views.js?v=1",
  "./js/app.js?v=38",
  "./icons/notesy-logo.png?v=12",
  "./icons/apple-touch-icon.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
  );
});
