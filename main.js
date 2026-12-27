import '@fontsource/pacifico/latin-400.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import './mobile.css'
import {
  createElement,
  Map as MapIcon,
  Route,
  Footprints,
  CircleUserRound,
  BookOpen,
  Globe,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CircleHelp,
  X,
  LocateFixed,
  Scan,
  Plus,
  Minus,
  Check,
  Clock,
  Mountain,
  Flag,
  MapPin,
  ArrowUpRight,
  Search,
  Square,
  CircleCheck,
  LockKeyhole,
  Signpost,
  Compass,
  Download,
} from 'lucide'
import base from './base.json'
import { titles, info } from './content.js'
import { lines, pins, places, curve } from './map.js'
import { languages, strings } from './locales.js'
import {
  count,
  group,
  totals,
  track,
  marked,
  percentOf,
  previewPercent,
  radius,
  resultLog,
  jejuDay,
  validRegion,
} from './tracking.js'
import landmarks from './landmarks.json'
const $ = (s) => document.querySelector(s)
const dialog = $('dialog'),
  sea = $('#sea'),
  view = $('#viewport')
import { hikes, mountainLines, mountainPins, trailColors } from './hallasan.js'
import { articles } from './articles.js'
import './halla.css'
import './explore.css'
import { watercolor } from './watercolor.js'
const refine = watercolor(sea)
Object.assign(lines, mountainLines)
Object.assign(pins, mountainPins)
let mountain = false,
  scoped = '',
  recent = null
const olle = base.map((r, k) => ({
  ...r,
  name: titles[k],
  text: info[k],
  mid: landmarks[k].slice(2),
  points: [r.start, landmarks[k].slice(0, 2), r.end],
}))
const routes = [...olle, ...hikes]
const category = () => (mountain ? hikes : olle)
const tabs = () =>
  '<div class="categories">' +
  ['olle', 'halla']
    .map(
      (k, i) =>
        `<button data-layer="${k}" aria-pressed="${Number(mountain) === i}">${icon([Route, Mountain][i], 17)}${t(k)}</button>`,
    )
    .join('') +
  '</div>'
function duration(r) {
  return r.minutes
    ? t('oneway') +
        ' ' +
        (r.minutes >= 60 ? Math.floor(r.minutes / 60) + ' ' + t('hour') : '') +
        (r.minutes % 60 ? ' ' + (r.minutes % 60) + [' 分', ' min', '분', '分', ' min'][lang] : '')
    : r.hours + '–' + (r.hours + 1) + ' ' + t('hour')
}
function chooseLayer(next) {
  if (mountain === next) return
  if (locating || fix) stop()
  mountain = next
  editing = category()[0].id
  filter = 0
  search = ''
  render()
  fit()
  if (dialog.open) {
    panel()
    dialog.scrollTop = 0
  }
}
const find = (id) => routes.find((r) => r.id === id)
let key = 'oulai.v1'
const langPrefixes = ['', '/en', '/ko', '/ja', '/ms']
const pathLang = langPrefixes.findIndex((p, i) => i > 0 && (location.pathname === p || location.pathname.startsWith(p + '/')))
const seoUrl = (sub) => langPrefixes[lang] + sub
const seoDescs = [
  'Oulai 提供济州偶来小路 27 条路线（约 437 公里）与汉拿山 7 条步道手绘水彩地图，支持中文/英/韩/日/马来五语浏览、离线访问与前台 GPS 定位打卡。',
  'Explore all 27 Jeju Olle Trail courses (~437 km) and 7 Hallasan mountain trails on an interactive watercolor map with offline mode and privacy-first GPS check-ins.',
  '제주올레길 27개 코스(약 437km)와 한라산 7개 탐방로를 수채화 일러스트 지도로 탐색하고 오프라인 모드 및 GPS 위치 체크인으로 완주 기록을 남겨보세요.',
  '済州オルレ全27コース（約437km）と漢拏山7登山道を手描き水彩マップで探索。5言語・オフライン対応・GPSチェックインで歩いた記録を残せます。',
  'Terokai 27 laluan Jeju Olle (~437 km) dan 7 denai Hallasan pada peta cat air interaktif dengan mod luar talian serta daftar masuk GPS peribadi.',
]
let lang = pathLang > 0 ? pathLang : 0,
  log = {},
  storage = true
try {
  if (pathLang < 0) {
    lang = Number(localStorage.getItem('oulai.lang')) || 0
    if (!languages[lang]) lang = 0
  }
  // Strip pre-privacy raw fixes, including old offline account queues.
  for (const k of Object.keys(localStorage)) {
    if (k === 'oulai.v1') {
      const raw = read(k)
      log = resultLog(raw)
      if (JSON.stringify(raw) !== JSON.stringify(log)) localStorage.setItem(k, JSON.stringify(log))
    } else if (k.startsWith('oulai.user.')) {
      const v = read(k)
      if (v.version !== 2 || !v.account) continue
      v.log = resultLog(v.log)
      v.account.epoch = 0
      if (!validRegion(v.account.location)) v.account.location = ''
      for (const patch of Object.values(v.dirty || {}))
        for (const [field, c] of Object.entries(patch)) {
          patch[field] = { enabled: !!c.value, ...(c.sample ? { day: jejuDay(c.sample.stamp) } : {}) }
        }
      v.version = 3
      localStorage.setItem(k, JSON.stringify(v))
    }
  }
} catch {
  storage = false
}
const t = (k) => strings[k][lang]
const icon = (shape, size = 20) => {
  const el = createElement(shape)
  el.setAttribute('width', size)
  el.setAttribute('height', size)
  el.setAttribute('aria-hidden', 'true')
  return el.outerHTML
}
const button = (action, shape, title, size = 20) =>
  `<button data-act="${action}" aria-label="${t(title)}" title="${t(title)}">${icon(shape, size)}</button>`
const localLink = (url, name) =>
  `<a href="${url}">${name}</a>`
const box = (x, y) => `left:${x / 15.36}%;top:${y / 10.24}%`
const levels = ['all', 'easy', 'medium', 'hard']
const state = (id) => {
  const pct = percentOf(log[id])
  return pct === 100 ? 'done' : pct > 0 ? 'partial' : ''
}
let page = '',
  prev = '',
  current,
  currentArticle = null,
  checkinState = null,
  filter = 0,
  search = '',
  scrollTop = 0,
  locating = false,
  fix = null,
  toastHandle
function message(s) {
  const el = $('#toast')
  clearTimeout(toastHandle)
  el.textContent = s
  el.hidden = false
  toastHandle = setTimeout(() => (el.hidden = true), 4200)
}
let account = null,
  dirty = {},
  prior = {},
  working = false,
  mode = 'login',
  editing = '1',
  generation = 0
const portable = location.protocol === 'file:'
let installPrompt = null
let installed =
  matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true
