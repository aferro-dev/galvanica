const key = "galvanica-shell-v1"
self.addEventListener("install", event => {
  event.waitUntil(caches.open(key).then(cache => cache.addAll(["/", "/icon.svg", "/manifest.webmanifest"])))
})
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("galvanica-shell-") && k !== key).map(k => caches.delete(k)))))
})
self.addEventListener("fetch", event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return
  if (request.mode !== "navigate" && !url.pathname.startsWith("/assets/") && url.pathname !== "/icon.svg") return
  event.respondWith((async () => {
    const cache = await caches.open(key)
    const name = request.mode === "navigate" ? "/" : request
    try {
      const response = await fetch(request)
      if (response.ok) await cache.put(name, response.clone())
      return response
    } catch {
      return (await cache.match(name)) || Response.error()
    }
  })())
})
