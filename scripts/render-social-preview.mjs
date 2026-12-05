// Renders docs/brand/social-preview.svg to docs/brand/social-preview.png (1280 × 640),
// the image uploaded as the GitHub repository's social preview.
// Usage: node scripts/render-social-preview.mjs  (needs Playwright's Chromium).
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const root = new URL('../docs/brand/', import.meta.url)
const svg = await readFile(new URL('social-preview.svg', root), 'utf8')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 })
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#142B4A}svg{display:block}</style>${svg}`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: new URL('social-preview.png', root).pathname, clip: { x: 0, y: 0, width: 1280, height: 640 } })
} finally {
  await browser.close()
}
