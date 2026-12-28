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
await check(`window.goStage=(k,inside)=>{s.started=true;s.win=false;s.stage=k;s.quest="ABCDE".slice(0,missions[k][2].length);s.kills=s.goal;resume(false);returnField();challenge();if(inside)enterCourse(false);p.gun=7;p.ammo=80;s.levels[7]=3}
window.viz=()=>[...info(),s.mode,s.open,s.trial?.hit,s.trial?.time]`)
console.log('Map coordinates',await check('places.map(u=>[u[0],collide(u[1],u[2]),collide(u[1]+1.35,u[2])])'))
if(process.argv[2]==='images'){
 await check('show("map");0');await p.screenshot({path:'atlas.png'})
 for(let [i,name] of [[1,'lake2']]){
  await check('resume(false);p.x=places['+i+'][1];p.z=places['+i+'][2];p.yaw=places['+i+'][3];p.pitch=-.065;p.inv=12;tick(.2);0')
  await shot(name)
 }
 for(let [i,name] of [[9,'last2'],[5,'ducks2']]){
  await check('goStage('+i+','+(i!==9)+');tick(.35);0');await shot(name)
 }
}
console.log('Outside',await check(`Array.from({length:10},(_,i)=>{
 goStage(i,false);tick(.02);p.gun=i<2?1:i<5?3:8;p.ammo=guns[p.gun].mag;s.levels[p.gun]=3
 let move=[],plan=null
 for(let j=0;j<3500&&!menu&&s.phase==='duel';j++){
  let a=sigil.position, dx=a.x-p.x,dz=p.z-a.z
  p.yaw=Math.atan2(dx,dz);p.pitch=Math.atan2(a.y-p.y-1.68,Math.hypot(dx,dz))
  keys.clear();if(s.guard<=0)keys.add('KeyQ')
  if(warnings.length&&plan!==warnings[0]){
   plan=warnings[0];let best=-20
   for(let delta of [[1,0],[0,1],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
    let d=Math.hypot(...delta),x=clamp(p.x+5.33*plan.life*(cos(p.yaw)*delta[0]+sin(p.yaw)*delta[1])/d,-8,8), z=clamp(p.z+5.33*plan.life*(sin(p.yaw)*delta[0]-cos(p.yaw)*delta[1])/d,7,21)
    let score=Math.min(...warnings.map(q=>q.contains({x,z})?-10:Math.hypot(x-q.x,z-q.z)))-.15*Math.hypot(x,z-14)
    if(score>best){best=score;move=delta}
   }
  }
  if(warnings.length){keys.add("ShiftLeft");
   if(move[0])keys.add(move[0]>0?'KeyD':'KeyA')
   if(move[1])keys.add(move[1]>0?'KeyW':'KeyS')
  }
  if(s.wave>0&&s.wave<.421)p.jump=.11
  simulate(.01)
 }
 return [i,menu,p.hp,s.outer,Math.round(s.timer)]})`))
console.log('Puzzles',await check(`[1,2,7].map(k=>{
 goStage(k,true);let v=s.trial
 if(k===1){for(let j=0;j<3;j++){tick(5);for(let n of v.list)inputTask(v,n)}}
 if(k===2){
 let arr=v.grid
 for(let m=1;m<512;m++){
 let a=arr.slice()
 for(let n=0;n<9;n++)if((m>>n)&1)for(let l=0;l<9;l++)if(Math.abs(n%3-l%3)+Math.abs((n/3|0)-(l/3|0))<=1)a[l]=!a[l]
 if(a.every(Boolean)){for(let n=0;n<9;n++)if((m>>n)&1)inputTask(v,n+1);break}
 }
 }
 if(k===7){for(let turn=0;turn<4;turn++){
 outer:for(let i=0;i<7;i++)for(let j=i+1;j<8;j++)for(let h=j+1;h<9;h++)if(v.grid[i]+v.grid[j]+v.grid[h]===v.sum){inputTask(v,i+1);inputTask(v,j+1);inputTask(v,h+1);break outer}
 }}
 tick(.02);keys.add('KeyQ');tick(5);return [k,v.done,menu]
})`))
console.log('Shooting',await check(`[3,5,8].map(k=>{
 goStage(k,true);let v=s.trial
 for(let j=0;j<5000&&!s.open&&!menu;j++){
  let a=v.targets.filter(q=>q.id!==-1&&(k!==5||q.n===v.next)).sort((a,b)=>b.z-a.z)[0]
  keys.clear()
  if(a){
   p.yaw=Math.atan2(a.x-p.x,p.z-a.z);p.pitch=Math.atan2(a.y+1.23-p.y-1.68,Math.hypot(a.x-p.x,p.z-a.z))
   keys.add('KeyQ')
  }
  if(v.slam>0&&v.slam<.81&&p.y===0)p.jump=.08
  simulate(.01)
 }
 if(s.open){keys.add('KeyQ');tick(6)}
 return [k,v.hit,v.done,menu,p.hp,Math.ceil(v.time)]})`))
console.log('Parkour',JSON.stringify(await check(`[0,4,6,9,9,9,9,9,9,9,9].map((k,index)=>{
 goStage(k,true);let v=s.trial,out=[];tick(Math.max(0,index-3)*.199)
 for(let i=1;i<course.platforms.length&&!menu;i++){
  let dest=course.platforms[i],start=course.platforms[i-1]
  for(let n=0;n<65&&p.z>start.z-.77;n++){keys.add('KeyW');tick(.01)}keys.clear()
  p.jump=.155
  for(let n=0;n<86&&!s.open&&!menu;n++){
   keys.clear()
   let goal=dest.x+(k===4&&dest!==course.end?dest.correct*.75:0)
   if(Math.abs(goal-p.x)>.056)keys.add(goal>p.x?'KeyD':'KeyA')
   if(p.z>dest.z+.08)keys.add('KeyW')
   tick(.01)
  }keys.clear();out.push([p.index,p.hp,+p.z.toFixed(1)]);if(p.index!==i)break
 }
 if(s.open){keys.add('KeyQ');tick(7)}return [k,menu,out.at(-1),v.slam]
})`)))
console.log('pre',await check(`[1,2,3,5,7,8].map(k=>{
 goStage(k,false);enterCourse();let v=s.trial;let dest=course.end
 p.index=course.platforms.length-2;p.x=dest.x;p.z=dest.z;p.y=dest.y;tick(.03)
 return [k,s.mode,s.pre]
})`))
console.log('Dreisturm',await check('goStage(9,false);tick(2.85);let h=p.hp;tick(2.3);[h,p.hp,menu]'))
console.log('Cancel',await check('returnField();s.money=765;save();show("reset");action("pause");[s.money,menu,localStorage.getItem(savedKey)]'))
await check('show("reset");0')
await p.locator('[data-action="erase"]').click()
await p.waitForTimeout(1000)
console.log('Reset',await check('[s.stage,s.money,players[0].hp,s.levels,localStorage.getItem(savedKey)]'))
}finally{await b.close()}
