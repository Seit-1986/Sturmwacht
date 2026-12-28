from pathlib import Path
src=Path('game.js')
s=src.read_text()
def sub(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+t+s[j:]
def rep(a,b):
 global s
 if a not in s:raise Exception(a)
 s=s.replace(a,b)
rep('world(scene)',"""import {regionFor,names,activate} from './regions.js'
import {spot,supplies,missions,puzzle,ready,configureField} from './outdoors.js'
import {isPath} from './trials.js'
let regionMap""")
rep('buildMap()','')
rep('levels:[1,0,0,0,0]','levels:[1,0,0,0,0,0,0,0,0],quest:""')
rep('v.levels.length===5&&','[5,9].includes(v.levels.length)&&')
rep('silent=!!v.silent;',"""if(s.levels.length===5){
   let old=s.levels
   s.levels=[old[0],0,old[1],old[2],0,0,0,old[3],old[4]]
   let high=s.levels.reduce((j,o,i)=>o?i:j,0)
   for(let j=0;j<high;j++)s.levels[j]||=1
  }
  s.quest=typeof v.quest==='string'?v.quest:''
  if(s.stage===4&&s.quest.length<4)s.quest=''
  silent=!!v.silent;""")
rep('s.goal=8+s.stage*2','s.goal=5+s.stage')
rep('s.kills=Math.min(s.goal,s.kills)',"""s.kills=Math.min(s.goal,s.kills)
s.realm=regionFor(s.stage)
regionMap=activate(scene,s.realm);buildMap()
configureField(s,scene)
const fx={damage,msg,sound,announce,jingle,save}""")
rep('day,night,cat:','day,night,quest:s.quest,cat:')
rep('let p={n,x:n?', 'let p={food:10,thirst:10,meal:0,drink:0,regen:0,starve:0,bag:[1,1],n,x:n?')
rep('!s.win&&i===s.stage','!s.win&&s.realm===regionFor(s.stage)&&i===s.stage')
sub('function openSpot','const nightStars',Path('population.txt').read_text())
rep('n?1:0;sky.clouds','n?1:[0,.08,.56][s.realm];sky.clouds')
rep('n?0x463464:0xffcec5','n?0x463464:[0xffcec5,0xffcf84,0x842f45][s.realm]')
rep('n?0x90adff:0xffe2a8','n?0x90adff:[0xffe2a8,0xffd393,0xff8566][s.realm]')
rep('a.live=s.night;a.hp=kinds[10][1];a.respawn=0','a.live=false;a.hp=kinds[10][1];a.respawn=0')
rep('if(a.live)Object.assign(a,openSpot(players[0].x,players[0].z,7,18))','if(s.night)a.home={x:players[0].x,z:players[0].z-14}')
rep('p.gun!==4','p.gun!==8')
sub('  if(a.id===17)for','  burst(a.x,.87','')
rep('s.total++;s.kills=Math.min(s.goal,s.kills+1)','s.total++;if(s.realm===regionFor(s.stage))s.kills=Math.min(s.goal,s.kills+1);s.ready=ready(s)')
rep('else if(s.kills===s.goal&&!s.win)announce','else if(s.ready)announce')
rep("sound(k===4?99:189,.195,'sawtooth',32,.122);sound(94,k===4?.65:.21", "sound([189,514,223,105,753,116,384,167,99][k],.195,'sawtooth',32,.122);sound(94,k===8?.65:.21")
sub('  beam(p.x+x*.8',' }\n if(!p.ammo',"""  let color=[0xffdf83,0x46ffff,0xffdf83,0xffecb2,0xce7aff,0xff7221,0x64ffbc,0xffc936,0xff742a][k]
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
""")
sub('function updateAI','function interact',Path('behavior.txt').read_text())
sub(" if(s.phase==='duel'&&p.hp>0&&s.timer<=", " if(p.safe){if(!document", """ if(!p.hp||s.phase!=='field')return
 if(p.node){puzzle(s,t,0,actives(),fx,p.node);p.node=null;return}
""")
rep('Ich gebe dir Feuerschutz!','Sieh auf der Karte nach den goldenen Zeichen!')
rep("p.thrown=0;p.body.rotation.z=0","""p.thrown=0;p.body.rotation.z=0;p.node=null;p.danger=false
 if(!p.hp&&!duel)Object.assign(p,{food:10,thirst:10,drink:0,meal:0,starve:0})""")
rep('function enterCourse(){',"""function enterCourse(pre=!isPath(bosses[s.stage].mode)){
 cleanTrial(s);s.pre=pre""")
rep('course=courses[s.stage]??=buildCourse(s.stage)',"course=courses[s.stage+(pre?10:0)]??=buildCourse(s.stage,pre)")
rep("if(i===course.platforms.length-1){openHeart();return}","if(i===course.platforms.length-1){if(s.pre)enterCourse(false);else openHeart();return}")
sub('function returnField()', 'function victory()',"""function travel(id){
 clearHazards()
 if(id!==s.realm){
  s.realm=id;regionMap=activate(scene,id);buildMap();seedMobs()
 }
 regionMap.root.visible=true;lighting();renderer.shadowMap.needsUpdate=true
 configureField(s,scene);changeBoss()
 for(let p of players)Object.assign(p,{x:p.n?1.5:0,z:14,y:0,yaw:0,pitch:.072,vy:0,inv:2,safe:false,node:null,friend:null})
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
""")
rep('s.stage++;s.kills=0;s.goal=5+s.stage','s.stage++;s.quest="";s.kills=0;s.goal=5+s.stage')
rep("s.phase==='field'&&wet(p.x,p.z)?.45:1","s.phase==='field'&&wet(p.x,p.z)?.54:1")
sub('  steer(p,(cos(a)','  let old=p.y',"""  let vx=(cos(a)*dx+sin(a)*fwd)*sp,vz=(sin(a)*dx-cos(a)*fwd)*sp
  if(s.phase==='duel'){
   p.x=clamp(p.x+vx,-8,8);p.z=clamp(p.z+vz,7,21)
  }else steer(p,vx,vz)
""")
rep('if(old>0)for(let b','if(old>0&&s.phase==="field")for(let b')
rep("  if(!p.prompt&&wet(p.x,p.z))p.prompt='Im Wasser · Schwimmen'", """  p.node=s.nodes.find(a=>!s.quest.includes(a.code)&&dist(p,a)<2.28)
  if(p.node)p.prompt=key+'  '+(s.stage===0?'Wildherz nehmen':'Zeichen '+p.node.code+' aktivieren')
  if(wet(p.x,p.z)){
   if(s.realm===2){
    p.prompt='Lava! Schnell ans Ufer!'
    if(p.y<.22)damage(p,3)
   }else{
    p.prompt='Schwimmen · Ufer in Sicht'
    if(p.motion>.15&&p.y<.1&&(!p.splash||p.splash<t)){p.splash=t+.15;effect(p.x,.17,p.z,0x9fe5ff,.14,.32,range(-1,1),2,range(-1,1))}
   }
  }""")
sub("  if(s.phase==='duel'&&p.hp>0&&s.timer<=","  if((s.phase!=='duel'",'')
rep("   updateAI(dt);cycle+=dt;","""   updateAI(dt)
   if(menu)return
   supplies(s,t,dt,actives(),fx);puzzle(s,t,dt,actives(),fx)
   cycle+=dt;""")
rep("valleyTime(t,s.night);let a", "if(s.phase==='field')regionMap.tick(t,s.night);let a")
rep("s.phase==='field'&&wet(p.x,p.z)?.63:0","s.phase==='field'&&s.realm!==2&&wet(p.x,p.z)&&p.y<.1?.81+.111*sin(3.21*t):0")
rep('[.73,.56,1.02,1.19,1.43]', '[.73,.85,.56,1.02,1.06,1.18,1.26,1.19,1.43]')
rep('const landscape=scene.children.filter(g=>g.userData.chunk)','')
rep('for(let m of landscape)','for(let m of regionMap.chunks)')
rep('j<=5;j++){let i=(p.gun+delta*j+5)%5','j<=9;j++){let i=(p.gun+delta*j+9)%9')
rep('Digit[1-5]', 'Digit[1-9]')
src.write_text(s)
src=Path('course.js')
s=src.read_text().replace('function buildCourse(k)','function buildCourse(k,pre=false)').replace('b=bosses[k],sun=',"b=pre?{...bosses[k],mode:'fire',len:5+Math.floor(k/2)}:bosses[k],sun=").replace('5.64:4.39','5.44:3.85').replace('d=mid?3.51','d=mid?3.26')
src.write_text(s)
src=Path('trials.js')
s=src.read_text().replace('mode=b.mode',"mode=s.pre?'fire':b.mode").replace("if(v.mode==='final'&&i%3)","if((v.mode==='final'||s.pre&&i%2===0)&&i%3)")
src.write_text(s)

