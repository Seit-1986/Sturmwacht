from pathlib import Path
src=Path('game.js')
s=src.read_text().replace('let nextAttack=0',"""import {arena,patterns} from './arena.js'
const stageArena=arena(scene)
let nextAttack=0""")
s=s[:s.index('function challenge')] +Path('duel.txt').read_text()+s[s.index('const courses='):]
i=s.index('   a.position.set(sin(t*(.66');s=s[:i]+'   bossPose()\n'+s[s.index('  }else{',i):]
s=s.replace('s.outerMax*s.phaseLimit/4','s.outerMax*s.phaseLimit/3').replace("if(!s.outer)victory()","if(!s.outer)s.timer=1.6").replace('s.guard=1.94+s.stage*.117;s.phaseLimit--;','s.guard=1.38+s.stage*.087;s.phaseLimit--;burst(u.x,u.y,u.z,0x55ccff,25);nextAttack=Math.min(nextAttack,1.3);')
s=s.replace('regionMap.root.visible=true;lighting()', 'stageArena.root.visible=false;regionMap.root.visible=true;lighting()')
s=s.replace('s.timer>1.6&&s.guard','s.timer>1.6&&s.guard')
s=s.replace('p.n?2.45:1.55','p.n||touch?2.72:1.56').replace('(p.n?8:1.65)','(p.n?8:touch?2.25:1.65)')
src.write_text(s)
