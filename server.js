import { createServer } from 'node:http'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { api } from './api.js'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}

const compressible = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg', '.webmanifest'])
const immutableCache = new Set(['.webp', '.png', '.jpg', '.jpeg', '.svg', '.woff', '.woff2', '.ico'])

// Exempt search engines, social link previews, AI crawlers and headless QA from auto-language redirects.
const CRAWLER_RE =
  /(bot|crawl|spider|slurp|mediapartners|facebookexternalhit|twitterbot|kakaotalk|line-poker|whatsapp|telegrambot|discordbot|linkedinbot|applebot|yeti|daum|naver|baidu|bingpreview|duckduckbot|yandex|gptbot|claudebot|perplexitybot|oai-searchbot|google-inspectiontool|lighthouse|pagespeed|headlesschrome)/i

const LANG_PREFIX = { zh: '', en: '/en/', ko: '/ko/', ja: '/ja/', ms: '/ms/' }
const COUNTRY_TO_LANG = {
  CN: 'zh',
  HK: 'zh',
  MO: 'zh',
  TW: 'zh',
  KR: 'ko',
  JP: 'ja',
  MY: 'ms',
  BN: 'ms',
}

function detectPreferredPrefix(req) {
  // 1. Primary signal: browser/OS Accept-Language (protects travelers on foreign Wi-Fi/SIMs in Jeju)
  const acceptLang = String(req.headers['accept-language'] || '')
  if (acceptLang) {
    const parsed = acceptLang
      .split(',')
      .map((part) => {
        const [tag, ...params] = part.trim().split(';')
        const qPart = params.find((p) => p.trim().startsWith('q='))
        const q = qPart ? Number(qPart.trim().slice(2)) : 1
        return { primary: (tag || '').trim().toLowerCase().split('-')[0], q: Number.isFinite(q) ? q : 0 }
      })
      .filter((x) => x.primary && x.q > 0)
      .sort((a, b) => b.q - a.q)

    for (const item of parsed) {
      if (Object.hasOwn(LANG_PREFIX, item.primary)) return LANG_PREFIX[item.primary]
    }
  }

  // 2. Fallback signal: Cloudflare CF-IPCountry header
  const cc = String(req.headers['cf-ipcountry'] || '').trim().toUpperCase()
  if (/^[A-Z]{2}$/.test(cc) && cc !== 'XX' && cc !== 'T1') {
    const code = COUNTRY_TO_LANG[cc] || 'en'
    return LANG_PREFIX[code]
  }

  // 3. Default root language: Simplified Chinese
  return ''
}

const files = new Set(
  readdirSync('dist', { recursive: true })
    .filter((p) => statSync('dist/' + p).isFile())
    .map((p) => '/' + p.replaceAll('\\', '/')),
)

function cacheControl(name, ext) {
  if (name === '/sw.js' || ext === '.html' || ext === '.xml' || ext === '.webmanifest' || name === '/robots.txt')
    return 'no-cache'
  if (immutableCache.has(ext) || name === '/seo.css') return 'public, max-age=2592000'
  if (ext === '.json' || name === '/llms.txt') return 'public, max-age=3600'
  return 'no-cache'
}

createServer((req, res) => {
  const [rawPath, qs] = (req.url || '/').split('?')
  let path = rawPath
  try {
    path = decodeURIComponent(rawPath)
  } catch {
    res.writeHead(400)
    res.end()
    return
  }

  if (path.startsWith('/api/')) return api(req, res)

  // SEO-safe first-visit language routing on bare root `/` only (302 temporary, crawler-exempt, cookie-respecting)
  if ((req.method === 'GET' || req.method === 'HEAD') && path === '/' && !qs) {
    const hasManualChoice = /(?:^|;\s*)oulai_lang=(zh|en|ko|ja|ms)(?:;|$)/.test(req.headers.cookie || '')
    const isCrawler = CRAWLER_RE.test(req.headers['user-agent'] || '')
    if (!hasManualChoice && !isCrawler) {
      const target = detectPreferredPrefix(req)
      if (target && files.has(target + 'index.html')) {
        res.writeHead(302, {
          Location: target,
          'Cache-Control': 'private, no-store',
          Vary: 'Accept-Language, Cookie, CF-IPCountry',
        })
        res.end()
        return
      }
    }
  }

  // Canonicalize trailing slashes on directory routes (e.g. /en -> /en/, /olle/1 -> /olle/1/)
  if (path !== '/' && !path.endsWith('/') && !files.has(path) && files.has(path + '/index.html')) {
    res.writeHead(301, {
      Location: path + '/' + (qs ? '?' + qs : ''),
      'Cache-Control': 'public, max-age=86400',
    })
    res.end()
    return
  }

  const name = path.endsWith('/') ? path + 'index.html' : path
  if (!files.has(name)) {
    const has404 = files.has('/404.html')
    res.writeHead(404, {
      'Content-Type': has404 ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(has404 ? readFileSync('dist/404.html') : 'Not Found')
    return
  }

  const ext = extname(name)
  const raw = readFileSync('dist' + name)
  const varyParts = path === '/' ? ['Accept-Language', 'Cookie', 'CF-IPCountry'] : []
  const headers = {
    'Content-Type': types[ext] || 'application/octet-stream',
    'Cache-Control': cacheControl(name, ext),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  }

  const acceptGzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '')
  if (acceptGzip && compressible.has(ext) && raw.length > 1024) {
    headers['Content-Encoding'] = 'gzip'
    varyParts.push('Accept-Encoding')
    if (varyParts.length) headers.Vary = varyParts.join(', ')
    res.writeHead(200, headers)
    res.end(req.method === 'HEAD' ? undefined : gzipSync(raw))
    return
  }

  if (varyParts.length) headers.Vary = varyParts.join(', ')
  res.writeHead(200, headers)
  res.end(req.method === 'HEAD' ? undefined : raw)
}).listen(Number(process.env.PORT || 4179), process.env.HOST || 'localhost')
