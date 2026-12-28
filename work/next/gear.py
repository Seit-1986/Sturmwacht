def patch(file, pairs):
 s=open(file).read()
 for a,b in pairs:
  if a not in s: raise Exception(a)
  s=s.replace(a,b)
 open(file,'w').write(s)
patch('valley.js',[
 ('export const limit=116,river=x=>56','export let region=0\nexport const limit=116,river=x=>region?34+4*sin(x*.08):56'),
 ('export const water=(x,z)=>Math.min','export const water=(x,z)=>region?Math.min(Math.abs(z-river(x))-4,Math.hypot(x+38,z+31)-19,Math.hypot(x-37,z-42)-16):Math.min'),
 ('const wind=',"""const original=places.slice()
export function setRegion(n){
 region=n
 let dest=n===0?original:n===1?[
 ['Sonnenhof',0,14,0,'Tempel & Zelte'],['Jadeoase',-38,-9,0,'Fischerlager'],['Dünenpass',0,-82,0,'Nordtor'],['Pyramiden',67,-68,0,'Ruinen'],['Palmenufer',38,65,0,'Quellsee'],['Salzbrücke',-67,21,pi,'Karawanenweg']
 ]:[
 ['Obsidianhof',0,14,0,'Zuflucht'],['Feuersee',-38,-9,0,'Lavaküste'],['Sturmtor',0,-82,0,'Nordtor'],['Glutwacht',67,-68,0,'Wachturm'],['Roter Krater',38,65,0,'Aschesee'],['Kettenbrücke',-67,21,pi,'Lavastrom']
 ]
 places.splice(0,places.length,...dest)
 bridges.splice(0,bridges.length,...(n?[0,-67,67]:[0,68,-79]))
}
const wind=""")])
f='models.js'
s=open(f).read();a=s.index('export const guns=');b=s.index(' let',s.index('export function weapon',a)) if False else s.index(' const g=group(par)',a)
s=s[:a]+"""export const guns=[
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
"""+s[b:]
open(f,'w').write(s)
patch('models.js',[
 ('  if(i===0){',"""  if(i>=5){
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
  }else if(i===0){"""),
 ('b(.415,1.178,.62,.193,.187,.94,ink);b(.425,1.186,.875,.2,.19,.23,gold)','if(id===15){b(.415,1.178,.62,.193,.187,.94,ink);b(.425,1.186,.875,.2,.19,.23,gold)}'),
 ('(id===11?0:-1.24)','(id===15?-1.24:0)'), ('(id===11?0:id>10?-1.24:-1.281)','(id>=11&&id<=14?0:id>10?-1.24:-1.281)')])
patch('hud.js',[
 ("import {guns,bosses,kinds}","import {guns,bosses,kinds,styleIndex}"),
 ("function drawGun(k,x,y,s=1){","function drawGun(num,x,y,s=1){\n let k=styleIndex[num]"),
 (" if(k===0||k===1){",""" if(k>=5){
  const u=['#45ecff','#be86ff','#ff6323','#44ffb7'][k-5]
  B(5,8,26,9,b);B(8,13,9,13,r);B(4,4,22,6,l);B(6,7,21,5,u);B(22,5,6,11,q)
  if(k===5){B(27,5,11,7,m);B(30,4,5,9,u)}
  if(k===6){B(27,4,16,4,l);B(27,12,16,4,l);B(36,2,6,7,u);B(36,10,6,7,u)}
  if(k===7){B(24,7,23,6,m);B(39,5,10,11,o);B(17,12,14,10,u);B(21,12,3,10,q)}
  if(k===8){B(23,7,27,6,l);B(30,8,20,3,u);B(9,0,14,5,m)}
 }else if(k===0||k===1){""")])

