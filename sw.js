/* Notesy Offline-Ready Service Worker v47 (Network-First + Native Notification Click Routing) */
const CACHE_NAME = "notesy-pwa-v47";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles/tokens.css?v=45",
  "./styles/app.css?v=46",
  "./js/icons.js?v=37",
  "./js/store.js?v=42",
  "./js/supabase-sync.js?v=47",
  "./js/themes.js?v=1",
  "./js/motion.js?v=2",
  "./js/notifications.js?v=47",
  "./js/flashcard-importer.js?v=27",
  "./js/screens/auth.js?v=41",
  "./js/screens/home.js?v=42",
  "./js/screens/workspaces.js?v=45",
  "./js/screens/social.js?v=47",
  "./js/screens/life-os.js?v=45",
  "./js/screens/life-extra.js?v=46",
  "./js/screens/bloom-views.js?v=43",
  "./js/app.js?v=46",
  "./icons/notesy-logo.png?v=12",
  "./icons/apple-touch-icon.png",
  "./icons/icon-512.png",
  "./assets/covers/study.jpg",
  "./assets/covers/journal.jpg",
  "./assets/covers/finance.jpg",
  "./assets/covers/habits.jpg"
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

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const route = (event.notification.data && event.notification.data.route) || "home";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.focus();
          client.postMessage({ type: "NOTESY_NAVIGATE", route });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow("./");
      }
    })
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
