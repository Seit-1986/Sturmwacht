from pathlib import Path
src=Path('game.js')
s=src.read_text()
def sub(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+t+s[j:]
def rep(a,b):
 global s
 if a not in s:raise Exception(a)
 s=s.replace(a,b)
rep("m==='shop'?'wide'", "['shop','bag'].includes(m)?'wide'")
rep("content='<p>Falkental · '+","content='<p>'+names[s.realm]+' · '+")
rep("btn('duo',s.duo?", "btn('bag','Inventar & Upgrades · H',false,s.phase!=='field')+btn('duo',s.duo?")
rep("')',false,s.kills<s.goal)", "')',false,!s.ready)")
sub("  title='Falkental · Weltkarte'"," }else if(m==='help'||m==='duo')", """  title=names[s.realm]+' · Weltkarte';box.className='wide'
  let r=missions[s.stage],active=s.realm===regionFor(s.stage)
  content='<div class="worlds">'+names.map((a,i)=>btn('realm'+i,a+(i>regionFor(s.stage)?' · Boss '+(i*3):''),s.realm===i,i>regionFor(s.stage))).join('')+'</div>'+
   '<p><b class="gold">'+(s.win?'Freies Spiel':r[0])+'</b> '+(s.win?'Alle Tore sind offen.':active?r[1]+' '+(s.stage?'Nutze die Aktion direkt am Zeichen.':''):'Deine Aufgabe wartet in '+names[regionFor(s.stage)]+'.')+'</p>'+
   '<div class="map"><canvas id="atlas"></canvas><div class="ports">'+places.map(([name,x,z,ang,desc],i)=>btn('go'+i,(i+1)+' · '+name+'<small>'+desc+'</small>')).join('')+'</div></div><p>Türkis zeigt deinen Standort. Gelbe Buchstaben markieren offene Aufgaben. Die Zahlen sind Schnellreiseziele.</p>'
  foot=btn('pause','Menü')+btn('resume','Weiterspielen',true)
 }else if(m==='shop'||m==='bag'){
  const bag=m==='bag',next=s.levels.indexOf(0)
  title=(bag?'Inventar':'Waffenladen')+' · '+s.money+' Gold'
  let rows=guns.map((g,i)=>{
   let l=s.levels[i],price=l?upgradePrice(i):g.price,sel=players[0].gun===i
   if(bag&&!l)return ''
   let buy=btn('buy'+i,(l?'Upgrade · ':'Kaufen · ')+price+' Gold',s.money>=price,s.money<price)
   return '<div class="row '+(bag?sel:i===next?'sel':'')+'"><canvas data-weapon="'+i+'"></canvas><div class="details"><h2>'+(i+1)+' · '+g.name+'</h2><small>'+g.info+'<br>'+Math.round(g.dmg*(1+.36*Math.max(0,l-1)))+' Schaden · '+g.mag+' Schuss'+(l?' · Stufe '+l+' / 3':'')+'</small></div>'+
    (l?btn('equip'+i,sel?'Aktiv':'Anlegen',false,sel):'')+
    (bag?l<3?buy:'<span class="gold">Max.</span>':l?'':i===next?buy:btn('locked','Erst '+guns[i-1].name,false,true))+'</div>'
  }).join('')
  content='<div class="line"><span>'+(bag?'Jedes Upgrade erhöht den Grundschaden um 36 %.':next<0?'Alle Waffen gesammelt!':'Als Nächstes · '+guns[next].name)+'</span>'+btn(bag?'shop':'bag',bag?'Zum Laden':'Upgrades · H')+'</div>'
  if(bag)content+=actives().map(p=>'<div class="line"><b>'+(s.duo?'Spieler '+(p.n+1):'Vorräte')+'</b>'+btn('eat'+p.n,'Burger essen · '+p.bag[0],false,p.food===10||!p.bag[0]||!p.hp)+btn('sip'+p.n,'Wasser trinken · '+p.bag[1],false,p.thirst===10||!p.bag[1]||!p.hp)+'</div>').join('')
  content+=rows
  foot=btn('help','Steuerung')+btn('resume','Weiterspielen',true)
""")
rep("(bag?sel:i===next?'sel':'')","((bag?sel:i===next)?'sel':'')")
rep("['Waffe · Laden · Pause','1 – 5 · B · P oder Esc']", "['Waffe · Laden · Pause','1 – 9 · B · P oder Esc'],['Inventar · Verbesserungen','H'],['Burger essen · Wasser trinken','G · T']")
sub('<p>Schieße auf die goldene Raute', "Beim Grauen Dreisturm", """<p>Sammle Burger, Wasser und Verbandskästen ein. Sind beide Leisten voll, heilst du alle drei Sekunden ein Herz. Bei Hunger oder Durst verlierst du sofort und dann alle drei Sekunden ein Herz. Im Wasser bleiben Landgegner am Rand. Lava ist gefährlich.</p><p>Löse das Rätsel auf der Karte und besiege die angezeigte Zahl von Monstern. Triff im Kampf die goldene Raute. Bei blauem Schild ist der Boss geschützt. Meide rote Zonen und springe bei Druckwellen. Nach drei Phasen folgt der Sog. Überwinde den Parcours und zerstöre das Herz. Kerzen markieren Kontrollpunkte. Tentakel sind tödlich. Stacheln kosten ein Herz und geben Rückstoß 10. """)
rep("Falkental ist gerettet!", "Die drei Welten sind gerettet!")
rep("Erkunde das Tal", "Erkunde die Welten")
rep("+' Monster, um ihn herauszufordern.'", "+' Monster und löse die Aufgabe „'+missions[s.stage][0]+'“ in '+names[regionFor(s.stage)]+'.'")
rep("foot=btn('field','Zurück ins Dorf',true)", "foot=btn('field',s.realm===regionFor(s.stage)?'Weiter in '+names[s.realm]:'Tor öffnen · '+names[regionFor(s.stage)],true)")
sub('Triff draußen die goldene Raute', "'+boss.trial+", """Durchbrich die drei Phasen. Schieße auf die goldene Raute, weiche roten Flächen aus und springe über Druckwellen. Bei blauem Schild ist der Boss kurz geschützt.</p><h2>'+patterns[s.stage].name+'</h2><p>'+patterns[s.stage].hint+'</p><p>Wenn die Rüstung bricht, wirst du eingesaugt. Überwinde den Sprungparcours'+(isPath(boss.mode)?'.':' und löse dann die Spezialprüfung.')+'</p><h2>""")
rep("atlas($('#atlas'),players[0])","atlas($('#atlas'),players[0],s)")
rep("if(price>s.money||l>=3)return","if(price>s.money||l>=3||(!l&&(menu!=='shop'||i!==s.levels.indexOf(0)))||l&&menu!=='bag')return")
rep("save();show('shop')", "save();show(menu)")
rep("function action(a){", """function consume(p,i){
 let key=i?'thirst':'food'
 if(s.phase!=='field'||!p.hp||!p.bag[i]||p[key]===10)return
 p.bag[i]--;p[key]=10;p[i?'drink':'meal']=0;sound(720,.28);msg(p,i?'Wasser getrunken':'Burger gegessen')
}
function action(a){""")
rep("if(a==='shop'&&s.phase!=='field')return", """if((a==='shop'||a==='bag')&&s.phase!=='field'||a==='boss'&&!s.ready)return
 if(typeof a==='string'&&menu==='bag'&&/^(eat|sip)/.test(a)){consume(players[+a[3]],+a.startsWith('sip'));show('bag');return}
 if(typeof a==='string'&&menu==='map'&&a.startsWith('realm')){
  let i=+a[5]
  if(i>=0&&i<=regionFor(s.stage)){if(i!==s.realm)travel(i);show('map')}
  return
 }""")
rep("s.kills=0;s.goal=8;returnField()", "s.kills=0;s.goal=5;s.quest='';returnField()")
rep("equip(+a.slice(-1));show('shop')", "equip(+a.slice(-1));show(menu)")
rep("k==='KeyH'&&menu==='help'", "k==='KeyH'&&menu==='bag'")
rep(" if(menu){\n  if((['Escape'", """ if(menu){
  if(k==='KeyB'&&menu==='bag'||k==='KeyH'&&menu==='shop'){show(k==='KeyB'?'shop':'bag');return}
  if((['Escape'""")
rep("if(k==='KeyH'){show('help');return}", """if(k==='KeyH'&&s.phase==='field'){show('bag');return}
 if(k==='KeyG'||k==='KeyT')consume(players[0],+(k==='KeyT'))""")
rep("k==='KeyF'&&s.phase==='field'&&s.kills>=s.goal&&!s.win","k==='KeyF'&&s.phase==='field'&&s.ready")
rep(" draw();$('#load')"," simulate(0);draw();$('#load')")
src.write_text(s)
src=Path('touch.js')
s=src.read_text().replace('<button data-pad="boss">','<button data-pad="bag">Inventar</button><button data-pad="boss">').replace("'shop','map'", "'shop','bag','map'").replace('||s.win||s.kills<s.goal','||!s.ready').replace("button('map').hidden=button('shop')","button('bag').hidden=button('map').hidden=button('shop')").replace("players[0].safe)||s.phase==='duel'&&s.timer<=s.duration-6","players[0].safe||players[0].node)")
src.write_text(s)

