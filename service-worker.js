const CACHE_NAME = "dilshaj-portfolio-shell-v41";
const APP_SHELL = [
  "./",
  "./index.html",
  "./work.html",
  "./cli.html",
  "./about.html",
  "./labs.html",
  "./collaborate.html",
  "./contact.html",
  "./thank-you.html",
  "./resume.html",
  "./styles.css",
  "./site.js",
  "./manifest.webmanifest",
  "./assets/favicon.svg",
  "./assets/app-icon-192.png",
  "./assets/app-icon-512.png",
  "./assets/dilshaj-face-cropped.jpg"
];
const LANGUAGE_PACKS = [
  "as", "bn", "doi", "gu", "hi", "kn", "gom", "mai", "ml", "mni-Mtei",
  "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur", "es",
  "fr", "de", "pt-PT", "ar", "zh-CN", "ru", "ja", "ko", "it", "tr"
].map((language) => `./language-packs/${language}.html`);
const LANGUAGE_CATALOGS = LANGUAGE_PACKS.map((packUrl) => packUrl
  .replace("./language-packs/", "./translation-catalogs/")
  .replace(/\.html$/, ".json"));

async function cacheResponse(request, response) {
  if (!response.ok) return response;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  } catch (error) {
    console.warn("Offline cache update failed:", error.message);
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll([...APP_SHELL, ...LANGUAGE_CATALOGS]);
        await Promise.all(LANGUAGE_PACKS.map(async (packUrl) => {
          const absoluteUrl = new URL(packUrl, self.location.href).href;
          try {
            const response = await fetch(absoluteUrl);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            await cache.put(absoluteUrl, response);
          } catch (error) {
            console.warn(`Offline language pack preload failed for ${packUrl}:`, error.message);
          }
        }));
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("dilshaj-portfolio-") && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;
  if (request.headers.has("range") || request.destination === "audio" || request.destination === "video") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => cacheResponse(request, response))
        .catch(async () => (await caches.match(request)) || caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(request).then((response) => cacheResponse(request, response));
    })
  );
});
