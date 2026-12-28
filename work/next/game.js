import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow,clamp,lightWorld} from './art.js'
import {world,blocks,structures,trees,shelters,rotors,limit,collide,obstruction,path} from './world.js'
import {enemy,height} from './wild.js'
import {places,water,river,wet,valleyTime} from './valley.js'
import {trial,shootTrial,trialTick,inputTask,cleanTrial} from './trials.js'
import {atlas} from './hud.js'
import {initScreen,placeScreen,screenTitle,toggleScreen} from './fullscreen.js'
import {touch,controls} from './touch.js'
const $=s=>document.querySelector(s)
if(!document.createElement('canvas').getContext('webgl2')){
 $('#load').textContent='Sturmwacht braucht WebGL 2. Öffne das Spiel in einem aktuellen Browser mit eingeschalteter Grafikbeschleunigung.'
 throw Error('WebGL 2 unavailable')
}
const renderer=new T.WebGLRenderer({antialias:!touch,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
renderer.autoClear=false;document.body.prepend(renderer.domElement)
const scene=new T.Scene(),sky=lightWorld(scene)
import {regionFor,names,activate,portals} from './regions.js'
import {spot,supplies,missions,puzzle,ready,configureField} from './outdoors.js'
import {isPath} from './trials.js'
let regionMap
import {kinds,actor,animateActor,bossFigure,bosses,weapon,fly,guns} from './models.js'
import {hud,buildMap,fitHud,drawUI,buttonAt,gunIcon} from './hud.js'
import {buildCourse} from './course.js'

const canvas=renderer.domElement,modal=$('#modal'),box=$('#box')
const savedKey='sturmwacht-v1',keys=new Set(),mobs=[],players=[],effects=[],warnings=[]
const hypot=Math.hypot,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),down=(...a)=>a.some(x=>keys.has(x))
let t=0,menu='',bossModel,course,mouse=false,drag=false,lastX=0,lastY=0,audio,silent=false,quality=1,actives=()=>s.duo?players:[players[0]]
const s={money:0,levels:[1,0,0,0,0,0,0,0,0],quest:"",kills:0,total:0,stage:0,goal:8,win:false,day:1,night:false,duo:false,started:false,phase:'field',timer:0,players,mobs,open:false}
let ownedCat=false
try{
 let v=JSON.parse(localStorage.getItem(savedKey))
 if(v&&Array.isArray(v.levels)&&[5,9].includes(v.levels.length)&&Number.isInteger(v.stage)&&bosses[v.stage]){
  for(let k of ['money','levels','kills','total','stage','win','day','night'])s[k]=v[k]
  if(s.levels.length===5){
   let old=s.levels
   s.levels=[old[0],0,old[1],old[2],0,0,0,old[3],old[4]]
   let high=s.levels.reduce((j,o,i)=>o?i:j,0)
   for(let j=0;j<high;j++)s.levels[j]||=1
  }
  s.quest=typeof v.quest==='string'?v.quest:''
  if(s.stage===4&&s.quest.length<4)s.quest=''
  silent=!!v.silent;ownedCat=!!v.cat
 }
}catch{}
if(s.win&&s.stage!==9){s.win=false;s.stage=4;s.kills=0}
s.goal=5+s.stage
s.kills=Math.min(s.goal,s.kills)
s.realm=regionFor(s.stage)
regionMap=activate(scene,s.realm);buildMap()
configureField(s,scene)
const fx={damage,msg,sound,announce,jingle,save}
function save(){
 try{let {money,levels,kills,total,stage,win,day,night}=s;localStorage.setItem(savedKey,JSON.stringify({money,levels,kills,total,stage,win,day,night,quest:s.quest,cat:ownedCat,silent}))}catch{}
}
function unlockSound(){
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}
}
function sound(freq,dur=.1,type='sine',end=freq,vol=.053,later=0){
 if(!audio||silent)return
 let o=audio.createOscillator(),g=audio.createGain(),u=audio.currentTime+later
 o.type=type;o.frequency.setValueAtTime(freq,u);o.frequency.exponentialRampToValueAtTime(end,u+dur)
 g.gain.setValueAtTime(vol,u);g.gain.exponentialRampToValueAtTime(.0001,u+dur)
 o.connect(g);g.connect(audio.destination);o.start(u);o.stop(u+dur+.02)
}
function jingle(){[523,659,784,1047].forEach((v,i)=>sound(v,.31,'triangle',v,.089,i*.093))}
function msg(p,m,sec=2.2){p.msg=m;p.toast=sec}
function announce(m,sec){actives().forEach(p=>msg(p,m,sec))}
function player(n){
 let cam=new T.PerspectiveCamera(66,1,.045,380),wc=new T.PerspectiveCamera(59,1,.01,4),wscene=new T.Scene()
 let hemi=new T.HemisphereLight(0xfff3ff,0xd19686,1.95),sun=new T.DirectionalLight(0xffefd7,2.4)
 sun.position.set(-5,9,2);wscene.add(hemi,sun)
 let models=guns.map((g,i)=>weapon(wscene,i)),flash=group(wscene)
 batch(flash,0,0,0,b=>{for(let j=0;j<4;j++)b(0,0,0,.53,.069,.061,j%2?0xff9011:0xfffa81,0,.34,j*pi/4)},2)
 glow(flash,0,0,0,1.12,'#ffc429')
 let p={food:10,thirst:10,meal:0,drink:0,regen:0,starve:0,bag:[1,1],n,x:n?1.64:0,z:14,y:0,yaw:0,pitch:.072,vy:0,cam,wc,wscene,flash,models,body:actor(scene,15),hp:20,gun:s.levels.reduce((n,a,i)=>a?i:n,0),vip:s.total>=20,reload:0,cd:0,hit:0,inv:0,damage:0,recoil:0,step:0,motion:0,toast:0,prompt:'',heal:0,coyote:.12,jump:0,push:0,index:0}
 p.ammo=guns[p.gun].mag;p.body.visible=false;cam.rotation.order='YXZ'
 players.push(p)
}
player(0);player(1)
function resize(){
 let w=innerWidth,h=innerHeight,count=s.duo?2:1
 document.documentElement.style.setProperty('--ui-scale',Math.min(1.16,w/1060,h/704))
 renderer.setPixelRatio(Math.min(touch?1:1.5,devicePixelRatio||1)*quality);renderer.setSize(w,h);fitHud(w,h)
 players.forEach(p=>{p.wc.aspect=p.cam.aspect=w/count/h;p.wc.updateProjectionMatrix();p.cam.fov=s.duo?77:66;p.cam.updateProjectionMatrix()})
}
initScreen(touch)
resize();window.addEventListener('resize',()=>{
 resize()
 if(menu)draw()
})

const fieldBoss=bosses.map((b,i)=>bossFigure(scene,i))
function changeBoss(){fieldBoss.forEach((v,i)=>v.a.visible=!s.win&&s.realm===regionFor(s.stage)&&i===s.stage);bossModel=fieldBoss[s.stage]}
changeBoss()
const waveFX=new T.Mesh(new T.RingGeometry(.9,1,80),new T.MeshBasicMaterial({color:0x5de8ff,transparent:true,opacity:.73,side:T.DoubleSide,depthWrite:false}))
 waveFX.rotation.x=-pi/2;waveFX.visible=false;scene.add(waveFX)
 const sigil=group(scene)
batch(sigil,0,0,0,b=>{b(0,0,0,1.51,1.51,.18,0xffbe28,0,0,pi/4);b(0,0,.131,1.09,1.09,.21,0x621837,0,0,pi/4);b(0,0,.28,.59,.59,.2,0xffffc1,0,0,pi/4)},2)
const glyph=sigil.children[0]
 glyph.material=glyph.material.clone();glyph.material.depthTest=false;glyph.material.depthWrite=false;glyph.renderOrder=111
 glow(sigil,0,0,.41,2.4,'#ffb32f',.55);sigil.visible=false
