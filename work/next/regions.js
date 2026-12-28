import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,glow,canvasTex} from './art.js'
import {blocks,structures,trees,shelters,rotors,collide,world} from './world.js'
import {places,bridges,wet,water,river,setRegion,valleyTime} from './valley.js'
import {pondLife} from './wild.js'
export const names=['Falkental','Dünenmeer','Aschenkessel']
export const regionFor=k=>k<3?0:k<6?1:2
const regions=[],lists=[blocks,structures,trees,shelters,rotors]
export const portals=[[0,-49],[0,-96],[0,-96]]
const sand=[0xefba71,0xf3bd76,0xe8a95c,0xedb569],ash=[0x55435b,0x59465c,0x4c3f56,0x58475d]
export function route(x,z){
 return Math.min(Math.abs(x),Math.abs(z),Math.abs(Math.abs(x)-67),Math.abs(Math.abs(z)-67),Math.abs(Math.hypot(x,z)-36))
}
function newMap(parent,n){
 const hot=n===2,light=hot?0xff8222:0x62ffff,stone=hot?0x372c43:0xb86c3b,edge=hot?0x70607f:0xf9cb81,metal=hot?0xb54526:0xdf9221
 const blocksAt=(x,z,w,d,h=4)=>blocks.push({x,z,w:w*.5,d:d*.5,h})
 const chunks=new Map(),swimmers=[]
 const cell=(x,z)=>{
  let k=Math.floor(x/24)+':'+Math.floor(z/24)
  if(!chunks.has(k))chunks.set(k,new Builder())
  return chunks.get(k)
 }
 for(let x=-121;x<=121;x+=2)for(let z=-121;z<=121;z+=2){
  let b=cell(x,z),d=water(x,z),road=route(x,z)<2.57
  let color=d<1.6?(hot?0x9c4337:0xffdd97):road?(hot?0x97756d:0xcd8d52):pick(hot?ash:sand)
  b.tile(x,0,z,2.01,2.01,color)
  if(d<1.6)continue
  if(rand()<.57)b.tile(x,.012,z,range(.2,1.12),range(.16,.57),pick(hot?[0x7d5860,0x442f48]:[0xffcf82,0xdb994c]),range(-.16,.16))
  if(rand()<.087&&!road)b.box(x,.13,z,range(.14,.43),.27,.41,edge,.24,rand())
 }
 let waterPlane=new T.Mesh(new T.PlaneGeometry(242,242),new T.ShaderMaterial({
  uniforms:{time:{value:0},heat:{value:hot?1:0}},
  vertexShader:'varying vec3 loc;void main(){loc=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(loc,1.);}',
  fragmentShader:`varying vec3 loc; uniform float time;uniform float heat;
  void main(){vec2 p=loc.xz;float d=min(abs(p.y-34.-sin(.08*p.x)*4.)-4.,min(length(p-vec2(-38.,-31.))-19.,length(p-vec2(37.,42.))-16.));
  if(d>0.)discard;
  float c=.4*sin(p.x*1.6+p.y*1.8+time*2.)+.46*cos(p.y*4.+p.x+time)+.25*sin(p.y*2.+time);
  vec3 cold=mix(vec3(.03,.46,.61),vec3(.39,.91,.89),c*.19+exp(.23*d))+smoothstep(.88,1.1,c)*.32;
  vec3 hot=mix(vec3(.7,.058,.052),vec3(1.,.79,.112),smoothstep(-.86,.97,c)+exp(d*1.7)*.34);
  gl_FragColor=vec4(mix(cold,hot,heat),1.);}`
 }))
 waterPlane.position.y=.056;waterPlane.rotation.x=-pi/2;parent.add(waterPlane)
 if(!hot)for(let i=0;i<17;i++){let g=pondLife(parent,i%3===0,false);swimmers.push(g)}
 for(let x of bridges){
  let z=river(x),b=cell(x,z)
  for(let i=-13;i<=13;i++)b.box(x,.086,z+i*.5,5.64,.18,.489,hot?edge:0x884a36)
  for(let j of [-1,1]){
   let u=x+j*2.7
   b.box(u,.65,z,.24,.21,13.3,stone)
   for(let i=-2;i<=2;i++){b.box(u,.58,z+i*3,.43,1.2,.43,edge);b.box(u,1.3,z+i*3,.352,.26,.351,light)}
   blocksAt(u,z,.3,13.6,1.1)
  }
 }
 function palm(x,z,s){
  let b=cell(x,z)
  for(let i=0;i<8;i++)b.box(x+.2*sin(i*.4),s*(i*.7+.31),z,.63*s,.72*s,.63*s,i%2?0xa2582b:0x8c4c32)
  for(let i=0;i<8;i++){
   let ang=i*pi/4
   for(let j=0;j<3;j++){
    let r=(j+.57)*s
    b.box(x+sin(ang)*r,s*(5.83-.25*j*j),z+cos(ang)*r,s*(1.34-j*.22),.34*s,1.51*s,pick([0x538136,0x419848,0x6dad39,0x387047]),.35*j,ang)
   }
  }
  for(let j of [-1,1])b.box(x+j*.43*s,5.2*s,z,.54,.67,.59,0x603028)
  trees.push({x,z,s});blocksAt(x,z,.8*s,.8*s,6)
 }
 function basalt(x,z,s){
  let b=cell(x,z)
  for(let j=0;j<5;j++){
   let a=j*2.4,h=s*(j===0?6:range(2,4.6)),X=x+cos(a)*s*.6,Z=z+sin(a)*s*.6
   b.box(X,h/2,Z,.94*s,h,.87*s,pick([0x39263f,0x524159,0x754153]),0,a)
   b.box(X,h,Z,.916*s,.19,.936*s,j%2?0xff742a:0xb74427,0,a)
  }
  blocksAt(x,z,s*2.22,s*2.2,6);trees.push({x,z,s,yellow:true})
 }
 function tower(x,z,h){
  let b=cell(x,z)
  for(let j=0;j<5;j++)b.box(x,h*(.1+.2*j),z,2.25-j*.13,h*.203,2.25-j*.13,j%2?stone:edge)
  for(let y of [.5,h*.76,h])b.box(x,y,z,2.77,.51,2.77,metal)
  b.box(x,h+.5,z,1.65,.52,1.65,stone);b.box(x,h+1.4,z,.94,1.84,.93,light,0,.785,.15)
  blocksAt(x,z,2.52,2.52,h);glow(parent,x,h+1.24,z,4.2,hot?'#ff3e1c':'#41fff5',.7)
  structures.push({x,z,s:.6,blue:!hot})
 }
 for(let d of [-1,1]){
  tower(d*5.7,-9,hot?11:8.6);tower(d*8,6,6.6)
  for(let j=0;j<6;j++)tower(d*6.58,-24-j*10,range(4,8))
  for(let z of [0,14,-16,-41])if(hot)basalt(d*9,z,1.3);else palm(d*9,z,1.3)
 }
 cell(0,-9).box(0,7.47,-9,12.6,1.33,2.2,stone)
 for(let j=-5;j<=5;j++)cell(0,-9).box(j,7.49,-7.88,.45,.46,.14,light,0,0,pi/4)
 for(let [x,z] of [[-60,-93],[41,-92],[99,-26],[-99,16],[-47,85],[91,89]]){
  let b=cell(x,z)
  for(let j=0;j<14;j++){
   let w=29-j*1.91
   b.box(x,j*1.44,z,w,1.53,w,hot?pick([0x34293f,0x422a3d,0x552c3a]):pick([0xcc8041,0xe3aa64,0xd78f4c]))
   if(hot)b.box(x+.3,j*1.44+.56,z+w*.498,1.7,.45,.318,0xff6617)
  }
  blocksAt(x,z,29.3,29.3,19);structures.push({x,z,blue:hot})
 }
 for(let [x,z] of [[-11,13],[60,-59],[-71,59],[36,81]]){
  let b=cell(x,z);shelters.push({x,z,a:0})
  b.box(x,3,z,5,.36,5,0x167363);b.box(x,2.66,z+2.35,1.16,1.15,.4,0xe43338)
  b.box(x,2.66,z+2.6,.88,.25,.13,0xfffcd3);b.box(x,2.66,z+2.6,.25,.88,.13,0xfffcd3)
  for(let i of [-2,2])for(let j of [-2,2])b.box(x+i,1.5,z+j,.29,3,.29,stone)
 }
 for(let i=0;i<760;i++){
  let x=range(-116,116),z=range(-116,116),s=range(.62,1.43)
  if(water(x,z)<2||route(x,z)<3.6||collide(x,z,2.36)||places.some(u=>Math.hypot(u[1]-x,u[2]-z)<6))continue
  if(hot)basalt(x,z,s)
  else if(i%3===0||water(x,z)<7)palm(x,z,s)
  else{
   let b=cell(x,z)
   b.box(x,s,z,s*.6,2*s,s*.6,0x568b44);b.box(x+s*.4,s,z,s,.37,.31,0x58903d);b.box(x+.88*s,1.3*s,z,.41,.8*s,.34,0x619c4a);b.box(x,2.07*s,z,.29,.187,.33,0xea4434)
   blocksAt(x,z,s*.84,s*.78,2*s)
  }
 }
 for(let d of [-1,1])for(let j=-127;j<128;j+=9)for(let v=0;v<2;v++){
  let x=v?j:d*125,z=v?d*125:j,h=range(6,34),b=cell(x,z)
  for(let k=0;k<6;k++)b.box(x,k*h/6,z,16-1.6*k,h*.29,16-1.66*k,k===5&&hot?0xb03d36:stone)
 }
 for(let b of chunks.values()){let m=b.mesh(parent);m.geometry.computeBoundingSphere();m.userData.chunk=true}
 return t=>{
  waterPlane.material.uniforms.time.value=t
  swimmers.forEach((g,i)=>{let r=rangeStable(i),a=t*.21+i*2.4;g.position.set(-38+r*cos(a),i%3?-.285+Math.max(0,cos(a*5)-.93)*14:.045,-31+r*sin(a));g.rotation.y=-a})
 }
}
function rangeStable(i){return 6+i%10}
function gateway(root,n){
 let [x,z]=portals[n]
 batch(root,x,0,z,b=>{
  for(let d of [-1,1]){
   for(let i=0;i<5;i++)b(d*4.4,.85+1.7*i,0,2.2,1.69,2.4,i%2?0x685673:0x46405b)
   b(d*4.4,8.35,0,2.61,.43,2.6,0xf9ae45)
   b(d*3.1,3.8,0,.26,7.34,1.34,0xe8a52f)
  }
  b(0,7.25,0,9,.97,2.25,0x462e43)
  for(let i=0;i<5;i++){
   for(let j of [-1,1])b(j*(6.73+i*3.1),2.6-i*.2,0,3.23,5.44-i*.4,2.91,n?0x392941:0x9d704b)
  }
  for(let d of [-1,1])for(let i=0;i<3;i++)b(d*4.4,1.7+2.2*i,1.3,.74,.74,.3,0xffbb39,0,0,pi/4)
 })
 const gate=batch(root,x,0,z,b=>{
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
 blocks.push({x,z,w:21.5,d:1.37,h:8})
}
export function activate(scene,id){
 setRegion(id)
 regions.forEach(r=>r.root.visible=false)
 lists.forEach(a=>a.length=0)
 if(!regions[id]){
  let root=group(scene),tick
  if(!id){world(root);tick=valleyTime}
  else tick=newMap(root,id)
  gateway(root,id)
  regions[id]={root,tick,data:lists.map(a=>a.slice()),chunks:root.children.filter(o=>o.userData.chunk)}
 }else lists.forEach((a,i)=>a.push(...regions[id].data[i]))
 let r=regions[id];r.root.visible=true;return r
}

