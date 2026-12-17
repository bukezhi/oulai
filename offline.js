// Generated builds define assets and version above this file.
const dynamicShell = new Set([
  '/en/index.html',
  '/ko/index.html',
  '/ja/index.html',
  '/ms/index.html',
  '/en/manifest.webmanifest',
  '/ko/manifest.webmanifest',
  '/ja/manifest.webmanifest',
  '/ms/manifest.webmanifest',
])

self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(assets).then(() => self.skipWaiting()))),
)

self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('oulai-') && k !== version) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return
  const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname
  if (assets.includes(path)) {
    e.respondWith(caches.open(version).then(async (c) => (await c.match(path)) || fetch(e.request)))
    return
  }
  if (dynamicShell.has(path)) {
    e.respondWith(
      caches.open(version).then(async (c) => {
        try {
          const res = await fetch(e.request)
          if (res.ok) c.put(path, res.clone())
          return res
        } catch {
          return (await c.match(path)) || (await c.match('/index.html'))
        }
      }),
    )
  }
})
