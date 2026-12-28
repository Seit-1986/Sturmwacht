import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow,clamp} from './art.js'
import {pondLife} from './wild.js'
export let region=0
export const limit=116,river=x=>region?34+4*sin(x*.08):56+5*sin(x*.073)+1.6*sin(x*.163),bridges=[0,68,-79]
export const water=(x,z)=>region?Math.min(Math.abs(z-river(x))-4,Math.hypot(x+38,z+31)-19,Math.hypot(x-37,z-42)-16):Math.min(Math.abs(z-river(x))-5.25,Math.hypot((x+32)*.92,z-72)-20.5)
export const wet=(x,z)=>water(x,z)<0&&!bridges.some(u=>Math.abs(x-u)<2.54&&Math.abs(z-river(u))<9)
export const places=[
 ['Falkental',0,14,0,'Dorf & Waffen'],
 ['Mondsee',-32,96,0,'Fische & Enten'],
 ['Sonnenbrücke',0,44,pi,'Flussübergang'],
 ['Rosenbau',78,86,0,'Ameisenkolonie'],
 ['Harzwald',-83,-52,0,'Lebende Bäume'],
 ['Nordfeste',-1,-38,0,'Titanenzombies'],
 ['Moorwiese',74,-64,0,'Glibber']
]
const original=places.slice()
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
const wind={value:0},waves={value:0},waterTint={value:1}
let windMat
export function breeze(m){
 if(!windMat){
  windMat=m.material.clone()
  windMat.onBeforeCompile=shader=>{
   shader.uniforms.wind=wind
   shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float y=position.y;
   float f=sin(wind*1.6+position.x*.62+position.z*.82)+.48*cos(wind*2.9+position.z*.66);
   if(y<1.6&&y>0.06&&color.g>color.b*1.5){transformed.x+=f*y*.295;transformed.z+=.09*y*sin(wind*2.3+position.x);}
   else if(y>1.3&&(color.g>color.r*.96||color.r>color.b*5.)) {
    transformed.x+=.018*min(11.,y-1.3)*(sin(wind*1.36+position.x*.12+position.z*.22)+.27*f);
   }`)
  }
 }
 m.material=windMat
}
let swimmers=[],birds=[]
export function valley(scene,{get,block,pine,oak,house,shelter,lamp,crate,collide,path}){
 let lake=new T.Mesh(new T.PlaneGeometry(268,72),new T.ShaderMaterial({
  uniforms:{clock:waves,sun:waterTint},
  vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp;uniform float clock;uniform float sun;
  void main(){vec2 p=wp.xz;
  float edge=min(abs(p.y-56.-5.*sin(p.x*.073)-1.6*sin(p.x*.163))-5.25,length((p+vec2(32.,-72.))*vec2(.92,1.))-20.5);
  if(edge>0.)discard;
  vec3 v=normalize(cameraPosition-wp);
  float a=sin(p.x*.9+p.y*2.4+clock*2.)+.5*cos(p.x*3.+clock-p.y);
  float b=cos(p.y*6.+a+p.x*.2-clock*2.3);
  float f=pow(1.-clamp(v.y,0.,1.),4.);
  vec3 col=mix(vec3(.029,.36,.53),vec3(.11,.77,.71),exp(edge*.31));
  col=mix(col,vec3(.34,.72,.92),f*.67)+a*.026;
  col+=smoothstep(1.71,2.14,b+.81*sin(p.x*1.51+clock)+.44*sin(p.y*3.1+clock))*.32;
  col+=.42*smoothstep(-.4,.09,edge+.18*b);
  col+=.21*smoothstep(.86,.99,cos(edge*5.+clock*2.+a*.4))*exp(edge*.78);
  col=mix(col,vec3(.96,.74,.72),smoothstep(47.,110.,distance(wp,cameraPosition)));gl_FragColor=vec4(col*sun,1.);}`
 }))
 lake.position.set(0,.044,69);lake.rotation.x=-pi/2;scene.add(lake)
 for(let x of bridges){
  let z=river(x),t=get(x,z)
  for(let i=-18;i<=18;i++)t.box(x,.075,z+i*.49,5,.16,.48,pick([0x965437,0xb97742,0xba7944,0xc58245]))
  for(let d of [-1,1]){
   let u=x+d*2.35
   t.box(u,.95,z,.21,.17,16.9,0x603725);t.box(u,.56,z,.14,.12,16.9,0xc67c3c)
   block(u,z,.18,16.91,1.08)
   for(let j=-4;j<=4;j++){t.box(u,.58,z+j*2,.3,1.16,.31,0x613326);t.box(u,1.22,z+j*2,.38,.16,.39,0xf2bb6e)}
   lamp(u,z-8,-d);lamp(u,z+8,-d)
  }
 }
 // Lakeside boardwalk, lookout and cottages
 for(let x=-46;x<-38;x+=.46)get(x,89).box(x,.12,89,.45,.26,2.5,0xa96a3d)
 for(let d of [-1,1])for(let i=0;i<3;i++)get(-46,89).box(-45+i*3,.4,89+d*1.17,.23,.81,.21,0x472d28)
 for(let [x,z,a] of [[-51,95,pi/2],[-16,99,pi],[12,81,0],[22,76,-pi/2],[85,36,pi/2],[75,-88,0],[-97,-69,0],[-83,96,0],[91,-37,pi/2],[-56,-82,pi],[-41,-91,pi],[29,-86,pi/2]])house(x,z,a,rand()>.5,1.1,rand()<.26)
 for(let [x,z] of [[9,92],[-25,98],[-87,84],[88,90],[-75,-62],[63,-68],[9,-88],[83,1],[-89,5]])shelter(x,z,0)
 // The ant nest
 for(let j=0;j<7;j++){
  let a=j*2.4,x=78+(j?cos(a)*12:0),z=69+(j?sin(a)*8:0),t=get(x,z),s=j?.58:1.45
  for(let i=0;i<5;i++)t.box(x,.48*s+i*s*.69,z,(7-i)*s,.98*s,(6.8-i)*s,pick([0xa34f30,0xbc6537,0x823d2a,0xd78a44]))
  t.box(x,.95*s,z+3.46*s,1.74*s,1.9*s,.19,0x241527)
  t.box(x,1.65*s,z+3.06*s,1.5*s,1.3*s,.33,0x241527)
  t.box(x,3.8*s,z,.12,3*s,.12,0x452a29);t.box(x+.78*s,4.87*s,z,1.68*s,.86*s,.19,0xff57aa)
  block(x,z,7*s,7*s,4*s)
 }
 for(let i=0;i<2400;i++){
  let x=range(-121,121),z=range(-121,121)
  if(Math.abs(x)<56&&Math.abs(z)<56||path(x,z)<3.3||water(x,z)<1.7||collide(x,z,2.38)||places.some(v=>Math.hypot(x-v[1],z-v[2])<7))continue
  if(rand()<.21){let s=range(1,2.25);get(x,z).box(x,.36*s,z,1.32*s,.85*s,1.15*s,0x897881,.06,rand()*.31);block(x,z,1.38*s,1.15*s,.82*s)}
  else if(x<-57&&z< -20&&rand()<.52)oak(x,z,range(.93,1.6),false)
  else {let s=range(.74,1.83);pine(x,z,s,true);block(x,z,.67*s,.67*s,5*s)}
 }
 for(let j=0;j<630;j++){
  let a=rand()*tau,x=j<330?-32+cos(a)*range(21.3,24):range(-113,113),z=j<330?72+sin(a)*range(19,22):river(x)+pick([-1,1])*range(5,6.45),t=get(x,z)
  if(bridges.some(u=>Math.abs(x-u)<3.13)||water(x,z)<-.7)continue
  if(j%3){let h=range(.27,1.21);t.box(x,.5*h,z,.079,h,.074,0x618034,0,0,.13);t.box(x,h,z,.112,.29,.12,0x9c5e28)}
  else t.box(x,.077,z,.39,.19,.56,0xaa957a,0,rand())
 }
 for(let i=0;i<22;i++){
  let duck=i<9,g=pondLife(scene,duck,false),r=range(5,18.64),a=i*2.4
  g.scale.setScalar(duck?.82:.61)
  let wake=batch(g,0,0,0,b=>{for(let d of [-1,1])b(d*.38,duck?.057:.324,-1.03,.04,.021,1.04,0xc9f9ff,0,-d*.42)},2)
  swimmers.push({duck,g,a,r,wake})
 }
 for(let i=0;i<27;i++){
  let g=group(scene),w=[]
  batch(g,0,0,0,b=>{b(0,0,0,.209,.191,.657,0xf7edd7);b(0,.035,.337,.147,.117,.219,0xffad31)},1)
  for(let d of [-1,1])w.push(batch(g,0,0,0,b=>{b(d*.427,0,0,.824,.088,.314,0xfff9e9);b(d*.942,-.04,-.093,.393,.061,.194,0x25304d,0,d*.25)},1))
  birds.push({g,w})
 }
}
export function valleyTime(t,night){
 wind.value=t;waves.value=t;waterTint.value=night?.48:1
 swimmers.forEach(({g,duck,r,a,wake},i)=>{
  let v=t*(duck?.102:.187)+a,leap=!duck?Math.max(0,sin(t*1.12+a)-.907)*14:0
  g.position.set(-32+r*cos(v),.047+sin(t*3+i)*.033+(duck?0:-.29+leap),72+r*.96*sin(v))
  g.rotation.y=-v;g.rotation.z=sin(t*3+i)*.062;g.rotation.x=leap?-cos(t*1.12+a)*1.56:0
  wake.visible=!leap
 })
 birds.forEach(({g,w},i)=>{
  let v=t*.153+i*2.39
  g.position.set((i%3-1)*65+sin(v)*31,10+i%6*1.6+sin(t*.994+i),((i/3|0)%3-1)*66+cos(v)*27)
  g.rotation.y=v+pi/2;w.forEach((v,j)=>v.rotation.z=(j?1:-1)*(.18+.54*sin(t*5+i)))
 })
}
