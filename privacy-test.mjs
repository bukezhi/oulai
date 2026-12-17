import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { strings } from './locales.js'
import { mkdirSync } from 'node:fs'
mkdirSync('preview', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(4000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('dialog', (d) => d.dismiss())
  await p.goto(process.env.URL || 'http://localhost:4179/', { waitUntil: 'networkidle' })
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .click()
  await p.evaluate(() => {
    const sample = { latitude: 33.492, longitude: 126.59, accuracy: 12, stamp: 1771234567890 }
    const log = { 1: { marks: [sample.stamp, 0, 0], gps: [sample.stamp, 0, 0], samples: { 0: sample } } }
    localStorage.setItem('oulai.v1', JSON.stringify(log))
    localStorage.setItem(
      'oulai.user.test',
      JSON.stringify({
        version: 2,
        account: { id: 'test', location: '33.492,126.59' },
        log,
        dirty: { 1: { 0: { value: sample.stamp, sample } } },
      }),
    )
  })
  await p.reload({ waitUntil: 'networkidle' })
  const cache = await p.evaluate(() => JSON.stringify(localStorage))
  assert(!/latitude|longitude|accuracy|sample|33\.492|1771234567890/.test(cache))
  assert((await p.evaluate(() => JSON.parse(localStorage['oulai.v1'])[1].gps[0])) > 0)
  await click('gps')
  await p.waitForFunction(() => !document.body.classList.contains('locating'))
  assert(!(await p.locator('body.locating').count()))
  for (let i = 0; i < 5; i++) {
    await click('language')
    await p.click('[data-lang="' + i + '"]')
    await click('mine')
    await click('register')
    assert(!(await p.locator('#auth input[type=checkbox]').isChecked()))
    assert(!(await p.locator('#auth input[type=checkbox]').evaluate((e) => e.checkValidity())))
    for (const [j, k] of ['policy', 'gpsTerms', 'terms'].entries()) {
      const el = p.locator('.legal details').nth(j)
      assert.equal(await el.locator('summary').innerText(), strings[k][i])
      await el.locator('summary').click()
      assert(await el.locator('p').first().isVisible())
      assert(await p.locator('dialog').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
      await el.locator('summary').click()
    }
    if (!i) {
      await p.locator('dialog').evaluate((e) => (e.scrollTop = 0))
      await p.screenshot({ path: 'preview/privacy-register.png' })
    }
    await click('eraseGuest')
    assert(await p.evaluate(() => !!localStorage.getItem('oulai.v1')))
    await click('close')
    await click('about')
    assert.equal(await p.locator('.legal details').count(), 3)
    await p.locator('.legal summary').first().click()
    if (!i) await p.screenshot({ path: 'preview/privacy.png' })
    await click('close')
  }
  assert.deepEqual(errors, [])
  console.log('Privacy: guest migration, cancellation, five languages, mobile registration OK')
} finally {
  await browser.close()
}
