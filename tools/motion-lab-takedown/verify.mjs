import {readFile,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../',import.meta.url));
const args=process.argv.slice(2),arg=name=>args.includes(name)?args[args.indexOf(name)+1]:null;
const url=arg('--url'),report=arg('--report');
console.log('[0/4] Input:',root,'Git snapshot e4fa021, index.html, en/index.html',url||'static only');
console.log('[0/4] Output:',report?path.resolve(report):'terminal only');
const files=execFileSync('git',['ls-tree','-r','--name-only','e4fa021','--','demos/motion-lab'],{cwd:root,encoding:'utf8'}).trim().split('\n');
for(const file of files){let exists=true;try{await access(path.join(root,file));}catch{exists=false;}assert(!exists,'Still published locally: '+file);}
for(const file of ['index.html','en/index.html'])assert(!(await readFile(path.join(root,file),'utf8')).includes('demos/motion-lab'),'Homepage entry remains');
console.log(`[1/4] ${files.length} Motion Lab files and bilingual entries removed.`);
const aliases=['demos/motion-lab/','demos/motion-lab/product/','demos/motion-lab/poster/',...['paper','orb','glass','goo','magnet','ink','trace'].map(x=>`demos/motion-lab/effects/${x}/`)];
const retained=['','en/','demos/lin-da/','demos/town-memory/','demos/pixel-pets/','demos/reptile-cafe/','demos/dayfold/','demos/visual-design/','desktiles/'];
const results=[];
if(url){
  for(const [i,file]of [...new Set([...files,...aliases])].entries()){
    const response=await fetch(new URL(file,url),{signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});
    results.push({path:file,status:response.status,expected:'404/410'});assert([404,410].includes(response.status),file+' still public: '+response.status);
    await response.arrayBuffer();if(i%10===9)console.log(`[2/4] ${i+1} removed URLs verified.`);
  }
  for(const file of retained){const response=await fetch(new URL(file,url),{signal:AbortSignal.timeout(20000)});assert.equal(response.status,200,file+' retained');const text=await response.text();if(['','en/'].includes(file))assert(!text.includes('demos/motion-lab'),'Public homepage entry remains');results.push({path:file,status:response.status,expected:200});}
  console.log(`[3/4] ${retained.length} retained public entries and bilingual homepage content verified.`);
}else console.log('[2/4] HTTP not requested.\n[3/4] Static removal check only.');
if(report)await writeFile(path.resolve(report),JSON.stringify({timestamp:new Date().toISOString(),url,original_snapshot:'e4fa021f17f1193f2fe02017c1c3e77400025e8e',removed_files:files.length,checks:results},null,2)+'\n');
console.log('[4/4] Takedown checks passed. Git history and local source archive remain available.');
