import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow,clamp} from './art.js'
import {wild,sculpt,wildBoss,enemy} from './wild.js'
const ink=0x191727,navy=0x353048,brown=0x673623,gold=0xffb629,ivory=0xffefb7,red=0xe93225,steel=0x547283,silver=0xadc2c8,bronze=0xab5e24
// Name, health, speed, damage, coin reward, size, skin, coat, eye
export const kinds=[
 ['Zombie',48,1.14,2,18,1,0x7bb840,0x7738a7,0xffd830],
 ['Nachtspinne',32,2.1,1,14,1,ink,navy,0xff1122],
 ['Mutanten-Zombie',118,.94,4,36,1.4,0x3eaa64,0x402466,0xff3810],
 ['Rissmutant',86,1.66,3,32,1.19,0x5638a1,0x218792,0x84fffc],
 ['Felswächter',162,.83,5,50,1.48,0x42517d,0x547799,0x80eaff],
 ['Sandgeist',57,1.79,2,25,1.05,0xef9f44,0xb64c2e,0x9dffff],
 ['Anomalie 306',87,1.45,3,38,1.12,0xc83536,0x621230,0xfff151],
 ['Anomalie 093',76,1.47,3,34,1.22,0xddfaff,0x38456d,0xff245e],
 ['Knacker',103,1.05,4,41,1.25,0xac6a32,0x8e3024,0xffb61c],
 ['Plünderer',65,1.41,2,29,1,0xe29b6d,0xa22332,0xffc749],
 ['Werwolf',119,2.34,4,58,1.31,0x646079,0x423243,0xff842f],
 ['Dorfbewohner',0,.86,0,0,.92,0xffb880,0x4ea2be,ink],
 ['Jäger',0,1.72,0,0,1,0xf29a60,0x2d699c,ink],
 ['VIP',0,1.8,0,0,1,0xe7a172,0xa44824,ink],
 ['Katze',0,1.08,0,0,1,0xf08a23,ivory,0x297849],
 ['Spieler',0,1,0,0,1,0xffb17e,0x34829a,ink]
]
kinds.push(...wild)
let prototypes=[]
export function actor(par,id){
 if(!prototypes[id])prototypes[id]=makeActor(id)
 let a=prototypes[id].clone()
 par.add(a)
 let torso=a.getObjectByName('body'),legs=a.children.filter(x=>x.name==='leg'),arms=torso.children.filter(x=>x.name==='arm')
 a.userData={torso,legs,arms};return a
}
function makeActor(id){
 let a=new T.Group(),body=group(a);body.name='body'
 let [,,,,,s,skin,coat,eye]=kinds[id];a.scale.setScalar(s)
 let npc=!enemy(id),wolf=id===10,helm=id===9||id===4||id===8,bulk=id===2||id===4||id===16
 shadow(a,0,0,id===1?2.75:id===14?1:1.9)
 if(id>16)sculpt(a,body,id)
 else if(id===1){
  batch(body,0,0,0,b=>{
   b(0,.69,-.38,1,.88,1.08,navy);b(0,.82,-.42,1.04,.36,.25,0x992349)
   b(0,.6,.35,.96,.71,.83,ink)
   for(let j of [-1,1]){b(j*.2,.265,.75,.115,.34,.14,ivory,.18);b(j*.235,.5,.75,.23,.17,.12,0x583548)}
  },1)
  for(let j=0;j<8;j++){
   let d=j%2?1:-1,z=(Math.floor(j/2)-1.5)*.49
   let leg=batch(a,d*.34,.57,z*.55,b=>{
    b(d*.48,.18,0,1.02,.16,.18,navy,0,0,.38*d);b(d*1.04,-.04,0,.176,1.06,.165,ink,0,0,.31*d);b(d*.89,.345,0,.25,.25,.25,0x89314d)
   },1)
   leg.rotation.y=-z*.79*d;leg.name='leg'
  }
  batch(body,0,0,0,b=>{for(let j of [-1,1]){b(j*.145,.632,.779,.198,.208,.04,eye);b(j*.342,.728,.779,.117,.125,.04,eye);b(j*.299,.857,.779,.067,.067,.04,0xff511c)}},2)
  glow(body,0,.72,.92,1.1,'#ff1111',.33)
 }else if(id===14){
  batch(body,0,0,0,b=>{
   b(0,.32,0,.34,.35,.71,skin);b(0,.54,.32,.49,.42,.41,skin)
   b(0,.45,.52,.32,.19,.09,ivory);b(0,.51,.58,.09,.062,.07,0xff7878)
   b(0,.38,.22,.38,.1,.33,red);b(.04,.54,-.48,.1,.54,.12,skin,.42);b(.03,.81,-.58,.11,.14,.12,ivory)
   for(let j of [-1,1]){b(.15*j,.77,.32,.14,.22,.13,skin);b(.13*j,.585,.54,.077,.095,.04,ink);b(.255*j,.445,.55,.2,.018,.02,ivory)}
  },1)
  for(let j=0;j<4;j++)batch(a,j%2?.1:-.1,.22,j<2?.23:-.23,b=>{b(0,-.09,0,.118,.24,.14,skin);b(0,-.19,0,.12,.08,.14,ivory)},1).name='leg'
 }else{
  let mask=wolf||id===9||id===8||id===4
  batch(body,0,0,0,b=>{
   b(0,.955,0,bulk?.94:.719,.78,.46,coat);b(0,.669,0,.747,.134,.49,brown);b(0,.68,.26,.18,.126,.055,gold)
   if(!npc){b(-.105,1.3,0,.32,.26,.51,skin);b(.094,1.22,.24,.14,.22,.048,skin);b(.22,.96,.236,.13,.11,.06,0x341e41)}
   b(0,1.735,.04,.852,.792,.752,skin);b(0,1.433,.09,.68,.246,.735,skin)
   for(let j of [-1,1]){
    b(.441*j,1.643,.05,.11,.225,.155,skin)
    b(.207*j,1.743,.433,npc?.113:.259,npc?.151:.207,.05,ink)
    b(.203*j,1.856,.46,.31,.073,.06,npc?brown:0x302336,0,0,j*(npc?.07:.2))
    if(!npc)b(.4*j,1.52,.23,.12,.07,.29,coat)
    if(wolf){b(.321*j,2.148,.09,.21,.37,.242,navy,0,0,-.26*j);b(.467*j,1.548,.09,.157,.37,.52,skin,0,0,.3*j)}
    if(bulk||id===3||id===6){b(.42*j,2.081,0,.193,.47,.23,coat,0,0,j*.63);b(.58*j,2.32,0,.134,.31,.153,id===3?0x77ffee:ivory)}
   }
   if(!npc){
    b(-.017,1.485,.479,.48,.138,.047,ink);b(.11,1.501,.512,.083,.086,.051,ivory);b(-.133,1.515,.516,.101,.084,.048,ivory)
    b(-.142,1.96,.417,.093,.162,.026,coat);b(-.26,1.998,.417,.11,.064,.024,coat)
    if(wolf){b(0,1.593,.518,.42,.23,.29,0xbcad9f);b(0,1.656,.653,.23,.122,.095,ink)}
    if(!mask){b(.025,2.113,.011,.881,.128,.767,0x333039);b(.322,2.029,.365,.202,.171,.12,0x362b3b);b(-.406,2.044,.02,.101,.193,.73,0x332832)}
    if(id===6||id===7){b(0,1.81,.458,.19,.195,.09,ink);b(0,1.81,.51,.09,.09,.03,eye)}
    if(helm){b(0,2.087,.034,.98,.343,.9,coat);b(0,1.959,.044,1,.084,.92,navy);b(0,1.589,.486,.841,.16,.1,navy)}
   }else{
    b(0,2.028,.051,.907,.26,.811,brown);b(0,1.498,.454,.187,.043,.039,brown)
    b(0,1.339,.02,.9,.154,.66,id===11?ivory:0xff6929);b(.2,1.17,.258,.22,.26,.088,red)
    if(id===11){b(0,2.156,.027,1.25,.148,1.18,0xe99131);b(0,2.31,.02,.79,.216,.83,gold)}
    else{b(0,2.15,0,.897,.31,.89,coat);b(0,2.05,.482,.89,.165,.135,ink);b(0,2.08,.56,.69,.09,.04,0x74e1f4)
     if(id===15){b(.415,1.178,.62,.193,.187,.94,ink);b(.425,1.186,.875,.2,.19,.23,gold)}}
    if(id===13){b(0,2.298,0,.92,.19,.93,gold);for(let j=-1;j<2;j++)b(j*.37,2.49,.38,.167,.26,.16,gold)}
   }
  },1)
  for(let j of [-1,1]){
   let arm=batch(body,(bulk?.599:.51)*j,1.236,0,b=>{
    b(0,-.398,0,.255,.73,.291,skin);b(0,-.134,0,.339,.377,.362,coat)
    b(0,-.755,0,.304,.283,.316,skin);b(0,-.562,0,.316,.101,.327,npc?brown:coat)
    if(bulk)b(0,0,0,.415,.265,.446,steel)
    if(id===8||id===9)b(0,-.855,0,.379,.542,.38,steel)
   },1)
   arm.rotation.x=npc?(id===15?-1.24:0):-1.4;arm.name='arm'
   batch(a,j*.201,.581,0,b=>{b(0,-.25,0,.341,.51,.404,navy);b(0,-.468,.05,.38,.24,.52,ink);b(0,-.357,.021,.362,.105,.48,brown)},1).name='leg'
   if(!npc)batch(body,0,0,0,b=>{b(.204*j,1.732,.464,.154,.088,.024,eye,0,0,.19*j);b(.211*j,1.743,.48,.044,.072,.017,ivory)},2)
  }
 }
 return a
}
export function animateActor(a,t,speed,id){
 let {torso,legs,arms}=a.userData
 let v=sin(t),lift=.027+Math.abs(v)*speed*.073
 if(id===17||id===24){let u=Math.abs(v);torso.scale.set(1+.156*(1-u),.69+.38*u,1+.156*(1-u));lift+=u*.49}
 if(id===22){lift+=Math.abs(v)*.52;torso.rotation.x=v*.4}
 if(id===23)lift+=Math.abs(v)*.163
 torso.position.y=lift;torso.rotation.z=.034*v
 legs.forEach((g,i)=>{g.rotation.x=v*(i%2?1:-1)*(i%4>1?-1:1)*(.12+speed*.49)})
 arms.forEach((g,i)=>g.rotation.x=(id>=11&&id<=14?0:id>10?-1.24:-1.281)+(i?1:-1)*.177*v)
}

