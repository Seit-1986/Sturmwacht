import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
async function setup(mobile=false){
 const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:1100,height:700},isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(String(e))})
 await p.route('http://127.0.0.1:3000/screen',r=>r.fulfill({status:200,body:fs.readFileSync('dist/index.html','utf8'),contentType:'text/html'}))
 await p.goto('http://127.0.0.1:3000/screen')
 await p.waitForSelector('#load',{state:'hidden'})
 return p
}
async function state(p,on){
 await p.waitForFunction(on=>!!document.fullscreenElement===on&&document.getElementById('fullscreen').getAttribute('aria-pressed')===String(on),on)
 const detail=await p.evaluate(()=>[document.fullscreenElement?.tagName??'window',document.querySelector('#fullscreen').getAttribute('aria-label'),document.querySelector('main').hidden,document.querySelector('[data-action=fullscreen]')?.innerText,document.pointerLockElement?.tagName])
 console.log(detail)
 assert.equal(detail[0],on?'HTML':'window')
}
try{
 const mobile=process.argv.includes('--mobile')
 const p=await setup(mobile),button=p.locator('#fullscreen')
 await p.screenshot({path:mobile?'start-phone.png':'start-pc.png'})
 if(!mobile){
  await button.click();await state(p,true)
  await p.keyboard.press('v');await state(p,false)
  await p.keyboard.press('p')
  const pause=p.locator('[data-action=fullscreen]')
  await pause.click();await state(p,true)
  await p.setViewportSize({width:980,height:590})
  await p.screenshot({path:'menu-screen.png'})
  await pause.click();await state(p,false)
  await p.locator('[data-action=resume].primary').click()
  await p.keyboard.press('v');await state(p,true)
  await p.keyboard.press('v');await state(p,false)
  await p.keyboard.press('p')
  await p.locator('[data-action=duo]').click()
  await p.locator('[data-action=enable]').click()
  await p.keyboard.press('v');await state(p,true)
  await p.keyboard.press('v');await state(p,false)
 }else{
  await button.tap();await state(p,true)
  await p.touchscreen.tap(420,191)
  await p.waitForSelector('#touch .quick #fullscreen')
  await p.screenshot({path:'playing-phone.png'})
  await button.tap();await state(p,false)
  await p.locator('[data-pad=pause]').tap()
  await p.locator('[data-action=fullscreen]').tap();await state(p,true)
 }
 assert.deepEqual(errors,[])
 console.log('tests passed')
}finally{await b.close()}
