import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
mkdirSync('tools', { recursive: true })
const dir = mkdtempSync(join(tmpdir(), 'oulai-test-'))
const start = () =>
  spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: 4219, OULAI_DATA: dir },
    stdio: 'inherit',
    windowsHide: true,
  })
let proc = start()
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://localhost:4219/'
const email = 'walk@example.org',
  password = 'test-journey123'
const errors = []
async function tab() {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(5000)
  p.on('dialog', (d) => d.accept())
  await p.context().grantPermissions(['geolocation'])
  await p.context().setGeolocation({ latitude: 33.477347, longitude: 126.895818, accuracy: 8 })
  p.on('request', (req) => {
    if (
      req.url().includes('/api/') &&
      /latitude|longitude|accuracy|sample|coords|33\.477347|126\.895818/.test(req.postData() || '')
    )
      errors.push('location leaked')
  })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url, { waitUntil: 'networkidle' })
  return p
}
const act = (p, a) =>
  p
    .locator('[data-act="' + a + '"]:visible')
    .first()
    .click()
async function auth(p, mode, address = email) {
  await act(p, 'mine')
  await act(p, mode)
  await p.fill('#u-email', address)
  await p.fill('#u-password', password)
  if (mode === 'register') await p.check('#auth [name=agreement]')
  await p.click('#auth button')
  await p.waitForSelector('#profile')
}
const waitSaved = (p) =>
  p.waitForFunction(() => document.querySelector('#syncText')?.textContent === '已同步到账号')
