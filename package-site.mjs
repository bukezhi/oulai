import { readFileSync, writeFileSync, statSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { buildSeo } from './scripts/build-seo.mjs'

// Keep the downloadable ODbL waypoint list in sync with the app.
copyFileSync('landmarks.json', 'dist/landmarks.json')
const files = readdirSync('dist', { recursive: true })
  .filter((p) => statSync('dist/' + p).isFile() && p !== 'sw.js')
  .map((p) => '/' + p.replaceAll('\\', '/'))
const get = (p) => readFileSync('dist' + p)

// Also produce one self-contained HTML preview without a server or third-party dependencies.
mkdirSync('preview', { recursive: true })
const data = (path, type) => 'data:' + type + ';base64,' + get(path).toString('base64')
let html = get('/index.html').toString()
let css = get(files.find((p) => p.startsWith('/assets/') && p.endsWith('.css'))).toString()
let js = get(files.find((p) => p.startsWith('/assets/') && p.endsWith('.js'))).toString()
const licenses = files
  .filter((p) => p.startsWith('/licenses/'))
  .map((p) => get(p).toString())
  .join('\n\n')
  .replaceAll('--', '—')

// Keep the account site's entry point independent of changing bundle filenames.
// Large images, fonts and downloadable data stay external and cacheable.
js = js.replace(/<\/script/gi, () => '<\\/script')
const entry = html
  .replace(/<script type="module".*?<\/script>/, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<script type="module">' + js + '</script><!--' + licenses + '--></body>')
writeFileSync('dist/index.html', entry)

// Build all 5-language interactive entry pages + static guide & trail SEO pages + sitemap/robots/llms.txt
buildSeo()

// Precache ONLY the lightweight core offline map shell, PWA icons & WebP artwork (never precache 195 static SEO pages or legacy PNGs).
const coreExact = new Set([
  '/index.html',
  '/jeju.webp',
  '/hallasan.webp',
  '/orange.svg',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-512-maskable.png',
  '/apple-touch-icon.png',
  '/landmarks.json',
  '/mountain-stops.json',
])
const assets = files.filter(
  (p) => coreExact.has(p) || p.endsWith('.woff2') || p.endsWith('.woff'),
)
const hash = createHash('sha256')
for (const p of assets) hash.update(p).update(get(p))
const worker = readFileSync('offline.js', 'utf8')
const cache = 'oulai-' + hash.update(worker).digest('hex').slice(0, 12)
writeFileSync(
  'dist/sw.js',
  'const assets=' + JSON.stringify(assets) + ',version=' + JSON.stringify(cache) + ';\n' + worker,
)

// Produce self-contained offline preview using compact WebP maps (~1.2 MB instead of 6.6 MB)
css = css.replace(
  /url\(["']?(\/[^"')]+\.woff2?)["']?\)/g,
  (_, path) => 'url(' + data(path, 'font/' + path.split('.').at(-1)) + ')',
)
css = css.replace(/url\(["']?\/jeju\.webp["']?\)/g, 'var(--preview-sea)')
css = css.replace(/url\(["']?\/hallasan\.webp["']?\)/g, 'var(--preview-mountain)')
const citrus = data('/orange.svg', 'image/svg+xml')
js = js
  .replaceAll('/orange.svg', citrus)
  .replaceAll('/mountain-stops.json', data('/mountain-stops.json', 'application/json'))
  .replaceAll('/landmarks.json', data('/landmarks.json', 'application/json'))
html = html
  .replace(/<script type="module".*?<\/script>/, '')
  .replace(/<link rel="preload".*?>/, '')
  .replace(/<link rel="manifest".*?>/, '')
  .replace(/<link rel="apple-touch-icon".*?>/, '')
  .replace('/orange.svg', citrus)
html = html
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace('/jeju.webp', data('/jeju.webp', 'image/webp'))
  .replace('/hallasan.webp', data('/hallasan.webp', 'image/webp'))
html = html.replace(
  '</body>',
  () =>
    '<script type="module">document.documentElement.style.setProperty("--preview-sea","url("+URL.createObjectURL(await (await fetch(document.querySelector("#sea img.art-olle").src)).blob())+")");\n' +
    'document.documentElement.style.setProperty("--preview-mountain","url("+(document.documentElement.dataset.mountainArt=URL.createObjectURL(await (await fetch(document.querySelector("#sea img.art-halla").src)).blob()))+")");\n' +
    js +
    '</script><!--' +
    licenses +
    '--></body>',
)
writeFileSync('preview/Oulai.html', html)