let kitty,reinforce=12
const aquatic=id=>id===22||id===23
function hidden(x,z){
 return actives().every(p=>{
  const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
  return d>11&&dx*sin(p.yaw)-dz*cos(p.yaw)<-.1*d
 })
}
function openSpot(cx=0,cz=0,lo=1,hi=51,unseen=false,fish=false){
 for(let j=0;j<90;j++){
  let a=rand()*tau,d=range(lo,hi),x=cx+cos(a)*d,z=cz+sin(a)*d
  if(unseen&&!hidden(x,z)||wet(x,z)!==fish||collide(x,z,1.05))continue
  if(!shelters.some(u=>hypot(u.x-x,u.z-z)<3)&&!mobs.some(m=>m.live&&hypot(m.x-x,m.z-z)<1.9))return {x,z}
 }
 return unseen?null:spot(cx,cz,1)
}
function spawn(id,x,z,name){
 let body=actor(scene,id)
 let a={id,x,z,name,home:{x,z},body,hp:kinds[id][1],live:id!==10||s.night,phase:rand()*8,walk:0,wander:0,cd:range(.2,1.3),turn:rand()*tau,hurt:0,respawn:0,follow:false}
 body.position.set(x,0,z);body.rotation.y=Math.atan2(-x,14-z);animateActor(body,1,.62,id);body.visible=a.live
 mobs.push(a);return a
}
function seedMobs(){
 for(let m of mobs)m.body.removeFromParent()
 mobs.length=0;reinforce=12
 for(let [x,z,id,name] of [[-1.77,7.32,s.realm===1?5:0],[.82,4.35,s.realm===2?3:1],[4.2,-4.6,11],[3.53,7.7,14],[-1.2,28,12,'Nika'],[12,-8,13,'Jaro · VIP'],[-6,-7,11],[-3,32,14],[1,40,11],[25,-7,14],[-3,-14,8],[1,36,3],[15,29,6],[-18,25,0],[18,-8,7],[-13,-7,2],[-21,9,9]]){
  let u=spot(x,z);spawn(id,u.x,u.z,name)
 }
 for(let i=0;i<43;i++){
  let [cx,cz,id]=i===0?[78,77,21]:i<6?[78,77,20]:i<10?[-83,-62,i%2?18:19]:i<14?[74,-73,17]:i<18?[-4,-54,16]:[range(-89,89),pick([-87,82,43,-35]),pick([0,2,4,5,6,9,10,16,17,18,19,20])]
  let u=openSpot(cx,cz,2,12)
  for(let j=0;j<12&&(places.some(v=>hypot(u.x-v[1],u.z-v[2])<6)||id===16&&Math.abs(u.x)<4);j++)u=openSpot(cx,cz,5,17)
  if(hypot(u.x,u.z-14)>20&&!places.some(v=>hypot(u.x-v[1],u.z-v[2])<6))spawn(id,u.x,u.z)
 }
 if(s.realm!==2){
  let [x,z]=s.realm?[-38,-31]:[-32,72]
  for(let i=0;i<6;i++)spawn(i%2+22,x+13*cos(i),z+13*sin(i))
 }
 kitty=mobs.find(a=>a.id===14);kitty.follow=ownedCat
}
seedMobs()
const sz=233,center=116*sz+116,idx=(x,z)=>Math.round(x)+sz*Math.round(z)+center
const dirs=[1,-1,sz,-sz]
function seek(a,p){
 if(!regionMap.grid){
  const grid=regionMap.grid=new Uint8Array(sz*sz)
  for(let z=-116;z<=116;z++)for(let x=-116;x<=116;x++)if(wet(x,z)||Math.max(Math.abs(x),Math.abs(z))>=115)grid[idx(x,z)]=1
  for(let u of blocks){
   let X=Math.min(115,u.x+u.w+1.02),Z=Math.min(115,u.z+u.d+1.02)
   for(let z=Math.max(-115,Math.ceil(u.z-u.d-1.02));z<=Z;z++)for(let x=Math.max(-115,Math.ceil(u.x-u.w-1.02));x<=X;x++)grid[idx(x,z)]=1
  }
 }
 if(!p.route||p.route.map!==regionMap||t>p.route.time){
  let values=new Uint16Array(sz*sz),queue=new Int32Array(sz*sz),i=0,n=0,grid=regionMap.grid
  for(let r=0;r<=4&&!n;r++)for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++){
   let k=idx(p.x+x,p.z+z)
   if(!grid[k]&&Math.max(Math.abs(p.x+x),Math.abs(p.z+z))<115){values[k]=1;queue[n++]=k}
  }
  while(i<n){
   let k=queue[i++];if(values[k]>63)break
   for(let d of dirs)if(!grid[k+d]&&!values[k+d]){values[k+d]=values[k]+1;queue[n++]=k+d}
  }
  p.route={map:regionMap,time:t+.33,values}
 }
 let val=p.route.values,cost=Infinity,angle
 for(let z=Math.round(a.z)-2;z<=a.z+2;z++)for(let x=Math.round(a.x)-2;x<=a.x+2;x++){
  let value=val[idx(x,z)],dx=x-a.x,dz=z-a.z,d=hypot(dx,dz)
  if(!value||d<.32||d>2.65||value+d*.51>=cost)continue
  if([.25,.5,.75].some(f=>collide(a.x+f*dx,a.z+f*dz,.84)||wet(a.x+f*dx,a.z+f*dz)))continue
  cost=value+d*.51;angle=Math.atan2(dx,dz)
 }
 return angle
}
function walkMob(a,dx,dz){
 let fish=aquatic(a.id),r=a.id===16?.84:.39
 if(wet(a.x+dx,a.z)===fish&&!collide(a.x+dx,a.z,r))a.x+=dx
 if(wet(a.x,a.z+dz)===fish&&!collide(a.x,a.z+dz,r))a.z+=dz
}
const nightStars=batch(sky.sky,0,0,0,b=>{for(let i=0;i<460;i++){let a=rand()*tau,h=range(.12,1),v=range(.14,.58);b(115*cos(a),h*160,115*sin(a),v,v,v,ivoryColor())}},2)
function ivoryColor(){return 0xfff7ce}
nightStars.material=nightStars.material.clone();nightStars.material.fog=false
let cycle=0
function lighting(){
 const n=s.night;sky.sky.material.uniforms.night.value=n?1:[0,.08,.56][s.realm];sky.clouds.material.opacity=n?.12:.8;sky.clouds.material.color.set(n?0x746bad:0xffffff)
 nightStars.visible=n;scene.fog.color.set(n?0x463464:[0xffcec5,0xffcf84,0x842f45][s.realm]);sky.hemi.color.set(n?0x93acff:0xe9f3ff)
 sky.hemi.intensity=n?1.28:1.86;sky.sun.color.set(n?0x90adff:[0xffe2a8,0xffd393,0xff8566][s.realm]);sky.sun.intensity=n?1.38:2.52
}
lighting()
function sleep(manual=true){
 cycle=0;s.night=!s.night;if(!s.night)s.day++
 lighting()
 for(let a of mobs)if(a.id===10){
  a.live=false;a.hp=kinds[10][1];a.respawn=0
  if(s.night)a.home={x:players[0].x,z:players[0].z-14}
  a.body.visible=a.live
 }
 if(manual){
  actives().forEach(p=>{if(p.hp>0&&p.food&&p.thirst)p.hp=20})
  let mask=document.createElement('div');mask.id='nap';document.body.appendChild(mask);setTimeout(()=>mask.remove(),1050)
  ;[392,523,659].forEach((v,i)=>sound(v,.89,'sine',v,.09,i*.17))
 }
 announce(s.night?'Es wird Nacht · Werwölfe sind unterwegs!':'Guten Morgen · Tag '+s.day,3)
 save()
}
function equip(k,p=players[0]){
 if(!s.levels[k]){if(s.phase==='field')show('shop');return}
 if(k===p.gun)return
 p.gun=k;p.reload=.27;p.cd=.2;p.ammo=0;sound(300,.09,'square',100,.04)
}
function reload(p){
 if(p.reload||p.ammo===guns[p.gun].mag)return
 p.reload=guns[p.gun].reload;sound(297,.15,'triangle',92,.07)
}
function steer(p,dx,dz){
 if(!collide(p.x+dx,p.z,.356,p.y||0))p.x+=dx
 if(!collide(p.x,p.z+dz,.356,p.y||0))p.z+=dz
}
const fxGeo=new T.BoxGeometry(1,1,1),fxMats=new Map()
function effect(x,y,z,color,size,life,dx,dy,dz){
 if(!fxMats.has(color))fxMats.set(color,new T.MeshBasicMaterial({color}))
 let obj=new T.Mesh(fxGeo,fxMats.get(color));obj.position.set(x,y,z);obj.scale.setScalar(size)
 let par=s.phase==='course'?course.scene:scene
 par.add(obj);let item={obj,life,dx,dy,dz};effects.push(item);return obj
}
function burst(x,y,z,color,num=9){
 for(let i=0;i<num;i++)effect(x,y,z,color,range(.045,.171),range(.18,.48),range(-2.2,2.2),range(.4,4.6),range(-2.2,2.2))
}
function beam(x,y,z,X,Y,Z,color){
 let d=hypot(X-x,Y-y,Z-z),o=effect((X+x)/2,(Y+y)/2,(Z+z)/2,color,.022,.072,0,0,0)
 o.scale.z=d;o.lookAt(X,Y,Z)
}
function damage(p,h,ignore=false){
 if(p.hp===0||p.inv>0&&!ignore||menu)return false
 p.hp=Math.max(0,p.hp-h);p.regen=0;p.damage=1;p.inv=Math.max(p.inv,.95)
 sound(144,.37,'sawtooth',31,.127)
 if(!p.hp){
  if(actives().every(a=>a.hp===0))show('ko')
  else if(s.phase==='field'){p.revive=5}
 }
 return true
}
function reward(a,p,h,bot=false){
 if(!a.live||!enemy(a.id))return
 if(a.id===18&&a.husk!==0){
  let aligned=Math.abs(1.68+p.y+Math.tan(p.pitch)*dist(a,p)-1.53)<.67
  if(!aligned&&!p.n&&p.gun!==8){msg(p,'Ziele auf das rote Harzherz!',1);return}
  a.husk=(a.husk??72)-h
  if(a.husk>0){msg(p,'Harzherz · '+Math.ceil(a.husk),.64);return}
  a.husk=0;a.body.getObjectByName('coreLight').visible=false;a.body.getObjectByName('broken').visible=true;burst(a.x,1.5,a.z,0xff293a,12);msg(p,'Harzherz gebrochen!',1.25)
 }
 a.hp-=h;a.hurt=.16
 if(!bot){p.hit=.17;sound(285,.085,'triangle',99,.092)}
 let def=kinds[a.id]
 if(a.hp<=0){
  a.live=false;a.respawn=a.home?range(9,17):Infinity;a.body.visible=false
  burst(a.x,.87,a.z,def[6],14);burst(a.x,.94,a.z,0xffce33,5)
  let gold=Math.round(def[4]*(p.vip?1.25:1))
  s.money+=gold;s.total++;if(s.realm===regionFor(s.stage))s.kills=Math.min(s.goal,s.kills+1);s.ready=ready(s)
  if(s.total===20){players.forEach(v=>v.vip=true);announce('VIP erreicht · 25 % mehr Gold!',3);jingle()}
  else if(s.ready)announce(touch?'Boss bereit · Tippe auf Boss':'Boss bereit · Drücke F für den Kampf',2.45)
  else msg(p,def[0]+'  +'+gold+' Gold',1.25)
  sound(740,.19);sound(1030,.24,'sine',1320,.049,.067);save()
 }
}
function target(p,assist=false){
 let dx=sin(p.yaw),dz=-cos(p.yaw),best=null,near=42,prec=99
 for(let a of mobs){
  if(!a.live||assist&&!enemy(a.id))continue
  let k=kinds[a.id],x=a.x-p.x,z=a.z-p.z,d=x*dx+z*dz
  if(d<.08||d>near)continue
  let w=(a.id===1?1.04:a.id===14?.36:.54*k[5]),h=height(a.id,k[5])
  let off=Math.abs(x*dz-z*dx),y=p.y+1.68+Math.tan(p.pitch)*d
  let margin=assist?.24*d+.32:Math.min(.25,d*.017)
  if(assist&&!p.n&&(y< -1.35-d*.25||y>h+1.35+d*.25))continue
  if(off>w+margin||!assist&&(y<-.17-margin||y>h+margin))continue
  if(obstruction(p.x,p.y+1.68,p.z,x/d,(h*.56-1.68-p.y)/d,z/d,d)<d-.15)continue
  if(assist&&off/d>prec+.075)continue
  near=d;prec=off/d;best=a
 }
 return best
}
function fire(p){
 if(!p.hp||p.cd>0||p.reload>0||menu||s.phase==='course'&&!s.open&&!s.shooting)return
 if(p.ammo<=0){reload(p);return}
 let k=p.gun,g=guns[k],dmg=g.dmg*(1+.36*(s.levels[k]-1))
 p.cd=g.delay;p.recoil=1;p.ammo--
 sound([189,514,223,105,753,116,384,167,99][k],.195,'sawtooth',32,.122);sound(94,k===8?.65:.21,'triangle',29,.22);sound(690,.064,'square',98,.04)
 if(s.phase==='duel'){
  let u=sigil.position,dx=u.x-p.x,dz=u.z-p.z,dy=u.y-p.y-1.68,d=Math.hypot(dx,dz)
  let ang=Math.abs(Math.atan2(sin(Math.atan2(dx,-dz)-p.yaw),cos(Math.atan2(dx,-dz)-p.yaw)))
  let on=ang*d<(p.n||touch?2.72:1.56)&&Math.abs(Math.tan(p.pitch)*d-dy)<(p.n?8:touch?2.25:1.65)
  if(on&&s.timer>1.6&&s.guard<=0){
   p.hit=.174;s.outer=Math.max(s.outerMax*s.phaseLimit/3,s.outer-dmg)
   if(s.phaseLimit>0&&s.outer<=s.outerMax*s.phaseLimit/3){s.guard=1.38+s.stage*.087;s.phaseLimit--;burst(u.x,u.y,u.z,0x55ccff,25);nextAttack=Math.min(nextAttack,1.3);sound(810,.69,'triangle',220,.147)}
   burst(u.x,u.y,u.z,0xffdf59,4)
   beam(p.x+.32,1.4+p.y,p.z,u.x,u.y,u.z,0xffef99)
   if(!s.outer)s.timer=1.6
  }else if(!on)msg(p,'Triff die goldene Raute!',.58)
 }else if(s.phase==='course'&&!s.open){
  shootTrial(s,p,dmg)
 }else if(s.phase==='course'){
  s.heartHP=Math.max(0,s.heartHP-dmg);p.hit=.12
  let u=course.heart.position;burst(u.x,u.y,u.z,0xff5252,14)
  if(!s.heartHP)victory()
 }else{
  let a=p.n?target(p,true):target(p)||target(p,true)
  if(a&&!enemy(a.id))a=null
  let x=sin(p.yaw),z=-cos(p.yaw),y=Math.tan(p.pitch),d=obstruction(p.x,p.y+1.68,p.z,x,y,z,42)
  let X=a?a.x:p.x+x*d,Z=a?a.z:p.z+z*d,Y=a?(a.id===1?.71:1.26):1.68+p.y+y*d
  let color=[0xffdf83,0x46ffff,0xffdf83,0xffecb2,0xce7aff,0xff7221,0x64ffbc,0xffc936,0xff742a][k]
  if(k!==5)beam(p.x+x*.8-z*.34,p.y+1.37,p.z+z*.8+x*.34,X,Y,Z,color)
  if(k===8){
   burst(X,Y,Z,0xff881a,29);burst(X,Y,Z,0xffef99,16)
   for(let m of mobs)if(m.live&&enemy(m.id)&&hypot(m.x-X,m.z-Z)<4.8)reward(m,p,dmg)
  }else if(k===5||k===6){
   if(k===5)for(let i=0;i<14;i++){
    let u=range(.5,Math.min(11,d+.5)),l=range(-.17,.17)*u
    effect(p.x+x*u+z*l,1.42+p.y+u*(y+range(-.07,.07)),p.z+z*u-x*l,pick([0xff5216,0xffc02b,0xff7a19]),.09+u*.026,.19,7*x,1.4,7*z)
   }
   if(k===6)beam(p.x,p.y+1.48,p.z,p.x+x*d,p.y+1.68+y*d,p.z+z*d,color)
   for(let m of mobs)if(m.live&&enemy(m.id)){
    let dx=m.x-p.x,dz=m.z-p.z,h=height(m.id,kinds[m.id][5]),l=dx*x+dz*z,Y=p.y+1.68+l*y
    if(l<0||l>(k===5?11:42)||Math.abs(dx*z-dz*x)>.68+(k===5?.26:.03)*l||Y<-.68||Y>h+.7)continue
    if(obstruction(p.x,p.y+1.68,p.z,dx/l,(h*.56-1.68-p.y)/l,dz/l,l)<l-.15)continue
    if(k===5){m.burn=1.38;m.burnWait=.27;m.owner=p}
    burst(m.x,h*.57,m.z,color,3);reward(m,p,dmg)
   }
  }else if(a){
   burst(a.x,Y,a.z,color,5);reward(a,p,k===3?dmg*clamp(10/dist(p,a),.4,1):dmg)
   if(k===1)a.slow=2
   if(k===3)for(let b of mobs)if(b!==a&&b.live&&enemy(b.id)&&dist(b,a)<2.35)reward(b,p,dmg*.45)
   if(k===4)for(let b of mobs.filter(b=>b!==a&&b.live&&enemy(b.id)&&dist(b,a)<8).sort((u,v)=>dist(u,a)-dist(v,a)).slice(0,2)){
    beam(a.x,Y,a.z,b.x,1,b.z,color);burst(b.x,1,b.z,color,6);reward(b,p,dmg*.72)
   }
  }else if(d<41)burst(X,Y,Z,color,4)
 }
 if(!p.ammo&&!menu)reload(p)
}

