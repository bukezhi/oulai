import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const standalone of [false, true]) {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    p.on('requestfailed', (req) => errors.push(req.url().slice(0, 75)))
    if (standalone) await p.context().setOffline(true)
    await p.goto(
      standalone
        ? pathToFileURL(resolve('preview/Oulai.html')).href
        : process.env.URL || 'http://localhost:4179/',
      { waitUntil: 'networkidle' },
    )
    const check = async () => {
      await p.waitForSelector('#sea.fine.refined canvas:visible', { timeout: 6000 })
      const size = await p.evaluate(() => {
        const layer = document.querySelector('#sea canvas')
        const rect = layer.getBoundingClientRect(),
          track = document.querySelector('#paths').getBoundingClientRect()
        return [
          layer.width,
          layer.height,
          rect.x - track.x,
          rect.y - track.y,
          rect.width - track.width,
          rect.height - track.height,
        ]
      })
      console.log(standalone ? 'offline' : 'site', size)
      assert(size[0] >= 3072)
      assert.deepEqual(size.slice(2), [0, 0, 0, 0])
    }
    await check()
    if (!standalone) await p.screenshot({ path: 'preview/desktop-wide.png' })
    await p.click('[data-layer=halla]')
    await check()
    await p.click('[data-layer=olle]')
    await check()
    for (let i = 0; i < 5; i++) await p.click('[data-act=zoomIn]')
    await check()
    if (!standalone) await p.screenshot({ path: 'preview/desktop-zoom.png' })
    await p.click('[data-act=fit]')
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForSelector('#sea > img:visible')
    for (let i = 0; i < 5; i++) await p.click('[data-act=zoomIn]')
    await check()
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
