export const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
export function controls({canvas,players,s,keys,begin,look,action,paused,fire,interact,unlockSound,buttonAt,inputTask}){
 if(!touch)return ()=>{}
 const ui=document.createElement('div')
 ui.id='touch'
 ui.innerHTML='<div id="stick" data-pad="stick"><i></i></div><div class="quick"><button data-pad="pause" aria-label="Pause">II</button><button data-pad="map">Karte</button><button data-pad="shop">Laden</button><button data-pad="bag">Inventar</button><button data-pad="boss">Boss</button></div><button data-pad="fire">Feuer</button><button data-pad="jump">Sprung</button><button data-pad="use">Aktion</button>'
 document.body.appendChild(ui)
 const button=n=>ui.querySelector('[data-pad="'+n+'"]'),knob=ui.querySelector('i'),held=new Map()
 const rotate=document.createElement('div');rotate.id='rotate';rotate.innerHTML='<span>Sturmwacht</span>Drehe dein Handy zum Spielen ins Querformat.';document.body.appendChild(rotate)
 function walk(dx=0,dy=0){
  let r=Math.max(1,Math.hypot(dx,dy)/34)
  dx/=r;dy/=r;knob.style.transform='translate('+dx+'px,'+dy+'px)'
  for(let [k,d] of [['KeyA',-dx],['KeyD',dx],['KeyW',-dy],['KeyS',dy],['ShiftLeft',-dy-18]]){if(d>9)keys.add(k);else keys.delete(k)}
 }
 function move(e){
  let m=held.get(e.pointerId)
  if(!m||paused())return
  e.preventDefault()
  if(m.kind==='stick')walk(e.clientX-m.x,e.clientY-m.y)
  else if(['view','fire'].includes(m.kind)){
   look((e.clientX-m.x)*2.46,(e.clientY-m.y)*2.46);m.x=e.clientX;m.y=e.clientY
  }
 }
 function start(e){
  if(e.pointerType==='mouse'||paused()||e.target.closest('#fullscreen'))return
  e.preventDefault();unlockSound()
  let kind=e.target.closest('[data-pad]')?.dataset.pad||'view'
  let a=buttonAt(e.clientX,e.clientY)
  if(kind==='view'&&a!==undefined){
   if(typeof a==='string'&&a.startsWith('task'))inputTask(s.trial,+a.slice(4))
   else action(a)
   return
  }
  if(!s.started)begin(false)
  if(['pause','shop','bag','map','boss'].includes(kind)){action(kind);return}
  let x=e.clientX,y=e.clientY
  if(kind==='stick'){let r=button('stick').getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2}
  e.target.setPointerCapture(e.pointerId)
  held.set(e.pointerId,{kind,x,y})
  if(kind==='fire'){keys.add('KeyQ');if(!players[0].safe)fire(players[0])}
  if(kind==='jump')players[0].jump=.16
  if(kind==='use')interact(players[0])
  move(e)
 }
 function end(e){
  let m=held.get(e.pointerId)
  if(!m)return
  if(m.kind==='stick')walk()
  if(m.kind==='fire')keys.delete('KeyQ')
  held.delete(e.pointerId)
 }
 for(let el of [canvas,ui]){
  el.addEventListener('pointerdown',start)
  el.addEventListener('pointermove',move)
  for(let name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,end)
 }
 addEventListener('resize',()=>{if(innerWidth<innerHeight&&s.started&&!paused())action('pause')})
 return ()=>{
  let field=s.phase==='field',logic=s.logic&&!s.open
  ui.classList.toggle('fight',!field);ui.hidden=paused()||!s.started
  button('boss').hidden=!field||!s.ready
  button('bag').hidden=button('map').hidden=button('shop').hidden=!field
  button('use').hidden=!(field&&(players[0].friend||players[0].safe||players[0].node||players[0].gate))
  button('stick').hidden=logic||s.shooting||s.open
  button('fire').hidden=logic||s.path&&!s.open
  button('jump').hidden=logic||s.open
 }
}
