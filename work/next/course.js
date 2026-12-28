import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow} from './art.js'
import {bosses} from './models.js'
import {tentacles,isPath,isRange} from './trials.js'
export function buildCourse(k,pre=false){
 let scene=new T.Scene(),platforms=[],traps=[],b=pre?{...bosses[k],mode:'fire',len:5+Math.floor(k/2)}:bosses[k],sun=new T.DirectionalLight(0xffbb95,2.1)
 sun.position.set(6,11,4);scene.background=new T.Color(0x291537);scene.fog=new T.FogExp2(0x4c2047,.026)
 scene.add(new T.HemisphereLight(0xf5ebff,0xd466bd,2.1),sun)
 for(let i=0;i<b.len+2;i++){
  let first=i===0,last=i===b.len+1,mid=!first&&!last
  let z=-i*5.32,x=last?0:first?0:sin(i*1.52)*(b.mode==='color'?.42:b.mode==='wood'?1.72:1.28),w=mid?(b.mode==='wood'?3.52:b.mode==='color'?5.44:3.85):6,d=mid?3.26:4.62,y=mid&&i%3===0?.34:0
  let g=group(scene),q={x,y,z,w,d,g,home:x,correct:i%4<2?-1:1,broken:0}
  platforms.push(q)
  if(mid&&!isPath(b.mode))continue
  let color=last?0xffab35:i%3===0?0x2affd9:0xdfa6fc
  batch(g,x,y,z,box=>{
   box(0,-.54,0,w,.97,d,0x56345f);box(0,-1.2,0,w-.64,.6,d-.7,0x352645);box(0,-1.78,0,w-1.6,.64,d-1.45,0x271739)
   for(let j=0;j<5;j++)for(let q=0;q<4;q++)box((j-2)*w/5,-.05,(q-1.5)*d/4,w/5-.019,.1,d/4-.019,pick([0x967194,0xa27b99,0x85698e]))
  },1)
  batch(g,x,y,z,box=>{
   for(let j of [-1,1]){
    box(0,-.21,j*d/2,w,.15,.07,color);box(j*w/2,-.21,0,.07,.15,d,color)
    box(0,.01,j*(d/2-.14),w-.2,.019,.17,color)
    if(!last)box(j*.23,.017,-.37,.19,.018,.8,0xffdc72,0,j*.76)
   }
  },2)
  if(isPath(b.mode)&&i%3===0&&!last){
   for(let d of [-1,1]){
    let ax=x+d*(w*.5-.19),az=z-d*.9
    batch(g,ax,y,az,b=>{b(0,.15,0,.32,.28,.32,0x6d4350);b(0,.49,0,.217,.58,.217,0xffdc92);b(0,.95,0,.117,.274,.113,0xffd953)},2)
    glow(g,ax,y+.91,az,1.68,'#ff7551',.9)
   }
  }
  if(mid&&b.mode==='color'){
   batch(g,x,y,z,box=>{
    for(let d of [-1,1]){
     box(d*w/4,.021,0,w/2-.16,.052,3.32,d<0?0x168957:0xf4911e)
     for(let v of d<0?[0]:[-.36,.36])box(d*w/4+v,.07,0,.47,.03,.47,0xfff0cc,0,pi/4)
    }
   },2)
  }else if(mid&&b.mode!=='wood'){
   let sign=i%2?1:-1,tx=x+sign*1.39
   let trap=q.trap={origin:tx,x:tx,z:z+.22,y,w:1.55,d:1.4};traps.push(trap)
   batch(g,trap.x,y,trap.z,box=>{
    box(0,.025,0,1.52,.07,1.46,0xff163d)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     box(i*.49,.18,j*.45,.33,.31,.31,0xb40e3b);box(i*.49,.42,j*.45,.17,.23,.17,0xff603b);box(i*.49,.575,j*.45,.085,.12,.08,0xffce8d)
    }
   },2)
   glow(g,tx,y+.44,z,2.76,'#ff1544',.43)
  }
 }
 for(let j=0;j<Math.ceil((b.len+1)*1.1)+5;j++){
  batch(scene,0,0,6-j*5,(box)=>{
   for(let i=0;i<21;i++){
    let a=i*tau/21,r=range(11.89,16),x=cos(a)*r,y=sin(a)*r
    box(x,y,0,range(3.5,6.6),6.42,6.27,pick([0x61234a,0x252044,0x341e3f,b.color]),0,.16,a)
   }
  },1)
  batch(scene,0,0,6-j*5,box=>{
   for(let i=0;i<19;i++){let a=rand()*tau,r=range(7,10);box(cos(a)*r,sin(a)*r,rand()*4,.13,range(.14,.83),.2,pick([0xdc1c51,0xff4777,0xff9a5c]),.12,.24,a)}
   box(0,-7.8,0,24,.21,5.1,0xff1746)
  },2)
 }
 let end=platforms.at(-1),heart=group(scene,0,1.86,end.z-3.52)
 batch(heart,0,0,0,box=>{
  let rows=['.##.##.','#######','#######','.#####.','..###..','...#...']
  rows.forEach((v,j)=>[...v].forEach((a,i)=>{if(a==='#')box((i-3)*.52,(2.5-j)*.52,0,.54,.54,1.19,i===1&&j===1?0xffe6ce:i<3&&j<3?0xff5167:j>3?0xa00033:0xff0f44)}))
 },2)
 glow(heart,0,0,-.74,9,'#ff161d',1)
 if(isRange(b.mode))batch(scene,0,-.17,-10,bx=>{
  bx(0,0,0,15,.19,22,0x54395f)
  for(let i=0;i<11;i++)bx(0,.1,i*2-10,15,.029,.063,0xcc3a63)
  for(let k=-3;k<=3;k++)bx(k*2,.104,0,.025,.02,22,0xaf789d)
  for(let j of [-1,1])bx(j*7.37,.1,0,.129,.19,22,0xff6273)
 },2)
 const arms=tentacles(scene),line=new T.Mesh(new T.BoxGeometry(15,1.08,2.29),new T.MeshBasicMaterial({color:0xff243c,transparent:true,opacity:.43,depthWrite:false}))
 line.position.y=.38;scene.add(line)
 return {scene,platforms,traps,heart,end,arms,line}
}
