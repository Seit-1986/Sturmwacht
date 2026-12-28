import {T,pi,tau,cos,sin,pick,range,rand,Builder,group,batch,shadow,glow,clamp} from './art.js'
import {actor,animateActor,bosses} from './models.js'
import {pondLife} from './wild.js'
export function isPuzzle(mode){return ['echo','sum','lights'].includes(mode)}
export function isRange(mode){return ['fish','ducks','horde'].includes(mode)}
export function isPath(mode){return !isPuzzle(mode)&&!isRange(mode)}
export function tentacles(scene){
 let arms=[]
 for(let side of [-1,1]){
  let arm=group(scene),nodes=[]
  for(let i=0;i<14;i++){
   let size=.83-i*.031
   let part=batch(arm,0,0,0,b=>{
    b(0,0,0,.787,size,size,i%3?0xb22d70:0x9c255e)
    b(0,-size*.19,size*.464,.39,.39,.15,0xf59398)
    b(0,-size*.19,size*.55,.21,.21,.08,0x68194e)
    b(0,size*.34,.02,.68,.283,size*.62,0xd84277)
   },1)
   nodes.push(part)
  }
  arms.push({side,nodes,arm})
 }
 return arms
}
function pose(v,t,strike=0){
 for(let {side,nodes,arm} of v.arms){
  let active=side===v.side
  arm.position.z=v.atZ+(active?0:-4)-(isRange(v.mode)?2.7:0)
  for(let i=0;i<nodes.length;i++){
   let a=i/13,attack=active?strike:0
   let x=side*(8.84-a*(4.88+attack*5.01))
   let y=.46+(1-attack)*(1.43+3.99*sin(a*2.52+t*1.22))*a
   nodes[i].position.set(x,y+.135*cos(t*3+i*.63),.23*sin(a*4+t*2)*(1-attack))
   nodes[i].rotation.z=-side*(1-attack)*.49*cos(a*3.86+t*1.22)
  }
 }
}
function nextTask(v){
 v.selected=[];v.grid=[];v.pos=0;v.reveal=0;v.flash=-1
 if(v.mode==='echo'){
  v.list=Array.from({length:4+v.round},()=>1+Math.floor(rand()*4))
  v.reveal=.53+v.list.length*.67;v.grid=[1,2,3,4]
 }else if(v.mode==='sum'){
  let bag=Array.from({length:21},(_,i)=>i+2)
  for(let i=0;i<9;i++)v.grid.push(bag.splice(Math.floor(rand()*bag.length),1)[0])
  let cells=[...v.grid];v.sum=0
  for(let i=0;i<3;i++)v.sum+=cells.splice(Math.floor(rand()*cells.length),1)[0]
 }else if(v.mode==='lights'){
  let options=[1,2,3,4,5,6,7,8,9];v.grid=options.map(()=>true)
  for(let i=0;i<5;i++)flip(v,options.splice(Math.floor(rand()*options.length),1)[0])
 }
}
function flip(v,n){
 let i=n-1
 for(let j=0;j<9;j++)if(Math.abs(i%3-j%3)+Math.abs((i/3|0)-(j/3|0))<=1)v.grid[j]=!v.grid[j]
}
export function inputTask(v,n){
 if(v.done||v.reveal>0||n<1||n>v.grid.length)return
 v.flash=n;v.hold=.17;v.fx.note(314+n*67,.27,'triangle',314+n*67,.142)
 if(v.mode==='echo'){
  if(v.list[v.pos]!==n){v.time-=4;v.pos=0;v.reveal=.53+v.list.length*.67;v.bad=1;return}
  v.pos++;if(v.pos===v.list.length){if(++v.round===3)v.done=true;else nextTask(v)}
 }else if(v.mode==='lights'){
  flip(v,n);v.steps++
  if(v.grid.every(Boolean))v.done=true
 }else{
  if(v.selected.includes(n))v.selected.splice(v.selected.indexOf(n),1)
  else v.selected.push(n)
  if(v.selected.length===3){
   if(v.selected.reduce((a,b)=>a+v.grid[b-1],0)===v.sum){if(++v.round===4)v.done=true;else nextTask(v)}
   else {v.time-=4;v.selected=[];v.bad=1}
  }
 }
}
export function trial(s,course,fx){
 let b=bosses[s.stage],mode=s.pre?'fire':b.mode
 let v={mode,fx,course,arms:course.arms,side:1,atZ:-5,wait:2.55,slam:0,round:0,steps:0,time:({echo:42,sum:61,lights:48,horde:58,fish:39,ducks:39,fire:50,wood:50,color:55,final:58})[mode],hit:0,bad:0,targets:[],elapsed:0,spawn:.4}
 course.platforms.forEach(q=>{q.broken=0;q.g.visible=true;q.g.position.set(0,0,0);q.g.rotation.z=0;q.x=q.home})
 course.line.visible=false
 s.mode=mode;s.path=isPath(mode);s.logic=isPuzzle(mode);s.shooting=isRange(mode);s.trial=v
 if(s.logic)nextTask(v)
 if(mode==='ducks')ducks(v)
 return v
}
function add(v,id,x,y,z,n=0){
 let mob=id===-1?pondLife(v.course.scene,false,false):actor(v.course.scene,id)
 if(id===23||id===22||id===-1)mob.scale.setScalar(1.37)
 let a={id,mob,x,y,z,n,baseX:x,baseY:y,phase:rand()*tau,hp:id===0?94:id===2?176:1}
 mob.position.set(x,y,z);v.targets.push(a)
 return a
}
function ducks(v){
 let positions=[-6.3,-3.78,-1.26,1.26,3.78,6.3]
 for(let i=1;i<=4+v.round;i++)add(v,23,positions.splice(Math.floor(rand()*positions.length),1)[0],i%2?.51:2.31,-11-rand()*.72,i)
 v.next=1
}
function remove(v,a){
 a.mob.removeFromParent();v.targets.splice(v.targets.indexOf(a),1)
 if(a.id===-1)a.mob.traverse(n=>n.geometry?.dispose())
}
export function cleanTrial(s){
 if(s.trial){for(let a of [...s.trial.targets])remove(s.trial,a);s.trial=null}
 s.logic=s.path=s.shooting=false
}
export function shootTrial(s,p,dmg){
 let v=s.trial,near=80,target,dx=sin(p.yaw),dz=-cos(p.yaw)
 for(let a of v.targets){
  let x=a.x-p.x,z=a.z-p.z,d=x*dx+z*dz,y=1.68+p.y+Math.tan(p.pitch)*d-a.y
  let r=a.id===23?.97:a.id===2?1:.864
  if(d<.1||d>near||Math.abs(x*dz-z*dx)>r+(p.n?.46:.09)||!p.n&&(y<-.22||y>(a.id===2?3.2:2.38)))continue
  near=d;target=a
 }
 if(!target)return
 let a=target
 v.fx.burst(a.x,a.y+.9,a.z,0xffcb38,7);p.hit=.157
 if(a.id===-1||a.id===23&&a.n!==v.next){v.bad=1;v.time-=3;if(a.id===-1)remove(v,a);return}
 a.hp-=dmg
 if(a.hp>0){a.z-=.36;return}
 v.fx.note(715,.21);remove(v,a);v.hit++
 if(v.mode==='ducks'){
  v.next++
  if(!v.targets.length){if(++v.round===3)v.done=true;else ducks(v)}
 }else if(v.mode==='fish'&&v.hit>=12)v.done=true
 else if(v.mode==='horde'&&v.hit>=24)v.done=true
}
function sendWave(s,v,dt){
 v.spawn-=dt
 if(v.spawn<=0){
  if(v.mode==='horde'){
   v.round=Math.min(2,v.hit/8|0)
   let x=range(-5.65,5.65)
   if(v.hit+v.targets.length<24)add(v,rand()<.22+v.round*.16?2:0,x,0,-18)
   v.spawn=1.43-.29*v.round
  }
  if(v.mode==='fish'){
   add(v,22,range(-4.5,4.5),range(.23,2.68),-16)
   if(rand()<.7)add(v,-1,range(-4.9,4.9),range(.16,2.46),-15)
   v.spawn=1.38
  }
 }
 for(let a of [...v.targets]){
  let u=v.elapsed+a.phase
  if(a.id===23){a.x=a.baseX+sin(u*1.62)*.58;a.y=a.baseY+sin(u*2.43)*.67}
  else if(v.mode==='fish'){
   a.z+=dt*3.2;a.x=a.baseX*(-a.z/16)+1.55*sin(u*2);a.y=a.baseY+.66*sin(u*3.3)
   a.mob.rotation.y=.48*cos(u*2)
  }else{
   a.z+=dt*(2.03+v.round*.43);a.x=a.baseX*(-a.z/18);animateActor(a.mob,u*6,.79,a.id)
  }
  a.mob.position.set(a.x,a.y,a.z)
  if(a.z>-.27){
   if(a.id!==-1)for(let p of v.fx.team())v.fx.hurt(p,a.id===22?4:6,true)
   remove(v,a)
  }
 }
}
export function trialTick(s,t,dt){
 let v=s.trial,c=v.course
 v.elapsed+=dt;v.time-=dt;v.bad-=dt
 if(s.open){pose(v,t);c.line.visible=false;return}
 if(v.done){v.fx.open();return}
 if(v.time<=0){
  pose(v,t,1)
  for(let p of v.fx.team())v.fx.hurt(p,20,true)
  return
 }
 if(s.logic){
  if(v.reveal>0){
   v.reveal=Math.max(0,v.reveal-dt)
   let a=v.list.length-v.reveal/.67,i=Math.floor(a),n=i>=0&&i<v.list.length&&a-i<.71?v.list[i]:-1
   if(n!==v.flash&&n>0)v.fx.note(314+n*67,.27,'triangle',314+n*67,.142)
   v.flash=n
  }else if((v.hold-=dt)<=0)v.flash=-1
  pose(v,t,clamp(1-v.time*.2,0,1))
  return
 }
 if(s.shooting)sendWave(s,v,dt)
 if(s.path){
  for(let i=1;i<c.platforms.length-1;i++){
   let q=c.platforms[i]
   if((v.mode==='final'||s.pre&&i%2===0)&&i%3){
    let delta=.76*sin(t*1.87+i)
    q.g.position.x=delta;q.x=q.home+delta
    if(q.trap)q.trap.x=q.trap.origin+delta
   }
   if(q.broken>0){
    q.broken+=dt;q.g.position.y=Math.max(0,q.broken-.85)**2*(-5)
    q.g.rotation.z=.046*sin(t*36)
    if(q.broken>3.64){q.broken=0;q.g.position.y=0;q.g.rotation.z=0}
   }
  }
 }
 v.wait-=dt
 let team=v.fx.team().filter(p=>p.hp>0)
 if(!v.slam&&v.wait<=0&&team.length){
  let p=team.sort((a,b)=>a.z-b.z)[0]
  v.side*=-1;v.slam=1.54;v.atZ=s.path?p.z-(p.motion>.26?4.7:0):1
  c.line.position.z=v.atZ-(s.shooting?2.7:0);c.line.visible=true;v.fx.note(220,.57,'triangle',513,.127)
 }
 if(v.slam>0){
  v.slam=Math.max(0,v.slam-dt)
  c.line.material.opacity=.35+.26*sin(t*21)
  if(v.slam<.43&&v.slam>.27){
   c.line.visible=false
   for(let p of team)if(!(p.thrown>0)&&Math.abs(p.z-v.atZ)<1.17&&p.y<.92&&p.y>-.51){p.push=10;p.vy=2.2;p.throwDir=-v.side;p.thrown=.68;p.damage=1;v.fx.note(169,.48,'sawtooth',33,.087)}
  }
  if(!v.slam)v.wait=v.mode==='final'?1.87:s.shooting?4.36:3.14
 }
 pose(v,t,clamp(Math.min((.65-v.slam)*4.7,v.slam*4),0,1))
}