export const bosses=[
 {name:'Glutdrache',form:0,damage:5,hp:360,len:7,color:0xdf3158,mode:'fire',trial:'Glutpfad',hint:'Springe über Lava und Stacheln. Bei einem roten Querbalken gleich abspringen, bevor die Tentakel zuschlägt.'},
 {name:'Rosalia',mob:21,damage:6,hp:455,len:4,color:0xd43b86,mode:'echo',trial:'Königinnenruf',hint:'Merke dir die blinkenden Zahlen und tippe sie in der gleichen Reihenfolge ein. Drei Runden werden immer länger.'},
 {name:'Leerenfürst',form:1,damage:7,hp:540,len:4,color:0x5c31ca,mode:'lights',trial:'Sternenschloss',hint:'Schalte alle neun Sterne an. Jede Zahl dreht auch die direkten Nachbarn um. Die Diagonalen bleiben gleich.'},
 {name:'Flutkiefer',mob:22,damage:8,hp:670,len:4,color:0x166d8f,mode:'fish',trial:'Schwarmjagd',hint:'Triff zwölf leuchtende Beißfische, bevor sie dich erreichen. Schone die friedlichen Fische mit weißen Augen.'},
 {name:'Schleimbaron',mob:17,damage:8,hp:750,len:9,color:0x569424,mode:'color',trial:'Farbsprünge',hint:'Lande immer auf der Hälfte mit dem gleichen Symbol wie oben im Bild. Grün hat einen Punkt, Gold zwei.'},
 {name:'Käpt’n Schnabel',mob:23,damage:9,hp:840,len:4,color:0xa37513,mode:'ducks',trial:'Entenparade',hint:'Schieße die Enten in aufsteigender Zahlenfolge ab. Schließe drei Schwärme vor Ablauf der Zeit ab.'},
 {name:'Urwurzel',mob:18,damage:10,hp:910,len:11,color:0x387040,mode:'wood',trial:'Wackelwald',hint:'Springe ohne lange Pausen. Die schmalen Holzinseln brechen kurz nach der Landung weg.'},
 {name:'Sturmkoloss',form:2,damage:12,hp:1080,len:5,color:0xb21944,mode:'sum',trial:'Sturmrechnung',hint:'Finde jeweils drei Zahlen, deren Summe das Ziel ergibt. Drücke die Nummern der Felder. Vier Aufgaben, eine Uhr.'},
 {name:'Der Titan',mob:16,damage:15,hp:1240,len:4,color:0x853c42,mode:'horde',trial:'Letztes Gefecht',hint:'Wehre drei Wellen ab. Die Zombies brauchen mehrere Treffer. Lass sie nicht bis an den Rand deiner Plattform kommen.'},
 {name:'Grauer Dreisturm',form:3,damage:19,hp:1580,len:14,color:0x676875,mode:'final',trial:'Auge des Sturms',hint:'Überquere die wandernden Inseln. Weiche Stacheln und tödlichen Tentakeln aus. Zum Schluss wartet das stärkste Herz.'}
]
export function bossFigure(scene,id){
 if(bosses[id].mob)return wildBoss(scene,bosses[id].mob)
 const bossColor=bosses[id].color
 id=bosses[id].form
 let a=group(scene),wings=[],tails=[]
 const purple=0x42224e,plum=0x632653,fire=0xff5922
 if(!id){
  batch(a,0,0,0,b=>{
   b(0,0,0,2.1,2.1,4.16,purple);b(0,-.8,.4,1.58,.65,3.8,0xbc473d)
   for(let j=0;j<6;j++){
    b(0,.27+j*.178,1.6+j*.61,1.55,1.62-j*.088,.9,j%2?purple:plum)
    b(0,-.4+j*.211,1.6+j*.61,1.02,.52,.9,0xff9834)
   }
   for(let j=-4;j<=5;j++)b(0,1.16+Math.max(0,j)*.158,j*.67,.427,.84,.42,fire,-.39)
   b(0,1.41,5,2.44,1.86,2.4,purple);b(0,1.05,6.32,1.94,.97,1.61,plum);b(0,.515,6.19,1.46,.21,1.61,ink)
   for(let d of [-1,1]){
    b(.679*d,2.31,4.35,.41,.42,2.71,0xffbc47,.58,-.32*d)
    b(.785*d,1.79,5.84,.49,.42,1.03,ink,0,0,d*.21)
    b(.611*d,.466,6.75,.202,.43,.224,ivory)
    b(.584*d,1.51,6.94,.297,.22,.33,ink)
    b(d*1.04,-.78,-1.23,.56,1.6,.68,plum,.83)
    b(d*1.04,-1.41,-1.48,.46,.5,1.35,ink)
    b(d*1.09,-.72,1.23,.42,1.36,.51,plum,.27)
   }
  },1)
  for(let d of [-1,1]){
   batch(a,0,0,0,b=>{b(.88*d,1.89,6.314,.535,.319,.31,0xffcd39);b(d*1.24,1.87,5.863,.14,.239,.741,0xff9a18)},2)
   let w=group(a,d*.8,.56,.4);wings.push(w)
   batch(w,0,0,0,b=>{
    for(let j=0;j<19;j++){
     let x=j*.53,y=(j<11?j*.38:4.18-(j-11)*.227),m=j<11?j*.137:1.51-(j-11)*.376,l=(j<5?4.6-.24*j:j<10?5.4-(j-5)*.24:j<15?5.85-(j-10)*.51:4.22-(j-15)*1.13)
     b(d*x,y,m,.65,.61,.52,purple)
     b(d*x,y-.15,m-l/2,.539,.45,l,j%5===0?plum:j>11?0xf35624:0xea2852)
     b(d*x,y-.218,m-l,.62,.48,.33,purple)
     if(j===11||j===18)b(d*x,y+.26,m+.16,.32,.88,.4,gold,-.53)
    }
   },1)
  }
  for(let j=0;j<12;j++){
   let f=1.46-j*.097
   tails.push(batch(a,0,0,-1.76-j*.74,b=>{b(0,0,0,f,f,1.13,purple);b(0,f*.6,0,.33,.68,.39,fire,-.53)},1))
  }
 }else{
  const c=bossColor,dark=id===3?0x353544:ink,lit=id===3?0xff3d22:id===1?0x1afafa:0xff9c16
  batch(a,0,0,0,b=>{
   for(let j=0;j<8;j++)b(0,-j*.84,0,6-j*.66,1.5,6-j*.66,j%2?c:dark,0,j*.611)
   for(let j=0;j<26;j++){let t=j*2.4,r=range(3,5);b(cos(t)*r,range(-1.3,1.2),sin(t)*r,2.4,2.3,2.7,j%2?c:dark,.25,t,.19)}
  },1)
  for(let j=1-id;j<=id-1;j+=id===3?2:1){
   if(id===2&&j===0)continue
   let g=group(a,j*(id===2?2.36:2.55),2.29-Math.abs(j)*.65,j===0?5.01:3.47);g.rotation.y=.214*j
   batch(g,0,0,0,b=>{
    b(0,0,0,4.25,4,3.75,dark);b(0,.74,.34,4.77,2.94,3.56,c);b(0,-1.22,1.78,3.93,1.23,1.29,c)
    for(let d of [-1,1]){
     b(d*1.94,2.43,.44,.74,2.38,.79,dark,0,0,-d*.557)
     b(d*1.26,.51,2.21,2.26,1.06,.54,ink,0,0,d*.23)
     b(d*1.93,-.62,2.23,.81,1.66,.52,dark)
     b(d*.84,-.81,2.48,.38,.84,.45,ivory)
    }
    b(0,-.79,2.34,2.72,.63,.24,ink)
   },1)
   batch(g,0,0,0,b=>{for(let d of [-1,1])b(d*1.21,.38,2.51,1.43,.36,.19,lit,0,0,d*.23)},2)
   glow(g,0,.23,2.81,4,'#ff473b')
  }
  for(let j=0;j<15;j++)tails.push(batch(a,0,0,0,b=>b(0,0,0,1.26,1.26,1.26,c,.46,j,.88),1))
 }
 return {id,a,wings,tails}
}
export function fly(m,t){
 m.wings.forEach((g,i)=>g.rotation.z=(i?1:-1)*(.168*sin(t*2.19)+.01))
 m.tails.forEach((g,i)=>{
  if(!m.id){g.position.x=sin(t*1.84-i*.31)*i*.14;g.position.y=-sin(i*.28)*.96;g.rotation.y=.26*sin(t*1.84-i*.31)}
  else{let v=t+i*2.399,r=3.08+cos(i)*2.1;g.position.set(sin(v)*r,-6+i*.42,cos(v)*r);g.rotation.x=v}
 })
}

