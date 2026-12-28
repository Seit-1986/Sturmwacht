from pathlib import Path
src=Path('game.js')
s=src.read_text().replace('import {regionFor,names,activate}', 'import {regionFor,names,activate,portals}').replace("let shoreTimer=3,royalTimer=10","")
s=s.replace("if(bad)for(let b of mobs)","if(bad&&id!==16)for(let b of mobs)").replace('a.body.visible=a.live=true;a.hp=def[1]', 'a.body.position.set(u.x,0,u.z);a.body.visible=a.live=true;a.hp=def[1]')
s=s.replace('if(collide(a.x+.45*dx,a.z+.45*dz,.81)||wet(a.x+.45*dx,a.z+.45*dz))continue', '''if([.25,.5,.75].some(f=>collide(a.x+f*dx,a.z+f*dz,.84)||wet(a.x+f*dx,a.z+f*dz)))continue''')
s=s.replace("if(p.node){puzzle", """if(p.gate&&s.realm<regionFor(s.stage)){travel(s.realm+1);announce(names[s.realm]);return}
 if(p.gate&&s.ready){show('boss');return}
 if(p.node){puzzle""")
s=s.replace("  if(p.node)p.prompt=", """  let [gx,gz]=portals[s.realm]
  p.gate=hypot(gx-p.x,gz-p.z)<5.4
  if(p.gate)p.prompt=s.realm<regionFor(s.stage)?key+'  Nach '+names[s.realm+1]:s.win?'Alle Tore geöffnet':s.ready?key+'  Boss herausfordern':'Tor versiegelt · Löse die Aufgabe auf der Karte'
  if(p.node)p.prompt=""")
s=s.replace("p.node=null;p.danger=false","p.node=null;p.gate=false;p.danger=false").replace("node:null,friend:null","node:null,gate:false,friend:null")
s=s.replace("if(id!==s.realm){","""if(s.stage===4&&s.counter>0)s.quest=''
 if(id!==s.realm){""")
