from pathlib import Path
src=Path('index.html')
s=src.read_text().replace('<title>', '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Sturmwacht">\n<title>')
s=s.replace('<script>/*js*/</script>', '''<button id="fullscreen" type="button" aria-keyshortcuts="V" aria-label="Vollbild einschalten" hidden>
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
<path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/>
<path d="M9 3V9H3 M15 3V9H21 M21 15H15V21 M3 15H9V21"/>
</svg>
</button>
<div id="screenHint" role="status" hidden></div>
<script>/*js*/</script>''')
src.write_text(s)
src=Path('game.js')
s=src.read_text().replace("import {touch,controls}", "import {initScreen,placeScreen,screenTitle,toggleScreen} from './fullscreen.js'\nimport {touch,controls}")
s=s.replace(" let w=innerWidth,h=innerHeight,count=s.duo?2:1"," let w=innerWidth,h=innerHeight,count=s.duo?2:1\n document.documentElement.style.setProperty('--ui-scale',Math.min(1.16,w/1060,h/704))")
s=s.replace("resize();window.addEventListener('resize',resize)", """initScreen(touch)
resize();window.addEventListener('resize',()=>{
 resize()
 if(menu)draw()
})""")
s=s.replace(" menu=m;free();modal.hidden=false;", " menu=m;free();placeScreen(s,touch,menu);modal.hidden=false;")
s=s.replace("btn('resume','Weiterspielen',true)+btn('map'", "btn('resume','Weiterspielen',true)+btn('fullscreen',screenTitle())+btn('map'")
s=s.replace("['Weltkarte und Schnellreise','M']", "['Weltkarte und Schnellreise','M'],['Vollbild ein oder aus','V']")
s=s.replace("function action(a){", "function action(a){\n if(a==='fullscreen'){toggleScreen();return}")
s=s.replace(" if(k==='Tab')return", " if(k==='KeyV'){e.preventDefault();toggleScreen();return}\n if(k==='Tab')return")
s=s.replace(" touchUI();drawUI(s,t)"," touchUI();placeScreen(s,touch,menu);drawUI(s,t)")
src.write_text(s)
src=Path('touch.js')
s=src.read_text().replace("if(e.pointerType==='mouse'||paused())return","if(e.pointerType==='mouse'||paused()||e.target.closest('#fullscreen'))return")
src.write_text(s)
