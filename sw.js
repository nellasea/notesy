/* Notesy Offline-Ready Service Worker v55 (Network-First + Background Web Push + Deep-Link Click Routing) */
const CACHE_NAME = "notesy-pwa-v55";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles/tokens.css?v=45",
  "./styles/app.css?v=52",
  "./js/icons.js?v=49",
  "./js/store.js?v=53",
  "./js/i18n.js?v=55",
  "./js/supabase-sync.js?v=51",
  "./js/themes.js?v=1",
  "./js/motion.js?v=2",
  "./js/notifications.js?v=51",
  "./js/flashcard-importer.js?v=27",
  "./js/screens/auth.js?v=41",
  "./js/screens/home.js?v=50",
  "./js/screens/workspaces.js?v=52",
  "./js/screens/social.js?v=53",
  "./js/screens/life-os.js?v=52",
  "./js/screens/life-extra.js?v=50",
  "./js/screens/bloom-views.js?v=50",
  "./js/app.js?v=54",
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

/* Background Web Push: fires OS notification even when web/tab is completely closed */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { title: "🔔 Pengingat Notesy", body: event.data ? event.data.text() : "Waktunya cek jadwalmu di Notesy!" };
  }
  const title = data.title || "🔔 Pengingat Notesy";
  const options = {
    body: data.body || "Ada jadwal atau deadline yang sudah waktunya!",
    icon: "./icons/notesy-logo.png?v=12",
    badge: "./icons/notesy-logo.png?v=12",
    tag: data.tag || "notesy-push-" + Date.now(),
    renotify: true,
    vibrate: [140, 60, 140],
    data: { route: data.route || "home" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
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
        return self.clients.openWindow(`./#${route}`);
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
