const CACHE = 'vienas-nezino-v2'
const assets = [
  './',
  './index.html',
  './vienas-nezino.webmanifest',
  './vienas-nezino-pwa/icon-180.png',
  './vienas-nezino-pwa/icon-192.png',
  './vienas-nezino-pwa/icon-512.png'
].map(path => new URL(path, self.location.href).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('vienas-nezino-') && key !== CACHE).map(key => caches.delete(key))
  )))
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  if (!assets.includes(url.href)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    let response
    try {
      response = await fetch(event.request)
    } catch (error) {
      const cached = await cache.match(url.href)
      if (cached) return cached
      throw error
    }
    if (response.ok) {
      try {
        await cache.put(url.href, response.clone())
      } catch (error) {
        console.error('Nepavyko atnaujinti veikimo be interneto duomenų:', error)
      }
    }
    return response
  })())
})