function updateAI(dt){
 let live=actives().filter(p=>p.hp>0)
 if(!live.length)return
 let nearby=mobs.filter(m=>enemy(m.id)&&m.live&&live.some(p=>dist(p,m)<20)).length
 if((reinforce-=dt)<0){
  reinforce=range(6,10)
  let p=pick(live),a=mobs.find(m=>m.id<10&&m.live&&live.every(q=>dist(m,q)>45)&&hidden(m.x,m.z))
  if(nearby<3&&a&&!p.safe){
   let u=openSpot(p.x,p.z,13,16,true)
   if(u){Object.assign(a,u);a.home=u}
  }
 }
 for(let a of mobs){
  let id=a.id,def=kinds[id],bad=enemy(id),fish=aquatic(id)
  if(!a.live){
   if((id!==10||s.night)&&(a.respawn-=dt)<=0){
    a.respawn=2.1
    let u=openSpot(a.home.x,a.home.z,1.9,6.1,true,fish)
    if(!u||places.some(v=>hypot(u.x-v[1],u.z-v[2])<5)||nearby>=4&&live.some(p=>dist(p,u)<21))continue
    a.husk=undefined;if(a.id===18){a.body.getObjectByName('coreLight').visible=true;a.body.getObjectByName('broken').visible=false}
    Object.assign(a,u);a.body.position.set(u.x,0,u.z);a.body.visible=a.live=true;a.hp=def[1];a.burn=0;a.slow=0
   }
   continue
  }
  if(a.burn>0){
   a.burn-=dt
   if((a.burnWait-=dt)<=0){a.burnWait=.29;burst(a.x,.89,a.z,0xff6212,3);reward(a,a.owner,5);if(!a.live)continue}
  }
  let near=live.filter(v=>!v.safe||!bad).sort((v,b)=>dist(v,a)-dist(b,a))[0],d=near?dist(near,a):150
  if(!a.follow&&actives().every(p=>dist(a,p)>46)){a.body.position.set(a.x,0,a.z);continue}
  let speed=def[2]*(bad?1.12+s.realm*.11:1),ang=a.turn,walking=true
  a.cd-=dt;a.hurt=Math.max(0,a.hurt-dt)
  if(near&&(d<(bad?(id===10?28:16):id===11?3:12)||a.follow)){
   ang=Math.atan2(near.x-a.x,near.z-a.z)
   if(bad){
    let rangeHit=id===1?1.27:def[5]*1.18
    if(d<=rangeHit&&wet(near.x,near.z)===fish&&obstruction(a.x,1,a.z,sin(ang),0,cos(ang),d)>=d-.2){
     walking=false
     if(a.cd<=0&&Math.abs(near.y)<1.17){a.cd=1.42;damage(near,def[3])}
    }else if(!fish&&!wet(near.x,near.z)&&d>1.8&&(id===16||a.detour>t)){
     ang=seek(a,near)??ang
    }
    if(fish&&a.cd<0){a.leap=.83;a.cd=3.5}
   }else if(id===11||id===14&&!a.follow){walking=false}
   else{walking=d>(a.follow?1.77:5.76);speed=a.follow?Math.min(7.5,d*1.35):2.32}
  }else{
   if((a.wander-=dt)<=0){a.turn=rand()*tau;a.wander=range(1,4)}
   speed*=.37;walking=a.wander>1;if(dist(a,a.home)>8){ang=Math.atan2(a.home.x-a.x,a.home.z-a.z);walking=true}
  }
  if(a.slow>0){speed*=.28;a.slow-=dt}
  if(a.hurt>0)speed*=-.63
  if(id===17||id===24)speed*=Math.abs(sin(a.walk+a.phase))*1.76
  if(walking){
   let ox=a.x,oz=a.z
   walkMob(a,sin(ang)*dt*speed,cos(ang)*dt*speed)
   if(hypot(a.x-ox,a.z-oz)<.33*dt*speed&&!(near&&wet(near.x,near.z)!==fish&&d<16)){
    a.detour=t+3.1
    if(id===16&&Math.abs(a.x-ox)+Math.abs(a.z-oz)>.00001){
     if(a.z===oz)walkMob(a,Math.sign(sin(ang))*dt*speed,0)
     else if(a.x===ox)walkMob(a,0,Math.sign(cos(ang))*dt*speed)
    }else{
    if(!a.sideTime||a.sideTime<t){a.sideTime=t+1.23;a.side=rand()<.5?1:-1}
    walkMob(a,a.side*cos(ang)*dt*speed,-a.side*sin(ang)*dt*speed)
    }
   }
   if(a.follow&&near&&d>17&&!wet(near.x,near.z))Object.assign(a,openSpot(near.x,near.z,2.1,3.8))
   if(bad&&id!==16)for(let b of mobs)if(b!==a&&b.live&&enemy(b.id)&&dist(a,b)<1.07){
    let m=dist(a,b)||1;walkMob(a,(a.x-b.x)*dt/m,(a.z-b.z)*dt/m)
   }
  }
  a.walk+=dt*(walking?6:1.82)
  if(a.leap)a.leap=Math.max(0,a.leap-dt)
  a.body.position.set(a.x,Math.sin((a.leap||0)*pi)*1.25,a.z);a.body.rotation.y=ang;a.body.rotation.x=-a.hurt*.94
  a.body.visible=true
  animateActor(a.body,a.walk+a.phase,walking?.82:.13,id)
 }
}

