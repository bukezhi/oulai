// Generated builds define assets and version above this file.
const dynamicShell = new Set([
  '/index.html',
  '/en/index.html',
  '/ko/index.html',
  '/ja/index.html',
  '/ms/index.html',
])

const dynamicAssets = new Set([
  '/en/manifest.webmanifest',
  '/ko/manifest.webmanifest',
  '/ja/manifest.webmanifest',
  '/ms/manifest.webmanifest',
])

// Strip the `redirected` flag before storing or returning to a `navigate` request,
// preventing Chrome's net::ERR_FAILED ("a redirected response was used for a request
// whose redirect mode is not 'follow'") when hosting on Cloudflare force-trailing-slash.
async function cleanResponse(res) {
  if (!res || !res.redirected) return res
  const body = await res.clone().arrayBuffer()
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  })
}

async function precacheAll() {
  const c = await caches.open(version)
  await Promise.all(
    assets.map(async (assetPath) => {
      // Request `/?offline=1` instead of `/index.html` so Cloudflare Workers Static Assets
      // (`force-trailing-slash`) does not 307-redirect and language routing does not 302-redirect.
      const fetchUrl = assetPath === '/index.html' ? '/?offline=1' : assetPath
      const res = await fetch(fetchUrl, { cache: 'reload' })
      if (!res.ok) throw new Error(`Precache failed: ${fetchUrl} (${res.status})`)
      const safe = await cleanResponse(res)
      await c.put(assetPath, safe)
    }),
  )
  await self.skipWaiting()
}

self.addEventListener('install', (e) => e.waitUntil(precacheAll()))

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

  // 1. HTML navigations / interactive app shells: Network-First so redirects (302/307) pass
  //    cleanly to the browser and updates apply immediately, falling back to clean cache offline.
  if (e.request.mode === 'navigate' || dynamicShell.has(path)) {
    if (!dynamicShell.has(path)) return
    e.respondWith(
      caches.open(version).then(async (c) => {
        try {
          const res = await fetch(e.request)
          if (res.type === 'opaqueredirect') return res
          if (res.ok) {
            const safe = await cleanResponse(res)
            await c.put(path, safe.clone())
            return safe
          }
          return res
        } catch {
          const cached = (await c.match(path)) || (await c.match('/index.html'))
          return cached ? cleanResponse(cached) : Response.error()
        }
      }),
    )
    return
  }

  // 2. Pre-cached static assets (WebP maps, icons, fonts, JSON, root manifest): Cache-First.
  if (assets.includes(path)) {
    e.respondWith(
      caches.open(version).then(async (c) => {
        const hit = await c.match(path)
        if (hit) return hit
        const res = await fetch(e.request)
        if (res.ok) {
          const safe = await cleanResponse(res)
          await c.put(path, safe.clone())
          return safe
        }
        return res
      }),
    )
    return
  }

  // 3. Language-specific manifests: Network-First with cache fallback.
  if (dynamicAssets.has(path)) {
    e.respondWith(
      caches.open(version).then(async (c) => {
        try {
          const res = await fetch(e.request)
          if (res.ok) {
            const safe = await cleanResponse(res)
            await c.put(path, safe.clone())
            return safe
          }
          return res
        } catch {
          return (await c.match(path)) || Response.error()
        }
      }),
    )
  }
})
