const root=document.documentElement
const button=document.getElementById('fullscreen')
const status=document.getElementById('screenHint')
const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||document.webkitIsFullScreen)
const appleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
let timer
export function screenTitle(){
 return active()?'Vollbild beenden':'Vollbild einschalten'
}
function update(){
 const on=active(),label=screenTitle()
 button.setAttribute('aria-label',label)
 button.setAttribute('aria-pressed',String(on))
 button.title=label+' (V)'
 const option=document.querySelector('[data-action="fullscreen"]')
 if(option)option.textContent=label
 status.hidden=true
}
function hint(){
 status.textContent=standalone?'Das Spiel ist bereits als Web-App geöffnet.':appleMobile?
  'Für Vollbild in Safari auf „Teilen“ und „Zum Home-Bildschirm“ tippen. Öffne das Spiel dann über sein Symbol.':
  'Vollbild ist hier gesperrt. Öffne das Spiel direkt im Browser oder wähle Vollbild im Browsermenü.'
 status.hidden=false
 clearTimeout(timer);timer=setTimeout(()=>status.hidden=true,6500)
}
export async function toggleScreen(){
 const on=active(),method=on?(document.exitFullscreen||document.webkitExitFullscreen||document.webkitCancelFullScreen):
  (root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen)
 if(!method||!on&&(document.fullscreenEnabled??document.webkitFullscreenEnabled)===false){hint();return}
 try{
  await method.call(on?document:root)
  update()
 }catch{hint()}
}
export function initScreen(touch){
 button.classList.toggle('mobile',touch)
 button.addEventListener('click',()=>{button.blur();toggleScreen()})
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,update)
 for(const name of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(name,hint)
 update()
}
export function placeScreen(s,touch,menu){
 const hide=!!menu||(!touch&&(s.duo||s.phase!=='field'))
 if(button.hidden!==hide)button.hidden=hide
 if(touch&&s.started&&button.parentNode===document.body){
  document.querySelector('#touch .quick [data-pad=pause]').after(button)
 }
}