function interact(p){
 if(!p.hp||s.phase!=='field')return
 if(p.gate&&s.realm<regionFor(s.stage)){travel(s.realm+1);announce(names[s.realm]);return}
 if(p.gate&&s.ready){show('boss');return}
 if(p.gate&&!s.win){show('map');return}
 if(p.node){puzzle(s,t,0,actives(),fx,p.node);p.node=null;return}
 if(p.safe){if(!document.getElementById('nap'))sleep();return}
 let a=p.friend
 if(!a)return
 if(a.id===14){
  let prior=a.follow;mobs.filter(u=>u.id===14).forEach(u=>u.follow=false)
  ownedCat=a.follow=!prior;kitty=a;save()
  msg(p,prior?'Die Katze bleibt im Dorf':'Die Katze folgt dir · Schnurr!')
  sound(559,.31,'sine',948,.072);sound(896,.29,'sine',395,.042,.25)
 }else if(a.id===11){
  if(p.hp===20)msg(p,'„Grüne Zelte schützen dich. Dort kannst du schlafen.“',3.3)
  else if((a.next||0)>t)msg(p,'„Ich sammle noch Heilkräuter.“')
  else{p.hp=Math.min(20,p.hp+5);a.next=t+18;msg(p,'„Hier sind Heilkräuter für dich!“');sound(524,.42)}
 }else msg(p,a.id===13?'Jaro · VIP ab 20 Monstern. Dann gibt es mehr Gold.':'Nika · „Sieh auf der Karte nach den goldenen Zeichen!“',3)
}
import {arena,patterns} from './arena.js'
const stageArena=arena(scene)
const shield=new T.Mesh(new T.IcosahedronGeometry(6.6,1),new T.MeshBasicMaterial({color:0x5deaff,transparent:true,opacity:.19,depthWrite:false,wireframe:true}))
shield.visible=false;scene.add(shield)
let nextAttack=0
function clearHazards(){
 waveFX.visible=false;shield.visible=false
 for(let w of warnings){scene.remove(w.obj);w.obj.traverse(v=>{v.geometry?.dispose();v.material?.dispose()})}
 warnings.length=0
 for(let f of effects)f.obj.removeFromParent()
 effects.length=0
}
function resetPlayer(p,duel=false){
 p.thrown=0;p.body.rotation.z=0;p.node=null;p.gate=false;p.danger=false
 if(!p.hp&&!duel)Object.assign(p,{food:10,thirst:10,drink:0,meal:0,starve:0})
 Object.assign(p,{x:p.n?1.5:0,z:14,y:0,yaw:0,pitch:duel?.125:.072,vy:0,hp:20,inv:1.12,damage:0,recoil:0,reload:0,ammo:guns[p.gun].mag,hit:0,cd:0,toast:0,prompt:'',target:null,safe:false,friend:null,index:0,jump:0,push:0,revive:0,coyote:.12})
}
function challenge(){
 if(s.phase!=='field'||!ready(s))return
 clearHazards()
 regionMap.root.visible=false;s.field.visible=false;stageArena.start(s.stage)
 sky.sky.material.uniforms.night.value=.94;sky.sun.color.set(0xffc7aa);sky.hemi.color.set(0xbbb5ff)
 sky.hemi.intensity=2.14;sky.sun.intensity=2.6;scene.fog.color.set(0x472952);renderer.shadowMap.needsUpdate=true
 s.phase='duel';s.timer=10;nextAttack=1.57;s.open=false;s.sucking=false
 s.guard=0;s.phaseLimit=2;s.outerMax=s.outer=Math.round([800,1150,1560,2120,2610,3390,3950,4890,5720,6950][s.stage]*(s.duo?1.46:1))
 s.wave=0;s.combo=false;s.turn=0;s.callout='';s.warn=warnings;s.slam=0;s.pull=0;sigil.visible=true
 actives().forEach(p=>resetPlayer(p,true));mobs.forEach(a=>a.body.visible=false)
 sound(115,1.1,'sawtooth',45,.084);bossPose()
}
function zone(x,z,delay,r=2,w=0,d=0,hole=0,linger=0){
 let obj=group(scene,x,.11,z)
 let mat=new T.MeshBasicMaterial({color:0xff2047,transparent:true,opacity:.61,side:T.DoubleSide,depthWrite:false})
 let shape=w?new T.PlaneGeometry(w,d):new T.RingGeometry(hole,r,48)
 let mesh=new T.Mesh(shape,mat);mesh.rotation.x=-pi/2;obj.add(mesh)
 let rim=new T.LineSegments(new T.EdgesGeometry(shape),new T.LineBasicMaterial({color:0xffaf69}))
 rim.rotation.x=-pi/2;obj.add(rim)
 let w0={obj,x,z,w,d,r,life:delay,linger,hole,hit:false}
 w0.contains=p=>w?Math.abs(p.x-x)<w/2&&Math.abs(p.z-z)<d/2:dist(w0,p)<r&&dist(w0,p)>=hole
 warnings.push(w0)
}
function discard(w){
 w.obj.removeFromParent()
 for(let o of w.obj.children){o.geometry.dispose();o.material.dispose()}
 warnings.splice(warnings.indexOf(w),1)
}
function attack(){
 let k=s.stage,n=2-s.phaseLimit,pat=patterns[k],move=pat.moves[(s.turn++)%pat.moves.length]
 let delay=1.43-.034*k-.095*n
 nextAttack=delay+1.23-.13*n-.032*k
 let team=actives().filter(p=>p.hp),first=team[0]
 if(!first)return
 s.callout=pat.name;s.slam=delay;s.move=move;s.center=first.x
 sound(346,.51,'triangle',700,.077)
 if(move==='wave'||move==='double'){
  s.wave=1.21;s.combo=move==='double';nextAttack=s.combo?3.29:2.26;return
 }
 if(move==='rows'||move==='columns'){
  for(let i=-1;i<=1;i++)move==='columns'?zone(clamp(first.x,-5.7,5.7)+i*5.4,14,delay,0,2.88,14.2):zone(0,clamp(first.z,9,19)+i*4.9,delay,0,16.3,2.64)
  s.callout=move==='columns'?'Zur Seite ausweichen':'Vor oder zurück laufen'
 }else if(move==='half'){
  zone(first.x<0?-4:4,14,2,0,8.2,14.2)
  s.callout=first.x<0?'Nach rechts!':'Nach links!'
 }else if(move==='ring'){
  zone(0,14,delay+.4,7.6,0,0,3.18);s.callout='In die Mitte oder ganz raus!'
 }else if(move==='pull'){
  s.pull=delay+.6;zone(0,14,s.pull,3.81);s.callout='Lauf vom Zentrum weg!'
 }else for(let p of team){
  if(move==='lane'||move==='cross'||move==='triple'){
   zone(p.x,14,delay,0,move==='lane'?5:3.6,14.2)
   if(move!=='lane')zone(0,p.z,delay,0,16.2,3.48)
   if(move==='triple')zone(0,14,delay+.32,3.65)
   s.callout=move==='lane'?'Feuerbahn · zur Seite!':'Diagonal ausweichen!'
  }else{
   zone(p.x,p.z,delay,2.31+n*.19,0,0,0,move==='pool'?3.26:0)
   if(move==='sting'||move==='storm'){
    for(let i of [-1,1])zone(p.x+i*4.2,p.z,delay+.23,2.1)
    s.callout='Vor oder zurück laufen!'
   }else if(n)for(let i=0;i<n;i++)zone(p.x+(i?-4:4),p.z+sin(t)*3,delay+.27,2.32)
  }
 }
 if(n===2&&k>=3&&move!=='pull'&&move!=='half'&&s.turn%2===0)s.wave=1.21
}
function bossPose(){
 let a=bossModel.a,k=s.stage,hit=Math.max(0,1-s.timer/1.6),strength=3-s.phaseLimit,
 surge=s.slam>-.46&&s.slam<.43?Math.pow(cos(s.slam*3.4),2):0
 let x=sin(t*(.53+k*.035))*(1.74+strength*.38),flyY=k===3||k===5?sin(t*2.7)*1.3:sin(t*1.67)*.52
 a.position.set(x*(1-hit),5.41+flyY-surge*1.19,-5.61+surge*2.62+hit*4.2)
 a.scale.setScalar(k===0?.97:k===9?.91:1.04)
 a.rotation.set((k===0?.29:.09)+.09*surge,-x*.069,.079*sin(t*1.54))
 sigil.position.set(a.position.x+cos(t*1.5)*.81,4.27+flyY*.65+sin(2.1*t)*.46,1.47+surge*.72)
 sigil.rotation.z=sin(t*2.65)*.17;sigil.visible=s.timer>1.6
 shield.visible=s.guard>0&&sigil.visible
 shield.position.copy(a.position);shield.rotation.set(.45*t,t,.25*t)
 shield.material.opacity=.35+.16*sin(t*9)
 if(s.phaseLimit<2)sigil.position.x+=sin(t*1.67)*.79
 if(s.phaseLimit===0)sigil.position.y+=cos(t*2.28)*.71
}
function duel(dt){
 stageArena.tick(t,dt,s);s.guard-=dt;s.slam-=dt
 glyph.material.color.set(s.guard>0?0x40b3ff:0xffffff)
 if(!s.outer){
  if(!s.sucking){clearHazards();s.wave=0;s.sucking=true;s.timer=1.59;sound(68,1.52,'sawtooth',510,.077)}
  s.timer-=dt
  for(let p of actives()){
   let f=clamp(1-s.timer/1.6,0,1)
   p.danger=false;p.yaw*=.79;p.pitch=.12+f*.245;p.x*=1-dt*3;p.z+=(-1-p.z)*dt*1.75;p.y=4.2*f*f
   if(rand()<.24)effect(p.x+range(-5,5),range(.5,6),p.z-6,patterns[s.stage].tint,.21,.53,-p.x,4,-21)
  }
  if(s.timer<=0&&!menu)enterCourse()
  return
 }
 if((nextAttack-=dt)<=0)attack()
 if(s.pull>0){
  s.pull-=dt
  for(let p of actives()){
   let d=hypot(p.x,p.z-14)||1
   p.x-=p.x/d*3.17*dt;p.z-=(p.z-14)/d*3.17*dt
  }
 }
 waveFX.visible=s.wave>0
 if(waveFX.visible){
  waveFX.position.set(0,.27,14);waveFX.scale.setScalar(Math.max(.02,12*s.wave/1.21))
  if((s.wave-=dt)<=0){
   for(let p of actives())if(p.y<.51)damage(p,bosses[s.stage].damage)
   sound(116,.35,'triangle',48,.154)
   if(s.combo){s.wave=1.21;s.combo=false}
  }
 }
 for(let w of [...warnings]){
  w.life-=dt;w.obj.children[0].material.opacity=w.hit?.8:.45+sin(t*22)*.21
  if(w.life<=0){
   if(!w.hit){
    w.hit=true
    beam(bossModel.a.position.x,bossModel.a.position.y,bossModel.a.position.z,w.x,0,w.z,0xff4631)
    for(let i=0;i<36;i++){
     let a=tau*i/36,r=w.hole?range(w.hole,w.r):range(0,w.r)
     effect(w.x+(w.w?range(-w.w/2,w.w/2):r*cos(a)),.26,w.z+(w.d?range(-w.d/2,w.d/2):r*sin(a)),i%3?patterns[s.stage].tint:0xffcf45,range(.12,.37),range(.21,.56),0,range(1,11),0)
    }
    sound(101,.36,'sawtooth',29,.12)
   }
   for(let p of actives())if(w.contains(p))damage(p,bosses[s.stage].damage)
   if(w.life<=-w.linger)discard(w)
  }
 }
 if(!warnings.length)s.callout=''
 for(let p of actives())p.danger=warnings.some(w=>w.contains(p))
}
const courses=[]
function enterCourse(pre=!isPath(bosses[s.stage].mode)){
 cleanTrial(s);s.pre=pre
 clearHazards();s.sucking=false;s.phase='course';s.open=false;sigil.visible=false
 s.heartHP=bosses[s.stage].hp
 course=courses[s.stage+(pre?10:0)]??=buildCourse(s.stage,pre)
 trial(s,course,{team:actives,burst,note:sound,hurt:damage,open:openHeart})
 actives().forEach(p=>{
  p.body.removeFromParent();course.scene.add(p.body);p.thrown=0;p.body.rotation.z=0
  Object.assign(p,{index:0,x:p.n?.84:0,z:1,y:0,yaw:0,pitch:0,vy:0,push:0,jump:0,coyote:.14,prompt:'',target:null})
 })
}
function openHeart(){
 if(s.open)return
 s.open=true;jingle()
 for(let b of actives()){
  Object.assign(b,{x:b.n?1:-.81,z:course.end.z+.51,y:0,index:course.platforms.length-1,vy:0,push:0,reload:0,ammo:guns[b.gun].mag})
 }
 for(let a of s.trial.targets)a.mob.visible=false
 course.line.visible=false
}
function travel(id){
 clearHazards()
 if(s.stage===4&&s.counter>0)s.quest=''
 if(id!==s.realm){
  s.realm=id;regionMap=activate(scene,id);buildMap();seedMobs()
 }
 stageArena.root.visible=false;regionMap.root.visible=true;lighting();renderer.shadowMap.needsUpdate=true
 configureField(s,scene);changeBoss()
 for(let p of players)Object.assign(p,{x:p.n?1.5:0,z:14,y:0,yaw:0,pitch:.072,vy:0,inv:2,safe:false,node:null,gate:false,friend:null})
 for(let a of mobs){
  if(enemy(a.id)&&!aquatic(a.id)&&dist(a,players[0])<8.5)Object.assign(a,openSpot(0,14,10,16))
  a.body.position.set(a.x,0,a.z);a.body.visible=a.live
 }
}
function returnField(){
 cleanTrial(s);sigil.visible=false
 s.phase='field';s.open=false;s.sucking=false;clearHazards()
 players.forEach(p=>{p.body.removeFromParent();scene.add(p.body);resetPlayer(p)})
 travel(regionFor(s.stage))
}
function victory(){
 if(menu)return
 let reward=110+s.stage*95;s.money+=reward
 s.prize=reward
 s.outside=s.phase==='duel';if(s.stage===bosses.length-1){s.win=true}else{s.stage++;s.quest="";s.kills=0;s.goal=5+s.stage}
 jingle();save();show('victory')
}
function land(p,dt,dx,fwd){
 let pastY=p.y
 p.vy-=22*dt;p.y+=p.vy*dt
 p.x+=dx*dt*6.41;p.z-=fwd*dt*6.41;p.z+=dt*p.push;p.push=Math.max(0,p.push-dt*22)
 for(let i=0;i<course.platforms.length;i++){
  let q=course.platforms[i]
  if(q.broken>.98)continue
  if(Math.abs(q.x-p.x)>q.w*.5+.11||Math.abs(q.z-p.z)>q.d*.5+.11)continue
  if(p.vy<=0&&pastY>=q.y-.002&&p.y<=q.y){
   if(i>p.index+1)continue
   if(i!==p.index&&s.mode==='color'&&i<course.platforms.length-1&&(p.x-q.x)*q.correct<.03){damage(p,3);p.y=-4.2;break}
   if(s.mode==='wood'&&i%3&&q.broken===0)q.broken=.01
   p.y=q.y;p.vy=0;p.coyote=.125;p.index=i
   if(i===course.platforms.length-1){if(s.pre)enterCourse(false);else openHeart();return}
  }
 }
 for(let u of course.traps)if(Math.abs(u.x-p.x)<u.w/2+.1&&Math.abs(u.z-p.z)<u.d/2+.1&&p.y<u.y+.59&&p.y>u.y-.2&&p.inv<=0){
  damage(p,1);p.push=10;p.vy=4.2;p.coyote=0;msg(p,'−1 Herz · Rückstoß 10',1.25)
 }
 if(p.y< -4.1){
  if(p.inv<.18)damage(p,1)
  let i=Math.floor(p.index/3)*3,q=course.platforms[i]
  Object.assign(p,{x:q.x,z:q.z+.69,y:q.y,vy:0,index:i,push:0,inv:1.21,coyote:.13})
  msg(p,'Zurück zum Kontrollpunkt',1.26)
 }
}
function stepPlayer(p,dt){
 if(p.thrown>0){
  p.thrown-=dt;p.x+=p.throwDir*dt*9.41;p.y+=p.vy*dt;p.vy-=26*dt;p.body.rotation.z+=dt*p.throwDir*5.7
  if(p.thrown<=0){p.body.rotation.z=0;damage(p,20,true)}
  return
 }
 p.damage=Math.max(0,p.damage-1.6*dt)
 if(!p.hp){
  if(s.phase==='field'&&(p.revive-=dt)<=0)resetPlayer(p)
  return
 }
 p.toast-=dt;p.inv-=dt;p.cd-=dt;p.hit-=dt;p.coyote-=dt;p.jump-=dt
 p.recoil=Math.max(0,p.recoil-dt*5.98)
 if(p.reload>0&&(p.reload-=dt)<=0){p.reload=0;p.ammo=guns[p.gun].mag;sound(159,.1,'square',322,.034)}
 const jump=s.phase==='course'&&s.path&&!s.open,canWalk=!s.logic&&!s.open&&(s.phase!=='duel'||s.timer>=1.6)
 let dx=p.n?+down('ArrowRight')-down('ArrowLeft'):+down('KeyD')-down('KeyA')
 let fwd=p.n?+down('ArrowUp')-down('ArrowDown'):+down('KeyW')-down('KeyS')
 if(!jump&&canWalk){
  if(p.n){p.yaw+=dx*dt*2.4;dx=0}
  else{
   p.yaw+=dt*2.18*((+down('KeyL')-down('KeyJ'))+(s.duo?0:+down('ArrowRight')-down('ArrowLeft')))
   p.pitch+=dt*1.6*((+down('KeyI')-down('KeyK'))+(s.duo?0:+down('ArrowUp')-down('ArrowDown')))
   p.pitch=clamp(p.pitch,-1.23,1.22)
   if(Math.abs(p.yaw)>tau)p.yaw%=tau
  }
 }
 if(!canWalk||s.shooting)dx=fwd=0
 if(dx&&fwd){dx*=.7071;fwd*=.7071}
 p.motion+=(hypot(dx,fwd)-p.motion)*Math.min(1,dt*11);p.step+=p.motion*dt*10.4
 if(p.jump>0&&p.coyote>0&&canWalk&&!(s.phase==='field'&&wet(p.x,p.z)&&s.realm!==2)){
  p.jump=0;p.coyote=0;p.vy=8.62;sound(245,.2,'triangle',531,.071)
 }
 if(jump)land(p,dt,dx,fwd)
 else if(canWalk){
  let a=p.yaw,sp=(s.phase==='field'&&wet(p.x,p.z)?.54:1)*(down('ShiftLeft')&&!p.n?7.34:5.34)*dt
  let vx=(cos(a)*dx+sin(a)*fwd)*sp,vz=(sin(a)*dx-cos(a)*fwd)*sp
  if(s.phase==='duel'){
   p.x=clamp(p.x+vx,-8,8);p.z=clamp(p.z+vz,7,21)
  }else steer(p,vx,vz)
  let old=p.y;p.vy-=22*dt;p.y+=p.vy*dt
  let floor=0
  if(old>0&&s.phase==="field")for(let b of blocks)if(Math.abs(b.x-p.x)<b.w+.356&&Math.abs(b.z-p.z)<b.d+.356&&b.h<=old+.001)floor=Math.max(floor,b.h)
  if(p.y<=floor){p.y=floor;p.vy=0;p.coyote=.12}
 }
 p.prompt='';p.target=null
 if(s.phase==='field'){
  p.safe=shelters.some(u=>Math.abs(p.x-u.x)<1.81&&Math.abs(p.z-u.z)<1.81)
  p.friend=mobs.filter(a=>!enemy(a.id)&&dist(a,p)<3.05).sort((a,b)=>dist(p,a)-dist(p,b))[0]
  p.target=target(p,!!p.n)
  let key=p.n?'O':'E'
  if(p.safe){
   if(p.food&&p.thirst&&(p.heal-=dt)<=0){p.hp=Math.min(20,p.hp+1);p.heal=.61}
   p.prompt='Geschützt · '+key+'  Schlafen bis '+(s.night?'morgens':'abends')
  }else if(p.friend)p.prompt=key+'  '+(p.friend.id===14?p.friend.follow?'Katze hierlassen':'Katze streicheln':'Sprechen')
  p.node=s.nodes.find(a=>!s.quest.includes(a.code)&&dist(p,a)<2.28)
  let [gx,gz]=portals[s.realm]
  p.gate=hypot(gx-p.x,gz-p.z)<5.4
  if(p.gate)p.prompt=s.realm<regionFor(s.stage)?key+'  Nach '+names[s.realm+1]:s.win?'Alle Tore geöffnet':s.ready?key+'  Boss herausfordern':'Tor versiegelt · Karte öffnen'
  if(p.node)p.prompt=key+'  '+(s.stage===0?'Wildherz nehmen':'Zeichen '+p.node.code+' aktivieren')
  if(wet(p.x,p.z)){
   if(s.realm===2){
    p.prompt='Lava! Schnell ans Ufer!'
    if(p.y<.22)damage(p,3)
   }else{
    p.prompt='Schwimmen · Ufer in Sicht'
    if(p.motion>.15&&p.y<.1&&(!p.splash||p.splash<t)){p.splash=t+.15;effect(p.x,.17,p.z,0x9fe5ff,.14,.32,range(-1,1),2,range(-1,1))}
   }
  }
  if(!p.safe&&(p.n?down('Enter','NumpadEnter'):mouse||down('KeyQ')))fire(p)
 }else if(s.phase==='duel'||s.shooting&&!s.open){
  if((s.phase!=='duel'||s.timer>=1.6)&&(p.n?down('Enter','NumpadEnter'):mouse||down('KeyQ')))fire(p)
 }else if(s.open){
  p.prompt=p.n?'Enter · Schießen':'Klick oder Q · Schießen'
  if(p.n?down('Enter','NumpadEnter'):mouse||down('KeyQ'))fire(p)
 }else if(jump)p.prompt=p.n?'Pfeile · Umschalt rechts zum Springen':'W A S D · Leertaste zum Springen'
}


