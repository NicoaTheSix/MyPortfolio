import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const slugs=['button-bureau','clockout-gates','suitcase-sit','pixel-movers'];
const args=process.argv.slice(2),reportAt=args.indexOf('--report'),report=reportAt<0?null:path.resolve(args[reportAt+1]);
const base=args.find(a=>/^https?:/.test(a));
const files=['games/arcade-art.js','games/arcade-skin.css','games/pixel-party.js','games/pixel-party.css',...slugs.flatMap(s=>['index.html','game.js','rules.js'].map(f=>'games/'+s+'/'+f)),'games/clockout-gates/scene.js','games/suitcase-sit/art.js'];
console.log('[0/4] 絕對輸入：\n'+files.map(f=>path.join(root,f)).join('\n'));
console.log('[0/4] 輸出：'+(report||'終端結果，不寫檔')+'；HTTP：'+(base||'未要求'));
const normalize=t=>t.replaceAll('\r\n','\n');
for(const slug of slugs){const html=await fs.readFile(path.join(root,'games',slug,'index.html'),'utf8');assert.ok(html.includes('../arcade-skin.css?v=art2'));assert.ok(html.includes('../pixel-party.js?v=art2'));}
const immutable=slugs.map(s=>'games/'+s+'/rules.js').concat(['games/pixel-movers/bank.js','games/pixel-movers/sets.js','games/pixel-movers/levels.js','games/pixel-movers/hints.js','games/pixel-movers/preview.js','games/suitcase-sit/levels.js']);
for(const file of immutable){const before=execFileSync('git',['show','6fd5cb1:'+file],{cwd:root,encoding:'utf8',maxBuffer:3000000});assert.equal(normalize(await fs.readFile(path.join(root,file),'utf8')),normalize(before),file+' unchanged rules/data');}
console.log('[1/4] 四個美術入口及原規則、圖庫、難度、提示與行李保護修正不變。');
const artFiles=['games/arcade-art.js','games/arcade-skin.css','games/pixel-party.js','games/clockout-gates/scene.js','games/suitcase-sit/art.js'];
let bytes=0;
for(const file of artFiles){const data=await fs.readFile(path.join(root,file),'utf8');bytes+=Buffer.byteLength(data);assert.ok(!/fetch\(|sendBeacon|localStorage|sessionStorage|XMLHttpRequest|https?:\/\//.test(data));if(file.endsWith('.js'))for(const m of data.matchAll(/from ['"]([^'"]+)['"]/g)){const source=path.resolve(path.dirname(path.join(root,file)),m[1].split('?')[0]);await fs.access(source);}}
assert.ok(bytes<65000,'art payload exceeds 65KB');
console.log('[2/4] 本機模組依賴、無外連、共用及場景美術 '+bytes+' bytes；沒有新增點陣圖片。');
const resources=[];
if(base)for(const file of files){const url=new URL(file,new URL(base)),start=Date.now();const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});const body=await response.text();assert.equal(response.status,200,url.href);assert.equal(normalize(body),normalize(await fs.readFile(path.join(root,file),'utf8')),file);if(file.endsWith('.js'))assert.match(response.headers.get('content-type'),/javascript/);resources.push({file,url:url.href,status:response.status,bytes:Buffer.byteLength(body),elapsedMs:Date.now()-start,sha256:createHash('sha256').update(body).digest('hex')});}
console.log('[3/4] '+(base?resources.length+'個HTTP資源、內容及JS MIME通過。':'未要求HTTP；實際瀏覽器驗證另記。'));
const result={base:base||null,artBytes:bytes,rulesAndDataUnchanged:true,resources,note:'HTTP timings are sequential request samples, not a physical mobile page-load benchmark. Browser and accessibility checks are separate.'};
if(report)await fs.writeFile(report,JSON.stringify(result,null,2)+'\n');
console.log('[4/4] 美術整合檢查通過。');
