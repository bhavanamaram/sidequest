const name = "sidequest-berkeley-v4";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./field.js?v=4",
          "./prompt.js?v=4",
          "./app.js?v=4",
          "./config.js",
          "./supabase.js",
          "./account.js?v=4",
          "./circle.js?v=4",
          "./style.css?v=4",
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
