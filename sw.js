const name = "sidequest-us-v10";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./field.js?v=10",
          "./prompt.js?v=4",
          "./guide.js?v=10",
          "./guide.css?v=10",
          "./berkeley.svg",
          "./usa.js?v=10",
          "./atlas-us.svg",
          "./cities-us.json",
          "./stops-us.json",
          "./app.js?v=10",
          "./config.js",
          "./supabase.js",
          "./account.js?v=10",
          "./duets.js?v=10",
          "./circle.js?v=10",
          "./style.css?v=10",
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
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("sidequest-berkeley-"))
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    new URL(e.request.url).origin === location.origin
  )
    e.respondWith(
      /-(?:us)\.json$/.test(e.request.url)
        ? caches
            .open(name)
            .then(async (c) => (await c.match(e.request)) || fetch(e.request))
        : fetch(e.request).catch(() =>
            caches.match(e.request, {
              ignoreSearch: e.request.mode === "navigate",
            }),
          ),
    );
});
