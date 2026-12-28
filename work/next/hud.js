import {enemy} from './wild.js'
import {missions} from './outdoors.js'
import {regionFor,names,route,portals} from './regions.js'
import {region,places,river,water,bridges} from './valley.js'
import {T,pi,tau,clamp,sin,cos} from './art.js'
import {structures,trees,shelters,path} from './world.js'
import {guns,bosses,kinds,styleIndex} from './models.js'
import {touch} from './touch.js'
export const hud=document.createElement('canvas');let c=hud.getContext('2d')
hud.id='hud';document.body.appendChild(hud)
let scale=1,W,H,cx,cy,ratio
export let buttons=[]
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function round(x,y,w,h,r,col,stroke,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(col){c.fillStyle=col;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
const dark='#101320',txt='#fff9e7',gold='#ffd352',amber='#ffad28',soft='#fff2ca'
function panel(x,y,w,h,r=10,active=false){
 round(x-2,y-2,w+4,h+7,r+1,'#0e101cba',dark,2)
 let f=c.createLinearGradient(0,y,0,y+h)
 f.addColorStop(0,active?'#885424':'#343244ed');f.addColorStop(1,active?'#4b2731':'#171a2af5')
 round(x,y,w,h,r,f,active?gold:'#747080',active?3:1.6)
 round(x+4,y+3,w-8,h-7,r-3,null,active?'#ff9b27':'#ffffff09',1)
}
function text(s,x,y,size=17,col=txt,align='left',type='title',line=0){
 c.font=size+'px '+type+',sans-serif';c.textAlign=align;c.textBaseline='middle'
 c.lineJoin='round'
 if(line){c.lineWidth=line;c.strokeStyle='#171526';c.strokeText(s,x,y)}
 c.fillStyle='#100c1eaa';c.fillText(s,x,y+1.6)
 c.fillStyle=col;c.fillText(s,x,y)
}
function stroke(points,color,w){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function sprite(rows,pal,x,y,u){
 rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(pal[k])rect(Math.floor(x+i*u),Math.floor(y+j*u),Math.ceil(u),Math.ceil(u),pal[k])}))
}
function heart(x,y,live){
 sprite(['.kk.kk.','krrkrrk','kwrrrrk','krrrrrk','.krrbk.','..kbk..','...k...'],live?{k:'#380d21',r:'#ff374d',w:'#fffbca',b:'#be1640'}:{k:'#100e1a',r:'#514858',w:'#6c6271',b:'#514858'},x,y,2.52)
}
function avatar(x,y,n){
 round(x,y,62,62,6,'#4d8685','#100e1e',3)
 c.save();c.beginPath();c.roundRect(x,y,62,62,6);c.clip()
 sprite(['....kkkkkkk....','...kaaaabbbk...','..kaaaaaabbbk..','..kbaaabbbbdk..','.kkkkkkkkkkkkk.','.kwgggkklgggkk.','.klggbkkgggbkk.','.kkkkkkkkkkkkk.','..kdsssssppdk..','..ksspkkppppk..','...kpppppbbk...','..krrrrrrrttk..','.kbrttttttbbbk.','kabbbrtttbaabbk','kabbbbrtbbaabbk'],{a:n?'#b64440':'#40859b',b:n?'#7a333e':'#254769',d:'#8a4023',k:'#221d2c',g:'#60ddfa',l:'#defffc',s:'#ffcb8c',p:'#ea8d5c',w:'#fffbea',r:'#ff7223',t:'#b83625'},x-1,y,4.27);c.restore()
}
function coin(x,y,u=2.3){
 sprite(['...aaaa...','..ayyyya..','.aywwyyya.','aywggooyya','ayygyyoyya','ayygyyoyya','ayyoogoyya','.ayyyyyya.','..aooooa..','...aaaa...'],{a:'#9b4917',y:'#ffdd35',o:'#ffac14',g:'#e6830a',w:'#fffbd1'},x-5*u,y-5*u,u)
}
function drawGun(num,x,y,s=1){
 let k=styleIndex[num]
 c.save();c.translate(x,y);c.rotate(-.27);c.scale(s,s)
 let B=(x,y,w,h,col)=>rect(x-25,y-14,w,h,col)
 const l='#d3e1ec',m='#667793',b='#414259',o='#ffab35',r='#ab5836',q='#232239'
 if(k>=5){
  const u=['#45ecff','#be86ff','#ff6323','#44ffb7'][k-5]
  B(5,8,26,9,b);B(8,13,9,13,r);B(4,4,22,6,l);B(6,7,21,5,u);B(22,5,6,11,q)
  if(k===5){B(27,5,11,7,m);B(30,4,5,9,u)}
  if(k===6){B(27,4,16,4,l);B(27,12,16,4,l);B(36,2,6,7,u);B(36,10,6,7,u)}
  if(k===7){B(24,7,23,6,m);B(39,5,10,11,o);B(17,12,14,10,u);B(21,12,3,10,q)}
  if(k===8){B(23,7,27,6,l);B(30,8,20,3,u);B(9,0,14,5,m)}
 }else if(k===0||k===1){
  B(5,5,39,9,q);B(6,7,13,16,r);B(4,17,12,10,r);B(4,24,11,3,q);B(16,16,10,3,q);B(24,12,3,7,q)
  B(7,4,36,7,m);B(4,2,6,6,b);B(38,1,4,4,b)
  B(8,3,36,3,l)
  if(k===0){B(13,5,15,12,b);B(14,5,12,8,m);B(15,5,10,3,l);B(14,6,3,9,o);B(25,6,3,9,o);B(39,5,3,8,o)}
  else{B(3,3,41,9,m);B(4,5,39,3,l);B(4,16,12,9,b);B(4,24,13,4,l);B(30,4,5,7,'#45eeda')}
  B(10,18,3,3,o)
 }else if(k===2){
  B(2,15,13,9,r);B(9,12,27,6,r);B(13,6,38,7,b);B(14,5,36,3,l);B(13,6,12,8,m);B(27,10,15,5,o);B(45,5,3,9,m)
 }else{
  B(10,9,10,16,b);B(17,9,6,10,m);B(2,5,25,14,b);B(11,2,14,5,m);B(6,5,17,14,k===3?m:'#809745')
  if(k===3){for(let j of [4,9,14]){B(24,j,26,4,b);B(24,j,26,2,l)}
  B(13,6,4,13,o);B(26,3,4,17,m);B(42,3,4,17,m)}
  else{B(24,6,24,11,'#899448');B(39,5,6,13,b);B(44,7,6,9,'#eb4133');B(4,5,3,14,o);B(3,3,4,17,b);B(26,5,6,14,o)}
 }
 c.restore()
}
export function gunIcon(can,id){
 const prev=c;can.width=126;can.height=84
 c=can.getContext('2d');drawGun(id,63,42,2.1);c=prev
}
const mini=document.createElement('canvas');mini.width=mini.height=512
export function buildMap(){
mini.width=512;let mc=mini.getContext('2d')
for(let x=-128;x<128;x++)for(let z=-128;z<128;z++){
 mc.fillStyle=region?(water(x,z)<0?(region===2?'#ff602b':'#19afc3'):route(x,z)<2.78?(region===2?'#987079':'#c4853f'):region===2?'#493850':'#ecb46c'):water(x,z)<0?'#329bcc':water(x,z)<1.33?'#e4cb8a':path(x,z)<2.78?'#dcaf64':(x*149+z*221+x*z)%3?'#7d9d43':'#85a948';mc.fillRect((128+x)*2,(128+z)*2,2,2)
}
mc.translate(256,256);mc.scale(2,2);for(let x of bridges){mc.fillStyle='#81472c';mc.fillRect(x-2.51,river(x)-9,5.02,18)}
for(let t of trees){
 mc.fillStyle='#39653d';mc.fillRect(t.x-2,t.z-1,4,3.8);mc.fillStyle=t.yellow?'#ee9324':'#3f8244';mc.fillRect(t.x-1.6,t.z-2,3.2,3.2);mc.fillStyle=t.yellow?'#ffd43b':'#67a04b';mc.fillRect(t.x-.8,t.z-2,1.7,1.8)
}
for(let t of structures){
 mc.fillStyle='#734126';mc.fillRect(t.x-3.5,t.z-2.5,7,6);mc.fillStyle=t.blue?'#3e5681':'#c75530';mc.fillRect(t.x-3.2,t.z-3,6.4,5.5);mc.fillStyle=t.blue?'#6986af':'#e78047';mc.fillRect(t.x-3.2,t.z-3,6.4,2.4)
}
}
function disk(x,y,r,col,border,w=1){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
}
function map(p,state){
 let x=W-100,y=101,r=75
 disk(x,y+3,r+5,'#161928','#161525',3);disk(x,y,r+3,'#554655','#f8ca75',2.2);disk(x,y,r,'#315662','#1d1424',3)
 c.save();c.beginPath();c.arc(x,y,r-2,0,tau);c.clip();c.translate(x,y)
 c.imageSmoothingEnabled=false;c.scale(2.74,2.74);c.drawImage(mini,-128-p.x,-128-p.z,256,256)
 for(let t of shelters){let u=t.x-p.x,v=t.z-p.z;rect(u-2.2,v-2.2,4.4,4.4,'#186959');rect(u-.47,v-1.69,.94,3.38,'white');rect(u-1.69,v-.47,3.38,.94,'white')}
 for(let a of state.mobs)if(a.live&&a.id!==14&&a.id!==11){disk(a.x-p.x,a.z-p.z,enemy(a.id)?1.32:1.25,enemy(a.id)?'#ff4040':'#67ecff','#572626',.46)}
 for(let v of state.items)if(v.wait<=0)disk(v.x-p.x,v.z-p.z,1,['#ffa62d','#6edaef','#fdfdfa'][v.id],'#49273a',.46)
 for(let v of state.nodes)if(!state.quest.includes(v.code)){
  let dx=v.x-p.x,dz=v.z-p.z,k=Math.max(1,Math.hypot(dx,dz)/24)
  disk(dx/k,dz/k,2.29,gold,'#562236',.62)
 }
 if(state.duo){let o=state.players[1-p.n];disk(o.x-p.x,o.z-p.z,1.95,'#60fff4',dark,.67)}
 c.rotate(p.yaw)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,22,-pi*.68,-pi*.32);c.closePath();c.fillStyle='#fffecd59';c.fill()
 c.beginPath();c.moveTo(0,-4.5);c.lineTo(3.2,3.5);c.lineTo(0,2);c.lineTo(-3.2,3.5);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=dark;c.lineWidth=.73;c.stroke()
 c.restore()
 text('N',x,y-r,19,txt,'center','title',4)
 let night=state.night
 round(x-62,y+r-8,124,30,8,'#171728ef','#595467',1.6)
 if(night)text('☾',x-40,y+r+8,23,txt,'center')
 else{disk(x-40,y+r+7,6,gold);for(let i=0;i<8;i++){let a=i*pi/4;stroke([x-40+cos(a)*8,y+r+7+sin(a)*8,x-40+cos(a)*10,y+r+7+sin(a)*10],gold,2)}}
 text((night?'Nacht ':'Tag ')+state.day,x+8,y+r+8,18,txt,'center')
}
export function atlas(can,p,s){
 let g=can.getContext('2d')
 can.width=can.height=704
 g.imageSmoothingEnabled=false
 g.drawImage(mini,24,24,464,464,0,0,704,704);g.textAlign='center';g.textBaseline='middle'
 let [gx,gz]=portals[s.realm]
 g.fillStyle='#502e48';g.strokeStyle='#ffca55';g.lineWidth=3
 let G=(gx+116)*704/232,H=(gz+116)*704/232
 g.fillRect(G-27,H-28,54,23);g.strokeRect(G-27,H-28,54,23);g.fillStyle='#ffda65';g.font='17px title';g.fillText('TOR',G,H-16)
 for(let [i,[name,x,z]] of places.entries()){
  let u=(116+x)*704/232,v=(116+z)*704/232
  g.beginPath();g.arc(u,v,17,0,tau);g.fillStyle='#201c37';g.fill();g.strokeStyle=gold;g.lineWidth=3;g.stroke()
  g.font='24px title';g.fillStyle=gold;g.fillText(i+1,u,v)
 }
 for(let a of s.nodes)if(!s.quest.includes(a.code)){
  let x=(116+a.x)*704/232,y=(116+a.z)*704/232
  g.beginPath();g.arc(x,y,16,0,tau);g.fillStyle=gold;g.fill();g.lineWidth=3;g.strokeStyle='#4e2842';g.stroke()
  g.font='24px title';g.fillStyle='#271930';g.fillText(a.code,x,y)
 }
 g.beginPath();g.arc((116+p.x)*704/232,(116+p.z)*704/232,10,0,tau);g.fillStyle='#8effff';g.fill();g.lineWidth=3;g.strokeStyle='#25334b';g.stroke()
}
function inside(s,p,t){
 let v=s.trial,b=bosses[s.stage],color=v.time<8?'#ff855d':txt,timer=Math.max(0,Math.ceil(v.time))+' s'
 if(s.open){toast(118,'Feuer auf das Herz!',gold);return}
 let it=v.mode
 if(s.logic){
  let x=cx,y=cy+30,echo=it==='echo',sum=it==='sum',size=echo?79:81
  panel(x-224,y-207,448,426,17)
  text(b.trial+'  ·  '+timer,x,y-177,26,color,'center')
  let title=echo?(v.reveal>0?'Merken …':'Jetzt nachspielen')+'   '+(v.round+1)+' / 3':sum?'Drei Felder ergeben '+v.sum+'   ·   '+(v.round+1)+' / 4':'Alle Sterne einschalten'
  text(title,x,y-139,21,gold,'center')
  if(echo){
   let a=v.list.length
   for(let i=0;i<a;i++)disk(x+(i-(a-1)/2)*27,y-72,8,i<v.pos?'#55ed9a':'#171327','#8e7c96')
  }
  for(let j=0;j<v.grid.length;j++){
   let x1=x+(echo?j-1.5:j%3-1)*(size+8),y1=y+(echo?1:13+(Math.floor(j/3)-1)*(size+8))
   if(touch)buttons.push({x:x1-size/2,y:y1-size/2,w:size,h:size,action:'task'+(j+1)})
   let selected=echo?v.flash===j+1:sum?v.selected.includes(j+1):v.grid[j]
   round(x1-size/2,y1-size/2,size,size,9,selected?gold:'#171927',selected?'#fff5b4':'#827193',2)
   let clr=selected?'#372139':txt
   if(!echo)text(j+1,x1-27,y1-25,15,clr,'center')
   text(echo?j+1:sum?v.grid[j]:selected?'★':'☆',x1,y1+4,echo?37:30,clr,'center')
  }
  let info=echo?'Mit den Tasten 1 bis 4 nachspielen':sum?'Tasten 1–9 · Summe '+v.selected.reduce((a,n)=>a+v.grid[n-1],0):'Tasten 1–9 ändern auch direkte Nachbarn'
  text(v.bad>0?'Falsch · 4 Sekunden verloren':info,x,y+179,16,v.bad>0?'#ff9467':txt,'center','copy')
  return
 }
 let label=(s.pre?'Sprungparcours':b.trial)+' · '+timer
 if(s.shooting){
  if(it==='ducks')label='Ente '+v.next+' treffen · Runde '+(v.round+1)+' / 3 · '+timer
  if(it==='fish')label='Nur rote Augen · '+v.hit+' / 12 · '+timer
  if(it==='horde')label='Welle '+(v.round+1)+' / 3 · '+v.hit+' / 24 · '+timer
  for(let a of v.targets){
   let point=new T.Vector3(a.x,a.y+(a.id===23?2.48:a.id===2?3.5:2.26),a.z).project(p.cam)
   if(point.z>1||point.z<0)continue
   let x=cx+point.x*cx,y=cy-point.y*cy
   if(it==='ducks'){disk(x,y,17,'#271d36',v.next===a.n?gold:txt,2);text(a.n,x,y+1,19,v.next===a.n?gold:txt,'center')}
   if(it==='horde'){round(x-28,y,56,6,3,dark);round(x-27,y+1,54*a.hp/(a.id===0?94:176),4,2,'#ff4245')}
  }
  if(v.bad>0)toast(cy+59,'Falsches Ziel · −3 s','#ff9569')
 }else if(it==='color'){
  let q=v.course.platforms[p.index+1]
  label=(q===v.course.end?'Zum Herz':q.correct<0?'●   Grün':'● ●   Gold')+' · '+timer
 }
 toast(122,label,color)
 if(v.slam>.42&&Math.abs(v.atZ-p.z)<6.4)toast(169,v.slam>.84?'Tentakel nähert sich!':'Jetzt springen!','#ff9d7e',19)
}

