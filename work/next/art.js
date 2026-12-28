import * as T from 'three'
export {T}
export const pi=Math.PI, tau=2*pi, cos=Math.cos, sin=Math.sin
export let seed=341476
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const pick=a=>a[Math.floor(rand()*a.length)],range=(a,b)=>a+(b-a)*rand()
export const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
export function group(par,x=0,y=0,z=0){let g=new T.Group();par.add(g);g.position.set(x,y,z);return g}
const geom=new T.BoxGeometry(1,1,1)
const normals=geom.attributes.normal.array, points=geom.attributes.position.array
const mat=new T.MeshLambertMaterial({vertexColors:true, flatShading:true}),basic=new T.MeshBasicMaterial({vertexColors:true})
let c=new T.Color(),v=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
export class Builder{
 constructor(){this.p=[];this.c=[];this.n=[];this.i=[]}
 box(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,flat=0){
  let base=this.p.length/3,rot=rx||ry||rz
  if(rot)q.setFromEuler(e.set(rx,ry,rz,'YXZ'))
  c.set(color)
  for(let f=0;f<6;f++){
   if(flat&&f!==2)continue
   n.fromArray(normals,12*f);if(rot)n.applyQuaternion(q)
   let a=base+(flat?0:4*f);this.i.push(a,a+2,a+1,a+2,a+3,a+1)
   for(let j=12*f;j<12*f+12;j+=3){
    v.set(points[j]*w,points[j+1]*h,points[j+2]*d);if(rot)v.applyQuaternion(q)
    this.p.push(x+v.x,y+v.y,z+v.z);this.n.push(n.x,n.y,n.z)
    let k=points[j+1]<0?.78:1
    this.c.push(k*c.r,k*c.g,k*c.b)
   }
  }return this
 }
 tile(x,y,z,w,d,color,ry=0){return this.box(x,y,z,w,0,d,color,0,ry,0,1)}
 mesh(par,x=0,y=0,z=0,kind=0){
  let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setIndex(this.i)
  let m=new T.Mesh(g,kind===2?basic:mat);m.position.set(x,y,z);m.castShadow=!kind;m.receiveShadow=kind!==2;par.add(m);return m
 }
}
export function batch(par,x,y,z,draw,kind){
 let b=new Builder();draw(b.box.bind(b),b);return b.mesh(par,x,y,z,kind)
}
export function canvasTex(size,draw){
 let can=document.createElement('canvas');can.width=can.height=size;draw(can.getContext('2d'),size)
 let t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;return t
}
const fade=canvasTex(64,(c,s)=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'white');g.addColorStop(.38,'#ffffff82');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,s,s)})
let shadowMat=new T.MeshBasicMaterial({map:fade,color:0x261533,transparent:true,opacity:.75,depthWrite:false}),plane=new T.PlaneGeometry()
export function shadow(par,x,z,w,d=w,y=.065){
 let s=new T.Mesh(plane,shadowMat);s.rotation.x=-pi/2;s.position.set(x,y,z);s.scale.set(w,d,1);par.add(s);return s
}
const glows=new Map()
export function glow(par,x,y,z,size,color='#ff913a',opacity=.65){
 let k=color+opacity
 if(!glows.has(k))glows.set(k,new T.SpriteMaterial({map:fade,color,blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false,fog:false}))
 let s=new T.Sprite(glows.get(k));s.position.set(x,y,z);s.scale.setScalar(size);par.add(s);return s
}
export function lightWorld(scene){
 let hemi=new T.HemisphereLight(0xe9f3ff,0xb18ccb,1.86),sun=new T.DirectionalLight(0xffe2a8,2.52)
 sun.position.set(-30,58,27);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:.1,far:155});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;sun.shadow.bias=-.00014
 scene.add(hemi,sun,sun.target)
 scene.fog=new T.FogExp2(0xffcec5,.0139)
 let sky=new T.Mesh(new T.SphereGeometry(246,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float night;varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);float h=max(d.y,0.);
 vec3 col=mix(vec3(1.,.81,.61),vec3(.99,.69,.59),smoothstep(.0,.13,h));
 col=mix(col,vec3(.38,.72,.95),smoothstep(.07,.37,h));
 col=mix(col,vec3(.12,.43,.84),smoothstep(.31,.76,h));
 vec3 sd=normalize(vec3(-.57,.31,-1.));float a=distance(d,sd);
 col+=vec3(.38,.23,.06)*exp(-a*3.)+vec3(.62,.44,.15)*exp(-a*8.);
 if(a<.072)col=vec3(1.,1.,.86);vec3 nc=mix(vec3(.33,.25,.54),vec3(.04,.04,.22),smoothstep(.0,.6,h));nc+=vec3(.12,.2,.26)*exp(-a*7.);if(a<.061)nc=vec3(.98,.95,.84);gl_FragColor=vec4(mix(col,nc,night),1.);}`}))
 sky.renderOrder=-5;scene.add(sky)
 let clouds=batch(sky,0,0,0,b=>{
  for(let i=0;i<38;i++){
   let ang=i*2.4,x=sin(ang)*125,z=cos(ang)*125,y=range(22,80)
   for(let j=0;j<7;j++)b(x+range(-18,18),y+range(-3,4),z+range(-6,6),range(8,29),range(.5,4),range(3,10),pick([0xfffaf1,0xffedde,0xfff8eb]))
  }
 },2)
 clouds.material=clouds.material.clone();clouds.material.fog=false;clouds.material.transparent=true;clouds.material.opacity=.8;clouds.material.depthWrite=false;clouds.renderOrder=-4
 return {sky,sun,hemi,clouds}
}
