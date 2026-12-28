from pathlib import Path
src=Path('hud.js')
s=src.read_text()
def sub(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+t+s[j:]
def rep(a,b):
 global s
 if a not in s:raise Exception(a)
 s=s.replace(a,b)
rep('import {places,river,',"""import {missions} from './outdoors.js'
import {regionFor,names,route} from './regions.js'
import {region,places,river,""")
rep("let mc=mini.getContext('2d')","mini.width=512;let mc=mini.getContext('2d')")
rep("mc.fillStyle=water(x,z)<0?", """mc.fillStyle=region?(water(x,z)<0?(region===2?'#ff602b':'#19afc3'):route(x,z)<2.78?(region===2?'#987079':'#c4853f'):region===2?'#493850':'#ecb46c'):water(x,z)<0?""")
rep(" if(state.duo)", """ for(let v of state.items)if(v.wait<=0)disk(v.x-p.x,v.z-p.z,1,['#ffa62d','#6edaef','#fdfdfa'][v.id],'#49273a',.46)
 for(let v of state.nodes)if(!state.quest.includes(v.code)){
  let dx=v.x-p.x,dz=v.z-p.z,k=Math.max(1,Math.hypot(dx,dz)/24)
  disk(dx/k,dz/k,2.29,gold,'#562236',.62)
 }
 if(state.duo)""")
rep('function atlas(can,p){','function atlas(can,p,s){')
rep(" g.beginPath();g.arc((116+p.x)", """ for(let a of s.nodes)if(!s.quest.includes(a.code)){
  let x=(116+a.x)*704/232,y=(116+a.z)*704/232
  g.beginPath();g.arc(x,y,16,0,tau);g.fillStyle=gold;g.fill();g.lineWidth=3;g.strokeStyle='#4e2842';g.stroke()
  g.font='24px title';g.fillStyle='#271930';g.fillText(a.code,x,y)
 }
 g.beginPath();g.arc((116+p.x)""")
sub('function objective(s)', 'function lock(', """function objective(s,p){
 let b=bosses[s.stage],ready=s.ready,mission=missions[s.stage],other=s.realm!==regionFor(s.stage)
 let x=25,y=s.duo?119:175,h=s.win||ready||other?68:92
 let f=c.createLinearGradient(x,0,x+296,0);f.addColorStop(0,'#171523f7');f.addColorStop(.7,'#181727df');f.addColorStop(1,'#18172700')
 round(x,y,303,h,6,f);round(x,y+1,4,h-2,2,gold)
 c.save();c.translate(x+28,y+22);c.rotate(pi/4);rect(-9,-9,18,18,gold);rect(-6,-6,12,12,'#8e5023');rect(-3,-3,6,6,gold);c.restore()
 text(s.win?'Freies Spiel':ready?b.name:other?names[s.realm]:mission[0],x+50,y+22,21,gold)
 text(s.win?'Alle zehn Bosse besiegt':other?'Reise nach '+names[regionFor(s.stage)]:ready?(touch?'Boss herausfordern':'F  ·  Boss herausfordern'):'Monster  '+s.kills+' / '+s.goal+'     '+(s.stage?'Zeichen':'Herzen')+'  '+s.quest.length+' / '+mission[2].length,x+18,y+47,15,txt,'left','copy')
 if(!ready&&!s.win&&!other){
  let rest=s.nodes.filter(a=>!s.quest.includes(a.code)).map(a=>({...a,d:Math.hypot(a.x-p.x,a.z-p.z)})).sort((a,b)=>a.d-b.d)
  let hint=touch?'Karte':'M · Karte',v=rest[0]
  if(v){
   let dir=Math.round(Math.atan2(v.x-p.x,p.z-v.z)*4/pi)
   hint+=(s.counter>0?'   '+Math.ceil(s.counter)+' s':'')+'    '+v.code+'   '+Math.ceil(v.d)+' m  '+['N','NO','O','SO','S','SW','W','NW'][(dir+8)%8]
  }else hint='Rätsel gelöst'
  text(hint,x+18,y+72,15,'#ffd37b','left','copy')
 }
}
function meters(p){
 for(let i=0;i<10;i++){
  let x=38+29.2*i
  c.globalAlpha=i<p.food?1:.21
  sprite(['..aaaaa..','.abbbbaaa','aaaaaaaab','ggggggggg','.rrrrrrr.','bbbbbbbbb'],{a:'#ffb435',b:'#ffda7c',g:'#93e150',r:'#ab4623'},x,115,2.43)
  c.globalAlpha=i<p.thirst?1:.21
  sprite(['...d...','..ddd..','..ddd..','.ddddd.','dwwdddd','dwddddd','.ddddd.','..ddd..'],{d:'#4ed7ff',w:'#e2ffff'},x+3,135,2.24)
 }
 c.globalAlpha=1
}
""")
rep('compass(p);objective(s)','compass(p);objective(s,p)')
rep('panel(24,24,309,91);avatar','panel(24,24,309,s.phase==="field"?138:91);if(s.phase==="field")meters(p);avatar')
rep('let slot=s.duo?55:65','let slot=s.duo||touch?44:54')
rep('for(let k=0;k<5;k++)','for(let k=0;k<9;k++)')
rep('x=cx+(k-2)*(slot+8)','x=cx+(k-4)*(slot+5)')
rep("key(25,H-62,'H','Steuerung','help',148)", "if(s.phase==='field')key(25,H-62,'H','Inventar','bag',138)")
rep("key(24,H-62,'H','Hilfe',null,100)", "if(s.phase==='field')key(24,H-62,'H','Inventar','bag',120)")
rep("c.translate(touch?cx+368:xr,yr);if(s.duo)", "c.translate(touch?cx+400:xr,yr);if(touch)c.scale(.86,.86);if(s.duo)")
rep("p.index/(b.len+1)", "p.index/(v.course.platforms.length-1)")
rep("if(s.phase==='duel'){\n    toast(118,s.timer<1.6?", """if(s.phase==='duel'){
    for(let i=1;i<3;i++)rect(cx-128+i*84,64,4,13,'#291729')
    toast(112,s.timer<1.6?""")
sub("'Der Sog erfasst dich!':s.guard", "   }else inside", """'Der Sog erfasst dich!':'Phase '+(3-s.phaseLimit)+' / 3  ·  '+(s.guard>0?'Schild aktiv':'Goldene Raute treffen'),s.guard>0?'#84eaff':gold)
    if(s.wave>0&&s.timer>1.6)toast(cy+136,s.wave>.57?'Druckwelle naht!':'Jetzt springen!', '#9deaff',21)
    else if(s.callout&&s.timer>1.6)toast(cy+136,s.callout,'#ffb87d',19)
""")
rep("toast(cy+85,'Lauf! Einschlag droht!'", "toast(cy+85,'Raus aus der roten Zone!'")
src.write_text(s)

