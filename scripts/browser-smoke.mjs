import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import axe from 'axe-core'

const baseUrl = 'http://127.0.0.1:4173/'
const routes = JSON.parse(await readFile(new URL('./experiment-routes.json', import.meta.url), 'utf8'))
const viewports = [{ width: 390, height: 844, label: 'mobile' }, { width: 1365, height: 900, label: 'desktop' }]
const representativePaths = new Set(['/space/displacement-3d','/mechanics/force-lab','/relativity/length-contraction','/gravity/geodesic-motion','/cosmology/evolving-space'])
const engines = [
  { name: 'Chromium', engine: chromium, paths: routes, viewports },
  { name: 'Firefox', engine: firefox, paths: routes.filter((r) => representativePaths.has(r.path)), viewports: [viewports[0]] },
  { name: 'WebKit', engine: webkit, paths: routes.filter((r) => representativePaths.has(r.path)), viewports: [viewports[0]] },
]
function accessibleName(element) {
  const labelledBy = element.getAttribute('aria-labelledby')
  const referenced = labelledBy ? labelledBy.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ') : ''
  const idLabel = element.id ? document.querySelector('label[for="' + CSS.escape(element.id) + '"]')?.textContent ?? '' : ''
  return (element.getAttribute('aria-label') || referenced || element.getAttribute('title') || element.textContent ||
    element.closest('label')?.textContent || element.querySelector('img[alt]')?.getAttribute('alt') || idLabel)?.trim() ?? ''
}
for (const { name, engine, paths, viewports: sizes } of engines) {
  const browser = await engine.launch({ headless: true })
  try {
    for (const viewport of sizes) for (const route of paths) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
      const pageErrors = []
      page.on('pageerror', (error) => pageErrors.push(error.message))
      await page.goto(baseUrl + '#' + route.path, { waitUntil: 'domcontentloaded' })
      await page.locator('main h1').first().waitFor({ state: 'visible', timeout: 15000 })
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
      assert.equal(await page.locator('main h1').count(), 1, name + ' ' + route.path + ': one primary heading')
      assert.ok(await page.locator('main').isVisible(), name + ' ' + route.path + ': main landmark')
      assert.ok(await page.locator('main h2').count() >= 4, name + ' ' + route.path + ': four learning sections')
      assert.match(await page.locator('html').getAttribute('lang') ?? '', /^(en|id|ja)$/, name + ': document language')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.ok(overflow <= 2, name + ' ' + route.path + ' ' + viewport.label + ': horizontal overflow ' + overflow + 'px')
      const unnamed = await page.locator('a:visible, button:visible, input:visible, select:visible, textarea:visible, [role="button"]:visible, [role="link"]:visible').evaluateAll((elements) =>
        elements.filter((element) => !accessibleName(element)).map((element) => element.tagName.toLowerCase() + (element.id ? '#' + element.id : '')))
      assert.deepEqual(unnamed, [], name + ' ' + route.path + ': controls have accessible names')
      await page.keyboard.press('Tab')
      assert.ok(await page.evaluate(() => Boolean(document.activeElement && document.activeElement !== document.body && document.activeElement.getClientRects().length)),
        name + ' ' + route.path + ': keyboard focus reaches a visible control')
      if (name === 'Chromium' && viewport.label === 'mobile') {
        await page.addScriptTag({ content: axe.source })
        const audit = await page.evaluate(async () => window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] },
        }))
        const blocking = audit.violations.filter((v) => ['critical','serious'].includes(v.impact))
        assert.deepEqual(blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), [],
          route.path + ': serious or critical WCAG accessibility violations')
        const action = page.getByRole('button', { name: /run|start|launch|measure|simulate|record|fire|drop|advance|play/i }).first()
        assert.ok(await action.count(), route.path + ': experiment action exists')
        const before = await page.locator('main').innerText()
        await action.click()
        assert.notEqual(await page.locator('main').innerText(), before, route.path + ': action updates learner-visible output')
      }
      assert.deepEqual(pageErrors, [], name + ' ' + route.path + ': no uncaught page errors')
      await page.close()
      process.stdout.write('PASS ' + name + ' ' + route.path + ' ' + viewport.label + '\n')
    }
  } finally { await browser.close() }
}
