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
console.log(await check(`resume(false);p.inv=50;let med=s.items.find(a=>a.id===2);p.x=med.x;p.z=med.z;p.hp=15;tick(.03);let h=p.hp;tick(3.2);let j=p.hp;p.food=1;p.meal=14.999;tick(.03);let loss=p.hp;tick(3.1);[h,j,loss,p.hp,p.food,med.wait]`))
console.log('gate',await check(`s.kills=5;show('map');action('realm1');let old=s.realm;action('go5');tick(.1);[old,p.x,p.z,p.gate,p.prompt]`))
await shot('tor')
console.log('progress',await check(`[2,5,9].map(k=>{
 s.win=false;s.stage=k;s.quest='ABCDE'.slice(0,missions[k][2].length);s.kills=s.goal;returnField()
 challenge();enterCourse();openHeart();s.heartHP=1;p.ammo=1;p.cd=0;fire(p);let did=menu;action('field');tick(.05);return [did,s.stage,s.realm,s.win,s.quest,s.goal,s.kills]
})`))
console.log('spawn',await check(`[0,1,2].map(n=>{travel(n);let seen=0,total=0
for(let d=0;d<32;d++){p.yaw=d*2*Math.PI/32;for(let i=0;i<15;i++){let pos=openSpot(p.x,p.z,13,16,true)
 if(pos){total++;if((pos.x-p.x)*sin(p.yaw)-(pos.z-p.z)*cos(p.yaw)>=0)seen++}
}}
return [total,seen,places.map(q=>[collide(q[1],q[2]),collide(q[1]+1.35,q[2])]).flat().some(Boolean)]
})`))
}finally{await b.close()}