const isIos =
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const canQuickInstall = () => !portable && !installed && (!!installPrompt || isIos)
function refreshInstallUI() {
  header()
  if (dialog.open && page === 'mine') panel()
}
if (!portable) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installPrompt = e
    refreshInstallUI()
  })
  window.addEventListener('appinstalled', () => {
    installPrompt = null
    installed = true
    refreshInstallUI()
    message(t('installDone'))
  })
}
async function triggerInstall() {
  if (portable || installed) return
  if (installPrompt) {
    const promptEvent = installPrompt
    installPrompt = null
    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      if (choice?.outcome === 'accepted') installed = true
    } catch {}
    refreshInstallUI()
    return
  }
  const tip = isIos ? t('installIos') : t('installHint')
  const guide = $('.install-guide')
  if (guide) {
    guide.textContent = tip
    guide.hidden = false
  } else message(tip)
}
function installCard() {
  if (portable || installed) return ''
  return `<section class="install-card"><h3>${icon(Download, 18)}${t('install')}</h3><p class="sub">${t('installSub')}</p><button type="button" class="install-btn" data-act="install">${icon(Download, 16)} ${t('install')}</button><p class="install-guide" hidden></p></section>`
}
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k)) || {}
  } catch {
    return {}
  }
}
function cache() {
  try {
    if (account) {
      localStorage.setItem('oulai.active', account.id)
      localStorage.setItem(key, JSON.stringify({ account, log, dirty, version: 3 }))
    } else localStorage.setItem(key, JSON.stringify(log))
    storage = true
  } catch {
    storage = false
    message(t('fail'))
  }
}
function editable(row, i) {
  return !!row?.gps?.[i]
}
function save() {
  if (account) {
    for (const { id } of routes) {
      const row = log[id]
      for (let i = 0; i < 3; i++) {
        if (!editable(row, i)) continue
        if (row.marks[i] !== prior[id]?.marks?.[i] || row.gps[i] !== prior[id]?.gps?.[i]) {
          const day = dirty[id]?.[i]?.day || (!prior[id]?.gps?.[i] && row.gps[i])
          ;(dirty[id] ??= {})[i] = { enabled: !!row.marks[i], ...(day ? { day } : {}) }
        }
      }
    }
    prior = structuredClone(log)
  }
  cache()
  if (account) void sync()
}
async function request(op, body = {}) {
  const res = await fetch('/api/' + op, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Oulai': '1' },
    body: JSON.stringify(body),
    keepalive: true,
    signal: AbortSignal.timeout(12000),
  })
  if (!res.headers.has('X-Oulai-Privacy')) throw 'network'
  if (!res.ok)
    throw (
      { 400: 'invalid', 403: 'locked', 401: 'wrong', 409: 'exists', 429: 'slow', 412: 'stale' }[res.status] ||
      'network'
    )
  return res.json()
}
function syncText() {
  return !storage ? t('fail') : !account ? t('local') : t(Object.keys(dirty).length ? 'pending' : 'synced')
}
function badge() {
  const text = $('#syncText')
  if (text) text.textContent = syncText()
}
function accept(data) {
  log = data.log
  for (const [id, patch] of Object.entries(dirty)) {
    const rec = (log[id] ??= { marks: [0, 0, 0] })
    for (const [f, change] of Object.entries(patch)) {
      if (change.day) (rec.gps ??= [0, 0, 0])[f] ||= change.day
      rec.marks[f] = change.enabled ? rec.gps?.[f] || 0 : 0
    }
  }
  prior = structuredClone(log)
  cache()
  badge()
}
function switchTo(data) {
  generation++
  working = false
  if ((locating || fix) && account?.id !== data.id) stop()
  if (data.id) {
    const { log: remote, ...profile } = data
    account = profile
    key = 'oulai.user.' + account.id
    const stored = read(key)
    dirty = stored.version === 3 && stored.account?.epoch === account.epoch ? stored.dirty || {} : {}
    if (stored.account && stored.account.epoch < account.epoch) message(t('stale'))
    accept(data)
    if (Object.keys(dirty).length) void sync()
  } else {
    if (account)
      try {
        localStorage.removeItem(key)
      } catch {}
    account = null
    dirty = {}
    key = 'oulai.v1'
    log = read(key)
    try {
      localStorage.removeItem('oulai.active')
    } catch {}
  }
  update()
  header()
}
async function sync() {
  if (!navigator.onLine || !account || working || !Object.keys(dirty).length) return
  const g = generation
  working = true
  try {
    while (g === generation && Object.keys(dirty).length) {
      const changes = structuredClone(dirty)
      const response = await request('sync', { id: account.id, epoch: account.epoch, changes })
      if (g !== generation) return
      for (const [id, patch] of Object.entries(changes)) {
        for (const f of Object.keys(patch))
          if (JSON.stringify(dirty[id]?.[f]) === JSON.stringify(patch[f])) delete dirty[id][f]
        if (!Object.keys(dirty[id] || {}).length) delete dirty[id]
      }
      const old = JSON.stringify(log)
      accept(response)
      if (JSON.stringify(log) !== old) update()
    }
  } catch (err) {
    if (g === generation && ['locked', 'invalid', 'stale'].includes(err)) {
      const server = await request('me').catch(() => null)
      if (server && g === generation && server.id === account?.id) {
        dirty = {}
        account.epoch = server.epoch
        accept(server)
        update()
        if (dialog.open) panel()
        message(t(err === 'stale' ? 'stale' : 'locked'))
      }
    }
    if (g === generation && err === 'wrong') {
      switchTo({})
      if (page === 'mine') panel()
    }
  } finally {
    if (g === generation) {
      working = false
      badge()
    }
  }
}
async function restore() {
  if (portable || working) return
  const g = generation
  try {
    if (!navigator.onLine) throw new Error('offline')
    const data = await request('me')
    if (g !== generation || working) return
    if (!data.id && !account) {
      try {
        const previous = localStorage.getItem('oulai.active')
        if (previous) {
          localStorage.removeItem('oulai.user.' + previous)
          localStorage.removeItem('oulai.active')
        }
      } catch {}
    }
    if (data.id || account) {
      const changed = account?.id !== data.id || account?.epoch !== data.epoch
      switchTo(data)
      if (changed && (page === 'mine' || page === 'edit')) panel()
    }
  } catch {
    if (account || g !== generation) return
    try {
      const id = localStorage.getItem('oulai.active'),
        stored = read('oulai.user.' + id)
      if (id && stored.version === 3 && stored.account?.id === id) {
        switchTo({ ...stored.account, log: stored.log })
        if (page === 'mine') panel()
      }
    } catch {}
  }
}
function mergeGuest() {
  if (!account || !confirm(t('consent'))) return
  const guest = read('oulai.v1')
  for (const { id } of routes) {
    const src = guest[id]
    for (let i = 0; i < 3; i++) {
      if (!src?.gps?.[i] || !src.marks[i] || editable(log[id], i)) continue
      const rec = (log[id] ??= { marks: [0, 0, 0] })
      rec.marks[i] = src.gps[i]
      ;(rec.gps ??= [0, 0, 0])[i] = rec.marks[i]
    }
  }
  save()
  update()
  panel()
}
function setPoint(row, i, enabled) {
  if (!editable(row, i)) return
  if (row.manual) {
    for (const j of [0, 2]) row.marks[j] ||= row.manual
    delete row.manual
  }
  row.marks[i] = enabled ? row.gps[i] : 0
}
function hasProof(r) {
  return log[r.id]?.gps?.some(Boolean)
}
function editLink() {
  const enabled = category().some(hasProof)
  return `<button class="editLink" data-act="edit" ${enabled ? '' : 'disabled'}>${icon(enabled ? Route : LockKeyhole, 18)} ${t(enabled ? 'edit' : 'needsGps')} ${enabled ? icon(ChevronRight, 16) : ''}</button>`
}
function editPanel(el) {
  if (!category().some((r) => r.id === editing)) editing = category()[0].id
  const r = find(editing)
  const rec = log[editing]
  el.innerHTML =
    tabs() +
    summary() +
    `<form id="editor">
 <select name="route" aria-label="${t('route')}">${category()
   .map(
     (r) =>
       `<option value="${r.id}" ${r.id === editing ? 'selected' : ''}>${r.id} · ${r.name[lang]} (${percentOf(log[r.id])}%)</option>`,
   )
   .join('')}</select>
 <p class="sub">${t('locked')}</p>
 ${['start', 'mid', 'end'].map((k, i) => `<label><input type="checkbox" ${editable(rec, i) ? '' : 'disabled'} ${marked(rec, i) ? 'checked' : ''}>${t(k)} ${i === 1 ? '· ' + r.mid[lang] + ' (' + t('optional') + ')' : i === 2 && r.finish ? r.finish[lang] : ''}</label>`).join('')}
 <p class="sub">${t('math')}</p><button type="submit" class="primary" ${rec?.gps?.some(Boolean) ? '' : 'disabled'}>${t('apply')}</button>
 <p class="sub" id="syncText"></p></form>`
  badge()
  $('#editor select').onchange = (e) => {
    editing = e.target.value
    editPanel(el)
  }
  $('#editor').onsubmit = (e) => {
    e.preventDefault()
    const active = log[editing]
    if (!active?.gps?.some(Boolean)) return
    el.querySelectorAll('input').forEach((box, i) => {
      if (!box.disabled) setPoint(active, i, box.checked)
    })
    save()
    update()
    editPanel(el)
    el.querySelector('.primary').textContent = '✓ ' + t('apply')
  }
}
let locationMode = 'precise'
try {
  if (localStorage.getItem('oulai.locatingMode') === 'standard') locationMode = 'standard'
} catch {}
function preferences() {
  return `<section class="preferences"><h3>${icon(LocateFixed, 18)}${t('locationPrefs')}</h3>
 ${account ? '' : '<p>' + t('guestMode') + '</p>'}
 <div class="methods" role="group" aria-label="${t('locationPrefs')}">${['precise', 'standard'].map((m) => '<button data-method="' + m + '" aria-pressed="' + (m === locationMode) + '">' + t(m) + '</button>').join('')}</div>
 <p class="sub">${t('methodHelp')}</p><div class="startHere">${gpsButton()}</div><small role="status"></small></section>`
}
function mine(el) {
  const field = (name, label, type = 'text', max = 40, extra = '') =>
    `<div class="field"><label for="u-${name}">${t(label)}</label><input id="u-${name}" name="${name}" type="${type}" maxlength="${max}" ${extra}></div>`
  const guest = Object.values(read('oulai.v1')).some((r) => r?.marks?.some((v, i) => v && r.gps?.[i]))
  el.innerHTML =
    tabs() +
    summary() +
    `<p class="sub" id="syncText"></p>${editLink()}${preferences()}${installCard()}<hr>` +
    (account
      ? `<form id="profile"><strong id="email"></strong>
 ${field('name', 'nickname', 'text', 40, 'required autocomplete="nickname"')}
 ${field('location', 'region', 'text', 100)}

 <p class="sub">${t('privacy')}</p>
 <button class="primary" type="submit">${t('save')}</button>
 </form><div class="secondary">${guest ? `<button data-act="importWalks">${t('importWalks')}</button>` : ''}<button data-act="logout">${t('logout')}</button></div>`
      : portable
        ? `<p>${t('standalone')}</p>`
        : `<div class="tabs">${['login', 'register'].map((k) => `<button data-act="${k}" aria-pressed="${mode === k}">${t(k)}</button>`).join('')}</div>
 <form id="auth">${field('email', 'email', 'email', 254, 'required autocomplete="username"')}
 ${field('password', 'password', 'password', 128, 'required minlength="8" autocomplete="' + (mode === 'register' ? 'new' : 'current') + '-password"')}
 ${mode === 'register' ? '<label class="agree"><input type="checkbox" required name="agreement" value="yes"><span>' + t('agree') + '</span></label>' : ''}
 <button type="submit" class="primary">${t(mode)}</button></form><p class="sub">${t('guest')}</p>`) +
    `<div id="feedback" role="status"></div>` +
    legal() +
    dataControls()
  badge()
  if (account) {
    $('#email').textContent = account.email
    $('#u-name').value = account.name
    $('#u-location').value = account.location
  }
  const form = el.querySelector('#auth,#profile')
  if (form)
    form.onsubmit = async (e) => {
      e.preventDefault()
      const submit = form.querySelector('[type=submit]')
      submit.disabled = true
      const feedback = $('#feedback')
      feedback.textContent = '…'
      const profile = form.id === 'profile'
      const id = account?.id
      if (profile && !validRegion($('#u-location').value)) {
        feedback.textContent = t('privacy')
        submit.disabled = false
        return
      }
      try {
        const data = await request(profile ? 'profile' : mode, {
          ...Object.fromEntries(new FormData(form)),
          id,
        })
        if (profile) {
          if (account?.id !== id) return
          account.name = data.name
          account.location = data.location
          cache()
          feedback.textContent = t('saved')
        } else {
          switchTo(data)
          mode = 'login'
          if (page === 'mine') panel()
        }
      } catch (err) {
        feedback.textContent = t(typeof err === 'string' ? err : 'network')
      } finally {
        submit.disabled = false
      }
    }
}
async function logout() {
  const feedback = $('#feedback')
  if (Object.keys(dirty).length) {
    await sync()
    if (Object.keys(dirty).length) {
      feedback.textContent = t('pending')
      return
    }
  }
  try {
    await request('logout')
    switchTo({})
    mode = 'login'
    if (page === 'mine') panel()
  } catch {
    feedback.textContent = t('network')
  }
}
function legal() {
  const details = (title, keys) =>
    '<details><summary>' +
    t(title) +
    '</summary>' +
    keys.map((k) => '<p>' + t(k) + '</p>').join('') +
    '</details>'
  return (
    '<section class="legal">' +
    details('policy', ['policyBody', 'retention', 'external']) +
    details('gpsTerms', ['gpsBody', 'range']) +
    details('terms', ['termsBody', 'note']) +
    '</section>'
  )
}
function dataControls() {
  const actions = [...(account ? ['erase', 'closeAccount'] : []), 'eraseGuest']
  return (
    '<section class="manage"><h3>' +
    t('manage') +
    '</h3>' +
    actions.map((k) => '<button data-act="' + k + '">' + t(k) + '</button>').join('') +
    '<div id="danger"></div></section>'
  )
}
function removeData(op) {
  if (op === 'eraseGuest') {
    if (!confirm(t('eraseGuestWarn'))) return
    if (!account && (locating || fix)) stop()
    try {
      localStorage.removeItem('oulai.v1')
    } catch {
      message(t('fail'))
      return
    }
    if (!account) {
      log = {}
      prior = {}
      update()
    }
    panel()
    $('#feedback').textContent = t('deleted')
    return
  }
  if (!account) return
  const uid = account.id
  const box = $('#danger')
  box.innerHTML = `<form><strong>${t(op)}</strong><p>${t(op + 'Warn')}</p><div class="field"><label for="verifyPassword">${t('password')}</label><input id="verifyPassword" type="password" autocomplete="current-password" required minlength="8" maxlength="128"></div><button class="primary" type="submit">${t('confirmDelete')}</button><button type="button" data-act="cancelRemove">${t('close')}</button><p role="alert"></p></form>`
  const form = box.querySelector('form')
  form.querySelector('input').focus()
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (account?.id !== uid || !confirm(t(op + 'Warn'))) return
    const submit = form.querySelector('.primary')
    submit.disabled = true
    const pw = form.querySelector('input')
    const password = pw.value
    pw.value = ''
    try {
      const data = await request(op, { id: uid, password, confirm: true })
      if (account?.id !== uid) return
      if (locating || fix) stop()
      dirty = {}
      try {
        localStorage.removeItem(key)
      } catch {}
      switchTo(data)
      mode = 'login'
      if (page === 'mine') {
        panel()
        $('#feedback').textContent = t('deleted')
      } else message(t('deleted'))
    } catch (err) {
      form.querySelector('[role=alert]').textContent = t(typeof err === 'string' ? err : 'network')
    } finally {
      submit.disabled = false
    }
  }
}
function header() {
  document.documentElement.lang = ['zh-CN', 'en', 'ko', 'ja', 'ms'][lang]
  document.title = t(mountain ? 'hTitle' : 'title') + ' · Oulai'
  const md = $('meta[name="description"]')
  if (md) md.setAttribute('content', seoDescs[lang])
  $('header').innerHTML = `<button class="brand" data-act="map"><img alt="" src="/orange.svg">Oulai</button>
 <nav>${[
   ['map', MapIcon],
   ['list', BookOpen],
   ['log', Footprints],
   ['mine', CircleUserRound],
 ]
   .map(
     ([k, s]) =>
       `<button data-act="${k}" class="${(!page && k === 'map') || k === page ? 'active' : ''}">${icon(s)}${t(k === 'list' ? 'listNav' : k)}</button>`,
   )
   .join('')}</nav>
 <div class="right">${canQuickInstall() ? button('install', Download, 'install', 20) : ''}<button data-act="language" aria-expanded="false">${icon(Globe, 19)}<span>${languages[lang]}</span>${icon(ChevronDown, 15)}</button>
 <div id="languages" hidden>${languages.map((s, i) => `<button data-lang="${i}">${s}${i === lang ? icon(Check, 16) : ''}</button>`).join('')}</div>
 ${button('about', CircleHelp, 'about', 21)}</div>`
}
function render() {
  document.body.classList.toggle('mountain', mountain)
  $('#layers').innerHTML = tabs()
  header()
  const guideHref = seoUrl(mountain ? '/hallasan/' : '/guide/')
  const routeCountLabel = `${categorySize()} ${t('routes')}`
  $('#heading').innerHTML =
    `<h1>${t(mountain ? 'hTitle' : 'title')}</h1><div class="script">${mountain ? 'Hallasan Trails' : t('tag')}<svg viewBox="0 0 52 26"><path d="M2 17Q14 3 25 14T50 10M11 24Q21 15 30 21T49 19" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg></div>
 <div class="facts">${icon(Route, 18)} ${portable ? routeCountLabel : `<a class="facts-link" href="${guideHref}">${routeCountLabel}</a>`}<i></i>${mountain ? 'H1 – H7' : t('length')}</div>`
  $('#paths').innerHTML = category()
    .map(
      ({ id }) =>
        `<g data-route="${id}"><path class="under" d="${curve(lines[id])}"/><path class="thread" d="${curve(lines[id])}"/><path class="hit" d="${curve(lines[id])}"/></g>`,
    )
    .join('')
  $('#numbers').innerHTML = category()
    .map(
      (r) =>
        `<button class="pin ${r.id.includes('-') ? 'long' : ''}" data-route="${r.id}" aria-label="${r.id} ${r.name[lang]}" style="${box(...pins[r.id])}"><span>${r.id}</span>${mountain ? '<strong>' + r.name[lang] + '</strong>' : ''}<em>${r.name[lang]}</em></button>`,
    )
    .join('')
  $('#places').innerHTML = mountain
    ? [
        [884, 380, ...hikes[0].finish],
        [793, 651, ...hikes[2].finish],
      ]
        .map(([x, y, ...v], i) => `<div class="place peak peak${i}" style="${box(x, y)}">${v[lang]}</div>`)
        .join('')
    : places
        .map(
          ([x, y, ...v], i) =>
            `<div style="${box(x, y)}" class="place p${i}">${i === 0 ? `<button data-layer="halla">${icon(Mountain, 16)}${v[lang]}${icon(ChevronRight, 14)}</button>` : v[lang]}</div>`,
        )
        .join('')
  $('#legend').innerHTML = ['trail', 'partial', 'done']
    .map((k) => `<span><i class="${k}"></i>${t(mountain && k === 'trail' ? 'halla' : k)}</span>`)
    .join('')
  $('#controls').innerHTML =
    `<div>${button('zoomIn', Plus, 'zoomIn', 23)}${button('zoomOut', Minus, 'zoomOut', 23)}</div>${button('fit', Scan, 'fit', 21)}`
  if (mountain) {
    for (const [i, r] of hikes.entries()) {
      const g = $('#paths [data-route="' + r.id + '"]'),
        pin = $('#numbers [data-route="' + r.id + '"]')
      for (const item of [g, pin]) item.style.setProperty('--trail-color', trailColors[i])
      const path = lines[r.id]
      const dots = [path[r.id === 'H3' ? 4 : Math.floor(path.length / 2)], path.at(-1)]
      for (const [idx, [a, b]] of dots.entries()) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse')
        circle.setAttribute('cx', a)
        circle.setAttribute('cy', b)
        circle.dataset.size = idx ? 6 : 4
        g.append(circle)
      }
      for (const item of [g, pin]) {
        for (const event of ['pointerenter', 'focus'])
          item.addEventListener(event, () => {
            g.classList.add('lit')
            pin.classList.add('lit')
          })
        for (const event of ['pointerleave', 'blur'])
          item.addEventListener(event, () => {
            g.classList.remove('lit')
            pin.classList.remove('lit')
          })
      }
    }
  }
  update()
  status()
}
const categorySize = () => (mountain ? 7 : 27)
function summary() {
  const { percent, done } = totals(category(), log)
  return `<div class="meter"><div class="line"><strong>${icon(Footprints, 19)} ${t(mountain ? 'halla' : 'progress')}</strong><b>${percent}<small>%</small></b></div><progress max="100" value="${percent}"></progress><div class="sub">${done === categorySize() ? t(mountain ? 'hDone' : 'win') : `${t('done')} <b>${done}</b> / ${categorySize()} ${t('routes')}`}</div></div>`
}
function gpsButton(single = false) {
  return `<button data-act="gps" class="primary ${locating ? 'running' : ''}">${icon(locating ? Square : LocateFixed)} ${t(locating ? 'on' : single ? 'selectGPS' : 'gps')}</button>`
}
function guideStats() {
  const best = new Map()
  for (const { id } of category()) best.set(group(id), Math.max(best.get(group(id)) || 0, percentOf(log[id])))
  const vals = [...best.values()]
  const doneCount = vals.filter((v) => v === 100).length
  const partialCount = vals.filter((v) => v === 50).length
  const zeroCount = vals.filter((v) => v === 0).length
  return `<div class="guide-stats"><div class="guide-stat done"><b>${doneCount}</b><span>${t('done')} · 100%</span></div><div class="guide-stat partial"><b>${partialCount}</b><span>${t('partial')} · 50%</span></div><div class="guide-stat"><b>${zeroCount}</b><span>${t('unstarted')} · 0%</span></div></div>`
}
function update() {
  $('#summary').innerHTML = `<button data-act="log" aria-label="${t('archive')}">${summary()}</button>${gpsButton()}`
  for (const el of document.querySelectorAll('#paths g,.pin')) el.dataset.state = state(el.dataset.route)
  if (dialog.open && ['mine', 'edit'].includes(page)) {
    const start = $('.preferences .startHere')
    if (start) start.innerHTML = gpsButton()
    const old = $('article .meter')
    if (old) old.outerHTML = summary()
    const link = $('article .editLink')
    if (link) link.outerHTML = editLink()
    badge()
    return
  }
  if (dialog.open && page !== 'about') {
    if (page === 'list') {
      const old = $('article .meter')
      if (old) old.outerHTML = summary()
      const st = $('article .guide-stats')
      if (st) st.outerHTML = guideStats()
      results()
      return
    }
    const y = dialog.scrollTop
    panel()
    dialog.scrollTop = y
  }
}
function openPage(name, id) {
  if (name === 'detail') {
    prev = page
    scrollTop = dialog.scrollTop
    current = find(id)
  } else if (name === 'article') {
    prev = page
    scrollTop = dialog.scrollTop
    currentArticle = articles.find((a) => a.slug === id) || articles[0]
  } else if (name === 'list') {
    filter = 0
    search = ''
  }
  page = name
  panel()
  header()
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function closePage() {
  page = ''
  checkinState = null
  if (dialog.open) dialog.close()
  header()
}
function formatDist(distance) {
  if (distance >= 10000) return Math.round(distance / 1000) + ' km'
  if (distance >= 1000) return (distance / 1000).toFixed(1) + ' km'
  return Math.round(distance) + ' m'
}
function stopTitle(r, i) {
  if (i === 1) return `${t('mid')} · ${r.mid[lang]}`
  if (i === 2 && r.finish) return `${t('end')} · ${r.finish[lang]}`
  return t(['start', 'mid', 'end'][i])
}
function rankChoices(items) {
  return items
    .map((item) => {
      const before = percentOf(log[item.id])
      const after = previewPercent(log[item.id], item.i)
      const completes = before < 100 && after === 100
      const inProgress = before > 0 && before < 100
      return { ...item, before, after, completes, inProgress }
    })
    .sort((a, b) => {
      if (a.completes !== b.completes) return a.completes ? -1 : 1
      if (a.inProgress !== b.inProgress) return a.inProgress ? -1 : 1
      return a.distance - b.distance
    })
}
function commitPicks(ids, targetMountain = null) {
  if (!recent || Date.now() - recent.timestamp > 60000) {
    closePage()
    message(t('poor'))
    return
  }
  const uniqueIds = [...new Set(ids)].filter(Boolean)
  if (!uniqueIds.length) return
  if (targetMountain !== null && targetMountain !== mountain) {
    mountain = targetMountain
    editing = category()[0].id
    filter = 0
    search = ''
    render()
    fit()
  }
  const savedHits = []
  for (const id of uniqueIds) {
    const r = find(id)
    if (!r) continue
    const result = track([r], log, recent.coords, recent.timestamp)
    if (result.hits?.length) savedHits.push(result.hits[0])
  }
  closePage()
  fix = null
  recent = null
  if (savedHits.length) {
    save()
    update()
    status()
    if (storage) {
      const summaryText = savedHits
        .map((h) => `${h.id} ${t(['start', 'mid', 'end'][h.i])} (${percentOf(log[h.id])}%)`)
        .join(' · ')
      message(`${t('gpsOk')} · ${summaryText}`)
    }
  } else {
    status()
    message(t('alreadyChecked'))
  }
}
function checkinPanel(el) {
  const st = checkinState
  if (!st) return
  if (st.kind === 'junction' || st.kind === 'otherLayer') {
    const ranked = rankChoices(st.choices)
    const isOther = st.kind === 'otherLayer'
    const single = ranked.length === 1
    const multi = ranked.length > 1
    const targetM = isOther ? st.targetMountain : null
    const subText = isOther
      ? t('otherLayerSub')
      : single
        ? t('checkinConfirmSingle')
        : t('checkinPickSub')
    const cards = ranked
      .map((item, idx) => {
        const r = find(item.id)
        const checked = single || (item.completes && idx === 0)
        const quickLabel = isOther ? t('switchAndCheckIn') : t('checkInNow')
        return `<div class="checkin-card ${item.completes ? 'rec' : ''}">
          ${
            multi
              ? `<label class="pick-check"><input type="checkbox" name="pick" value="${item.id}" ${checked ? 'checked' : ''}><div class="checkin-info">`
              : `<div class="checkin-info">`
          }
            <div class="checkin-head">
              <span class="checkin-id">${r.id}</span>
              ${isOther ? `<span class="checkin-cat">${t(st.targetMountain ? 'halla' : 'olle')}</span>` : ''}
              ${item.completes ? `<span class="checkin-rec">${t('recommended')}</span>` : ''}
            </div>
            <strong class="checkin-title">${r.name[lang]}</strong>
            <div class="checkin-meta">
              <span>${stopTitle(r, item.i)}</span>
              <span>· ${formatDist(item.distance)}</span>
              <span class="checkin-delta">${item.before}% → ${item.after}%</span>
            </div>
          ${multi ? `</div></label>` : `</div>`}
          <button type="button" class="checkin-quick" data-pick="${item.id}"${isOther ? ` data-target-mountain="${st.targetMountain ? '1' : '0'}"` : ''}>${quickLabel}</button>
        </div>`
      })
      .join('')
    el.innerHTML = `<p>${subText}</p><div class="checkin-list">${cards}</div>${
      multi
        ? `<div class="checkin-actions"><button type="button" class="primary" id="commitMulti">${icon(Check, 18)} <span>${t('checkInSelected')}</span></button></div>`
        : ''
    }<p class="sub">${st.coords || ''}</p>`
    if (multi) {
      const btn = $('#commitMulti')
      const syncBtn = () => {
        const countSel = el.querySelectorAll('input[name="pick"]:checked').length
        btn.disabled = countSel === 0
        btn.querySelector('span').textContent = countSel
          ? `${isOther ? t('switchAndCheckIn') : t('checkInSelected')} (${countSel})`
          : isOther
            ? t('switchAndCheckIn')
            : t('checkInSelected')
      }
      syncBtn()
      el.querySelectorAll('input[name="pick"]').forEach((box) => (box.onchange = syncBtn))
      btn.onclick = () => {
        const ids = [...el.querySelectorAll('input[name="pick"]:checked')].map((b) => b.value)
        commitPicks(ids, targetM)
      }
    }
    return
  }

  if (st.kind === 'nearby') {
    const cards = st.items
      .map((item) => {
        const r = find(item.id)
        const p = r.points[item.i]
        const isHalla = !!r.minutes
        return `<div class="nearby-card">
          <div class="checkin-head">
            <span class="checkin-id">${r.id}</span>
            <span class="checkin-cat">${t(isHalla ? 'halla' : 'olle')}</span>
            <span class="checkin-meta" style="margin:0">${formatDist(item.distance)}</span>
          </div>
          <strong class="checkin-title">${r.name[lang]}</strong>
          <div class="checkin-meta"><span>${stopTitle(r, item.i)}</span></div>
          <div class="nearby-card-actions">
            <button type="button" data-view-route="${r.id}">${icon(MapIcon, 15)} ${t('viewRoute')}</button>
            <button type="button" data-copy="${p.map((q) => q.toFixed(5)).join(', ')}">${icon(MapPin, 15)} ${t('navigate')}</button>
          </div>
        </div>`
      })
      .join('')
    el.innerHTML = `<p>${t('nearbySub')}</p><div class="checkin-list">${cards}</div><div class="checkin-actions"><button type="button" class="primary" data-act="gps">${icon(LocateFixed, 18)} ${t('retryGps')}</button></div><p class="sub">${st.coords || ''}</p>`
    return
  }

  if (st.kind === 'far') {
    el.innerHTML = `<div class="far-hero"><span>${t('farDistance')}</span><b>${formatDist(st.distance)}</b></div><p>${t('farSub')}</p><div class="checkin-actions"><button type="button" class="primary" data-act="list">${icon(BookOpen, 18)} ${t('browseGuide')}</button><div class="secondary"><button type="button" data-act="close">${t('exploreMap')}</button></div></div>`
  }
}
function panel() {
  const title =
    page === 'detail'
      ? t('route') + ' ' + current.id
      : page === 'article'
        ? t(currentArticle?.type === 'notice' ? 'newsNotice' : 'newsArticle')
        : page === 'checkin' && checkinState
          ? t(
              {
                junction: 'checkinPick',
                otherLayer: 'otherLayerTitle',
                nearby: 'nearbyTitle',
                far: 'farTitle',
              }[checkinState.kind] || 'gps',
            )
          : t(page)
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `<div class="bar">${(page === 'detail' || page === 'edit' || page === 'article') && prev ? button('back', ChevronLeft, 'back') : icon({ list: BookOpen, log: Footprints, mine: CircleUserRound, about: Compass, checkin: LocateFixed }[page] || Signpost, 23)}<h2>${title}</h2>${button('close', X, 'close', 22)}</div><article></article>`
  const el = $('article')
  if (page === 'checkin') {
    checkinPanel(el)
    return
  }
  if (page === 'list') {
    el.innerHTML =
      tabs() +
      summary() +
      guideStats() +
      (mountain ? parkInfo() : '') +
      `<label>${icon(Search, 18)}<input type="search" placeholder="${t('search')}" aria-label="${t('search')}"></label><div class="tabs">${levels.map((k, i) => `<button data-filter="${i}" aria-pressed="${i === filter}">${t(k)}</button>`).join('')}</div><div id="results"></div>${portable ? '' : `<p class="sub" style="margin-top:16px"><a href="${seoUrl('/news/')}">${t('newsAll')} →</a></p>`}`
    $('input').value = search
    $('input').oninput = (e) => {
      search = e.target.value
      results()
    }
    results()
  } else if (page === 'mine') mine(el)
  else if (page === 'edit') editPanel(el)
  else if (page === 'detail') detail(el)
  else if (page === 'article' && currentArticle) {
    const a = currentArticle
    const extBlock = a.externalRef
      ? `<p class="sub" style="padding:12px 14px;border-radius:12px;background:#edf6f1;margin:0 0 14px"><strong>${a.externalRef.note[lang]}</strong> <a href="${a.externalRef.url}" target="_blank" rel="nofollow noopener noreferrer">${a.externalRef.label[lang]} ${icon(ArrowUpRight, 14)}</a></p>`
      : ''
    el.innerHTML = `<div class="news-article"><div class="news-meta"><span class="news-tag ${a.type}">${t(a.type === 'notice' ? 'newsNotice' : 'newsArticle')}</span><span>${a.date}</span></div><h3>${a.title[lang]}</h3>${extBlock}${a.body[lang].map((p) => (p.startsWith('## ') ? `<h4>${p.slice(3)}</h4>` : `<p>${p}</p>`)).join('')}${portable ? '' : `<div class="links"><a href="${seoUrl('/news/' + a.slug + '/')}">${t('fullGuide')}</a> <a href="${seoUrl('/news/')}">${t('newsAll')}</a></div>`}</div>`
  } else if (page === 'about') {
    const latestNews = `<section class="news-block"><h3>${t('news')}</h3><div class="news-list">${articles
      .slice(0, 3)
      .map((a) => {
        const tag = `<span class="news-tag ${a.type}">${t(a.type === 'notice' ? 'newsNotice' : 'newsArticle')}</span>`
        const inner = `<div class="news-meta">${tag}<span>${a.date}</span></div><strong>${a.title[lang]}</strong><small>${a.summary[lang]}</small>`
        return portable
          ? `<button type="button" class="news-item" data-article="${a.slug}">${inner}</button>`
          : `<a class="news-item" href="${seoUrl('/news/' + a.slug + '/')}">${inner}</a>`
      })
      .join('')}</div></section>`
    el.innerHTML =
      legal() +
      `<div class="banner"></div><h3>${t('title')}</h3><p>${t('intro')}</p>${latestNews}<h3>${t('how')}</h3><p>${t('math')}</p><p>${t('range')}</p><p>${t('local')}</p><p>${t('note')}</p>${portable ? '' : `<div class="links"><a href="${seoUrl('/guide/')}">${t('fullGuide')}</a> <a href="${seoUrl('/hallasan/')}">${t('hTitle')}</a> <a href="${seoUrl('/news/')}">${t('news')}</a></div>`}<p class="sub">${t('contact')}: <a href="mailto:macy@dotmail.com">macy@dotmail.com</a> · © OpenStreetMap contributors · ${localLink('/landmarks.json', 'Olle · ODbL 1.0')} ${localLink('/mountain-stops.json', 'Hallasan · ODbL 1.0')}</p>`
  } else {
    const visits = category()
      .filter((r) => count(log[r.id]))
      .sort((a, b) => last(b) - last(a))
    el.innerHTML =
      tabs() +
      summary() +
      `<button class="guideLink" data-act="list">${icon(BookOpen, 18)} ${t('list')} ${icon(ChevronRight, 16)}</button>` +
      `${editLink()}<p>${t('math')}</p>` +
      (visits.length
        ? visits.map(row).join('')
        : `<div class="empty">${icon(Footprints, 36)}<p>${t('empty')}</p><button data-act="list" class="primary">${t('list')} ${icon(ChevronRight, 18)}</button></div>`) +
      `<p class="sub">${syncText()}</p>`
  }
}
const last = (r) => Math.max(log[r.id]?.manual || 0, ...(log[r.id]?.marks || [0]))
const date = (v) => new Date(v).toLocaleDateString(document.documentElement.lang, { timeZone: 'Asia/Seoul' })
function row(r) {
  const rec = log[r.id]
  const pct = percentOf(rec)
  const dots = ['start', 'mid', 'end']
    .map((k, i) => `<span class="${marked(rec, i) ? 'hit' : ''}">${t(k)}</span>`)
    .join('')
  return `<button class="row" data-route="${r.id}" data-state="${state(r.id)}"><b>${r.id}</b><div>${r.name[lang]}<small>${r.km} km · ${page === 'log' ? date(last(r)) + ' · ' + (rec.manual || rec.edited ? t('manualTag') : t('located')) : duration(r) + ' · ' + t(levels[r.level])}</small><div class="row-progress"><span class="row-bar"><i style="width:${pct}%"></i></span><span class="row-dots">${dots}</span></div></div><span class="row-pct">${pct}%</span>${icon(ChevronRight, 16)}</button>`
}
function results() {
  const q = search.trim().toLowerCase()
  $('#results').innerHTML =
    category()
      .filter(
        (r) =>
          (!filter || filter === r.level) &&
          [r.id, r.key, ...r.name, ...r.mid, ...(r.finish || []), r.text[lang]].some((s) =>
            s.toLowerCase().includes(q),
          ),
      )
      .map(row)
      .join('') || `<p>${t('nothing')}</p>`
}
function parkInfo() {
  return `<p class="sub">${t('mountainGuide')} <button type="button" class="inline-article" data-article="hallasan-reservation-guide">${t('park')} →</button></p>`
}
function togglePoint(i) {
  const row = log[current.id]
  if (!editable(row, i)) return
  setPoint(row, i, !marked(row, i))
  save()
  update()
}
function detail(el) {
  const r = current,
    row = log[r.id],
    n = count(row)
  const variant = r.id.match(/-[AB]$/)
  el.innerHTML = `<h3 class="name">${r.name[lang]}</h3>
 ${variant ? `<div class="tabs">${['A', 'B'].map((letter) => `<button aria-pressed="${r.id.endsWith(letter)}" data-variant="${r.id.slice(0, -1) + letter}">${letter}</button>`).join('')}</div>` : ''}
 <div class="details">${icon(Route, 16)} ${r.km} km ${icon(Clock, 16)} ${duration(r)} ${icon(Mountain, 16)} ${t(levels[r.level])}</div>
 <p>${r.text[lang]}</p>${mountain ? parkInfo() : ''}
 <div class="links"><button data-act="focus">${icon(MapIcon, 16)}${t('maphere')}</button>${portable ? '' : `<a href="${seoUrl((r.minutes ? '/hallasan/' : '/olle/') + r.id.toLowerCase() + '/')}">${t('fullGuide')}</a>`}</div>
 <hr><h3>${t('check')} <b>${percentOf(row)}%</b></h3>
 <p class="sub">${t('rule')}</p>
 ${r.points
   .map((p, i) => {
     const stamp = marked(row, i)
     const coord = p.map((q) => q.toFixed(4)).join(', ')
     return `<div class="point ${stamp ? 'marked' : ''}"><button data-point="${i}" ${editable(row, i) ? '' : 'disabled'} aria-pressed="${!!stamp}">${icon(stamp ? CircleCheck : [MapPin, Mountain, Flag][i], 18)}<span>${t(['start', 'mid', 'end'][i])}${i === 1 ? ' · ' + r.mid[lang] + ' (' + t('optional') + ')' : i === 2 && r.finish ? ' · ' + r.finish[lang] : ''}${stamp ? '<small>' + date(stamp) + '</small>' : ''}</span></button><button type="button" class="coord-copy" data-copy="${coord}" title="${t('navigate')}">${coord}</button></div>`
   })
   .join('')}
 <p class="sub">${t('range')} ${t('note')}</p>${gpsButton(true)}
 <p class="sub">${t('locked')}</p>`
}
function status() {
  const loc = $('#location'),
    el = $('#status')
  el.textContent = ''
  loc.hidden = true
  const active = locating || !!fix
  document.body.classList.toggle('locating', active)
  if (!active) return
  if (locating) {
    el.innerHTML = `<span>${t('on')}</span><button class="status-close" data-act="closeStatus" aria-label="${t('close')}">${icon(X, 15)}</button>`
    return
  }
  if (!fix) return
  if (fix.poor) {
    el.innerHTML = `<span>${t('poor')}</span><button class="status-close" data-act="closeStatus" aria-label="${t('close')}">${icon(X, 15)}</button>`
    return
  }
  const { id, i, distance } = fix.nearest
  const r = find(id),
    pt =
      i === 1
        ? r.minutes
          ? lines[id][id === 'H3' ? 4 : Math.floor(lines[id].length / 2)]
          : pins[id]
        : lines[id].at(i === 0 ? 0 : -1)
  const nearestLabel = `${t('next')} · ${id} ${[t('start'), r.mid[lang], t('end')][i]} · ${distance > 1000 ? (distance / 1000).toFixed(1) + ' km' : Math.round(distance) + ' m'}`
  el.innerHTML =
    '<button data-route="' +
    id +
    '"></button><small></small>' +
    `<button class="status-close" data-act="closeStatus" aria-label="${t('close')}">${icon(X, 15)}</button>`
  el.firstChild.textContent = nearestLabel + ' ›'
  el.children[1].textContent = (scoped ? find(scoped).name[lang] + ' · ' : '') + fix.coords
  if (fix.choices?.length) {
    const list = document.createElement('div')
    list.innerHTML =
      t('choose') +
      fix.choices
        .map(
          (item) =>
            `<button data-pick="${item.id}">${item.id} · ${t(['start', 'mid', 'end'][item.i])}</button>`,
        )
        .join('')
    el.append(list)
  }
  if (distance <= radius(i)) {
    loc.hidden = false
    loc.style.cssText = box(...pt)
  }
}
function stop() {
  sequence++
  locating = false
  recent = null
  scoped = ''
  fix = null
  status()
  update()
}
let sequence = 0
function gps() {
  if (locating) {
    stop()
    return
  }

  scoped = page === 'detail' ? current.id : ''
  closePage()
  if (!navigator.geolocation || !window.isSecureContext) {
    message(t('noGPS'))
    return
  }
  const session = ++sequence
  locating = true
  fix = null
  recent = null
  update()
  status()

  const handleSuccess = (pos) => {
    if (session !== sequence) return
    locating = false
    if (Date.now() - pos.timestamp > 60000) {
      fix = { poor: true }
      update()
      status()
      message(t('poor'))
      return
    }
    recent = pos
    const targetRoutes = scoped ? [find(scoped)] : category()
    fix = track(targetRoutes, log, pos.coords, pos.timestamp || Date.now())
    const coordsText =
      pos.coords.latitude.toFixed(5) +
      ', ' +
      pos.coords.longitude.toFixed(5) +
      '  ±' +
      Math.ceil(pos.coords.accuracy) +
      ' m'
    if (!fix.poor) fix.coords = coordsText
    if (fix.poor) {
      update()
      status()
      message(t('poor'))
      return
    }
    if (fix.hits?.length) {
      save()
      update()
      status()
      if (storage) {
        const hit = fix.hits[0]
        const stopName = t(['start', 'mid', 'end'][hit.i])
        message(`${t('gpsOk')} · ${hit.id} ${stopName} (${percentOf(log[hit.id])}%)`)
      }
      return
    }
    // 1. Trail junction (Plan A: always open confirmation card when near.length > 1 and choices exist)
    if (fix.choices?.length) {
      const choices = fix.choices
      fix = null
      update()
      status()
      checkinState = { kind: 'junction', choices, coords: coordsText }
      openPage('checkin')
      return
    }
    // 2. Inside a check-in radius, but all nearby stops were already checked in
    if (fix.near?.length) {
      const stopName = t(['start', 'mid', 'end'][fix.nearest.i])
      update()
      status()
      message(`${t('alreadyChecked')} · ${fix.nearest.id} ${stopName}`)
      return
    }
    // 3. Outside current layer range: check the other layer (Olle <-> Hallasan) unless scoped to a single route
    if (!scoped) {
      const otherMountain = !mountain
      const otherRoutes = otherMountain ? hikes : olle
      const probe = track(otherRoutes, {}, pos.coords, pos.timestamp || Date.now())
      if (probe.near?.length) {
        const unvisited = probe.near.filter(({ id, i }) => !log[id]?.gps?.[i])
        if (unvisited.length) {
          fix = null
          update()
          status()
          checkinState = {
            kind: 'otherLayer',
            targetMountain: otherMountain,
            choices: unvisited,
            coords: coordsText,
          }
          openPage('checkin')
          return
        }
        const stopName = t(['start', 'mid', 'end'][probe.nearest.i])
        fix = null
        update()
        status()
        message(`${t('alreadyChecked')} · ${probe.nearest.id} ${stopName}`)
        return
      }
    }
    // 4. Outside all check-in zones: distinguish Jeju-nearby (<= 50 km) vs far from Jeju (> 50 km)
    const allProbe = scoped ? fix : track(routes, {}, pos.coords, pos.timestamp || Date.now())
    const closestList = (allProbe.nearby || (allProbe.nearest ? [allProbe.nearest] : [])).slice(0, 2)
    const minDistance = closestList[0]?.distance ?? Infinity
    fix = null
    update()
    status()
    if (!scoped && minDistance > 50000) {
      checkinState = { kind: 'far', distance: minDistance }
    } else {
      checkinState = { kind: 'nearby', items: closestList, coords: coordsText }
    }
    openPage('checkin')
  }

  const handleError = (err, canFallback) => {
    if (session !== sequence) return
    if (canFallback && err.code !== 1) {
      navigator.geolocation.getCurrentPosition(
        handleSuccess,
        (fallbackErr) => handleError(fallbackErr, false),
        { enableHighAccuracy: false, maximumAge: 0, timeout: 10000 },
      )
      return
    }
    locating = false
    fix = null
    recent = null
    update()
    status()
    message(t(err.code === 1 ? 'denied' : 'noGPS'))
  }

  // Call geolocation synchronously inside the user click handler (no blocking window.confirm),
  // so mobile browsers & PWAs preserve Transient User Activation and trigger the native permission prompt.
  const highAcc = locationMode === 'precise'
  navigator.geolocation.getCurrentPosition(
    handleSuccess,
    (err) => handleError(err, highAcc),
    { enableHighAccuracy: highAcc, maximumAge: 0, timeout: highAcc ? 10000 : 12000 },
  )
}

let zoom = 1,
  x = 0,
  y = 0,
  w,
  h,
  cx,
  cy,
  sw,
  sh
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
function layout() {
  w = view.clientWidth
  h = view.clientHeight
  const mobile = w <= 740 && h > w * 0.65
  const hudEl = $('#hud-bottom')
  const hudH = mobile && hudEl ? hudEl.offsetHeight : 0
  const headEl = $('#heading')
  const headH = mobile && headEl ? Math.min(headEl.offsetTop + headEl.offsetHeight, h * 0.24) : 0
  const safeTop = mobile ? Math.max(headH + 6, h * 0.14) : 0
  const safeH = mobile ? Math.max(185, h - safeTop - hudH - 8) : h
  sw = mobile ? (w <= 340 ? w * 1.15 : w * 1.24) : Math.min(w * 0.965, h * 2.24)
  sh = mobile ? Math.min(safeH * 0.96, sw * 0.78) : Math.min(w * 0.79, h * 1.22)
  cx = mobile ? w * 0.5 : w * 0.57
  cy = mobile ? safeTop + safeH * 0.5 : h * 0.546
  if (!mobile && h < 455) {
    sw = Math.min(sw, h * 2.08)
    sh = h * 1.25
    cx = w * 0.545
    cy = h * 0.515
  }
  if (!mobile && h > w * 0.9) cy = 0.51 * h
  if (mountain) {
    sw = w
    sh = mobile ? Math.max(200, Math.min(safeH * 0.96, w * 1.05)) : h
    cx = w * 0.5
    cy = mobile ? safeTop + safeH * 0.5 : h * 0.5
  }
  paint()
}
function paint() {
  const width = Math.round(sw * zoom),
    height = Math.round(sh * zoom)
  x = clamp(x, -Math.max(width * 0.43 - w * 0.27, 0), Math.max(width * 0.43 - w * 0.27, 0))
  y = clamp(y, -Math.max(height * 0.38 - h * 0.12, 0), Math.max(height * 0.38 - h * 0.12, 0))
  if (mountain) {
    for (const dot of document.querySelectorAll('#paths ellipse')) {
      const rad = Number(dot.dataset.size) * (w < 741 ? 0.72 : 1)
      dot.setAttribute('rx', (rad * 1536) / width)
      dot.setAttribute('ry', (rad * 1024) / height)
    }
    x = clamp(x, -(width - w) / 2, (width - w) / 2)
    y = clamp(y, -(height - sh) / 2, (height - sh) / 2)
  }
  refine(mountain, width, height, zoom)
  sea.style.cssText = `width:${width}px;height:${height}px;transform:translate(${Math.round(cx - width / 2 + x)}px,${Math.round(cy - height / 2 + y)}px);--scale:${Math.min(width / 1536, height / 1024)}`
  document.body.classList.toggle('zoomed', zoom > 1.01 || Math.abs(x) + Math.abs(y) > 10)
  $('#places').classList.toggle('tiny', width < 810)
}
function scale(value, fx = w / 2, fy = h / 2) {
  const z = clamp(value, 1, 4.5)
  x = ((x + cx - fx) * z) / zoom - cx + fx
  y = ((y + cy - fy) * z) / zoom - cy + fy
  zoom = z
  if (zoom === 1) x = y = 0
  paint()
}
function fit() {
  layout()
  zoom = 1
  x = 0
  y = 0
  paint()
}
const touches = new Map()
let dragged = false,
  dist = 0
function span() {
  const [a, b] = [...touches.values()]
  return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}
view.onpointerdown = (e) => {
  if (e.button !== 0) return
  if (!touches.size) dragged = false
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  dist = span()
}
view.onpointermove = (e) => {
  const p = touches.get(e.pointerId)
  if (!p) return
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y
  if (!dragged && Math.hypot(dx, dy) < 5) return
  dragged = true
  view.setPointerCapture(e.pointerId)
  p.x = e.clientX
  p.y = e.clientY
  if (touches.size === 2 && dist) {
    const [a, b] = [...touches.values()]
    scale((zoom * span()) / dist, (a.x + b.x) / 2, (a.y + b.y) / 2 - view.getBoundingClientRect().top)
    dist = span()
  } else {
    x += dx
    y += dy
    paint()
  }
}
window.onpointerup = window.onpointercancel = (e) => touches.delete(e.pointerId)
view.onwheel = (e) => {
  e.preventDefault()
  scale(zoom * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY - view.getBoundingClientRect().top)
}
window.onresize = layout
dialog.oncancel = () => {
  page = ''
  header()
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open) {
    $('#languages').hidden = true
    $('[data-act=language]').setAttribute('aria-expanded', 'false')
    fit()
  }
})
document.addEventListener('click', (e) => {
  const el = e.target.closest('button,[data-route]')
  if (e.target === dialog) {
    const b = dialog.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) closePage()
  }
  if (el?.dataset.act !== 'language') {
    $('#languages').hidden = true
    $('[data-act=language]').setAttribute('aria-expanded', 'false')
  }
  if (!el) return
  const d = el.dataset
  if (d.method && d.method !== locationMode) {
    const active = locating
    if (active) stop()
    locationMode = d.method
    for (const btn of document.querySelectorAll('[data-method]'))
      btn.setAttribute('aria-pressed', btn.dataset.method === locationMode)
    const info = $('.preferences small')
    info.textContent = t('methodPaused')
    try {
      localStorage.setItem('oulai.locatingMode', locationMode)
    } catch {
      info.textContent = t('fail')
    }
    return
  }
  if (d.layer) {
    chooseLayer(d.layer === 'halla')
    return
  }
  if (d.point !== undefined) {
    togglePoint(+d.point)
    return
  }
  if (d.pick) {
    const targetM = d.targetMountain === '1' ? true : d.targetMountain === '0' ? false : null
    commitPicks([d.pick], targetM)
    return
  }
  if (d.viewRoute) {
    const r = find(d.viewRoute)
    if (r) {
      const needMountain = !!r.minutes
      if (needMountain !== mountain) {
        mountain = needMountain
        editing = category()[0].id
        filter = 0
        search = ''
        render()
        fit()
      }
      checkinState = null
      openPage('detail', r.id)
    }
    return
  }
  if (d.copy) {
    const text = d.copy
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => message(`${t('copiedCoord')} · ${text}`),
        () => message(text),
      )
    } else {
      message(text)
    }
    return
  }
  if (d.article) {
    openPage('article', d.article)
    return
  }
  if (d.route) {
    if (dragged && view.contains(el) && e.detail) return
    openPage('detail', d.route)
    return
  }
  if (d.variant) {
    current = find(d.variant)
    panel()
    return
  }
  if (d.lang !== undefined) {
    lang = Number(d.lang)
    try {
      localStorage.setItem('oulai.lang', lang)
      if (!portable) {
        const code = ['zh', 'en', 'ko', 'ja', 'ms'][lang] || 'zh'
        document.cookie = `oulai_lang=${code}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
      }
    } catch {
      storage = false
    }
    render()
    paint()
    return
  }
  if (d.filter !== undefined) {
    filter = Number(d.filter)
    document
      .querySelectorAll('[data-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.filter === filter))
    results()
    return
  }
  switch (d.act) {
    case 'map':
      closePage()
      fit()
      break
    case 'fit':
      fit()
      break
    case 'zoomIn':
      scale(zoom * 1.32)
      break
    case 'zoomOut':
      scale(zoom / 1.32)
      break
    case 'focus': {
      const [a, b] = pins[current.id]
      closePage()
      zoom = 2.05
      x = w / 2 - cx - (a / 1536 - 0.5) * sw * zoom
      y = h / 2 - cy - (b / 1024 - 0.5) * sh * zoom
      paint()
      const pin = $('.pin[data-route="' + current.id + '"]')
      pin.focus({ preventScroll: true })
      pin.classList.add('highlight')
      setTimeout(() => pin.classList.remove('highlight'), 3300)
      break
    }
    case 'language':
      $('#languages').hidden = !$('#languages').hidden
      el.setAttribute('aria-expanded', !$('#languages').hidden)
      break
    case 'login':
    case 'register':
      mode = d.act
      panel()
      break
    case 'logout':
      void logout()
      break
    case 'cancelRemove':
      $('#danger').replaceChildren()
      break
    case 'erase':
    case 'closeAccount':
    case 'eraseGuest':
      removeData(d.act)
      break
    case 'importWalks':
      mergeGuest()
      break
    case 'edit':
      if (!category().some(hasProof)) return
      if (!hasProof(find(editing))) editing = category().find(hasProof).id
      prev = page
      scrollTop = dialog.scrollTop
      openPage('edit')
      break
    case 'mine':
    case 'about':
    case 'list':
    case 'log':
      openPage(d.act)
      break
    case 'back':
      page = prev
      header()
      panel()
      dialog.scrollTop = scrollTop
      break
    case 'closeStatus':
      stop()
      break
    case 'close':
      closePage()
      break
    case 'gps':
      gps()
      break
    case 'install':
      void triggerInstall()
      break
  }
})
window.addEventListener('storage', (e) => {
  if (e.key === 'oulai.active') {
    location.reload()
    return
  }
  if (e.key !== key) return
  if (e.newValue === null) {
    if (locating || fix) stop()
    generation++
    working = false
    dirty = {}
    log = {}
    prior = {}
    update()
    if (dialog.open) panel()
    if (account) void restore()
    return
  }
  const data = read(key)
  if (account) {
    if (data.account?.id !== account.id || data.version !== 3 || data.account.epoch < account.epoch) return
    if (data.account.epoch > account.epoch) {
      generation++
      working = false
      if (locating || fix) stop()
    }
    log = data.log
    prior = structuredClone(log)
    dirty = data.dirty
    account = data.account
  } else log = data
  update()
})
window.addEventListener('online', () => restore())
window.addEventListener('focus', () => {
  if (!dialog.open && !working) restore()
})
setInterval(() => {
  if (navigator.onLine && account) sync()
}, 30000)
const initParams = new URLSearchParams(location.search)
const initRouteParam = initParams.get('route')
const initRoute = initRouteParam ? routes.find((r) => r.id.toLowerCase() === initRouteParam.toLowerCase()) : null
if (initParams.get('layer') === 'halla' || initRoute?.minutes) {
  mountain = true
  editing = category()[0].id
}
void restore()
render()
layout()
if (initRoute) openPage('detail', initRoute.id)

if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}
import './account.css'
