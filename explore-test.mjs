import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('tools', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  page.setDefaultTimeout(3000)
  const $ = (s) => page.locator(s)
  const click = (s) => $(s).first().click()
  const shot = async (name) => {
    await page.waitForTimeout(140)
    await page.screenshot({ path: 'tools/' + name + '.png' })
  }
  await page.goto(process.env.URL || 'http://localhost:5179/', { waitUntil: 'networkidle' })
  for (const width of [1440, 390, 375, 1024, 1920, 320, 667, 768]) {
    const height = { 1440: 900, 390: 844, 375: 667, 1024: 768, 1920: 1080, 320: 660, 667: 375, 768: 1024 }[
      width
    ]
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(150)
    for (const layer of ['olle', 'halla']) {
      await click('#layers [data-layer=' + layer + ']')
      await shot(layer + width)
      const hidden = await page.evaluate(() =>
        [...document.querySelectorAll('.pin')]
          .filter((p) => getComputedStyle(p).visibility === 'visible')
          .filter((p) => {
            const { left, top, width, height } = p.getBoundingClientRect()
            return !p.contains(document.elementFromPoint(left + width / 2, top + height / 2))
          })
          .map((p) => p.innerText),
      )
      assert.deepEqual(hidden, [], width + ' ' + layer)
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [i, lang] of ['cn', 'en', 'kr', 'jp', 'my'].entries()) {
    await click('[data-act=language]')
    await click('[data-lang="' + i + '"]')
    assert.equal(await $('#layers [data-layer]').count(),2,lang)
    await click('#layers [data-layer=halla]')
    if (i === 4) await shot('ms-halla')
    await click('.pin[data-route=H1]')
    assert(!(await $('body').innerText()).includes('undefined'))
    await click('dialog [data-act=close]')
  }
  assert.deepEqual(errors, [])
  console.log('Explore tests OK')
} finally {
  await browser.close()
}

