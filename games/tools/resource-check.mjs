import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const base=process.argv[2],output=process.argv[3]||null;
if(!base)throw Error('Supply site base URL ending /MyPortfolio/');
console.log('[0/3] Inputs (absolute): '+root+' and '+base);
console.log('[0/3] Output: '+(output||'terminal only'));
const names=['button-bureau','clockout-gates','suitcase-sit','pixel-movers'];
const files=['games/pixel-party.css','games/pixel-party.js','assets/fonts/fonts.css','assets/fonts/cubic-11.woff2'];
for(const name of names)for(const file of fs.readdirSync(root+'games/'+name)){
 if(/\.(html|css|js|svg)$/.test(file)||file==='image-sources.json')files.push('games/'+name+'/'+file);
}
const rows=[];
for(const file of files){
 const r=await fetch(new URL(file,base),{cache:'no-store',signal:AbortSignal.timeout(25000)});
 assert.equal(r.status,200,file);
 const bytes=Buffer.from(await r.arrayBuffer()),local=fs.readFileSync(path.join(root,file));
 if(file.endsWith('.woff2'))assert.deepEqual(bytes,local,file);
 else assert.equal(bytes.toString().replaceAll('\r\n','\n'),local.toString().replaceAll('\r\n','\n'),file);
 if(file.endsWith('.js'))assert(/javascript/.test(r.headers.get('content-type')),file);
 rows.push({file,status:r.status,match:true,bytes:bytes.length});
}
console.log('[1/3] All game/shared/font resources match actual files.');
for(const language of ['','en/']){
 const r=await fetch(new URL(language,base),{signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);
 const html=await r.text();for(const slug of names)assert(html.includes('games/'+slug+'/'),language+slug);
}
assert.equal((await fetch(new URL('demos/motion-lab/',base))).status,404);
console.log('[2/3] Bilingual homepage entries retained; Motion Lab remains offline.');
const result={base,passed:true,rows,homepageLanguages:2,motionLab:404};
if(output)fs.writeFileSync(output,JSON.stringify(result,null,2));
console.log('[3/3] PASS: HTTP/MIME/content checks; browser/hardware checks recorded separately.');
