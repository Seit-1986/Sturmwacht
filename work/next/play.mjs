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
console.log('fresh',await check('[info(),mobs.filter(a=>enemy(a.id)&&a.live&&dist(a,p)<16).length,s.levels,places.map(u=>collide(u[1],u[2]))]'))
console.log('weapons',await check(`s.money=10000;show('shop');shopBuy(8);let journal=[s.money];for(let i=1;i<9;i++){
 shopBuy(i);journal.push(s.levels[i]);show('bag');shopBuy(i);shopBuy(i);shopBuy(i);show('shop')
}
resume(false);[journal,s.levels,p.gun,s.money]`))
console.log('needs',await check(`p.food=1;p.thirst=1;p.meal=14.999;tick(.1);let loss=p.hp;consume(p,0);consume(p,1);tick(3.2);
let med=s.items.find(a=>a.id===2);p.x=med.x;p.z=med.z;p.hp=15;tick(.02);[loss,p.food,p.thirst,p.hp,p.bag,med.wait]`))
console.log('shore',await check(`let a=mobs[0];Object.assign(p,{x:-32,z:86,inv:100});Object.assign(a,{x:-32,z:96});tick(7);[a.x,a.z,wet(a.x,a.z),wet(p.x,p.z),mobs.filter(a=>a.live&&wet(a.x,a.z)!==aquatic(a.id)).map(a=>a.id)]`))
console.log('pathfinding',await check(`let q=mobs.find(m=>m.id===16);let succ=0,n=0,stuck=[]
for(let tree of trees){
 let x=tree.x,z=tree.z
 if(n>=15)break
 if(wet(x,z)||collide(x,z+4,1)||collide(x,z-4,1)||wet(x,z-4)||wet(x,z+4))continue
 Object.assign(p,{x,z:z-4,inv:30,route:null,food:10,thirst:10});Object.assign(q,{x,z:z+4});n++
 for(let i=0;i<240&&dist(q,p)>3;i++){t+=.05;updateAI(.05)}
 if(dist(p,q)<=3)succ++;else stuck.push([x,z,q.x,q.z])
}
[succ,n,stuck]`))
console.log('puzzles',await check(`[0,1,2,3,4,5,6,7,8,9].map(k=>{
 s.win=false;s.stage=k;s.quest='';s.goal=s.kills=k+5;returnField();s.night=k===2;let code=missions[k][3]||'ABCDE'.slice(0,s.nodes.length)
 challenge();let closed=s.phase
 for(let c of code){
  let a=s.nodes.find(a=>a.code===c);p.x=a.x;p.z=a.z;p.inv=4;tick(.025)
  if(k)interact(p)
  if(k===6)puzzle(s,t,18.1,actives(),fx)
 }
 let q= [k,s.realm,closed,s.quest,s.ready,s.nodes.map(a=>[a.x.toFixed(0),a.z.toFixed(0)]).join('|')]
 challenge();q.push(s.phase);return q
})`))
console.log('oldsave',await check(`localStorage.setItem(savedKey, JSON.stringify({stage:5,levels:[3,2,3,2,0],kills:3,total:49,day:5,night:true,money:711,win:false}));0`))
await p.reload();await p.waitForTimeout(330);console.log(await check('[s.stage,s.money,s.levels,s.realm,s.kills,players[0].gun]'))
}finally{await b.close()}
