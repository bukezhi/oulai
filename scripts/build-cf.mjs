import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import base from '../base.json' with { type: 'json' }
import { hikes } from '../hallasan.js'

function readLocalEnv(key) {
  if (process.env[key]) return process.env[key]
  if (!existsSync('.env.local')) return ''
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && m[1] === key) return m[2].replace(/^['"]|['"]$/g, '').trim()
  }
  return ''
}

const OUT = '.cloudflare/output/v0'
const WORKER_DIR = join(OUT, 'workers/default')
const BUNDLE_DIR = join(WORKER_DIR, 'bundle')
const ASSETS_DIR = join(WORKER_DIR, 'assets')

const d1Id = readLocalEnv('OULAI_D1_ID')
const domain = readLocalEnv('OULAI_DOMAIN') || 'oulai.com'

// 1. Reset Build Output Specification directory
rmSync('.cloudflare/output', { recursive: true, force: true })
mkdirSync(BUNDLE_DIR, { recursive: true })
mkdirSync(ASSETS_DIR, { recursive: true })

// 2. Write root Build Output config.json
writeFileSync(
  join(OUT, 'config.json'),
  JSON.stringify({ buildContext: { isPreview: false } }, null, 2) + '\n',
  'utf8',
)

// 3. Write Worker config (validated by `cf deploy --prebuilt`)
const workerConfig = {
  name: 'oulai',
  compatibilityDate: '2026-09-30',
  domains: [domain],
  assets: {
    htmlHandling: 'force-trailing-slash',
    notFoundHandling: '404-page',
    runWorkerFirst: ['/', '/api/*'],
  },
  env: {
    DB: {
      type: 'd1',
      name: 'oulai-db',
      ...(d1Id ? { id: d1Id } : {}),
    },
    ASSETS: {
      type: 'assets',
    },
  },
  manifest: {
    type: 'complete',
    mainModule: 'worker.js',
    modules: {
      'worker.js': { type: 'esm' },
      'tracking.js': { type: 'esm' },
      'route-ids.js': { type: 'esm' },
    },
  },
}
writeFileSync(join(WORKER_DIR, 'worker.config.json'), JSON.stringify(workerConfig, null, 2) + '\n', 'utf8')

// 4. Copy pure-ESM Worker bundle modules + compact route-ids.js
const routeIds = [...base, ...hikes].map((r) => r.id)
writeFileSync(
  join(BUNDLE_DIR, 'route-ids.js'),
  `export const ROUTE_IDS = ${JSON.stringify(routeIds)}\n`,
  'utf8',
)
copyFileSync('worker.js', join(BUNDLE_DIR, 'worker.js'))
copyFileSync('tracking.js', join(BUNDLE_DIR, 'tracking.js'))

// 5. Copy production static assets (omit unused legacy master PNG maps to keep upload fast & lean)
const skipFiles = new Set(['jeju.png', 'hallasan.png'])
cpSync('dist', ASSETS_DIR, {
  recursive: true,
  filter: (src) => {
    const baseName = src.replaceAll('\\', '/').split('/').at(-1)
    return !skipFiles.has(baseName)
  },
})

// 6. Emit Cloudflare Workers Static Assets `_headers` for exact SEO/PWA caching & security headers
const cfHeaders = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/sw.js
  Cache-Control: no-cache

/manifest.webmanifest
  Cache-Control: no-cache
  Content-Type: application/manifest+json; charset=utf-8

/*/manifest.webmanifest
  Cache-Control: no-cache
  Content-Type: application/manifest+json; charset=utf-8

/robots.txt
  Cache-Control: no-cache

/sitemap.xml
  Cache-Control: no-cache

/seo.css
  Cache-Control: public, max-age=2592000

/*.webp
  Cache-Control: public, max-age=2592000

/*.jpg
  Cache-Control: public, max-age=2592000

/*.png
  Cache-Control: public, max-age=2592000

/*.svg
  Cache-Control: public, max-age=2592000

/*.woff2
  Cache-Control: public, max-age=31536000, immutable

/*.woff
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`
writeFileSync(join(ASSETS_DIR, '_headers'), cfHeaders, 'utf8')

console.log(`Cloudflare Workers Build Output ready at ${OUT} (D1 binding: oulai-db${d1Id ? ' / ' + d1Id : ''})`)
