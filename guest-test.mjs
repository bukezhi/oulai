import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('preview', { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(4000)
  const api = []
  p.on('request', (r) => {
    if (r.url().includes('/api/') && !r.url().endsWith('/me')) api.push(r.url())
  })
  p.on('dialog', (d) => d.accept())
  await p.addInitScript(() => {
    window.testModes = []
    window.watchCalls = 0
    window.nextAccuracy = 501
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition(cb, err, opts) {
          window.testModes.push(opts.enableHighAccuracy)
          setTimeout(
            () =>
              cb({
                coords: { latitude: 33.477347, longitude: 126.895818, accuracy: window.nextAccuracy },
                timestamp: Date.now(),
              }),
            20,
          )
        },
        watchPosition() {
          window.watchCalls++
          return 1
        },
        clearWatch() {},
      },
    })
  })
  await p.goto(process.env.URL || 'http://localhost:4179/', { waitUntil: 'networkidle' })
  const mine = () => p.click('[data-act=mine]')
  await mine()
  await p.screenshot({ path: 'preview/guest-settings.png' })
  await p.click('.preferences [data-act=gps]')
  await p.waitForTimeout(80)
  assert.deepEqual(await p.evaluate(() => window.testModes), [true])
  assert.equal(await p.evaluate(() => window.watchCalls), 0)
  await mine()
  await p.click('[data-method=standard]')
  await p.reload({ waitUntil: 'networkidle' })
  await mine()
  assert.equal(await p.getAttribute('[data-method=standard]', 'aria-pressed'), 'true')
  await p.evaluate(() => (window.nextAccuracy = 501))
  await p.click('.preferences [data-act=gps]')
  await p.waitForTimeout(80)
  assert.deepEqual(await p.evaluate(() => window.testModes), [false])
  assert.equal(await p.locator('.pin[data-state=partial]').count(), 0)
  await p.evaluate(() => (window.nextAccuracy = 500))
  await p.click('#summary [data-act=gps]')
  await p.waitForSelector('.pin[data-state=partial]')
  await p.reload({ waitUntil: 'networkidle' })
  assert.equal(await p.locator('.pin[data-state=partial]').count(), 1)
  assert.equal(await p.evaluate(() => window.watchCalls), 0)
  assert.deepEqual(api, [])
  console.log('Guest one-shot GPS preference, standard mode, precision filter, local persistence OK')
} finally {
  await b.close()
}
