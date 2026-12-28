import {T,pi,tau,cos,sin,group,batch,glow,pick,range} from './art.js'
export const patterns=[
 ['Feueratem','Lauf seitwärts aus der Feuerbahn. Nach den Feuerkugeln kommt die Flügelwelle.',0xff6929,['lane','bomb','wave']],
 ['Königinnenstich','Verlasse das Fadenkreuz diagonal. Der nächste Stich trifft deine neue Position.',0xff4c9f,['cross','sting','lane']],
 ['Schwarzes Loch','Lauf gegen den Sog an. Rette dich in die Mitte der Ringe oder ganz nach außen.',0xba79ff,['pull','ring','wave']],
 ['Flutstrom','Spring über den ersten Brecher und wechsle dann die Seite. Vorsicht vor der zweiten Welle!',0x32e2ff,['wave','half','double']],
 ['Säureregen','Bleib in Bewegung. Säurepfützen bleiben nach dem Einschlag gefährlich.',0x96ed39,['pool','bomb','cross']],
 ['Breitseite','Die Salven wechseln zwischen Längs- und Querbahnen. Nutze die Lücken.',0xffd041,['rows','columns','sting']],
 ['Dornenwall','Lauf aus dem Wurzelring. Spring nach den Dornenbahnen über das Beben.',0x46ffc5,['ring','columns','wave']],
 ['Gewitterauge','Weiche den drei Blitzen aus und sprinte gegen den Wind, bevor der Boden aufbricht.',0x907fff,['storm','pull','cross']],
 ['Felsbrecher','Wechsle die Arenahälfte und springe bei beiden Bodenstößen.',0xff9348,['half','double','rows']],
 ['Dreifaches Unwetter','Drei Köpfe greifen gemeinsam an. Wechsle zwischen diagonaler Flucht, Sprüngen und Gegensteuern.',0xc6deff,['triple','double','pull','storm']]
].map(([name,hint,tint,moves])=>({name,hint,tint,moves}))
export function arena(scene){
 const root=group(scene),ore=0x493956,dark=0x2a233e,trim=0xa85838,shine=group(root),halo=group(shine,0,6,-14)
 const lit=new T.MeshBasicMaterial({color:0xff6a26}),orb=new T.MeshBasicMaterial({color:0xff6a26,transparent:true,opacity:.44,depthWrite:false})
 function ring(par,x,y,z,r,w,horiz=false){
  let m=new T.Mesh(new T.RingGeometry(r-w,r,96),lit);par.add(m);m.position.set(x,y,z);if(horiz)m.rotation.x=-pi/2
 }
 for(let r of [7.6,8.3,10.25])ring(halo,0,0,0,r,r===7.6?.19:.075)
 for(let r of [5.4,8.46,8.68,11.31])ring(shine,0,.045,14,r,.07,true)
 batch(root,0,0,0,b=>{
  b(0,-1.7,-8,135,.4,124,0x561836)
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   let x=i*2,z=14+j*2
   if(Math.hypot(i,j)>6.33)continue
   b(x,-.38,z,1.97,.76,1.97,pick([0x4c3e55,0x514259,0x57465a,0x40344b]))
   b(x+.8,.012,z+.8,.1,.03,.1,0xe19a62)
  }
  for(let i=0;i<50;i++){
   let a=tau*i/50,h=range(3,27),r=range(41,58)
   b(sin(a)*r,h/2-3,6+cos(a)*r,8,h,7,pick([dark,ore,0x3c2b50]),0,a,-.17)
  }
  for(let d of [-1,1]){
   for(let j=0;j<7;j++){
    let z=-22+7.3*j,x=d*(j<2?16:12.3),n=j%2?7:10
    for(let i=0;i<n;i++){
     b(x,i*1.52-1,z,2.4,1.51,2.4,i%2?dark:ore)
     b(x-d*.83,i*1.52-1,z+1.23,.23,1.51,.24,trim)
    }
    for(let i of [1,n-2,n])b(x,i*1.52-1,z,3.14,.55,3.14,trim)
    b(x,n*1.52-.36,z,2.6,.64,2.6,dark)
    if(j&&j<5)for(let k=0;k<12;k++)b(x,12.7-2.6*sin(pi*k/12),z-.61*k,.26,.33,.74,0x1e1b31,-.76*cos(pi*k/12))
   }
  }
 },1)
 const glyph=batch(halo,0,0,.11,b=>{
  for(let j=0;j<36;j++){
   let a=tau*j/36,x=sin(a)*9.21,y=cos(a)*9.21
   b(x,y,0,.46,.46,.24,0xffffff,0,0,.785-a)
   if(!(j%3))b(x,y,0,.11,1.63,.19,0xffffff,0,0,-a)
  }
 },2)
 glyph.material=lit
 const stripes=batch(shine,0,0,0,b=>{
  for(let i=-22;i<22;i++)for(let j=-14;j<=10;j++){
   if(Math.hypot(i*2,j*2-14)<11)continue
   b(i*2,-1.47,j*2,range(.31,1.97),.05,range(.15,1.82),0xffffff)
  }
  for(let d of [-1,1]){
   for(let j=0;j<7;j++){
    let z=-22+7.3*j,x=d*(j<2?16:12.3),n=j%2?7:10
    b(x,1.52*n+.77,z,1.35,1.35,1.35,0xffffff,0,.54,.79)
    b(x,5,z+1.22,.75,.75,.24,0xffffff,0,0,.785)
    b(x,5,z+1.22,.13,4,.22,0xffffff)
    glow(root,x,n*1.52+.71,z,6,'#ffb075',.51)
   }
   b(d*8,.04,14,.08,.08,14,0xffffff)
   b(0,.04,14+d*7,16,.08,.08,0xffffff)
  }
 },2);stripes.material=lit
 let motes=[]
 let spark=new T.BoxGeometry(.091,.11,.09)
 for(let j=0;j<76;j++){
  let m=new T.Mesh(spark,j%3?lit:orb);m.position.set(range(-18,18),range(-1,15),range(-16,14));root.add(m);motes.push(m)
 }
 root.visible=false
 return {root,start(k){
  root.visible=true;lit.color.set(patterns[k].tint);orb.color.copy(lit.color)
 },tick(t,dt,s){
  halo.rotation.z=t*(.068+.038*(2-s.phaseLimit));halo.scale.setScalar(1+sin(t*2)*.028)
  for(let [i,m] of motes.entries()){
   m.rotation.z=t+i;m.position.y+=dt*(1.22+(i%7)*.34)
   if(m.position.y>15)m.position.y=-1
  }
  lit.color.set(patterns[s.stage].tint).multiplyScalar(.89+.11*sin(t*4))
 }}
}
