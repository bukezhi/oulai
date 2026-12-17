import { existsSync, readFileSync } from 'node:fs'

function readLocalEnv(key) {
  if (process.env[key]) return process.env[key]
  if (!existsSync('.env.local')) return ''
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (m && m[1] === key) return m[2].replace(/^['"]|['"]$/g, '').trim()
  }
  return ''
}

const d1Id = readLocalEnv('OULAI_D1_ID')
const domain = readLocalEnv('OULAI_DOMAIN') || 'oulai.com'

export default {
  worker: {
    name: 'oulai',
    entrypoint: './worker.js',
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
  },
}
