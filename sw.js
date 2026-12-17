const name = "sidequest-berkeley-v5";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./field.js?v=5",
          "./prompt.js?v=4",
          "./app.js?v=5",
          "./config.js",
          "./supabase.js",
          "./account.js?v=5",
          "./circle.js?v=5",
          "./style.css?v=5",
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
