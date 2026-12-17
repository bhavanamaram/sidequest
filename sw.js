const name = "sidequest-berkeley-v9";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./field.js?v=9",
          "./prompt.js?v=4",
          "./guide.js?v=9",
          "./guide.css?v=9",
          "./berkeley.svg",
          "./app.js?v=9",
          "./config.js",
          "./supabase.js",
          "./account.js?v=9",
          "./duets.js?v=9",
          "./circle.js?v=9",
          "./style.css?v=9",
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
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.match(e.request, {
          ignoreSearch: e.request.mode === "navigate",
        }),
      ),
    );
});