function compass(p){
 let dirs=['N','NO','O','SO','S','SW','W','NW']
 let f=c.createLinearGradient(cx-193,0,cx+193,0)
 f.addColorStop(0,'#1b243100');f.addColorStop(.24,'#16223661');f.addColorStop(.5,'#17243c88');f.addColorStop(.76,'#16223661');f.addColorStop(1,'#1b243100')
 rect(cx-193,22,386,37,f)
 for(let i=-16;i<17;i++){
  let k=Math.round(p.yaw*32/pi)+i,x=(k-p.yaw*32/pi)*13.2
  if(Math.abs(x)>189)continue
  c.globalAlpha=clamp((190-Math.abs(x))/62,0,1)
  if(k%8===0)text(dirs[(k/8+80)%8],cx+x,41,k%16===0?22:17,k%64===0?gold:txt,'center','title',2)
  else rect(cx+x,44,1.7,k%4===0?10:5,'#ffffffcd')
 }
 c.globalAlpha=1
 c.beginPath();c.moveTo(cx-6,14);c.lineTo(cx+6,14);c.lineTo(cx,22);c.fillStyle=gold;c.fill()
}
function combatMap(s,p){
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
function objective(s,p){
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
function lock(x,y){
 sprite(['.kkk.','k...k','k...k','kkkkk','kkbkk','kkbkk','kkkkk'],{k:'#ffeecd',b:'#775e50'},x,y,1.9)
}
function key(x,y,k,name,action,w){
 round(x,y,w,37,8,'#171522d9','#ffffff38',1)
 round(x+6,y+5,28,26,5,'#fff1ce','#b39b7b',1.6)
 c.fillStyle=dark;c.font='17px title';c.textAlign='center';c.fillText(k,x+20,y+19)
 text(name,x+44,y+19,16,txt,'left','copy')
 if(action)buttons.push({x,y,w,h:37,action})
}
function toast(y,s,color=txt,size=17){
 c.font=size+'px copy';let w=c.measureText(s).width+35
 round(cx-w/2,y-19,w,38,10,'#161423e6','#ffffff4f')
 text(s,cx,y+1,size,color,'center','copy')
}
export function fitHud(width,height){
 ratio=Math.min(devicePixelRatio||1,2);hud.width=width*ratio;hud.height=height*ratio
 hud.style.width=width+'px';hud.style.height=height+'px'
}
export function buttonAt(x,y){return buttons.find(b=>x/scale>=b.x&&x/scale<b.x+b.w&&y/scale>=b.y&&y/scale<b.y+b.h)?.action}
export function drawUI(s,t){
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,hud.width,hud.height);buttons=[]
 let count=s.duo?2:1,sw=innerWidth/count
 scale=Math.min(1.16,sw/(s.duo?811:1060),innerHeight/704)
 W=sw/scale;H=innerHeight/scale;cx=W/2;cy=H/2
 for(let n=0;n<count;n++){
  let p=s.players[n]
  c.save();c.setTransform(scale*ratio,0,0,scale*ratio,n*sw*ratio,0)
  c.beginPath();c.rect(0,0,W,H);c.clip()
  if(s.phase==='duel'&&p.danger){
   let f=c.createRadialGradient(cx,cy,cy*.36,cx,cy,cy*1.42);f.addColorStop(0,'#e9000000');f.addColorStop(1,'#ff1326a0');rect(0,0,W,H,f)
   toast(cy+85,'Raus aus der roten Zone!', '#ff926b',20)
  }
  if(p.damage>0||p.hp<4){let f=c.createRadialGradient(cx,cy,cy*.33,cx,cy,W*.57);f.addColorStop(0,'#e9000000');f.addColorStop(1,'rgba(200,0,15,'+Math.max(p.damage,.51)+')');rect(0,0,W,H,f)}
  if(s.phase==='field'){map(p,s);if(!s.duo&&!touch)compass(p);objective(s,p)}
  else{
   let b=bosses[s.stage];panel(cx-139,28,278,58)
   text(b.name,cx,49,22,gold,'center')
   let v=s.trial
   let a=s.phase==='duel'?s.outer/s.outerMax:s.open?s.heartHP/b.hp:s.logic?(v.mode==='lights'?v.grid.filter(Boolean).length/9:v.round/(v.mode==='sum'?4:3)):s.shooting?v.hit/({ducks:15,fish:12,horde:24}[v.mode]):p.index/(v.course.platforms.length-1)
   round(cx-126,66,252,9,4,dark);if(a>0)round(cx-126,66,252*a,9,4,s.open?'#ff3656':gold)
   if(s.phase==='duel'){
    combatMap(s,p)
    for(let i=1;i<3;i++)rect(cx-128+i*84,64,4,13,'#291729')
    toast(112,s.timer<1.6?'Der Sog erfasst dich!':'Phase '+(3-s.phaseLimit)+' / 3  ·  '+(s.guard>0?'Schild aktiv':'Goldene Raute treffen'),s.guard>0?'#84eaff':gold)
    if(s.wave>0&&s.timer>1.6)toast(cy+136,s.wave>.57?'Druckwelle naht!':'Jetzt springen!', '#9deaff',21)
    else if(s.callout&&s.timer>1.6)toast(cy+136,s.callout,'#ffb87d',19)
   }else inside(s,p,t)
  }
  let sm=s.duo?.68:1
  c.save();c.scale(sm,sm);panel(24,24,309,s.phase==="field"?138:91);if(s.phase==="field")meters(p);avatar(34,38,n)
  text(p.vip?'VIP · Ranger':s.duo?'Spieler '+(1+n):'Ranger',109,46,21,txt)
  text(p.hp+' / 20',316,46,18,gold,'right')
  for(let i=0;i<20;i++)heart(109+i%10*21,61+Math.floor(i/10)*21,i<p.hp)
  c.restore()
  let tx=W-(s.phase==='field'?305:135)
  panel(tx,26,101,39,9);coin(tx+21,46);text(s.money,tx+84,47,22,gold,'right')
  if(!s.duo&&!touch&&s.phase==='field'){
   panel(tx+59,80,42,40,9)
   round(tx+72,91,6,18,1,txt);round(tx+83,91,6,18,1,txt)
   buttons.push({x:tx+57,y:77,w:48,h:47,action:'pause'})
  }
  const platforming=s.phase==='course'&&!s.open&&!s.shooting
  if(!platforming){
  // weapon slots
  let slot=s.duo||touch?44:54
  for(let k=0;k<9;k++){
   let active=p.gun===k,x=cx+(k-4)*(slot+5),y=H-slot/2-25-(active?4:0)
   panel(x-slot/2,y-slot/2,slot,slot,8,active)
   text(k+1,x-slot/2+11,y-slot/2+11,14,active?gold:'#ddd7cf','center')
   if(!s.levels[k])c.globalAlpha=.52
   drawGun(k,x,y+1,slot/68)
   c.globalAlpha=1
   if(!s.levels[k])lock(x+slot/2-16,y+slot/2-18)
   else for(let j=0;j<s.levels[k];j++)rect(x-4+(j-(s.levels[k]-1)*.5)*11,y+slot/2-8,8,3,gold)
   if(!s.duo)buttons.push({x:x-slot/2,y:y-slot/2,w:slot,h:slot,action:k})
  }
  let xr=W-27,yr=H-24
  if(!touch){if(!s.duo){
   if(s.phase==='field')key(25,H-156,'M','Weltkarte','map',148);if(s.phase==='field')key(25,H-109,'B','Waffenladen','shop',162);if(s.phase==='field')key(25,H-62,'H','Inventar','bag',138)
  }else if(n===0&&s.phase==='field'){key(24,H-62,'B','Laden','shop',108)}else{if(s.phase==='field')key(24,H-62,'H','Inventar','bag',120)}
  }
  let gun=guns[p.gun]
  c.save();c.translate(touch?cx+400:xr,yr);if(touch)c.scale(.86,.86);if(s.duo)c.scale(.86,.86)
  text(gun.name,-1,-64,23,txt,'right','title',4)
  text(p.reload?'Lädt …':p.ammo+'',-57,-30,p.reload?24:42,txt,'right','title',5)
  text('/  ∞',-1,-31,30,'#ffe9b6','right','title',4)
  for(let j=0;j<3;j++){
   let x=-176+j*10
   round(x,-42,7,19,3,gold,dark,1);rect(x,-33,7,9,amber);rect(x,-21,7,3,gold)
  }
  round(-176,-5,176,6,2,'#191625de')
  let f=p.reload?1-p.reload/gun.reload:p.ammo/gun.mag;if(f>0)round(-176,-5,176*f,6,2,gold)
  c.restore()
  }
  if(!platforming){
   let u=p.hit>0?'#ff634d':txt,r=6+p.recoil*8
   for(let j=0;j<4;j++){let v=j*pi/2+(p.hit>0?pi/4:0),pts=[cx+r*cos(v),cy+r*sin(v),cx+(r+8)*cos(v),cy+(r+8)*sin(v)]
    stroke(pts,'#1b1126b9',5);stroke(pts,u,2.5)}
   disk(cx,cy,1.8,txt)
  }
  if(s.phase==='field'&&s.started&&s.stage>0)for(let a of s.nodes){
   if(s.quest.includes(a.code)||Math.hypot(a.x-p.x,a.z-p.z)>32)continue
   let v=new T.Vector3(a.x,2.4,a.z).project(p.cam)
   if(v.z<0||v.z>1||v.y>.45||Math.abs(v.x)>.95)continue
   let x=cx*(1+v.x),y=cy*(1-v.y)
   disk(x,y,13,gold,'#592039',2);text(a.code,x,y,17,'#302037','center')
  }
  if(p.target&&s.phase==='field'&&s.started){
   let a=p.target;text(a.name||kinds[a.id][0],cx,cy-57,16,a.id===13?gold:txt,'center','copy',4)
   if(enemy(a.id)){round(cx-44,cy-42,88,7,3,dark);round(cx-43,cy-41,86*a.hp/kinds[a.id][1],5,2,'#ff4245')}
  }
  if(p.toast>0)toast(H-(platforming?91:188),p.msg,gold)
  if(!s.started){
   let y=H-148;round(cx-135,y-20,270,42,10,'#191426e6','#ffe2a37d',1.3)
   round(cx-110,y-10,15,22,7,null,txt,2);round(cx-104,y-6,3,7,1,gold)
   text(touch?'Tippen zum Spielen':'Klicken zum Spielen',cx+14,y+2,19,txt,'center','copy')
  }else if(p.prompt)toast(H-(platforming?40:142),touch?p.prompt.replace('W A S D · Leertaste zum Springen','Links lenken · Sprung zum Springen').replace('Klick oder Q · Schießen','Feuer zum Schießen').replace('E · Einsaugen lassen','Aktion · Einsaugen lassen').replace('E  ',''):p.prompt,soft,16)
  if(s.duo&&p.hp===0)toast(cy,'K. O. · Warte auf dein Team',gold)
  c.restore()
 }
 if(count===2){c.setTransform(ratio,0,0,ratio,0,0);rect(sw-2,0,4,innerHeight,dark)}
}
