import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow,clamp} from './art.js'
import {limit,river,water,bridges,breeze,valley} from './valley.js'
export {limit}
export const blocks=[],structures=[],trees=[],shelters=[],rotors=[],embers=[]
const wood=0x61342b,edge=0x402536,trim=0xa85832,stone=0x726277,light=0xffd490,black=0x27253c,iron=0x384359
function block(x,z,w,d,h=4){blocks.push({x,z,w:w*.5,d:d*.5,h})}
export function collide(x,z,r=.38,y=0){
 if(Math.max(Math.abs(x),Math.abs(z))>limit-r)return true
 return blocks.some(v=>Math.abs(x-v.x)<v.w+r&&Math.abs(z-v.z)<v.d+r&&y<v.h)
}
export function obstruction(x,y,z,dx,dy,dz,max=100){
 for(let v of blocks){
 let a=(v.x-v.w-x)/(dx||.00001),b=(v.x+v.w-x)/(dx||.00001),c=(v.z-v.d-z)/(dz||.00001),d=(v.z+v.d-z)/(dz||.00001),lo=Math.max(Math.min(a,b),Math.min(c,d),0),hi=Math.min(Math.max(a,b),Math.max(c,d),max)
 if(lo<=hi&&y+dy*(dy<0?hi:lo)<=v.h)max=lo
 }return max
}
export const path=(x,z)=>Math.min(Math.abs(z+80+sin(x*.14)),Math.abs(z-92+sin(x*.26)),Math.abs(x+79),Math.abs(x-68),Math.abs(x-sin((z-13)*.158)*1.3),Math.abs(z+7+sin(x*.132)*1.3),Math.abs(z-30+sin(x*.17)*1.5),Math.abs(x-32+sin(z*.15)*1.2),Math.abs(x+32+sin(z*.13)*2))
export function world(scene){
 let chunks=new Map()
 function get(x,z){let k=Math.floor(x/16)+':'+Math.floor(z/16);if(!chunks.has(k))chunks.set(k,new Builder());return chunks.get(k)}
 const grass=[0x88af46,0x96b94a,0x89ae42,0x80a445,0x7eaa4b],road=[0xd69555,0xe5a561,0xeab36b,0xe9aa61,0xe3a460]
 let ground=new Builder()
 ground.tile(0,-.05,0,320,320,0x699148)
 for(let x=-121;x<=121;x++)for(let z=-121;z<=121;z++){
  let outer=Math.max(Math.abs(x),Math.abs(z))>54
  let shore=water(x,z),g=get(x,z)
  if(shore< -1.12){g.tile(x,0,z,1.005,1.005,0x52afa4);continue}
  let p=path(x,z),dirt=p<range(2.1,3.15)||Math.hypot(x,z+7)<6
  g.tile(x,0,z,1.005,1.005,pick(shore<1.14?[0xe7bd74,0xffce8a]:dirt?road:grass));if(shore<1||outer&&rand()<.66)continue
  if(rand()<.43)g.tile(x+rand()*.7,.009+rand()*.005,z+rand()*.7,range(.12,.6),range(.09,.38),pick(dirt?[0xffc97e,0xce894c,0xfbc171]:[0xa6c956,0x769346]))
  if(dirt&&rand()<(p<1.6?.05:.3))g.box(x,.01,z,range(.25,.68),range(.04,.085),range(.2,.48),pick([0xcf9264,0xb87c57,0xffcb8b,0xa37e71]),0,range(-.22,.22))
  if(!dirt&&rand()<.34){
   let u=rand(),flower=u<.26,clr=pick([0xff4230,0xffdb29,0xfffaf0,0xff8549,0xc886ff])
   let b=get(x,z)
   for(let j=0;j<4;j++){
    let h=range(.12,.44),ax=x+range(-.32,.32),az=z+range(-.32,.32)
    b.box(ax,h/2,az,.072,h,.078,pick([0xa3ce3d,0x558224,0x628f39,0xb6cb2f]),0,0,range(-.32,.32))
    if(flower&&j%2===0){b.box(ax,h,az,.19,.16,.17,clr);b.box(ax,h+.068,az,.09,.08,.096,0xffde55)}
   }
  }
 }
 ground.mesh(scene,0,0,0,1)
 function pine(x,z,s=1,far=false){
  let b=get(x,z),h=s*range(6.6,9.3),dark=pick([0x183e44,0x164343,0x164044,0x284944]),mid=pick([0x246055,0x23614b,0x367556]),top=pick([0x459655,0x4e975e,0x378564])
  b.box(x,h*.27,z,s*.65,h*.54,s*.65,wood)
  for(let i=0;i<5;i++){
   let w=s*(3.75-i*.65),y=h*(.34+.14*i)
   b.box(x,y,z,w,h*.2,w,i>2?top:i>0?mid:dark)
   if(!far){
    b.box(x,y+.1*s,z,w*1.27,h*.125,w*.62,i>2?top:mid)
    b.box(x,y+.1*s,z,w*.62,h*.125,w*1.28,i>1?top:mid)
    for(let k=0;k<4;k++)b.box(x+range(-.42,.42)*w,y-h*.09,z+range(-.42,.42)*w,s*.6,s*.54,s*.56,i>1?mid:dark)
   }
  }
  if(!far){block(x,z,.68*s,.68*s,h)}
  if(Math.abs(x)<116&&Math.abs(z)<116)trees.push({x,z,s});
 }
 function oak(x,z,s=1,yellow=true){
  let b=get(x,z),orange=yellow?[0xd76215,0xf59416,0xffbd19,0xffcf33]:[0x4d8224,0x7eb82e,0x99ce36,0xc3de37]
  let box=(a,y,c,w,h,d,col)=>b.box(x+a*s,y*s,z+c*s,w*s,h*s,d*s,col)
  box(0,2.2,0,.91,4.4,.91,0x583028);box(.29,1,.04,.47,2,.97,0x763720)
  for(let j of [-1,1]){box(j*.7,2.94+j*.38,0,1.3,.52,.52,wood);box(j*1.26,3.56+j*.38,0,.5,1.42,.5,wood)}
  box(0,5.04,0,4.7,2.94,4.3,orange[0])
  for(let j=0;j<44;j++){
   let a=j*2.4,r=range(1.45,3.24),ax=cos(a)*r,az=sin(a)*r,y=range(4.5,6.6)-.48*(r-2)
   box(ax,y,az,range(.85,2.1),range(.83,2.35),range(.94,2.2),orange[y<5.2?Math.floor(rand()*2):pick([1,2,2,3])])
   if(j%3===0)box(ax*1.24,y-.65,az*1.23,.56,.63,.54,pick(orange))
  }
  box(0,7,0,3.2,1.4,3.3,orange[2]);block(x,z,1.02*s,1*s);trees.push({x,z,s,yellow})
  for(let j=0;j<42;j++)b.tile(x+range(-4,4)*s,range(.016,.03),z+range(-3,3)*s,range(.1,.34),range(.08,.27),pick(orange),rand()*pi)
 }
 function house(x,z,a,blue=false,s=1,mill=false){
  let g=group(scene,x,0,z);g.rotation.y=a;g.scale.setScalar(s)
  let roof=blue?[0x213958,0x305080,0x3e6490,0x4281a0]:[0x88342a,0xb23b21,0xe2581b,0xf1701e]
  batch(g,0,0,0,(b,t)=>{
   b(0,2.62,0,6,5.24,5.1,0xf4bf83);b(0,.45,0,6.3,.9,5.4,stone)
   for(let k=0;k<6;k++){
    b(0,5.2+k*.45,0,5.96-k*.96,.49,5,0xffcf87)
    for(let d of [-1,1]){
     let u=d*(3.3-k*.555)
     b(u,5.22+k*.5,0,1,.53,6.34,roof[0])
     for(let j=0;j<7;j++)b(u,5.46+k*.5,j*.91-2.73,.94,.33,.903,pick(roof.slice(1)))
     b(u,5.25+k*.5,3.19,.7,.56,.24,wood)
    }
   }
   b(0,8.14,0,.77,.44,6.6,roof[0]);b(-1.88,6.22,-.85,.89,3.53,.91,stone);b(-1.88,8,-.85,1.12,.34,1.13,edge)
   for(let j of [-1,1]){
    for(let k of [-1,1])b(j*2.96,2.65,k*2.49,.33,5.39,.36,wood)
    for(let h of [.88,2.96,5.04]){b(0,h,2.6*j,6.32,.21,.23,wood);b(3*j,h,0,.24,.21,5.32,wood)}
    for(let k of [-1,1]){
     b(j*3.04,2.94,k*.21,.22,4.29,.21,wood)
     b(j*3.09,2.1,k*1.38,.14,1.4,1.17,edge)
     b(j*3.18,2.1,k*1.38,.08,1.09,.9,0xffaf35)
     b(j*3.23,2.1,k*1.38,.1,.086,1,wood)
     b(j*3.23,2.1,k*1.38,.1,1.05,.08,wood)
    }
    b(j*1.09,2.55,2.62,.21,5.3,.24,wood)
    b(j*1.48,5.8,2.63,.18,2.25,.19,wood,0,0,-j*.84)
    for(let h of [1.95,4])window(j*1.92,h)
   }
   function window(u,v){
    b(u,v,2.61,1.28,1.45,.19,wood);b(u,v,2.72,.99,1.14,.08,0xffb636);b(u,v,2.8,.087,1.19,.12,wood);b(u,v,2.8,1.04,.092,.13,wood)
    b(u,v-.72,2.8,1.55,.14,.56,trim)
   }
   b(0,6.07,2.53,.97,1.36,.1,wood);b(0,6.07,2.62,.62,.97,.11,0xffab2a);b(0,6.07,2.72,.09,.98,.11,wood)
   b(0,1.26,2.64,1.82,2.52,.3,edge);b(0,1.19,2.82,1.42,2.38,.12,trim)
   for(let j of [.3,1.94])b(0,j,2.91,1.38,.17,.13,wood)
   b(.44,1.15,2.99,.18,.18,.22,0xffba39)
   b(0,.12,3,2.14,.24,.83,stone)
   for(let i=-3;i<=3;i++)b(i*.42,2.92,3,.415,.16,1.3,i%2?roof[2]:0xffefb9,.21)
  })
  if(mill){
   let rot=group(g,0,6,3.8);rotors.push(rot)
   batch(rot,0,0,0,b=>{
    for(let i=0;i<4;i++){let t=i*pi/2;b(-sin(t)*2.8,cos(t)*2.8,0,.21,5.6,.24,wood,0,0,t)
    for(let j=0;j<8;j++){let v=1.5+j*.51;b(-sin(t)*v+cos(t)*.67,cos(t)*v+sin(t)*.67,0,1.2,.46,.13,j===7?roof[2]:light,0,0,t)}
    }b(0,0,0,.78,.78,.86,wood)
   })
  }
  block(x,z,6.35*s,6.32*s,6.2*s);structures.push({x,z,s,blue})
 }
 function fence(x,z,n,along=false){
  let b=get(x,z),a=along?pi/2:0
  for(let j=0;j<=n;j++){
   let X=x+cos(a)*j*1.8,Z=z+sin(a)*j*1.8
   b.box(X,.62,Z,.27,1.24,.27,wood);b.box(X,1.23,Z,.31,.15,.31,trim)
   if(j<n)for(let h of [.4,.9])b.box(X+.9*cos(a),h,Z+.9*sin(a),1.81,.18,.15,0xae6034,0,-a)
  }
  block(x+n*.9*cos(a),z+n*.9*sin(a),cos(a)*n*1.8+.2,sin(a)*n*1.8+.2,1.18)
 }
 function lamp(x,z,d){
  let t=get(x,z);t.box(x,1.77,z,.27,3.54,.27,wood);t.box(x,.39,z,.48,.78,.49,stone);t.box(x+d*.53,3.32,z,1.79,.24,.27,trim);t.box(x+d*.42,2.94,z,.16,1.13,.14,wood,0,0,-d*.81)
  block(x,z,.37,.37)
  let u=x+d*1.08;t.box(u,2.86,z,.079,.83,.08,black)
  t.box(u,2.24,z,.48,.72,.48,black)
  for(let j of [-1,1]){t.box(u,2.24+j*.355,z,.62,.12,.62,iron);t.box(u,2.24+j*.28,z,.49,.06,.5,0xf79c22)}
  batch(scene,u,2.24,z,b=>{b(0,0,0,.335,.47,.5,0xffef72);b(0,0,0,.5,.47,.335,0xffcd46)},2)
  glow(scene,u,2.24,z,2.1)
 }
 function crate(x,z,y=0,s=1){
  let t=get(x,z);t.box(x,y+s*.5,z,s,s,s,0xa6542c)
  for(let j of [-1,1]){
   t.box(x+j*.435*s,y+s*.5,z,.15*s,s,1.05*s,0xe18b42)
   t.box(x,y+s*(.5+j*.426),z,s,.158*s,1.055*s,0xd58432)
   t.box(x,y+s*.5,z+j*.521*s,s*1.14,s*.14,s*.06,0xe99549,0,0,j*.78)
  }block(x,z,s,s,y+s)
 }
 function shelter(x,z,a){
  let g=group(scene,x,0,z);g.rotation.y=a
  batch(g,0,0,0,b=>{
   for(let j of [-1,1]){
    b(j*1.9,1.12,0,.24,2.24,4,0x1d6859)
    b(j*1.02,2.72,0,2.5,.28,4.6,0x329d75,0,0,-j*.48)
    b(j*1.02,2.73,2.34,2.5,.31,.13,0xffdc81,0,0,-j*.48)
    b(j*1.87,1.19,2,.23,2.38,.23,wood)
   }
   b(0,1.31,-2,3.86,2.62,.2,0x195352);b(0,2.72,2,1.23,1.23,.27,0xed433d);b(0,2.72,2.16,.85,.26,.12,0xfff9cd);b(0,2.72,2.16,.26,.84,.12,0xfff9cd)
   b(0,.03,0,3.7,.06,4,wood);b(0,.084,.2,2.5,.03,3,0xbd653c)
  })
  for(let j of [-1,1])block(x+j*1.93*cos(a),z-j*1.93*sin(a),.2+Math.abs(sin(a))*3.8,.2+Math.abs(cos(a))*3.8)
  block(x-2*sin(a),z-2*cos(a),.2+Math.abs(cos(a))*3.7,.2+Math.abs(sin(a))*3.7);shelters.push({x,z,a})
 }
 house(-9.84,2.4,.29);house(10,-1,-.28,true,1.03)
 house(-8.1,-15,pi/2,true);house(11.3,-17,0,false,1.25,true)
 house(-10.6,22,pi/2,true);house(11,21,-pi/2)
 house(-24,1,pi);house(23,0,pi,true);house(25,21,-pi/2,false,1.2,true);house(-22,23,pi);house(40,-18,-pi/2);house(-40,-17,pi/2,true);house(-23,-26,.0)
 house(17,39,pi,true);house(-10,39,pi);house(8,-42,0,true,1.2)
 shelter(6.7,11,-pi/2);shelter(-16,-11,0);shelter(-27,35,pi);shelter(33,-29,0);shelter(-41,12,pi/2);shelter(38,23,-pi/2);shelter(-7,-36,pi/2)
 lamp(-4.06,7.26,1);lamp(5.8,1,-1);lamp(-4.8,-11,1);lamp(5.4,24,-1);lamp(-4.5,26,1);lamp(29,-2,-1);lamp(-27,-2,1)
 fence(-9.95,7.87,3);fence(4.7,5.65,4);fence(-5,17,5,true);fence(6,-13,4);fence(-19,-1,6);fence(15,27,6);fence(6,29,4,true)
 crate(-4.9,8.89);crate(-5.98,8.89);crate(-5.55,9,1,.83);crate(5.04,4.94);crate(6.2,4.85);crate(5.9,4.83,1,.88)
 oak(-8.22,8.52,.88);oak(7.74,6.75,1.05);pine(12.5,6,1.38);pine(-6.9,-1,.87);pine(7.25,-5,.93);oak(-12,-5,1.28,false);oak(5,-15,.77);pine(-5,21);oak(8,26);oak(-7,28,1,false)
 for(let j of [-1,1]){
  let x=4.2*j,z=-23,t=get(x,z)
  t.box(x,2.62,z,1.32,5.24,1.3,wood);t.box(x,.84,z,1.7,1.68,1.7,stone);t.box(x,5.42,z,1.84,.5,1.8,trim)
  t.box(x,6.7,z,.14,3,.14,edge);t.box(x+.96,7.39,z,1.98,1.05,.14,0xe63531);t.box(x+.45,7.39,z,.22,.85,.18,0xffc027)
  t.box(x*.71,3.95,z,.4,3.45,.47,wood,0,0,-j*.78);block(x,z,1.7,1.7,5.7)
 }
 get(0,-23).box(0,4.94,-23,10,.64,1,trim)
 for(let j=0;j<440;j++){
  let x=range(-57,57),z=range(-57,57)
  if(water(x,z)<2||path(x,z)<4||collide(x,z,2.38)||Math.abs(x)<13&&Math.abs(z-1)<28)continue
  if(rand()<.18)oak(x,z,range(.84,1.34),rand()<.51);else pine(x,z,range(.72,1.49))
 }
 for(let j=0;j<310;j++){
  let x=range(-55,55),z=range(-55,55)
  if(water(x,z)<2||path(x,z)<3||collide(x,z,1.42)||Math.abs(x)<6&&Math.abs(z-11)<4)continue
  let t=get(x,z),s=range(.38,1.24);t.box(x,s*.31,z,1.4*s,s*.69,s,pick([0x776b79,0xa48980,0x807788]));t.box(x+s*.43,s*.24,z+.32*s,s,s*.49,s,0xafa099)
  block(x,z,1.52*s,s,s*.68)
 }
 valley(scene,{get,block,pine,oak,house,shelter,lamp,crate,collide,path})
 // Distant terraced mountain ridges and citadel
 for(let j=0;j<190;j++){
  let a=j*2.4,r=range(138,172)/Math.max(Math.abs(sin(a)),Math.abs(cos(a))),x=sin(a)*r,z=cos(a)*r,h=range(9,43),w=range(10,26)
  if(Math.abs(x)<23&&z<0)h*=.44
  let t=get(x,z)
  for(let l=0;l<7;l++){let f=1-l*.13
   t.box(x,l*h/7,z,w*f,h*.29,w*f,pick(l>5&&h>30?[0xfff6fb,0xd6e6fa]:[0x425582,0x506293,0x344874,0x4a608d]))
  }
 }
 for(let j=0;j<225;j++){let a=j*2.4,r=range(117,134)/Math.max(Math.abs(sin(a)),Math.abs(cos(a)));pine(sin(a)*r,cos(a)*r,range(1,2.3),true)}
 for(let j=-3;j<=3;j++){
  let x=j*5-3,z=-60+Math.abs(j)*1.5,t=get(x,z),h=21-Math.abs(j)*2-(j%2?5:0)
  block(x,z,6,6.12,h);t.box(x,h*.46,z,5.86,h*.97,6,0x626084)
  t.box(x,h,z,6.32,h*.12,6.42,0x454764)
  for(let i=0;i<7;i++)t.box(x,h*1.07+i*.86,z,7-i,.92,7-i,0x243b62)
  for(let u of [-1,1])t.box(x+u*1.26,h*.98,z+3.26,.62,1.69,.2,0xffbd52)
  t.box(x,h*1.07+6,z,.17,5,.17,wood);t.box(x+1.53,h*1.07+7.61,z,3.2,1.53,.16,0xff2112)
 }
 for(let b of chunks.values()){let m=b.mesh(scene);m.geometry.computeBoundingSphere();let p=m.geometry.boundingSphere.center;m.castShadow=true;breeze(m);if(Math.max(Math.abs(p.x),Math.abs(p.z))<122){m.userData.chunk=true}}
}
