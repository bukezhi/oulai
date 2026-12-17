import { mkdirSync } from 'node:fs'
mkdirSync('tools', { recursive: true })
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import routes from './base.json' with { type: 'json' }
import landmarks from './landmarks.json' with { type: 'json' }
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({
  geolocation: { latitude: 33.477347, longitude: 126.895818, accuracy: 15 },
  permissions: ['geolocation'],
})
const page = await ctx.newPage()
page.on('dialog', (d) => d.accept())
page.setDefaultTimeout(3000)
let errors = []
page.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
const $ = (s) => page.locator(s)
const click = (a) =>
  $('[data-act="' + a + '"]:visible')
    .first()
    .click()
const shot = async (name) => page.screenshot({ path: 'tools/' + name + '.png' })
try {
  await page.goto(process.env.URL || 'http://localhost:5179/', { waitUntil: 'networkidle' })
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [1024, 768],
    [800, 600],
    [768, 1024],
    [740, 790],
    [430, 932],
    [390, 844],
    [375, 667],
    [360, 740],
    [320, 680],
    [844, 390],
    [667, 375],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(90)
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('.pin')]
        .filter((p) => {
          const { left, top, width, height } = p.getBoundingClientRect()
          return !p.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        })
        .map((p) => p.dataset.route),
    )
    assert.deepEqual(hidden, [], width + 'x' + height + ' hidden route')
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  await click('list')
  assert.equal(await $('.row').count(), 29)
  await shot('list')
  await $('input').fill('牛岛')
  await $('.row[data-route="1-1"]').click()
  await shot('detail')
  assert.equal(await $('[data-point]:disabled').count(), 3)
  assert.equal(await $('#summary progress').getAttribute('value'), '0')
  await click('back')
  assert.equal(await $('input').inputValue(), '牛岛')
  await click('close')
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await $('#summary progress').getAttribute('value'), '0')
  await click('log')
  assert.equal(await $('.row').count(), 0)
  await click('close')
  for (let i of [1, 2, 3, 0]) {
    await click('language')
    await $('[data-lang="' + i + '"]').click()
    await page.waitForTimeout(200)
    if (i === 1) await shot('en')
    await $('.pin[data-route="1"]').click()
    assert(!(await $('dialog').innerText()).includes('undefined'))
    await click('close')
  }
  await click('gps')
  await $('.pin[data-route="1"][data-state=partial]').waitFor()
  await shot('gps')
  await ctx.setGeolocation({ latitude: landmarks[0][0], longitude: landmarks[0][1], accuracy: 9 })
  await click('gps')
  await page.waitForFunction(() => JSON.parse(localStorage['oulai.v1'])['1'].marks[1] > 0)
  await ctx.setGeolocation({ latitude: routes[0].end[0], longitude: routes[0].end[1], accuracy: 14 })
  await $('.pin[data-route="1"]').click()
  await $('dialog [data-act=gps]').click()
  await $('.pin[data-route="1"][data-state=done]').waitFor()
  await click('closeStatus')
  await click('zoomIn')
  assert(await $('body.zoomed').count())
  await click('fit')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('list')
  await $('.row').nth(4).click()
  await shot('mobile')
  await click('focus')
  assert(await $('body.zoomed').count())
  await click('fit')
  await ctx.clearPermissions()
  await click('gps')
  await page.waitForTimeout(700)
  assert.match(await $('#toast').textContent(), /权限/)
  assert.deepEqual(errors, [])
  console.log('Browser tests OK')
} finally {
  await browser.close()
}
