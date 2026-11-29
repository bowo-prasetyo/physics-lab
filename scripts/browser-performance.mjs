import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/#'
const routes = ['/space/displacement-3d','/mechanics/force-lab','/gravity/geodesic-motion','/cosmology/evolving-space']
const browser = await chromium.launch({ headless: true })
try {
  const context = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:1, isMobile:true, reducedMotion:'reduce' })
  const page = await context.newPage()
  const session = await page.newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate', { rate:4 })
  await page.addInitScript(() => Object.defineProperty(navigator,'connection',{
    configurable:true,value:{saveData:true,effectiveType:'3g',downlink:0.4,rtt:400},
  }))
  for (const route of routes) {
    await page.goto(base + route,{waitUntil:'domcontentloaded',timeout:30000})
    await page.locator('main h1').first().waitFor({state:'visible',timeout:20000})
    const m = await page.evaluate(() => {
      const nav=performance.getEntriesByType('navigation')[0]
      const resources=performance.getEntriesByType('resource')
      return {domContentLoadedMs:nav?.domContentLoadedEventEnd??0,transferBytes:resources.reduce((s,e)=>s+(e.transferSize||0),0),
        domNodes:document.querySelectorAll('*').length,visibleMain:Boolean(document.querySelector('main')?.getClientRects().length)}
    })
    assert.ok(m.visibleMain,route+': main content visible')
    assert.ok(m.domContentLoadedMs<=20000,route+': DOMContentLoaded exceeded 20 s at 4x CPU slowdown ('+m.domContentLoadedMs+' ms)')
    assert.ok(m.transferBytes<=12*1024*1024,route+': transferred more than 12 MiB ('+m.transferBytes+' bytes)')
    assert.ok(m.domNodes<=10000,route+': DOM exceeded 10,000 nodes ('+m.domNodes+')')
    process.stdout.write('PASS low-power '+route+' '+JSON.stringify(m)+'\n')
  }
  await context.close()
} finally { await browser.close() }
