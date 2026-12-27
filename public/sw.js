/* Offline-friendly web/PWA cache. Native Capacitor builds never register this worker. */
const CACHE_NAME = 'happy-pinyin-web-__SW_VERSION__'
const PRECACHE = /*__SW_PRECACHE__*/[]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)

    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request)
        if (response.ok) void cache.put('/index.html', response.clone()).catch(() => {})
        return response
      } catch {
        const shell = await cache.match('/index.html', { ignoreVary: true }) || await cache.match('/', { ignoreVary: true })
        if (shell) return shell
        return new Response('当前离线，请连接网络后再试。', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }
    }

    const cached = await cache.match(request, { ignoreVary: true })
    if (cached) return cached
    try {
      const response = await fetch(request)
      if (response.ok) void cache.put(request, response.clone()).catch(() => {})
      return response
    } catch {
      return new Response('当前离线。', { status: 503 })
    }
  })())
})
