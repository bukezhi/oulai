import { mkdirSync } from 'node:fs'
mkdirSync('tools', { recursive: true })
import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
await page.goto('http://localhost:5179/', { waitUntil: 'networkidle' })
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [1280, 720],
  [768, 1024],
  [375, 667],
]) {
  await page.setViewportSize({ width, height })
  await page.waitForTimeout(260)
  await page.screenshot({ path: 'tools/' + width + '.png' })
}
await browser.close()
