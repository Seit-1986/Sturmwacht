from pathlib import Path
src=Path('regions.js')
s=src.read_text().replace('import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,glow}', 'import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,glow,canvasTex}')
s=s.replace("""  for(let i=-3;i<=3;i++)b(i,3.53,0,.27,7.1,.42,0x393149)
  b(0,2,0,8,.28,.66,0xc57836)
  b(0,3.66,.47,1.74,1.74,.44,0xf6b535,0,0,pi/4)
  b(0,3.66,.74,.98,.98,.17,0x562334,0,0,pi/4)
  for(let i=-5;i<=5;i++)b(3*i,2.7,-4,3.2,5.41,2.14,n?0x652c35:0xe9a456)""","""  for(let i=0;i<5;i++){
   for(let j of [-1,1])b(j*(6.73+i*3.1),2.6-i*.2,0,3.23,5.44-i*.4,2.91,n?0x392941:0x9d704b)
  }
  for(let d of [-1,1])for(let i=0;i<3;i++)b(d*4.4,1.7+2.2*i,1.3,.74,.74,.3,0xffbb39,0,0,pi/4)""")
s=s.replace(' blocks.push({x,z,w:5.52,d:1.04,h:8})',""" const gate=batch(root,x,0,z,b=>{
  for(let i=-2;i<=2;i++)b(i*1.17,3.53,0,.21,7.1,.42,0x393149)
  b(0,2,0,7,.28,.66,0xc57836)
  b(0,3.66,.47,1.32,1.32,.44,0xf6b535,0,0,pi/4)
  b(0,3.66,.74,.74,.74,.17,0x562334,0,0,pi/4)
 })
 let map=canvasTex(512,c=>{
  let grad=c.createLinearGradient(0,0,0,512)
  grad.addColorStop(0,['#4987dd','#341b57','#323b7e'][n]);grad.addColorStop(.64,n?'#fa6455':'#ffd893');grad.addColorStop(1,n?'#c3302b':'#f8bb52')
  c.fillStyle=grad;c.fillRect(0,0,512,512)
  c.beginPath();c.arc(352,163,52,0,tau);c.fillStyle='#fffaad';c.fill()
  for(let j=0;j<4;j++)for(let i=-3;i<4;i++){
   let x=82*i+260,y=248+j*70
   let h=38+76*Math.abs(cos(i*7+j*3))
   for(let l=0;l<12;l++){c.fillStyle=(n?['#a33f61','#772950','#582545','#2c1837']:['#e09452','#eca147','#d47a40','#a85734'])[j];c.fillRect(x-82+6*l,y-l*h/12,164-12*l,h/12+4)}
   c.fillRect(x-100,y,200,512-y)
  }
  for(let j=0;j<4;j++){
   let x=j===0?78:j===1?408:185+j*29,y=313+j*58,h=120-j*16
   if(n){c.fillStyle='#2d1f45';c.fillRect(x,y-h,42,h);c.fillStyle='#ffad25';c.fillRect(x+12,y-h+7,17,28);c.fillRect(x+7,y-h-23,27,19)}
   else{
    c.fillStyle='#71391d';c.fillRect(x,y-h,14,h)
    for(let d of [-1,1])for(let i=0;i<6;i++){c.fillStyle=i%2?'#256640':'#3e7d48';c.fillRect(x+d*i*10,y-h-24+i*i*1.55,18,24)}
   }
  }
 })
 let view=new T.Mesh(new T.PlaneGeometry(7.5,7.2),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 view.position.set(x,3.6,z-.61);root.add(view);root.userData.gate=gate
 blocks.push({x,z,w:21.5,d:1.37,h:8})""")
src.write_text(s)
src=Path('game.js')
s=src.read_text().replace("regionMap.tick(t,s.night);let a", "regionMap.tick(t,s.night);regionMap.root.userData.gate.visible=!s.win&&s.realm===regionFor(s.stage);let a")
s=s.replace("const stageArena=arena(scene)", """const stageArena=arena(scene)
const shield=new T.Mesh(new T.IcosahedronGeometry(6.6,1),new T.MeshBasicMaterial({color:0x5deaff,transparent:true,opacity:.19,depthWrite:false,wireframe:true}))
shield.visible=false;scene.add(shield)""")
s=s.replace("waveFX.visible=false\n for(let w", "waveFX.visible=false;shield.visible=false\n for(let w")
s=s.replace("sigil.rotation.z=sin(t*2.65)*.17;sigil.visible=s.timer>1.6","""sigil.rotation.z=sin(t*2.65)*.17;sigil.visible=s.timer>1.6
 shield.visible=s.guard>0&&sigil.visible
 shield.position.copy(a.position);shield.rotation.set(.45*t,t,.25*t)
 shield.material.opacity=.35+.16*sin(t*9)
 if(s.phaseLimit<2)sigil.position.x+=sin(t*1.67)*.79
 if(s.phaseLimit===0)sigil.position.y+=cos(t*2.28)*.71""")
s=s.replace("if(!s.outer)s.timer=1.6","if(!s.outer)s.timer=1.6")
s=s.replace("let dmg=", "let dmg=")
s=s.replace("a.body.visible=a.live=true;a.hp=def[1]", "a.body.visible=a.live=true;a.hp=def[1]")
s=s.replace("let gold=Math.round", "let gold=Math.round")
s=s.replace("title=names[s.realm]+' · Weltkarte'", "title=names[s.realm]+' · Welt '+(s.realm+1)+' von 3'")
s=s.replace("s.realm===i,i>regionFor(s.stage)", "s.realm===i,i>regionFor(s.stage)")
s=s.replace("p.gate=hypot(gx-p.x,gz-p.z)<5.4", "p.gate=hypot(gx-p.x,gz-p.z)<5.4")
s=s.replace("if(p.gate&&s.ready){show('boss');return}","if(p.gate&&s.ready){show('boss');return}\n if(p.gate&&!s.win){show('map');return}")
s=s.replace("if(p.gate)p.prompt=s.realm", "if(p.gate)p.prompt=s.realm")
s=s.replace("Tor versiegelt · Löse die Aufgabe auf der Karte", "Tor versiegelt · Karte öffnen")
s=s.replace("const x=", "const x=")
s=s.replace("p.x+=dx*dt*6.41", "p.x+=dx*dt*6.41")
s=s.replace("let k=e.code", "let k=e.code")
s=s.replace("show('shop');return}", "show('shop');return}")
src.write_text(s)
src=Path('hud.js')
s=src.read_text().replace('import {regionFor,names,route}', 'import {regionFor,names,route,portals}')
s=s.replace(" for(let [i,[name,x,z]] of places.entries()){", """ let [gx,gz]=portals[s.realm]
 g.fillStyle='#502e48';g.strokeStyle='#ffca55';g.lineWidth=3
 let G=(gx+116)*704/232,H=(gz+116)*704/232
 g.fillRect(G-27,H-28,54,23);g.strokeRect(G-27,H-28,54,23);g.fillStyle='#ffda65';g.font='17px title';g.fillText('TOR',G,H-16)
 for(let [i,[name,x,z]] of places.entries()){""")
src.write_text(s)

