import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import base from './base.json' with { type: 'json' }
import { hikes } from './hallasan.js'
import { jejuDay, resultLog, validRegion } from './tracking.js'
const routes = new Set([...base, ...hikes].map((r) => r.id))
const dir = process.env.OULAI_DATA || join(homedir(), '.oulai')
mkdirSync(dir, { recursive: true, mode: 0o700 })
const db = new DatabaseSync(join(dir, 'accounts.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,name TEXT NOT NULL,location TEXT DEFAULT '',log TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid TEXT NOT NULL,expires INTEGER NOT NULL);`)
const sql = (q) => db.prepare(q)
if (
  !db
    .prepare('PRAGMA table_info(users)')
    .all()
    .some((c) => c.name === 'epoch')
)
  db.exec('ALTER TABLE users ADD COLUMN epoch INTEGER NOT NULL DEFAULT 0')
const loadUser = (id) => {
  const row = sql('SELECT id,email,name,location,log,epoch FROM users WHERE id=?').get(id)
  const log = resultLog(JSON.parse(row.log)),
    location = validRegion(row.location) ? row.location : ''
  if (JSON.stringify(log) !== row.log || location !== row.location)
    sql('UPDATE users SET log=?,location=? WHERE id=?').run(JSON.stringify(log), location, id)
  return { ...row, log, location }
}
const rand = () => randomBytes(32).toString('hex')
const digest = (s) => createHash('sha256').update(s).digest('hex')
const days = 180 * 86400
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
const limits = new Map()

export async function api(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  const reply = (code, data = {}) => {
    res.statusCode = code
    res.end(JSON.stringify(data))
  }
  try {
    res.setHeader('X-Oulai-Privacy', '1')
    const op = req.url.split('/').at(-1)
    if (
      req.method !== 'POST' ||
      req.headers['x-oulai'] !== '1' ||
      (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
    )
      return reply(403)
    let bytes = 0,
      buf = []
    for await (const chunk of req) {
      bytes += chunk.length
      if (bytes > 32768) return reply(413)
      buf.push(chunk)
    }
    let body
    try {
      body = JSON.parse(Buffer.concat(buf).toString())
    } catch {
      return reply(400)
    }
    if (!body || typeof body !== 'object') return reply(400)
    const token = digest(req.headers.cookie?.match(/(?:^|; *)oulai=([0-9a-f]{64})(?:;|$)/)?.[1] || '')
    const now = Date.now()
    const cookie = (value, age = days) =>
      res.setHeader(
        'Set-Cookie',
        'oulai=' +
          value +
          '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
          age +
          (req.socket.encrypted ||
          process.env.OULAI_HTTPS === '1' ||
          req.headers.origin?.startsWith('https://')
            ? '; Secure'
            : ''),
      )
    const user = (id) => reply(200, loadUser(id))
    if (op === 'logout') {
      sql('DELETE FROM sessions WHERE token=?').run(token)
      cookie('', 0)
      return reply(200)
    }
    if (['login', 'register'].includes(op)) {
      if (op === 'register' && body.agreement !== 'yes') return reply(400)
      const email = String(body.email || '')
          .trim()
          .toLowerCase(),
        pw = body.password
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) ||
        email.length > 254 ||
        typeof pw !== 'string' ||
        pw.length < 8 ||
        pw.length > 128
      )
        return reply(400)
      for (const [k, v] of limits) if (v.until < now) limits.delete(k)
      for (const k of ['ip:' + req.socket.remoteAddress, 'mail:' + email]) {
        const v = limits.get(k) || { until: now + 600000, n: 0 }
        limits.set(k, v)
        if (++v.n > (k.startsWith('ip:') ? 60 : 12)) return reply(429)
      }
      const old = sql('SELECT * FROM users WHERE email=?').get(email)
      const salt = old?.salt || rand(),
        hash = await derive(pw, salt)
      let id = old?.id
      if (op === 'register') {
        id = rand()
        if (
          !sql('INSERT OR IGNORE INTO users(id,email,salt,hash,name) VALUES(?,?,?,?,?)').run(
            id,
            email,
            salt,
            hash.toString('hex'),
            email.split('@')[0].slice(0, 40),
          ).changes
        )
          return reply(409)
      } else if (!old || !timingSafeEqual(hash, Buffer.from(old.hash, 'hex'))) return reply(401)
      if (!sql('SELECT id FROM users WHERE id=?').get(id)) return reply(401)
      limits.delete('mail:' + email)
      const session = rand()
      sql('DELETE FROM sessions WHERE expires<=? OR token=?').run(now, token)
      sql('INSERT INTO sessions VALUES(?,?,?)').run(digest(session), id, now + days * 1000)
      cookie(session)
      return user(id)
    }
    const sess = sql('SELECT uid,expires FROM sessions WHERE token=? AND expires>?').get(token, now)
    if (!sess) return reply(op === 'me' ? 200 : 401)
    const id = sess.uid
    if (op === 'me') {
      if (sess.expires < now + (days - 86400) * 1000) {
        sql('UPDATE sessions SET expires=? WHERE token=?').run(now + days * 1000, token)
        cookie(req.headers.cookie.match(/(?:^|; *)oulai=([0-9a-f]{64})/)[1])
      }
      return user(id)
    }
    if (body.id !== id) return reply(401)
    if (op === 'profile') {
      const { name, location } = body
      if (typeof name !== 'string' || !name.trim() || name.length > 40 || !validRegion(location))
        return reply(400)
      sql('UPDATE users SET name=?,location=? WHERE id=?').run(name.trim(), location.trim(), id)
      return user(id)
    }
    if (op === 'erase' || op === 'closeAccount') {
      if (
        typeof body.password !== 'string' ||
        body.password.length < 8 ||
        body.password.length > 128 ||
        body.confirm !== true
      )
        return reply(400)
      const k = 'delete:' + id
      let limit = limits.get(k)
      if (!limit || limit.until < now) {
        limit = { n: 0, until: now + 600000 }
        limits.set(k, limit)
      }
      if (++limit.n > 6) return reply(429)
      const row = sql('SELECT salt,hash,email FROM users WHERE id=?').get(id)
      const hash = await derive(body.password, row.salt)
      if (!timingSafeEqual(hash, Buffer.from(row.hash, 'hex'))) return reply(401)
      if (!sql('SELECT uid FROM sessions WHERE uid=? AND token=? AND expires>?').get(id, token, Date.now()))
        return reply(401)
      limits.delete(k)
      if (op === 'erase') {
        sql("UPDATE users SET log='{}',epoch=epoch+1 WHERE id=?").run(id)
        return user(id)
      }
      db.exec('BEGIN IMMEDIATE')
      try {
        sql('DELETE FROM sessions WHERE uid=?').run(id)
        sql('DELETE FROM users WHERE id=?').run(id)
        db.exec('COMMIT')
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
      limits.delete('mail:' + row.email)
      cookie('', 0)
      return reply(200)
    }
    if (op === 'sync') {
      if (
        !body.changes ||
        typeof body.changes !== 'object' ||
        Array.isArray(body.changes) ||
        Object.keys(body).some((k) => !['id', 'changes', 'epoch'].includes(k))
      )
        return reply(400)
      const { log, epoch } = loadUser(id)
      if (!Number.isSafeInteger(body.epoch)) return reply(400)
      if (body.epoch !== epoch) return reply(412)
      for (const [route, patch] of Object.entries(body.changes)) {
        if (!routes.has(route) || !patch || typeof patch !== 'object' || Array.isArray(patch))
          return reply(400)
        const row = (log[route] ??= { marks: [0, 0, 0], gps: [0, 0, 0] })
        for (const [field, change] of Object.entries(patch)) {
          if (
            !/^[012]$/.test(field) ||
            typeof change?.enabled !== 'boolean' ||
            Object.keys(change).some((k) => !['enabled', 'day'].includes(k))
          )
            return reply(400)
          const day = change.day
          if (
            day !== undefined &&
            (!Number.isSafeInteger(day) || day <= 0 || day !== jejuDay(day) || day > jejuDay(now))
          )
            return reply(400)
          if (!row.gps[field]) {
            if (!day) return reply(403)
            row.gps[field] = day
          }
          if (row.manual) {
            for (const j of [0, 2]) row.marks[j] ||= row.manual
            delete row.manual
          }
          row.marks[field] = change.enabled ? row.gps[field] : 0
        }
      }
      if (!sql('UPDATE users SET log=? WHERE id=? AND epoch=?').run(JSON.stringify(log), id, epoch).changes)
        return reply(412)
      return user(id)
    }
    return reply(404)
  } catch (err) {
    console.error(err.code || 'request failed')
    reply(500)
  }
}
