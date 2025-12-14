self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("namaz-cache").then(cache =>
      cache.addAll([
        "index.html",
        "dashboard.html",
        "style.css",
        "script.js",
        "azan.mp3"
      ])
    )
  );
});
    