try {
  const p = await tab()
  await p.click('.pin[data-route="1"]')
  assert.equal(await p.locator('[data-point]:disabled').count(), 3)
  await p.click('dialog [data-act=gps]')
  await p.waitForSelector('.pin[data-route="1"][data-state=partial]')
  await auth(p, 'register')
  await act(p, 'importWalks')
  await waitSaved(p)
  await p.fill('#u-name', '小橘子')
  await p.fill('#u-location', '济州市')
  await p.click('#profile .primary')
  await p.waitForFunction(() => document.querySelector('#feedback')?.textContent === '资料已保存')
  await p.screenshot({ path: 'tools/me.png' })
  await act(p, 'edit')
  assert.equal(await p.locator('#editor input:disabled').count(), 2)
  assert.equal(await p.locator('[data-act=allDone]').count(), 0)
  const rpc = async (op, body) =>
    p.request.post(url + 'api/' + op, { headers: { 'X-Oulai': '1' }, data: body })
  const user = await (await rpc('me', {})).json()
  const time = user.log[1].gps[0]
  assert(time && !user.log[1].samples)
  assert.equal(time % 86400000, 0)
  assert(!/latitude|longitude|accuracy|samples/.test(await p.evaluate(() => JSON.stringify(localStorage))))
  assert.equal(
    (await rpc('profile', { id: user.id, name: 'Test', location: '33.477347, 126.895818' })).status(),
    400,
  )
  assert.equal(
    (
      await rpc('sync', { id: user.id, epoch: user.epoch, changes: { 1: { 2: { enabled: true } } } })
    ).status(),
    403,
  )
  for (const patch of [
    { manual: time },
    { 2: time },
    { 2: { value: time } },
    { 2: { value: time, sample: { latitude: 0, longitude: 0, stamp: time, accuracy: 10 } } },
  ]) {
    const response = await rpc('sync', { id: user.id, epoch: user.epoch, changes: { 1: patch } })
    assert([400, 403].includes(response.status()))
  }
  await p.selectOption('select', '2')
  assert(await p.locator('#editor .primary').isDisabled())
  await p.selectOption('select', '1')
  await p.screenshot({ path: 'tools/progress.png' })
  await p.reload({ waitUntil: 'networkidle' })
  await act(p, 'mine')
  assert.equal(await p.inputValue('#u-name'), '小橘子')
  assert.equal(await p.locator('article progress').getAttribute('value'), '2')
  proc.kill()
  await new Promise((r) => proc.once('exit', r))
  proc = start()
  await p.waitForTimeout(450)
  const b = await tab()
  await auth(b, 'login')
  assert.equal(await b.inputValue('#u-location'), '济州市')
  assert.equal(await b.locator('article progress').getAttribute('value'), '2')
  await act(b, 'close')
  await act(b, 'log')
  assert.match(await b.locator('article').innerText(), /50%/)
  await act(b, 'close')
  await act(b, 'mine')
  await b.context().setOffline(true)
  await act(b, 'edit')
  await b.locator('#editor input').first().uncheck()
  await b.click('#editor .primary')
  assert.match(await b.locator('#syncText').innerText(), /待同步/)
  await b.reload({ waitUntil: 'networkidle' })
  await act(b, 'mine')
  assert.equal(await b.locator('article progress').getAttribute('value'), '0')
  await b.context().setOffline(false)
  await waitSaved(b)
  await p.reload({ waitUntil: 'networkidle' })
  assert.equal(await p.locator('#summary progress').getAttribute('value'), '0')
  await act(b, 'edit')
  await b.locator('#editor input').first().check()
  await b.click('#editor .primary')
  await waitSaved(b)
  assert.equal((await (await rpc('me', {})).json()).log[1].marks[0], time)
  await act(b, 'close')
  await b.click('#layers [data-layer=halla]')
  await b.context().setGeolocation({ latitude: 33.38485, longitude: 126.61907, accuracy: 10 })
  await b.click('.pin[data-route=H1]')
  await b.click('dialog [data-act=gps]')
  await b.waitForSelector('.pin[data-route=H1][data-state=partial]')
  await b.context().setGeolocation({ latitude: 33.36094, longitude: 126.53568, accuracy: 10 })
  await b.click('.pin[data-route=H1]')
  await b.click('dialog [data-act=gps]')
  await b.waitForSelector('.pin[data-route=H1][data-state=done]')
  await act(b, 'mine')
  await act(b, 'edit')
  await b.locator('input[type=checkbox]').first().check()
  await b.locator('input[type=checkbox]').last().check()
  await b.click('#editor .primary')
  await waitSaved(b)
  await p.reload({ waitUntil: 'networkidle' })
  await p.click('#layers [data-layer=halla]')
  assert.equal(await p.locator('#summary progress').getAttribute('value'), '14')
  await p.click('#layers [data-layer=olle]')
  assert.equal(await p.locator('#summary progress').getAttribute('value'), '2')
  // A third device still has queued edits when the account owner clears all walks.
  const offline = await tab()
  await auth(offline, 'login')
  await offline.context().setOffline(true)
  await act(offline, 'edit')
  await offline.locator('#editor input').first().uncheck()
  await offline.click('#editor .primary')
  assert.match(await offline.locator('#syncText').innerText(), /待同步/)
  await act(b, 'back')
  await act(b, 'erase')
  await b.fill('#verifyPassword', 'incorrectpassword')
  await b.click('#danger [type=submit]')
  await b.waitForFunction(() => document.querySelector('#danger [role=alert]')?.textContent.length > 0)
  assert((await (await rpc('me', {})).json()).log[1])
  await b.fill('#verifyPassword', password)
  await b.click('#danger [type=submit]')
  await b.waitForFunction(() => document.querySelector('#feedback')?.textContent === '已删除')
  await offline.context().setOffline(false)
  await offline.waitForFunction(
    () => JSON.parse(localStorage['oulai.user.' + localStorage['oulai.active']]).account.epoch === 1,
  )
  assert.deepEqual(
    await offline.evaluate(
      () => JSON.parse(localStorage['oulai.user.' + localStorage['oulai.active']]).dirty,
    ),
    {},
  )
  await offline.reload({ waitUntil: 'networkidle' })
  assert.equal(await offline.locator('#summary progress').getAttribute('value'), '0')
  const empty = await (await rpc('me', {})).json()
  assert.deepEqual(empty.log, {})
  assert.equal(
    (
      await rpc('sync', {
        id: user.id,
        epoch: user.epoch,
        changes: { 1: { 0: { enabled: true, day: time } } },
      })
    ).status(),
    412,
  )
  await act(b, 'closeAccount')
  await b.locator('#danger').scrollIntoViewIfNeeded()
  await b.screenshot({ path: 'preview/delete-account.png' })
  await b.fill('#verifyPassword', password)
  await b.click('#danger [type=submit]')
  await b.waitForSelector('#auth')
  assert.deepEqual(await (await rpc('me', {})).json(), {})
  assert.equal((await rpc('login', { email, password })).status(), 401)
  assert.equal(
    await b.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('oulai.user.')).length),
    0,
  )
  await p.reload({ waitUntil: 'networkidle' })
  await act(p, 'mine')
  await act(p, 'eraseGuest')
  assert.equal(await p.evaluate(() => localStorage.getItem('oulai.v1')), null)
  await act(b, 'close')
  await auth(b, 'register')
  await act(b, 'logout')
  await b.waitForSelector('#auth')
  await b.reload({ waitUntil: 'networkidle' })
  await auth(b, 'register', 'fresh@example.org')
  assert.equal(await b.locator('article progress').getAttribute('value'), '0')
  assert.deepEqual(errors, [])
  console.log('account tests OK')
} finally {
  proc.kill()
  await browser.close()
}