export const guns=[
 {name:'Revolver',price:0,mag:6,dmg:27,delay:.34,reload:1.04,info:'Gezielte Einzelschüsse'},
 {name:'Frostpistole',price:75,mag:10,dmg:32,delay:.29,reload:1.1,info:'Verlangsamt Gegner für 2 Sekunden'},
 {name:'Sturmpistole',price:115,mag:15,dmg:25,delay:.17,reload:1.19,info:'Schnelles Dauerfeuer'},
 {name:'Schrotflinte',price:185,mag:5,dmg:106,delay:.56,reload:1.29,info:'Streuschaden auf kurze Distanz'},
 {name:'Blitzwerfer',price:260,mag:12,dmg:64,delay:.34,reload:1.26,info:'Blitze springen auf zwei weitere Ziele'},
 {name:'Flammenwerfer',price:360,mag:66,dmg:17,delay:.077,reload:1.38,info:'Feuerkegel mit Nachbrennen'},
 {name:'Plasmalanze',price:465,mag:8,dmg:139,delay:.52,reload:1.38,info:'Durchschlägt Gegner in einer Linie'},
 {name:'Minigun',price:590,mag:80,dmg:23,delay:.075,reload:1.68,info:'Höchste Feuerrate'},
 {name:'Raketenwerfer',price:790,mag:4,dmg:284,delay:.62,reload:1.8,info:'Explosion mit großer Reichweite'}
]
export const styleIndex=[0,5,1,2,6,7,8,3,4]
export function weapon(par,k){
 let i=styleIndex[k]
 const g=group(par),metal=0x465167,blue=0x253049,hi=0x889eb3,leather=0x834528,coal=0x191e31
 batch(g,0,0,0,b=>{
  // Gauntlet, thumb and grip
  b(.025,-.31,.16,.194,.186,.42,0x263855,.45,-.08)
  b(.011,-.277,.102,.235,.213,.093,leather,.4)
  b(.009,-.254,.067,.24,.221,.036,gold,.4)
  b(0,-.214,.018,.162,.183,.16,0x483047,.12)
  b(.022,-.135,.069,.176,.169,.141,0x985032,-.24)
  b(-.024,-.115,-.018,.17,.177,.155,0x512835,.15)
  for(let k=0;k<3;k++)b(-.049,-.112-k*.049,-.054,.151,.046,.09,leather)
  b(-.091,-.08,.029,.087,.081,.198,0xbe6938,.32)
  b(-.089,-.087,.053,.092,.084,.032,0x633535,.32)
  b(0,-.105,.019,.117,.248,.123,coal,-.36)
  b(0,-.09,.053,.122,.18,.12,brown,-.36)
  b(0,-.046,-.091,.12,.064,.378,coal)
  b(0,-.019,-.123,.133,.029,.407,bronze)
  b(0,.01,-.081,.148,.094,.291,metal)
  if(i>=5){
   const col=[0x48e9ff,0xa471fc,0xf84a13,0x24ffad][i-5]
   const len=[.54,.79,.99,1.19][i-5],w=i===5?.15:.235
   b(0,.044,-len*.44,w,.169,len,blue);b(0,.114,-len*.42,w+.01,.081,len*.89,metal)
   for(let j of [-1,1]){
    b(j*w*.49,.068,-len*.4,.043,.07,len*.61,col)
    if(i===6||i===8){b(.103*j,.1,-len*.8,.069,.077,.72,hi);b(.103*j,.11,-len*.95,.091,.092,.218,col)}
    if(i===7){
     b(.176*j,.014,-.31,.119,.243,.612,red);b(.176*j,.014,-.31,.135,.258,.081,bronze)
     b(.176*j,.014,-.09,.135,.258,.05,coal)
    }
   }
   for(let j=0;j<4;j++)b(0,.073,-.1-j*.07,w+.027,.212,.031,coal)
   if(i===5){b(0,.126,-.17,.094,.084,.173,col);b(0,.175,-.484,.034,.057,.063,coal)}
   if(i===6)for(let j of [-1,1])b(j*.158,.083,-.603,.078,.152,.27,col,0,j*.22)
   if(i===7)for(let j=0;j<4;j++)b(0,.071,-.8-j*.087,.286,.245,.054,j%2?coal:bronze)
   if(i===8){b(0,.183,-.47,.112,.127,.38,coal);b(0,.193,-.263,.08,.096,.041,col)}
  }else if(i===0){
   b(0,.035,-.446,.11,.119,.406,blue)
   b(0,.075,-.453,.103,.057,.408,hi)
   b(0,.1,-.402,.076,.026,.55,metal)
   b(0,.133,-.593,.028,.054,.058,coal)
   b(0,.126,-.573,.017,.024,.021,gold)
   b(0,.044,-.636,.124,.143,.047,bronze);b(0,.064,-.632,.13,.109,.04,gold)
   b(0,.044,-.543,.111,.134,.021,gold)
   b(0,.008,-.383,.13,.159,.033,bronze)
   b(0,.101,-.129,.136,.04,.418,blue)
   b(0,.126,-.122,.101,.017,.439,gold)
   b(0,.14,-.122,.067,.014,.438,metal)
   for(let j of [-1,1]){b(j*.052,.147,.036,.047,.061,.084,blue);b(j*.053,.145,.081,.019,.026,.012,ivory)}
   b(0,.053,.083,.061,.136,.066,coal);b(0,.095,.113,.066,.059,.098,metal,.27)
   b(0,.109,.167,.08,.048,.045,gold,.27)
   for(let j=0;j<12;j++){
    let t=j*pi/6
    function ring(r,w,h,z,l,c){b(cos(t)*r,sin(t)*r,z,h,w,l,c,0,0,t)}
    ring(.099,.062,.025,-.141,.249,j%2?metal:blue);ring(.104,.063,.029,-.021,.028,bronze);ring(.108,.065,.024,-.04,.026,gold)
    ring(.11,.062,.021,-.245,.027,gold)
    if(j%2){ring(.112,.034,.008,-.135,.13,coal);ring(.115,.021,.006,-.109,.063,hi)}
    ring(.075,.054,.05,-.005,.014,coal)
    if(j%2)ring(.071,.032,.032,.003,.01,gold)
   }
  }else if(i===1){
   b(0,.057,-.188,.164,.139,.55,blue);b(0,.097,-.191,.175,.064,.57,hi);b(0,.127,-.19,.11,.043,.55,metal)
   for(let j=0;j<6;j++)b(0,.087,.041-j*.037,.182,.075,.014,coal)
   b(0,.081,-.379,.18,.082,.042,0x17cedf);b(0,.146,.039,.159,.043,.044,coal);b(0,.165,-.411,.033,.036,.041,coal)
  }else if(i===2){
   b(0,-.034,-.131,.175,.201,.566,leather,-.108);b(0,.038,-.213,.209,.182,.312,metal)
   for(let j of [-1,1])b(j*.062,.086,-.656,.121,.121,.654,blue)
   for(let z of [-.954,-.55,-.33,-.123])b(0,.081,z,.256,.139,.035,gold)
   b(0,.042,-.729,.065,.232,.124,metal);b(0,.148,-.811,.031,.062,.034,red)
  }else{
   b(0,.023,-.24,.343,.315,.518,blue);b(0,.18,-.279,.13,.12,.437,metal)
   for(let j of [-1,1])b(j*.19,.053,-.29,.047,.153,.456,i===3?bronze:0x42774a)
   for(let z of [-.09,-.27,-.418])b(0,.05,z,.419,.298,.05,i===3?gold:0x9dab5e)
   b(0,.217,-.082,.139,.102,.171,ink);b(0,.222,.008,.083,.034,.021,0x5bffab)
   if(i===4){b(0,.06,-.781,.387,.354,.672,0x3e744d);b(0,.066,-1.052,.441,.405,.159,coal);b(0,.06,-.91,.413,.382,.073,gold);b(0,.06,-1.235,.243,.243,.262,red)}
  }
 },1)
 if(i===3)g.spinner=batch(g,0,.071,-.761,b=>{
  for(let j=0;j<8;j++){let v=j*pi/4;b(sin(v)*.141,cos(v)*.141,0,.088,.088,.763,metal,0,0,-v)
   for(let z of [-.259,.182])b(sin(v)*.188,cos(v)*.188,z,.165,.053,.104,blue,0,0,-v)}
 },1)
 return g
}
