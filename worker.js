import { jejuDay, resultLog, validRegion } from './tracking.js'
import { ROUTE_IDS } from './route-ids.js'

const ROUTES = new Set(ROUTE_IDS)
const SESSION_DAYS = 180 * 86400
const PBKDF2_ITERATIONS = 100000
const MAX_BODY_BYTES = 32768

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

const enc = new TextEncoder()

function toHex(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0')
  return out
}

function fromHex(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0) return new Uint8Array(0)
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}

function randHex(byteLen = 32) {
  const buf = new Uint8Array(byteLen)
  crypto.getRandomValues(buf)
  return toHex(buf)
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(str))
  return toHex(new Uint8Array(digest))
}

async function derivePassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(saltHex), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return new Uint8Array(bits)
}

function equalBytes(a, b) {
  if (a.byteLength !== b.byteLength) return false
  if (typeof crypto.subtle.timingSafeEqual === 'function') {
    return crypto.subtle.timingSafeEqual(a, b)
  }
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

function detectPreferredPrefix(request) {
  // 1. Primary signal: browser/OS Accept-Language (protects travelers on foreign Wi-Fi/SIMs in Jeju)
  const acceptLang = request.headers.get('accept-language') || ''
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

  // 2. Fallback signal: Cloudflare edge country (request.cf.country or CF-IPCountry header)
  const cc = String(request.cf?.country || request.headers.get('cf-ipcountry') || '')
    .trim()
    .toUpperCase()
  if (/^[A-Z]{2}$/.test(cc) && cc !== 'XX' && cc !== 'T1') {
    return LANG_PREFIX[COUNTRY_TO_LANG[cc] || 'en']
  }

  // 3. Default root language: Simplified Chinese
  return ''
}

function jsonReply(status, data = {}, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Oulai-Privacy': '1',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  })
}

function makeSessionCookie(value, age, secure) {
  return `oulai=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`
}

async function checkRateLimit(db, key, maxCount, now) {
  const row = await db.prepare('SELECT count, until FROM rate_limits WHERE key = ?').bind(key).first()
  if (!row || row.until < now) {
    await db
      .prepare('INSERT OR REPLACE INTO rate_limits (key, count, until) VALUES (?, 1, ?)')
      .bind(key, now + 600000)
      .run()
    return true
  }
  const next = row.count + 1
  await db.prepare('UPDATE rate_limits SET count = ? WHERE key = ?').bind(next, key).run()
  return next <= maxCount
}

async function loadUser(db, id) {
  const row = await db
    .prepare('SELECT id, email, name, location, log, epoch FROM users WHERE id = ?')
    .bind(id)
    .first()
  if (!row) return null
  const log = resultLog(JSON.parse(row.log || '{}'))
  const location = validRegion(row.location) ? row.location : ''
  const logStr = JSON.stringify(log)
  if (logStr !== row.log || location !== row.location) {
    await db.prepare('UPDATE users SET log = ?, location = ? WHERE id = ?').bind(logStr, location, id).run()
  }
  return { ...row, log, location }
}

async function handleApi(request, env, url) {
  const db = env.DB
  if (!db) return jsonReply(500)

  try {
    const op = url.pathname.split('/').at(-1)
    const origin = request.headers.get('origin')
    const host = request.headers.get('host') || url.host
    if (
      request.method !== 'POST' ||
      request.headers.get('x-oulai') !== '1' ||
      (origin && new URL(origin).host !== url.host && new URL(origin).host !== host)
    ) {
      return jsonReply(403)
    }

    const rawBytes = new Uint8Array(await request.arrayBuffer())
    if (rawBytes.byteLength > MAX_BODY_BYTES) return jsonReply(413)

    let body
    try {
      body = JSON.parse(new TextDecoder().decode(rawBytes))
    } catch {
      return jsonReply(400)
    }
    if (!body || typeof body !== 'object') return jsonReply(400)

    const cookieHeader = request.headers.get('cookie') || ''
    const rawToken = cookieHeader.match(/(?:^|;\s*)oulai=([0-9a-f]{64})(?:;|$)/)?.[1] || ''
    const token = await sha256Hex(rawToken)
    const now = Date.now()
    const isSecure = url.protocol === 'https:' || origin?.startsWith('https://')

    if (op === 'logout') {
      await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run()
      return jsonReply(200, {}, { 'Set-Cookie': makeSessionCookie('', 0, isSecure) })
    }

    if (op === 'login' || op === 'register') {
      if (op === 'register' && body.agreement !== 'yes') return jsonReply(400)
      const email = String(body.email || '')
        .trim()
        .toLowerCase()
      const pw = body.password
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) ||
        email.length > 254 ||
        typeof pw !== 'string' ||
        pw.length < 8 ||
        pw.length > 128
      ) {
        return jsonReply(400)
      }

      const clientIp = request.headers.get('cf-connecting-ip') || 'unknown'
      const ipOk = await checkRateLimit(db, 'ip:' + clientIp, 60, now)
      const mailOk = await checkRateLimit(db, 'mail:' + email, 12, now)
      if (!ipOk || !mailOk) return jsonReply(429)

      const old = await db.prepare('SELECT id, salt, hash FROM users WHERE email = ?').bind(email).first()
      const salt = old?.salt || randHex(32)
      const hash = await derivePassword(pw, salt)
      let id = old?.id

      if (op === 'register') {
        id = randHex(32)
        const res = await db
          .prepare('INSERT OR IGNORE INTO users (id, email, salt, hash, name) VALUES (?, ?, ?, ?, ?)')
          .bind(id, email, salt, toHex(hash), email.split('@')[0].slice(0, 40))
          .run()
        if (!res.meta?.changes) return jsonReply(409)
      } else if (!old || !equalBytes(hash, fromHex(old.hash))) {
        return jsonReply(401)
      }

      const exists = await db.prepare('SELECT id FROM users WHERE id = ?').bind(id).first()
      if (!exists) return jsonReply(401)

      const session = randHex(32)
      const sessionHash = await sha256Hex(session)
      await db.batch([
        db.prepare('DELETE FROM rate_limits WHERE key = ? OR until < ?').bind('mail:' + email, now),
        db.prepare('DELETE FROM sessions WHERE expires <= ? OR token = ?').bind(now, token),
        db
          .prepare('INSERT INTO sessions (token, uid, expires) VALUES (?, ?, ?)')
          .bind(sessionHash, id, now + SESSION_DAYS * 1000),
      ])

      const userData = await loadUser(db, id)
      return jsonReply(200, userData, {
        'Set-Cookie': makeSessionCookie(session, SESSION_DAYS, isSecure),
      })
    }

    const sess = await db
      .prepare('SELECT uid, expires FROM sessions WHERE token = ? AND expires > ?')
      .bind(token, now)
      .first()
    if (!sess) return jsonReply(op === 'me' ? 200 : 401)
    const id = sess.uid

    if (op === 'me') {
      const headers = {}
      if (sess.expires < now + (SESSION_DAYS - 86400) * 1000 && rawToken) {
        await db
          .prepare('UPDATE sessions SET expires = ? WHERE token = ?')
          .bind(now + SESSION_DAYS * 1000, token)
          .run()
        headers['Set-Cookie'] = makeSessionCookie(rawToken, SESSION_DAYS, isSecure)
      }
      const userData = await loadUser(db, id)
      return userData ? jsonReply(200, userData, headers) : jsonReply(200)
    }

    if (body.id !== id) return jsonReply(401)

    if (op === 'profile') {
      const { name, location } = body
      if (typeof name !== 'string' || !name.trim() || name.length > 40 || !validRegion(location)) {
        return jsonReply(400)
      }
      await db
        .prepare('UPDATE users SET name = ?, location = ? WHERE id = ?')
        .bind(name.trim(), location.trim(), id)
        .run()
      return jsonReply(200, await loadUser(db, id))
    }

    if (op === 'erase' || op === 'closeAccount') {
      if (
        typeof body.password !== 'string' ||
        body.password.length < 8 ||
        body.password.length > 128 ||
        body.confirm !== true
      ) {
        return jsonReply(400)
      }
      if (!(await checkRateLimit(db, 'delete:' + id, 6, now))) return jsonReply(429)

      const row = await db.prepare('SELECT salt, hash, email FROM users WHERE id = ?').bind(id).first()
      if (!row) return jsonReply(401)
      const hash = await derivePassword(body.password, row.salt)
      if (!equalBytes(hash, fromHex(row.hash))) return jsonReply(401)

      const activeSess = await db
        .prepare('SELECT uid FROM sessions WHERE uid = ? AND token = ? AND expires > ?')
        .bind(id, token, Date.now())
        .first()
      if (!activeSess) return jsonReply(401)

      if (op === 'erase') {
        await db.batch([
          db.prepare('DELETE FROM rate_limits WHERE key = ?').bind('delete:' + id),
          db.prepare("UPDATE users SET log = '{}', epoch = epoch + 1 WHERE id = ?").bind(id),
        ])
        return jsonReply(200, await loadUser(db, id))
      }

      await db.batch([
        db.prepare('DELETE FROM sessions WHERE uid = ?').bind(id),
        db.prepare('DELETE FROM users WHERE id = ?').bind(id),
        db.prepare('DELETE FROM rate_limits WHERE key = ? OR key = ?').bind('delete:' + id, 'mail:' + row.email),
      ])
      return jsonReply(200, {}, { 'Set-Cookie': makeSessionCookie('', 0, isSecure) })
    }

    if (op === 'sync') {
      if (
        !body.changes ||
        typeof body.changes !== 'object' ||
        Array.isArray(body.changes) ||
        Object.keys(body).some((k) => !['id', 'changes', 'epoch'].includes(k))
      ) {
        return jsonReply(400)
      }
      const userData = await loadUser(db, id)
      if (!userData) return jsonReply(401)
      const { log, epoch } = userData
      if (!Number.isSafeInteger(body.epoch)) return jsonReply(400)
      if (body.epoch !== epoch) return jsonReply(412)

      for (const [route, patch] of Object.entries(body.changes)) {
        if (!ROUTES.has(route) || !patch || typeof patch !== 'object' || Array.isArray(patch)) {
          return jsonReply(400)
        }
        const row = (log[route] ??= { marks: [0, 0, 0], gps: [0, 0, 0] })
        for (const [field, change] of Object.entries(patch)) {
          if (
            !/^[012]$/.test(field) ||
            typeof change?.enabled !== 'boolean' ||
            Object.keys(change).some((k) => !['enabled', 'day'].includes(k))
          ) {
            return jsonReply(400)
          }
          const day = change.day
          if (
            day !== undefined &&
            (!Number.isSafeInteger(day) || day <= 0 || day !== jejuDay(day) || day > jejuDay(now))
          ) {
            return jsonReply(400)
          }
          if (!row.gps[field]) {
            if (!day) return jsonReply(403)
            row.gps[field] = day
          }
          if (row.manual) {
            for (const j of [0, 2]) row.marks[j] ||= row.manual
            delete row.manual
          }
          row.marks[field] = change.enabled ? row.gps[field] : 0
        }
      }

      const upd = await db
        .prepare('UPDATE users SET log = ? WHERE id = ? AND epoch = ?')
        .bind(JSON.stringify(log), id, epoch)
        .run()
      if (!upd.meta?.changes) return jsonReply(412)
      return jsonReply(200, await loadUser(db, id))
    }

    return jsonReply(404)
  } catch (err) {
    console.error(err?.message || 'api error')
    return jsonReply(500)
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // 1. Account & check-in API on Cloudflare D1
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url)
    }

    // 2. SEO-safe first-visit language routing on bare root `/` only (302 temporary, crawler-exempt)
    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname === '/' && !url.search) {
      const cookie = request.headers.get('cookie') || ''
      const hasManualChoice = /(?:^|;\s*)oulai_lang=(zh|en|ko|ja|ms)(?:;|$)/.test(cookie)
      const isCrawler = CRAWLER_RE.test(request.headers.get('user-agent') || '')
      if (!hasManualChoice && !isCrawler) {
        const target = detectPreferredPrefix(request)
        if (target) {
          return new Response(null, {
            status: 302,
            headers: {
              Location: target,
              'Cache-Control': 'private, no-store',
              Vary: 'Accept-Language, Cookie, CF-IPCountry',
            },
          })
        }
      }
    }

    // 3. Fallback to Workers Static Assets (adds Vary on bare root `/`)
    const assetRes = await env.ASSETS.fetch(request)
    if (url.pathname === '/') {
      const headers = new Headers(assetRes.headers)
      headers.set('Cache-Control', 'no-cache')
      headers.set('Vary', 'Accept-Language, Cookie, CF-IPCountry')
      return new Response(assetRes.body, { status: assetRes.status, statusText: assetRes.statusText, headers })
    }
    return assetRes
  },
}
