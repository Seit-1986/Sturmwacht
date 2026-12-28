import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {build} from 'esbuild'
const js=fs.readFileSync('game.js','utf8')
  .replace('requestAnimationFrame(frame)','/*manual*/').replace('draw();$(\'#load\')','$(\'#load\')')
  + '\nwindow.check=(str)=>eval(str);'
const r=await build({stdin:{contents:js,resolveDir:process.cwd()},bundle:true,format:'iife',target:'safari15',minify:false,write:false,legalComments:'none'})
const html=fs.readFileSync('dist/index.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:1080,height:690}})
p.on('pageerror',e=>console.log('ERROR',e));p.on('console',m=>{if(!m.text().includes('GPU'))console.log(m.text().slice(0,800))})
await p.route('http://127.0.0.1:3000/test',r=>r.fulfill({status:200,body:html,contentType:'text/html'}))
await p.goto('http://127.0.0.1:3000/test');await p.waitForTimeout(330)
const check=async(str)=>await p.evaluate(str=>window.check(str),str)
const shot=async n=>{await check('draw();0');await p.screenshot({path:n+'.png'})}
try{
await check(`window.tick=(n)=>{for(let i=0;i<Math.round(100*n);i++)simulate(.01)};window.p=players[0];window.info=()=>[s.phase,menu,p.hp,+p.x.toFixed(1),+p.y.toFixed(1),+p.z.toFixed(1),p.ammo,p.index,s.kills,s.money];`)
console.log(await check('blocks.filter(v=>Math.abs(v.x)<5&&v.z<-40&&v.z>-75).map(v=>[+v.x.toFixed(1),+v.z.toFixed(1),v.w,v.h])'))
console.log(await check('mobs.filter(v=>Math.abs(v.x)<6&&v.z<-38&&v.z>-75).map(v=>[v.id,v.x,v.z])'))
await check('resume(false);p.x=-3;p.z=-38;p.pitch=.12;tick(.05);0');await shot('tor2')
}finally{await b.close()}
