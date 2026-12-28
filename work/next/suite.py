from pathlib import Path
src=Path('../allchecks.mjs').read_text()
s=src.replace('s.kills=s.goal;resume(false);returnField();challenge();if(inside)enterCourse();p.gun=3;p.ammo=80;s.levels[3]=3','s.quest="ABCDE".slice(0,missions[k][2].length);s.kills=s.goal;resume(false);returnField();challenge();if(inside)enterCourse(false);p.gun=7;p.ammo=80;s.levels[7]=3')
s=s.replace('p.gun=4;p.ammo=4;s.levels[4]=3','p.gun=i<2?1:i<5?3:8;p.ammo=guns[p.gun].mag;s.levels[p.gun]=3')
s=s.replace('-3.39,3.39','-8,8').replace('9.3,19.5','7,21').replace('Math.hypot(x-q.x,z-q.z)','q.contains({x,z})?-10:Math.hypot(x-q.x,z-q.z)').replace('let best=0','let best=-20')
s=s.replace('if(warnings.length){','if(warnings.length){keys.add("ShiftLeft");')
s=s.replace('tick(2.2);let h=p.hp;tick(2.3)','tick(2.85);let h=p.hp;tick(2.3)')
s=s.replace("console.log('Dreisturm'", """console.log('pre',await check(`[1,2,3,5,7,8].map(k=>{
 goStage(k,false);enterCourse();let v=s.trial;let dest=course.end
 p.index=course.platforms.length-2;p.x=dest.x;p.z=dest.z;p.y=dest.y;tick(.03)
 return [k,s.mode,s.pre]
})`))
console.log('Dreisturm'""")
Path('suite.mjs').write_text(s)
