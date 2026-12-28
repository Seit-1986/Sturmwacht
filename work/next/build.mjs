import {build} from "esbuild";
import fs from 'node:fs';
const r = await build({entryPoints:['game.js'],bundle:true,format:'iife',target:'safari15',minify:true,write:false,legalComments:'inline'});
const read=f=>fs.readFileSync(f,'utf8');
const font=(name,w)=>'data:font/woff2;base64,'+fs.readFileSync('../node_modules/@fontsource/'+name+'/files/'+name+'-latin-'+w+'-normal.woff2').toString('base64');
const css=read('style.css').replace('TITLEFONT',font('lilita-one',400)).replace('TEXTFONT',font('nunito-sans',800));
const licenses=['three','@fontsource/nunito-sans','@fontsource/lilita-one'].map(n=>read('../node_modules/'+n+'/LICENSE')).join('\n');
fs.writeFileSync('dist/index.html',read('index.html').replace('/*css*/',()=>css).replace('/*js*/',()=>r.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--\n'+licenses+'\n-->');
