import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const ctx = await b.newContext({
    permissions: ['geolocation'],
    geolocation: { latitude: 33.36094, longitude: 126.53568, accuracy: 10 },
  })
  const p = await ctx.newPage()
  p.on('dialog', (d) => d.accept())
  p.setDefaultTimeout(2600)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  await p.goto(process.env.URL || 'http://localhost:5179/', { waitUntil: 'networkidle' })
  const click = (s) => p.locator(s).first().click()
  const action = (a) => click('[data-act="' + a + '"]:visible')
  const shot = (s) => p.screenshot({ path: 'tools/' + s + '.png' })
  for (const [width, height] of [
    [1366, 768],
    [375, 667],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(160)
    await shot('o' + width)
    await click('#layers [data-layer=halla]')
    await p.waitForTimeout(140)
    await shot('h' + width)
    await click('#layers [data-layer=olle]')
  }
  await click('.p0 button')
  await click('.pin[data-route=H1]')
  await shot('hdetail')
  assert.equal(await p.locator('[data-point]:disabled').count(), 3)
  const progress = async (v) =>
    assert.equal(await p.locator('#summary progress').getAttribute('value'), String(v))
  await click('dialog [data-act=gps]')
  await p.waitForSelector('.pin[data-route=H1][data-state=partial]')
  await ctx.setGeolocation({ latitude: 33.38485, longitude: 126.61907, accuracy: 10 })
  await click('.pin[data-route=H1]')
  await click('dialog [data-act=gps]')
  await p.waitForSelector('.pin[data-route=H1][data-state=done]')
  await click('.pin[data-route=H1]')
  await click('[data-point="0"]')
  await progress(7)
  await click('[data-point="0"]')
  await progress(14)
  await ctx.setGeolocation({ latitude: 33.36094, longitude: 126.53568, accuracy: 10 })
  await click('dialog [data-act=close]')
  await action('log')
  await shot('hlog')
  await click('dialog [data-layer=olle]')
  await progress(0)
  await click('dialog [data-act=close]')
  await click('#layers [data-layer=halla]')
  await action('gps')
  await click('[data-pick=H2]')
  await progress(21)
  await ctx.setGeolocation({ latitude: 33.42181, longitude: 126.55019, accuracy: 15 })
  await click('.pin[data-route=H2]')
  await click('dialog [data-act=gps]')
  await p.waitForSelector('.pin[data-route=H2][data-state=done]')
  await progress(29)
  await action('list')
  assert.equal(await p.locator('.row').count(), 7)
  await shot('hguide')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