function btn(action,title,main=false,disabled=false){
 return '<button data-action="'+action+'" class="'+(main?'primary':'')+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
}
let ignoreLock=false
function free(){
 mouse=drag=false;keys.clear()
 if(document.pointerLockElement){ignoreLock=true;document.exitPointerLock()}
}
function show(m){
 menu=m;free();placeScreen(s,touch,menu);modal.hidden=false;box.className=['shop','bag'].includes(m)?'wide':''
 let title='',content='',close=true,foot=''
 if(m==='pause'){
  title='Sturmwacht – Baller die Zombies ab'
  content='<p>'+names[s.realm]+' · '+(s.night?'Nacht ':'Tag ')+s.day+' · '+s.total+' Monster besiegt · '+(players[0].vip?'VIP':'VIP ab 20 Monstern')+'</p><div class="buttons">'+
  btn('resume','Weiterspielen',true)+btn('fullscreen',screenTitle())+btn('map','Weltkarte · Schnellreise',false,s.phase!=='field')+btn('shop','Waffenladen · '+s.money+' Gold',false,s.phase!=='field')+
  btn('bag','Inventar & Upgrades · H',false,s.phase!=='field')+btn('duo',s.duo?'Alleine weiterspielen':'Zu zweit am Mac spielen',false,s.phase!=='field')+
  btn('help','Steuerung & Spielregeln')+
  btn('sound',silent?'Ton einschalten':'Ton ausschalten')+
  (s.phase!=='field'?btn('field','Zurück ins Dorf'):s.win?btn('replay','Bossjagd wiederholen'):btn('boss','Bosskampf · '+bosses[s.stage].name+' ('+s.kills+'/'+s.goal+')',false,!s.ready))+'</div>'
  content+='<button class="new" data-action="reset">Neu starten</button>'
  if(location.protocol!=='file:')foot='<a class="offline" href="Sturmwacht.zip" download="Sturmwacht.zip">Spiel herunterladen (.zip)</a>'
 }else if(m==='reset'){
  title='Neu starten?';close=false
  content='<p>Du beginnst wieder mit dem Revolver und 20 Herzen. Dein Gold, deine Waffen, der VIP-Rang und alle Bosserfolge in diesem Browser werden gelöscht.</p>'
  foot=btn('pause','Abbrechen')+btn('erase','Neues Spiel starten',true)
 }else if(m==='map'){
  title=names[s.realm]+' · Welt '+(s.realm+1)+' von 3';box.className='wide'
  let r=missions[s.stage],active=s.realm===regionFor(s.stage)
  content='<div class="worlds">'+names.map((a,i)=>btn('realm'+i,a+(i>regionFor(s.stage)?' · Boss '+(i*3):''),s.realm===i,i>regionFor(s.stage))).join('')+'</div>'+
   '<p><b class="gold">'+(s.win?'Freies Spiel':r[0])+'</b> '+(s.win?'Alle Tore sind offen.':active?r[1]+' '+(s.stage?'Nutze die Aktion direkt am Zeichen.':''):'Deine Aufgabe wartet in '+names[regionFor(s.stage)]+'.')+'</p>'+
   '<div class="map"><canvas id="atlas"></canvas><div class="ports">'+places.map(([name,x,z,ang,desc],i)=>btn('go'+i,(i+1)+' · '+name+'<small>'+desc+'</small>')).join('')+'</div></div><p>Türkis zeigt deinen Standort. Gelbe Buchstaben markieren offene Aufgaben. Die Zahlen sind Schnellreiseziele.</p>'
  foot=btn('pause','Menü')+btn('resume','Weiterspielen',true)
 }else if(m==='shop'||m==='bag'){
  const bag=m==='bag',next=s.levels.indexOf(0)
  title=(bag?'Inventar':'Waffenladen')+' · '+s.money+' Gold'
  let rows=guns.map((g,i)=>{
   let l=s.levels[i],price=l?upgradePrice(i):g.price,sel=players[0].gun===i
   if(bag&&!l)return ''
   let buy=btn('buy'+i,(l?'Upgrade · ':'Kaufen · ')+price+' Gold',s.money>=price,s.money<price)
   return '<div class="row '+((bag?sel:i===next)?'sel':'')+'"><canvas data-weapon="'+i+'"></canvas><div class="details"><h2>'+(i+1)+' · '+g.name+'</h2><small>'+g.info+'<br>'+Math.round(g.dmg*(1+.36*Math.max(0,l-1)))+' Schaden · '+g.mag+' Schuss'+(l?' · Stufe '+l+' / 3':'')+'</small></div>'+
    (l?btn('equip'+i,sel?'Aktiv':'Anlegen',false,sel):'')+
    (bag?l<3?buy:'<span class="gold">Max.</span>':l?'':i===next?buy:btn('locked','Erst '+guns[i-1].name,false,true))+'</div>'
  }).join('')
  content='<div class="line"><span>'+(bag?'Jedes Upgrade erhöht den Grundschaden um 36 %.':next<0?'Alle Waffen gesammelt!':'Als Nächstes · '+guns[next].name)+'</span>'+btn(bag?'shop':'bag',bag?'Zum Laden':'Upgrades · H')+'</div>'
  if(bag)content+=actives().map(p=>'<div class="line"><b>'+(s.duo?'Spieler '+(p.n+1):'Vorräte')+'</b>'+btn('eat'+p.n,'Burger essen · '+p.bag[0],false,p.food===10||!p.bag[0]||!p.hp)+btn('sip'+p.n,'Wasser trinken · '+p.bag[1],false,p.thirst===10||!p.bag[1]||!p.hp)+'</div>').join('')
  content+=rows
  foot=btn('help','Steuerung')+btn('resume','Weiterspielen',true)
 }else if(m==='help'||m==='duo'){
  title=m==='help'?'Steuerung':'Zu zweit am Mac'
  let rows=[['Laufen · Sprinten','W A S D · linke Umschalttaste'],['Umsehen','Maus oder I J K L'],['Schießen · Nachladen','Klick oder Q · R'],['Springen · Interagieren','Leertaste · E'],['Waffe · Laden · Pause','1 – 9 · B · P oder Esc'],['Inventar · Verbesserungen','H'],['Burger essen · Wasser trinken','G · T'],['Weltkarte und Schnellreise','M'],['Vollbild ein oder aus','V'],['Boss herausfordern','F nach erfüllter Aufgabe']]
  let duoRows=[['Laufen und drehen','Pfeiltasten'],['Feuern mit Zielhilfe','Enter'],['Springen · Interagieren','Rechte Umschalttaste · O'],['Waffe wechseln','Punkt (.)']]
  const lines=rs=>rs.map(r=>'<div class="line">'+r[0]+'<b>'+r[1]+'</b></div>').join('')
  if(m==='duo')content='<p>Ihr teilt euch eine Tastatur, die Münzen und alle gekauften Waffen. Beide starten mit 20 Herzen. Im Parcours genügt es, wenn eine Person das Herz erreicht.</p>'
  content+='<h2>Spieler 1</h2>'+lines(rows)+'<br><h2>Spieler 2 · rechte Bildhälfte</h2>'+lines(duoRows)
  if(touch&&m==='help')content='<p>Links bewegen, rechts wischen zum Zielen. Halte Feuer zum Schießen gedrückt. Tippe auf die Waffen unten, um sie zu wechseln. Die Taste Aktion erscheint in der Nähe von Tieren, Menschen und Zelten. Bei Rätseln tippst du direkt auf die Felder.</p>'+content; if(m==='help')content+='<p>Halte die Maustaste zum Schießen gedrückt. Ohne Mausfang kannst du mit gedrückter Taste ziehen oder die Tastatur nutzen. Rot auf der Karte bedeutet Gefahr. Türkise Punkte sind Verbündete.</p><p>Grüne Zelte mit weißem Kreuz bieten Schutz und Heilung. Gehe hinein und drücke E zum Schlafen. Streicheln lässt dir eine Katze folgen. Nachts jagen Werwölfe.</p><p>Verdiene Gold und werde mit 20 besiegten Monstern VIP. Dann bekommst du 25 % mehr Gold. Das Spiel speichert deine Ausrüstung und Bossaufgaben in diesem Browser.</p><p>Sammle Burger, Wasser und Verbandskästen ein. Sind beide Leisten voll, heilst du alle drei Sekunden ein Herz. Bei Hunger oder Durst verlierst du sofort und dann alle drei Sekunden ein Herz. Im Wasser bleiben Landgegner am Rand. Lava ist gefährlich.</p><p>Löse das Rätsel auf der Karte und besiege die angezeigte Zahl von Monstern. Triff im Kampf die goldene Raute. Bei blauem Schild ist der Boss geschützt. Meide rote Zonen und springe bei Druckwellen. Nach drei Phasen folgt der Sog. Überwinde den Parcours und zerstöre das Herz. Kerzen markieren Kontrollpunkte. Tentakel sind tödlich. Stacheln kosten ein Herz und geben Rückstoß 10. Beim Grauen Dreisturm kostet ein Einschlag 19 von 20 Herzen.</p>'
  foot=btn('pause','Menü')+btn(m==='duo'?'enable':'resume',m==='duo'?'Gemeinsam starten':'Weiterspielen',true)
 }else if(m==='ko'){
  close=false;title='K. O.'
  content='<p>'+(s.phase==='field'?'Deine Waffen und dein Gold sind sicher. Verstecke dich im grünen Zelt, um dich zu heilen.':'Deine Ausrüstung bleibt erhalten. Achte beim nächsten Versuch auf Warnungen und die verbleibende Zeit.')+'</p>'
  foot=(s.phase!=='field'?btn('field','Ins Dorf'):'')+btn('retry','Erneut versuchen',true)
 }else if(m==='victory'){
  close=false;title=s.win?'Die drei Welten sind gerettet!' :s.outside?'Boss besiegt!':'Herz zerstört!'
  content='<p class="gold">+'+s.prize+' Gold</p><p>'+(s.win?'Du hast den Grauen Dreisturm und alle neun anderen Bosse besiegt. Erkunde die Welten weiter oder starte die Bossjagd im Menü erneut.':'Der nächste Boss ist '+bosses[s.stage].name+'. Besiege '+s.goal+' Monster und löse die Aufgabe „'+missions[s.stage][0]+'“ in '+names[regionFor(s.stage)]+'.')+'</p>'
  foot=btn('field',s.realm===regionFor(s.stage)?'Weiter in '+names[s.realm]:'Tor öffnen · '+names[regionFor(s.stage)],true)
 }else if(m==='boss'){
  title=bosses[s.stage].name
  let boss=bosses[s.stage]
  content='<p class="gold">Boss '+(s.stage+1)+' / 10 · '+boss.damage+' Herzen Schaden pro Treffer</p><p>Durchbrich die drei Phasen. Schieße auf die goldene Raute, weiche roten Flächen aus und springe über Druckwellen. Bei blauem Schild ist der Boss kurz geschützt.</p><h2>'+patterns[s.stage].name+'</h2><p>'+patterns[s.stage].hint+'</p><p>Wenn die Rüstung bricht, wirst du eingesaugt. Überwinde den Sprungparcours'+(isPath(boss.mode)?'.':' und löse dann die Spezialprüfung.')+'</p><h2>'+boss.trial+'</h2><p>'+boss.hint+'</p><p>Weiche den tödlichen Tentakeln aus und schieße nach der Prüfung auf das Herz. Die Uhr darf vor der Lösung nicht ablaufen.</p>'
  foot=btn('resume','Später')+btn('challenge','Kampf starten',true)
 }
 box.innerHTML='<header><h1 id="heading">'+title+'</h1>'+(close?'<button class="close" aria-label="Schließen" data-action="resume">×</button>':'')+'</header>'+content+(foot?'<footer>'+foot+'</footer>':'')
 if(touch)box.querySelector('[data-action=duo]')?.remove()
 if(m==='map')atlas($('#atlas'),players[0],s)
 box.scrollTop=0;box.querySelectorAll('canvas[data-weapon]').forEach(can=>gunIcon(can,+can.dataset.weapon))
}
function upgradePrice(i){return Math.round((45+guns[i].price*.34)*s.levels[i])}
function shopBuy(i){
 let l=s.levels[i],price=l?upgradePrice(i):guns[i].price
 if(price>s.money||l>=3||(!l&&(menu!=='shop'||i!==s.levels.indexOf(0)))||l&&menu!=='bag')return
 s.money-=price;s.levels[i]++;if(!l)equip(i);sound(590,.22);sound(820,.27,'sine',1120,.1,.09);save();show(menu)
}
function lock(){
 if(touch||document.pointerLockElement||!canvas.requestPointerLock)return
 try{let r=canvas.requestPointerLock();r?.catch(()=>{})}catch{}
}
function resume(capture=true){
 menu='';modal.hidden=true;s.started=true;mouse=drag=false;keys.clear()
 if(capture)lock()
}
function consume(p,i){
 let key=i?'thirst':'food'
 if(s.phase!=='field'||!p.hp||!p.bag[i]||p[key]===10)return
 p.bag[i]--;p[key]=10;p[i?'drink':'meal']=0;sound(720,.28);msg(p,i?'Wasser getrunken':'Burger gegessen')
}
function action(a){
 if(a==='fullscreen'){toggleScreen();return}
 if((a==='shop'||a==='bag')&&s.phase!=='field'||a==='boss'&&!s.ready)return
 if(typeof a==='string'&&menu==='bag'&&/^(eat|sip)/.test(a)){consume(players[+a[3]],+a.startsWith('sip'));show('bag');return}
 if(typeof a==='string'&&menu==='map'&&a.startsWith('realm')){
  let i=+a[5]
  if(i>=0&&i<=regionFor(s.stage)){if(i!==s.realm)travel(i);show('map')}
  return
 }
 if(typeof a==='number'){equip(a);return}
 if(a==='erase'&&menu==='reset'){
  try{localStorage.removeItem(savedKey)}catch{}
  location.reload();return
 }
 if(a.startsWith('go')&&menu==='map'){
  let [name,x,z,yaw]=places[+a.slice(2)]
  actives().forEach(p=>{Object.assign(p,{x:x+p.n*1.35,z,y:0,yaw,pitch:name==='Nordfeste'?.144:.012,vy:0,inv:2.1,safe:false,friend:null,node:null,gate:false});msg(p,name,2)})
  resume();return
 }
 if(a==='resume')resume()
 else if(a==='sound'){silent=!silent;save();show('pause')}
 else if(a==='field'){returnField();resume()}
 else if(a==='retry'){let b=s.phase!=='field';returnField();if(b)challenge();resume()}
 else if(a==='duo'&&s.duo){s.duo=false;players[1].body.visible=false;if(players[0].hp<=0)resetPlayer(players[0]);resize();resume()}
 else if(a==='enable'){s.duo=true;resetPlayer(players[1]);let pos=openSpot(players[0].x,players[0].z,1.5,2.4);Object.assign(players[1],pos);players[1].yaw=players[0].yaw;resize();resume()}
 else if(a==='challenge'){challenge();resume()}
 else if(a==='replay'){s.win=false;s.stage=0;s.kills=0;s.goal=5;s.quest='';returnField();save();resume()}
 else if(a.startsWith('equip')){equip(+a.slice(-1));show(menu)}
 else if(a.startsWith('buy'))shopBuy(+a.slice(-1))
 else show(a)
}
box.addEventListener('click',e=>{let b=e.target.closest('button');if(b){unlockSound();action(b.dataset.action)}})
function look(x,y){
 if(s.phase==='course'&&(!s.shooting||s.open)||!s.started||menu)return
 let p=players[0];p.yaw+=clamp(x,-160,160)*.00235;p.pitch=clamp(p.pitch-y*.00235,-1.23,1.22)
}
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('mousedown',e=>{
 if(e.button!==0||menu)return
 unlockSound()
 let a=buttonAt(e.clientX,e.clientY)
 if(a!==undefined&&!document.pointerLockElement){action(a);return}
 let first=!s.started
 if(first)resume(false)
 if(!document.pointerLockElement){drag=true;lastX=e.clientX;lastY=e.clientY;lock()}
 if(!first){mouse=true;if(!players[0].safe)fire(players[0])}
})
window.addEventListener('mousemove',e=>{
 if(document.pointerLockElement)look(e.movementX,e.movementY)
 else if(drag){look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}
 else if(!menu)canvas.style.cursor=buttonAt(e.clientX,e.clientY)!==undefined||!s.started?'pointer':'crosshair'
})
window.addEventListener('mouseup',()=>{mouse=drag=false})
document.addEventListener('pointerlockchange',()=>{
 if(!document.pointerLockElement){
  if(ignoreLock)ignoreLock=false
  else if(!menu&&s.started)show('pause')
 }else{ignoreLock=false;canvas.style.cursor='none'}
})
window.addEventListener('blur',()=>{if(s.started&&!menu)show('pause')})
function cycleGun(p,delta=1){for(let j=1;j<=9;j++){let i=(p.gun+delta*j+9)%9;if(s.levels[i]){equip(i,p);break}}}
canvas.addEventListener('wheel',e=>{if(s.started&&!menu)cycleGun(players[0],Math.sign(e.deltaY))},{passive:true})
window.addEventListener('keydown',e=>{
 let k=e.code
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(k==='KeyV'){e.preventDefault();toggleScreen();return}
 if(k==='Tab')return
 if(menu){
  if(k==='KeyB'&&menu==='bag'||k==='KeyH'&&menu==='shop'){show(k==='KeyB'?'shop':'bag');return}
  if((['Escape','KeyP'].includes(k)||k==='KeyB'&&menu==='shop'||k==='KeyH'&&menu==='bag'||k==='KeyM'&&menu==='map')&&!['ko','victory'].includes(menu)){e.preventDefault();resume(k!=='Escape')}
  return
 }
 if(!['Space','ShiftLeft','ShiftRight','Escape','Enter','NumpadEnter','Period','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(k)&&!k.startsWith('Key')&&!k.startsWith('Digit'))return
 unlockSound();e.preventDefault()
 if(k==='Escape'||k==='KeyP'){show('pause');return}
 if(k==='KeyM'&&s.phase==='field'){show('map');return}
 if(k==='KeyB'&&s.phase==='field'){show('shop');return}
 if(k==='KeyH'&&s.phase==='field'){show('bag');return}
 if(k==='KeyG'||k==='KeyT')consume(players[0],+(k==='KeyT'))
 if(k==='KeyF'&&s.phase==='field'&&!s.win){show(s.ready?'boss':'map');return}
 if(!s.started)resume(false)
 keys.add(k)
 if(s.logic&&!s.open&&/^Digit[1-9]$/.test(k)){inputTask(s.trial,+k.at(-1));return}
 if(k==='Space')players[0].jump=.16
 if(k==='ShiftRight'&&s.duo)players[1].jump=.16
 if(k==='KeyE')interact(players[0])
 if(k==='KeyO'&&s.duo)interact(players[1])
 if(k==='KeyR')reload(players[0])
 if(k==='Period'&&s.duo)cycleGun(players[1])
 if(/^Digit[1-9]$/.test(k)){
  let i=+k.at(-1)-1
  if(s.levels[i]||s.phase==='field')equip(i)
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))


function simulate(dt){
 if(menu)return
 t+=dt
 if(s.started){
  for(let p of actives()){if(menu)return;stepPlayer(p,dt)}
  if(menu)return
  if(s.phase==='field'){
   updateAI(dt)
   if(menu)return
   supplies(s,t,dt,actives(),fx);puzzle(s,t,dt,actives(),fx)
   cycle+=dt;if(cycle>(s.night?144:258))sleep(false)
  }else if(s.phase==='duel')duel(dt)
  else{
   trialTick(s,t,dt);let m=course.heart
   m.scale.setScalar((.86+.14*s.heartHP/bosses[s.stage].hp)*(1+.065*sin(t*7)))
   m.rotation.y=sin(t*3)*.25
  }
  for(let i=effects.length-1;i>=0;i--){
   let f=effects[i]
   if((f.life-=dt)<=0){effects.splice(i,1);f.obj.removeFromParent();continue}
   f.dy-=dt*11;f.obj.position.x+=dt*f.dx;f.obj.position.y+=dt*f.dy;f.obj.position.z+=dt*f.dz
  }
 }else{
  mobs.forEach((v,i)=>{if(v.live)animateActor(v.body,1+t*1.6+i*.36,.22,v.id)})
 }
 if(s.phase!=='course'){
  if(s.phase==='field')regionMap.tick(t,s.night);regionMap.root.userData.gate.visible=!s.win&&s.realm===regionFor(s.stage);let a=bossModel.a
  sky.clouds.rotation.y=t*.0023;rotors.forEach(m=>m.rotation.z=.38+t*.198)
  if(s.phase==='duel'){
   bossPose()
  }else{
   a.position.set(-2.51+sin(t*.38)*1.35,11.27+sin(t*1.23)*.41,-14+sin(t*.4)*1.21)
   a.rotation.set(s.stage?.096:-.143,s.stage?.16:.391+sin(t*.57)*.079,-.087+sin(t*.83)*.06);a.scale.setScalar(.85)
  }
  fly(bossModel,t*.73)
 }
}
function drawPlayer(p,w,h){
 let cam=p.cam,wc=p.wc,k=p.gun,active=p.models[k],walk=p.motion,hand=p.n?1:0
 let bob=sin(p.step)*walk
 let jump=s.phase==='course'&&s.path&&!s.open
 let sc=s.phase==='course'?course.scene:scene
 for(let b of players){
  b.body.visible=(jump||p!==b)&&b.hp>0&&(s.duo||b.n===0)
  if(b.body.visible){
   b.body.position.set(b.x,b.y,b.z);b.body.rotation.y=pi-b.yaw;animateActor(b.body,b.step,b.motion,15)
  }
 }
 if(jump){
  cam.position.set(p.x*.75,p.y*.31+4.9,p.z+4.66)
  cam.rotation.set(-.534,0,p.thrown>0?p.throwDir*.16:0,'YXZ')
 }else{
  cam.position.set(p.x,1.68+p.y+Math.abs(bob)*.067-(s.phase==='field'&&s.realm!==2&&wet(p.x,p.z)&&p.y<.1?.81+.111*sin(3.21*t):0),p.z)
  if(p.thrown>0)cam.rotation.set(-.27,-p.yaw,p.throwDir*.54,'YXZ')
  else if(s.open)cam.lookAt(course.heart.position)
  else cam.rotation.set(p.pitch+p.recoil*.031,-p.yaw,.0036*bob,'YXZ')
 }
 sky.sky.position.copy(cam.position)
 renderer.setScissor(p.n*w,0,w,h);renderer.setViewport(p.n*w,0,w,h);renderer.clear()
 renderer.render(sc,cam)
 if(!jump&&(!s.logic||s.open)&&p.hp>0){
  p.models.forEach((a,i)=>a.visible=i===k)
  let re=p.recoil,rel=p.reload>0?sin(pi*clamp(p.reload/guns[k].reload,0,1)):0
  let factor=clamp(w/h/1.53,.61,1.16)
  active.position.set((.457+(k>=2?.053:0))*factor+.012*bob,-.408+sin(t*1.64)*.005+Math.abs(bob)*.012+.019*re-.157*rel,-.784+.063*re)
  active.rotation.set(.061+re*.26-.51*rel,.232*factor-.16*rel,-.076+rel*.6+.024*bob)
  if(active.spinner)active.spinner.rotation.z+=.123+.37*re
  p.flash.visible=re>.64;p.flash.position.copy(active.localToWorld(new T.Vector3(0,.05,-[.73,.85,.56,1.02,1.06,1.18,1.26,1.19,1.43][k])))
  renderer.clearDepth();renderer.render(p.wscene,wc)
 }
}
let lx=0,lz=0

const touchUI=controls({canvas,players,s,keys,begin:resume,look,action,paused:()=>!!menu,fire,interact,unlockSound,buttonAt,inputTask})
function draw(){
 if(s.phase!=='course'){
  let p=players[0]
  if(Math.hypot(p.x-lx,p.z-lz)>15){lx=p.x;lz=p.z;sky.sun.position.set(lx-30,58,lz+27);sky.sun.target.position.set(lx,0,lz);renderer.shadowMap.needsUpdate=true}
  for(let m of regionMap.chunks)m.visible=actives().some(q=>dist(q,m.geometry.boundingSphere.center)<80+m.geometry.boundingSphere.radius)
 }
 let n=s.duo?2:1,w=innerWidth/n,h=innerHeight
 renderer.setScissorTest(true)
 for(let p of actives())drawPlayer(p,w,h)
 renderer.setScissorTest(false)
 touchUI();placeScreen(s,touch,menu);drawUI(s,t)
}
let lastTime=0,slow=0,lastDraw=0
function frame(now){
 requestAnimationFrame(frame)
 if(menu||document.hidden){lastTime=now;return}
 if(!s.started&&now-lastDraw<58)return
 lastDraw=now
 let dt=lastTime?Math.min(.118,(now-lastTime)/1000):0
 lastTime=now
 if(s.started&&dt>.043)slow++;else slow=Math.max(slow-1,0)
 if(slow>35&&quality>.7){quality*=.807;resize();slow=0}
 while(dt>0){let f=Math.min(1/72,dt);simulate(f);dt-=f}
 draw()
}
Promise.all([document.fonts.load('17px title'),document.fonts.load('15px copy')]).catch(()=>{}).then(()=>{
 simulate(0);draw();$('#load').hidden=true;requestAnimationFrame(frame)
})

