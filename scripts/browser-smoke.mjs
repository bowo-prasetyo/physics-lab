import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import axe from 'axe-core'

// Where the preview serves the build (vite.config.ts: base); each page at its default address (src/addresses.ts).
const baseUrl='http://127.0.0.1:4173/physics-lab/'
const at=path=>baseUrl+path.replace(/^\/+|\/+$/g,'')+'/'
const routes=JSON.parse(await readFile(new URL('./experiment-routes.json',import.meta.url),'utf8'))
const viewports=[{width:390,height:844,label:'mobile'},{width:1365,height:900,label:'desktop'}]
const representativePaths=new Set(['/space/displacement-3d','/mechanics/force-lab','/relativity/length-contraction','/gravity/geodesic-motion','/cosmology/evolving-space'])
const engines=[
 {name:'Chromium',engine:chromium,paths:routes,viewports},
 {name:'Firefox',engine:firefox,paths:routes.filter(r=>representativePaths.has(r.path)),viewports:[viewports[0]]},
 {name:'WebKit',engine:webkit,paths:routes.filter(r=>representativePaths.has(r.path)),viewports:[viewports[0]]},
]
for(const {name,engine,paths,viewports:sizes} of engines){
 const browser=await engine.launch({headless:true})
 try{
  for(const viewport of sizes) for(const route of paths){
   const page=await browser.newPage({viewport,reducedMotion:'reduce'})
   const pageErrors=[]
   page.on('pageerror',error=>pageErrors.push(error.message))
   await page.goto(at(route.path),{waitUntil:'domcontentloaded'})
   await page.locator('main h1').first().waitFor({state:'visible',timeout:15000})
   await page.waitForLoadState('networkidle',{timeout:15000}).catch(()=>{})
   assert.equal(await page.locator('main h1').count(),1,name+' '+route.path+': one primary heading')
   assert.ok(await page.locator('main').isVisible(),name+' '+route.path+': main landmark')
   assert.ok(await page.locator('main h2').count()>=4,name+' '+route.path+': four learning sections')
   assert.match(await page.locator('html').getAttribute('lang')??'',/^(en|id|ja)$/,name+': document language')
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
   assert.ok(overflow<=2,name+' '+route.path+' '+viewport.label+': horizontal overflow '+overflow+'px')
   const unnamed=await page.locator('a:visible,button:visible,input:visible,select:visible,textarea:visible,[role="button"]:visible,[role="link"]:visible').evaluateAll(elements=>
    elements.filter(element=>{
     const labelledBy=element.getAttribute('aria-labelledby')
     const referenced=labelledBy?labelledBy.split(/\s+/).map(id=>document.getElementById(id)?.textContent??'').join(' '):''
     const idLabel=element.id?document.querySelector('label[for="'+CSS.escape(element.id)+'"]')?.textContent??'':''
     const name=element.getAttribute('aria-label')||referenced||element.getAttribute('title')||element.textContent||
      element.closest('label')?.textContent||element.querySelector('img[alt]')?.getAttribute('alt')||idLabel
     return !name?.trim()
    }).map(element=>element.tagName.toLowerCase()+(element.id?'#'+element.id:'')))
   assert.deepEqual(unnamed,[],name+' '+route.path+': controls have accessible names')
   await page.keyboard.press('Tab')
   assert.ok(await page.evaluate(()=>Boolean(document.activeElement&&document.activeElement!==document.body&&document.activeElement.getClientRects().length)),
    name+' '+route.path+': keyboard focus reaches a visible control')
   if(name==='Chromium'&&viewport.label==='mobile'){
    await page.addScriptTag({content:axe.source})
    const audit=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
    const blocking=audit.violations.filter(v=>['critical','serious'].includes(v.impact))
    assert.deepEqual(blocking.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),[],route.path+': serious or critical WCAG accessibility violations')
    const actionByText=page.locator('button:not(:disabled)').filter({hasText:/run|start|launch|measure|simulate|record|fire|drop|advance|play|move|release|resume|pause/i}).first()
    const actionByLabel=page.locator('button:not(:disabled)[aria-label*="Move 1 m"],button:not(:disabled)[aria-label*="Gerakkan 1 m"],button:not(:disabled)[aria-label*="1 m 移動"]').first()
    const action=await actionByText.count()?actionByText:await actionByLabel.count()?actionByLabel:null
    const slider=action?null:page.locator('input[type="range"]:visible:enabled').first()
    assert.ok(action||await slider.count(),route.path+': experiment action or adjustable model control exists')
    const before=await page.locator('main').innerText()
    if(action){
     await action.click()
    }else{
     await slider.focus()
     await slider.press('ArrowRight')
    }
    await page.waitForFunction(previous=>document.querySelector('main')?.innerText!==previous,before,{timeout:3000})
    assert.notEqual(await page.locator('main').innerText(),before,route.path+': interaction updates learner-visible output')
   }
   assert.deepEqual(pageErrors,[],name+' '+route.path+': no uncaught page errors')
   await page.close()
   process.stdout.write('PASS '+name+' '+route.path+' '+viewport.label+'\n')
  }
 }finally{await browser.close()}
}

// Addresses (docs/engineering/ADDRESSES.md): a page built in a language opens in it,
// a default address follows the saved choice, and old links land on their new address.
const addresses=[
 {url:baseUrl+'ja/relativity/moving-clocks/',stored:'id',lang:'ja',path:'/physics-lab/ja/relativity/moving-clocks/'},
 {url:baseUrl+'learning/',stored:'id',lang:'id',path:'/physics-lab/learning/'},
 {url:baseUrl+'?lang=ja#/learning?module=4',lang:'ja',path:'/physics-lab/ja/learning/?module=4'},
 {url:baseUrl+'#/mechanics/projectile',lang:'en',path:'/physics-lab/mechanics/projectile/'},
]
const addressBrowser=await chromium.launch({headless:true})
try{
 for(const address of addresses){
  const context=await addressBrowser.newContext({locale:'en-US'})
  if(address.stored) await context.addInitScript(stored=>localStorage.setItem('physica-locale',stored),address.stored)
  const page=await context.newPage()
  await page.goto(address.url)
  await page.locator('main h1').first().waitFor({state:'visible',timeout:15000})
  await page.waitForFunction(path=>location.pathname+location.search===path,address.path,{timeout:5000})
  assert.equal(await page.locator('html').getAttribute('lang'),address.lang,address.url+': page language')
  await context.close()
  process.stdout.write('PASS '+address.url+'\n')
 }
}finally{await addressBrowser.close()}
