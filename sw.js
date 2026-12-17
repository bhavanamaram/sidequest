const name = "sidequest-berkeley-v3";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./app.js?v=3",
          "./config.js",
          "./supabase.js",
          "./account.js?v=3",
          "./circle.js?v=3",
          "./style.css?v=3",
          "./room.svg",
          "./pip.svg",
          "./icon.png",
          "./large.png",
          "./manifest.webmanifest",
          "./sans.ttf",
        ]),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    new URL(e.request.url).origin === location.origin
  )
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