s=s.replace("if(k==='KeyF'&&s.phase==='field'&&s.ready){show('boss');return}", """if(k==='KeyF'&&s.phase==='field'&&!s.win){show(s.ready?'boss':'map');return}""")
s=s.replace("if(!s.started)resume(false)\n keys.add(k)", "if(!s.started)resume(false)\n keys.add(k)")
s=s.replace("if(s.phase==='field'){\n   updateAI(dt)", "if(s.phase==='field'){\n   updateAI(dt)")
s=s.replace("if(a.id===14){", "if(a.id===14){")
s=s.replace("s.ready)announce('Boss bereit · Drücke F für den Kampf'", "s.ready)announce(touch?'Boss bereit · Tippe auf Boss':'Boss bereit · Drücke F für den Kampf'")
s=s.replace('p.hp=Math.min(20,p.hp+1);p.heal=.61','p.hp=Math.min(20,p.hp+1);p.heal=.61')
s=s.replace("s.levels.findLastIndex?.(a=>a>0)??0", "s.levels.reduce((n,a,i)=>a?i:n,0)")
s=s.replace("if(!p.hp&&!duel)","if(!p.hp&&!duel)")
s=s.replace("if(a==='resume')resume()", """if(a==='resume')resume()""")
s=s.replace('body.visible=a.live\n mobs.push', 'body.visible=a.live\n mobs.push')
s=s.replace("p.motion>.15&&p.y<.1", "p.motion>.15&&p.y<.1")
s=s.replace("let ox=a.x,oz=a.z","let ox=a.x,oz=a.z")
s=s.replace("let x=sin(p.yaw),z=-cos(p.yaw),y=Math.tan(p.pitch),d=obstruction", "let x=sin(p.yaw),z=-cos(p.yaw),y=Math.tan(p.pitch),d=obstruction")
s=s.replace("if(k===5)for(let i=0;i<14;i++){", "if(k===5)for(let i=0;i<14;i++){")
s=s.replace("s.phase==='field'&&wet(p.x,p.z)?.54:1","s.phase==='field'&&wet(p.x,p.z)?.54:1")
s=s.replace(" if(p.jump>0&&p.coyote>0&&canWalk){"," if(p.jump>0&&p.coyote>0&&canWalk&&!(s.phase==='field'&&wet(p.x,p.z)&&s.realm!==2)){")
s=s.replace('if(a.id===18&&a.husk!==0){','if(a.id===18&&a.husk!==0){')
s=s.replace("if(p.hp===0||p.inv>0&&!ignore||menu)return false", "if(p.hp===0||p.inv>0&&!ignore||menu)return false")
s=s.replace("p.hp=Math.max(0,p.hp-h);p.damage=1;", "p.hp=Math.max(0,p.hp-h);p.regen=0;p.damage=1;")
s=s.replace('if(p.safe){\n   if((p.heal-=dt)<=0)',"if(p.safe){\n   if(p.food&&p.thirst&&(p.heal-=dt)<=0)")
s=s.replace("actives().forEach(p=>{if(p.hp>0)p.hp=20})", "actives().forEach(p=>{if(p.hp>0&&p.food&&p.thirst)p.hp=20})")
s=s.replace("s.realm===regionFor(s.stage)&&i===s.stage", "s.realm===regionFor(s.stage)&&i===s.stage")
s=s.replace("sigil.visible=false\n s.heartHP", "sigil.visible=false\n s.heartHP")
s=s.replace("  p.body.removeFromParent();course.scene.add(p.body)", "  p.body.removeFromParent();course.scene.add(p.body);p.thrown=0;p.body.rotation.z=0")
s=s.replace("let r=missions[s.stage],active", "let r=missions[s.stage],active")
src.write_text(s)
src=Path('touch.js');s=src.read_text().replace('players[0].node)','players[0].node||players[0].gate)');src.write_text(s)
src=Path('outdoors.js')
s=src.read_text().replace('p[key]=10;msg', "p[key]=10;p[a.id?'drink':'meal']=0;msg")
src.write_text(s)
src=Path('hud.js')
s=src.read_text().replace('function objective(s,p){',"""function combatMap(s,p){
 let u=W-167,v=83,k=8
 panel(u-7,v-7,142,126,9);rect(u,v,128,112,'#251f37')
 c.save();c.beginPath();c.rect(u,v,128,112);c.clip();c.translate(u+64,v+56)
 for(let i=-1;i<=1;i++){rect(i*32,-56,1,112,'#51435d');rect(-64,i*28,128,1,'#51435d')}
 for(let a of s.warn){
  let x=a.x*k,y=(a.z-14)*k
  c.fillStyle=a.hit?'#ff8b22':'#f63957c2';c.beginPath()
  if(a.w)c.rect(x-a.w*k/2,y-a.d*k/2,a.w*k,a.d*k)
  else{c.arc(x,y,a.r*k,0,tau);if(a.hole){c.moveTo(x+a.hole*k,y);c.arc(x,y,a.hole*k,0,tau,true)}}
  c.fill()
 }
 if(s.wave>0)disk(0,0,s.wave*78,'#6aeaff24','#70ffff',2)
 if(s.duo){let o=s.players[1-p.n];disk(o.x*k,(o.z-14)*k,4,'#47eeff')}
 c.restore()
 disk(u+64+p.x*k,v+56+(p.z-14)*k,6,'#fff','#261832',2)
}
function objective(s,p){""")
s=s.replace("if(s.phase==='duel'){\n    for(let i=1;i<3;i++)", """if(s.phase==='duel'){
    combatMap(s,p)
    for(let i=1;i<3;i++)""")
s=s.replace("  if(p.target&&s.phase==='field'&&s.started){", """  if(s.phase==='field'&&s.started&&s.stage>0)for(let a of s.nodes){
   if(s.quest.includes(a.code)||Math.hypot(a.x-p.x,a.z-p.z)>32)continue
   let v=new T.Vector3(a.x,2.4,a.z).project(p.cam)
   if(v.z<0||v.z>1||v.y>.45||Math.abs(v.x)>.95)continue
   let x=cx*(1+v.x),y=cy*(1-v.y)
   disk(x,y,13,gold,'#592039',2);text(a.code,x,y,17,'#302037','center')
  }
  if(p.target&&s.phase==='field'&&s.started){""")
src.write_text(s)

