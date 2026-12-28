import {T,pi,tau,cos,sin,range,rand,group,batch,glow,shadow} from './art.js'
import {wet} from './valley.js'
import {collide,shelters,blocks} from './world.js'
import {regionFor,names} from './regions.js'
export const missions=[
 ['Drei Wildherzen','Sammle die drei schwebenden Herzen auf dem Weg nach Norden.',[[2.1,2],[-3,-7],[1,-19]]],
 ['Rosenbau','Ziehe die drei Hebel beim Ameisenbau in der Reihenfolge B, A, C.',[[60,83],[71,70],[89,76]],'BAC'],
 ['Mondlicht','Finde die zwei Mondsiegel am See. Sie reagieren nur nachts. Schlaf im grünen Zelt.',[[-13,78],[-55,80]]],
 ['Quellsteine','Aktiviere die drei Steine der Oase von Westen nach Osten.',[[-34,-10],[-17,-36],[-59,-23]],'CAB'],
 ['Sonnenlauf','Aktiviere alle vier Feuer innerhalb von 40 Sekunden. Die Zeit läuft ab dem ersten Feuer.',[[0,0],[22,0],[36,-22],[5,-34]]],
 ['Pyramiden','Löse den Zahlencode der vier Hebel. Ziehe zuerst die ungeraden in aufsteigender, dann die geraden in absteigender Folge. A = 1, B = 2, C = 3, D = 4.',[[54,-50],[76,-55],[89,-77],[62,-89]],'ACDB'],
 ['Aschewache','Aktiviere den Altar und bleib 18 Sekunden in seinem goldenen Schutzkreis.',[[0,-23]]],
 ['Glutbrücken','Aktiviere die Brückenfeuer von Ost nach West.',[[-67,21],[0,21],[67,20]],'CBA'],
 ['Sternsplitter','Finde die vier Splitter in den vier Himmelsrichtungen.',[[0,82],[84,0],[0,-68],[-81,0]]],
 ['Das letzte Siegel','Berühre die fünf Siegel wie einen Stern. Starte bei A, überspringe dann im Uhrzeigersinn immer ein Siegel.',[[0,-64],[25,-46],[16,-17],[-16,-17],[-25,-46]],'ACEBD']
]
const hypot=Math.hypot
export function spot(x,z,r=.74){
 for(let i=0;i<320;i++){
  let a=i*2.4,d=Math.sqrt(i)*.78,X=x+cos(a)*d,Z=z+sin(a)*d
  if(!collide(X,Z,r)&&!wet(X,Z)&&!shelters.some(o=>hypot(o.x-X,o.z-Z)<2.6))return {x:X,z:Z}
 }
 return {x:0,z:13}
}
const assets={}
function prop(root,x,z,id){
 if(!assets[id])assets[id]=batch(new T.Group(),0,0,0,b=>{
  let gold=0xffc241
  if(id===0){
   b(0,0,0,.61,.12,.48,0x732f24);b(0,-.12,0,.62,.11,.5,0xe68c2c);b(0,.084,0,.68,.066,.53,0x83d22b);b(0,.135,0,.62,.064,.47,0xe7371a)
   b(0,.216,0,.6,.134,.49,0xffaf39);b(0,.292,0,.48,.06,.36,0xffda73)
   for(let j=0;j<4;j++)b(j*.105-.15,.33,.06*sin(j*9),.041,.02,.045,0xfff5ab)
  }else if(id===1){
   b(0,0,0,.32,.6,.3,0x40b5ff);b(0,.33,0,.19,.12,.2,0xa8efff);b(0,.43,0,.21,.11,.21,0x1261bd);b(0,-.04,0,.34,.19,.32,0xc3f9ff);b(-.11,.04,.16,.037,.39,.02,0xffffff)
  }else if(id===2){
   b(0,0,0,.68,.5,.38,0xf5ebda);b(0,.28,0,.27,.12,.16,0x495267);b(0,0,0,.12,.37,.408,0xff263c);b(0,0,0,.37,.12,.41,0xff263c)
  }else if(id===3){
   ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,i)=>[...row].forEach((v,j)=>{if(+v)b((j-3)*.153,(2.5-i)*.153,0,.155,.155,.32,i===1&&j===1?0xffd0ad:i>3?0xb5193b:0xff2542)}))
  }else{
   b(0,-.62,0,.87,.55,.87,0x594260);b(0,-.37,0,.96,.13,.96,gold)
   if(id===4){b(0,-.04,0,.13,.85,.16,0x844635,0,0,-.52);b(.21,.36,0,.35,.27,.31,0xff4326)}
   else {b(0,.21,0,.58,.58,.47,gold,0,0,pi/4);b(0,.21,0,.31,.31,.54,0x48fff9,0,0,pi/4)}
  }
 },1)
 let obj=assets[id].clone();root.add(obj);obj.position.set(x,id<3?.56:1,z)
 shadow(root,x,z,.95)
 if(id>=3)glow(obj,0,.05,0,2,id===3?'#ff3652':'#ffb242',.47)
 return obj
}
export function ready(s){
 return !s.win&&s.realm===regionFor(s.stage)&&s.kills>=s.goal&&s.quest.length===missions[s.stage][2].length
}
export function configureField(s,scene){
 s.field?.removeFromParent()
 s.field=group(scene);s.nodes=[];s.items=[];s.counter=0;s.ready=ready(s)
 if(s.realm===regionFor(s.stage)&&!s.win){
  let r=missions[s.stage]
  r[2].forEach(([x,z],i)=>{
   let a=spot(x,z),id=s.stage===0?3:r[3]?4:5
   a.code='ABCDE'[i];a.obj=prop(s.field,a.x,a.z,id)
   a.obj.visible=!s.quest.includes(a.code)
   s.nodes.push(a)
   if(s.stage===6){
    if(!assets.circle){
     assets.circle=new T.Mesh(new T.RingGeometry(5.85,6,64),new T.MeshBasicMaterial({color:0xffc647,side:T.DoubleSide}));assets.circle.rotation.x=-pi/2
    }
    let ring=assets.circle.clone();s.field.add(ring);ring.position.set(a.x,.08,a.z)
   }
  })
 }
 function item(x,z,id){
  let a=spot(x,z)
  if(hypot(a.x,a.z-14)<4||[...s.items,...s.nodes].some(o=>hypot(o.x-a.x,o.z-a.z)<2.2))return
  s.items.push({...a,id,obj:prop(s.field,a.x,a.z,id),wait:0})
 }
 ;[[-2,5,0],[3,-5,1],[-2,-14,2],[0,26,2],[3,34,0],[-13,-7,1],[12,-7,0]].forEach(v=>item(...v))
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(Math.abs(i)+Math.abs(j)>1)item(20*i+range(-6,6),20*j+range(-6,6),((i+j*2)%3+3)%3)
}
export function supplies(s,t,dt,players,fx){
 let {damage,msg,sound}=fx
 for(let a of s.items){
  if(a.wait>0){a.wait-=dt;continue}
  let d=Math.min(...players.map(p=>hypot(p.x-a.x,p.z-a.z)))
  a.obj.visible=d<44
  if(!a.obj.visible)continue
  a.obj.rotation.y=t*1.3+a.z;a.obj.position.y=.56+.07*sin(t*3+a.x)
  if(d<1.38)for(let p of players){
   if(!p.hp||hypot(p.x-a.x,p.z-a.z)>1.38||p.y>1.3)continue
   if(a.id===2){
    if(p.hp===20)continue
    p.hp++;msg(p,'Verbandkasten · +1 Herz')
   }else{
    let key=a.id?'thirst':'food',title=a.id?'Wasser':'Burger'
    if(p[key]<10){p[key]=10;p[a.id?'drink':'meal']=0;msg(p,title+' · voll')}
    else if(p.bag[a.id]<5){p.bag[a.id]++;msg(p,title+' im Inventar')}
    else continue
   }
   a.wait=50;a.obj.visible=false;sound(660,.21,'sine',940);break
  }
 }
 for(let p of players){
  if(!p.hp)continue
  p.meal+=dt*(1+.23*p.motion);p.drink+=dt*(1+.27*p.motion)
  if(p.meal>=15){p.meal=0;p.food=Math.max(0,p.food-1)}
  if(p.drink>=(s.realm===1?9.5:12)){p.drink=0;p.thirst=Math.max(0,p.thirst-1)}
  if(!p.food||!p.thirst){
   if((p.starve-=dt)<=0){p.starve=3;damage(p,1,true);msg(p,!p.food?'Hunger! Iss einen Burger.':'Durst! Trink Wasser.')}
  }else p.starve=0
  if(p.thirst===10&&p.food===10&&p.hp<20&&p.hp>0){
   if((p.regen+=dt)>=3){p.regen=0;p.hp++}
  }else p.regen=0
 }
}
export function puzzle(s,t,dt,team,fx,node){
 const r=missions[s.stage],k=s.stage
 if(s.win||s.realm!==regionFor(k))return
 let changed=false
 if(s.counter>0){
  s.counter-=dt
  if(k===6&&team.every(p=>!p.hp||hypot(p.x-s.nodes[0].x,p.z-s.nodes[0].z)>6)){
   s.counter=0;fx.announce('Kreis verlassen · Altar erneut aktivieren')
  }else if(s.counter<=0){
   s.quest=k===6?'A':'';changed=true
   if(k===4)fx.announce('Zeit abgelaufen · Noch einmal!')
  }
 }
 for(let a of s.nodes){
  a.obj.visible=!s.quest.includes(a.code);a.obj.rotation.y=t*1.54
  a.obj.position.y=1+.1*sin(t*3+a.x)
  if(k===0&&a.obj.visible&&team.some(p=>p.hp&&hypot(p.x-a.x,p.z-a.z)<1.55))node=a
 }
 if(node&&!s.quest.includes(node.code)){
  if(k===2&&!s.night){fx.announce('Das Siegel leuchtet nur nachts.');return}
  if(k===6){if(!s.counter)s.counter=18;return}
  if(r[3]&&r[3][s.quest.length]!==node.code){
   s.quest='';fx.sound(190,.42,'triangle',64);fx.announce('Falsche Folge · Von vorn!')
  }else{
   s.quest+=node.code;node.obj.visible=false
   if(k===4&&!s.counter)s.counter=40
   fx.sound(478,.28,'triangle',950);fx.announce(r[0]+' · '+s.quest.length+' / '+r[2].length,1.4)
  }
  changed=true
 }
 if(changed){
  if(s.quest.length===r[2].length){s.counter=0;fx.jingle()}
  s.ready=ready(s)
  if(s.ready)fx.announce('Tor geöffnet · Boss herausfordern!',3)
  fx.save()
 }
}

