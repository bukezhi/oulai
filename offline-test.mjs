import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
mkdirSync('preview', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const portable of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await ctx.newPage()
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('requestfailed', (request) => errors.push(request.url().slice(0, 120)))
    if (portable) await ctx.setOffline(true)
    await page.goto(
      portable
        ? pathToFileURL(resolve('preview/Oulai.html')).href
        : process.env.URL || 'http://localhost:4179/',
      {
        waitUntil: 'networkidle',
      },
    )
    if (!portable) {
      await page.waitForFunction(() => !!navigator.serviceWorker.controller)
      await ctx.setOffline(true)
      await page.reload({ waitUntil: 'networkidle' })
    }
    assert.equal(await page.locator('.pin').count(), 29)
    const imageLoaded = await page.locator('#sea img.art-olle').evaluate((img) => img.naturalWidth)
    assert(imageLoaded > 1000)
    await page.click('#layers [data-layer=halla]')
    await page.waitForFunction(() => document.querySelector('#sea img.art-halla')?.naturalWidth > 1000)
    await page.click('#layers [data-layer=olle]')
    assert(
      await page.evaluate(() =>
        getComputedStyle(document.querySelector('#viewport'), '::before').backgroundImage.includes('url('),
      ),
    )
    await page.screenshot({ path: portable ? 'tools/portable.png' : 'preview/desktop.png' })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(200)
    await page.screenshot({ path: portable ? 'tools/mobile-file.png' : 'preview/mobile.png' })
    await page.locator('.pin[data-route="10-1"]').click()
    assert.equal(await page.locator('dialog [data-point]:disabled').count(), 3)
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(await page.locator('#summary progress').getAttribute('value'), '0')
    assert.deepEqual(await page.locator('#layers [data-layer]').evaluateAll(els=>els.map(el=>el.dataset.layer)),['olle','halla'])
    console.log(portable ? 'Standalone' : 'Offline site', errors)
    assert.equal(errors.length, 0)
    await ctx.close()
  }
} finally {
  await browser.close()
}
