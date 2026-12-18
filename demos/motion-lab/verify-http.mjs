import {readFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const base=fileURLToPath(new URL('./',import.meta.url));
const url=new URL(process.argv[2]||'http://127.0.0.1:4312/MyPortfolio/demos/motion-lab/');
assert(['http:','https:'].includes(url.protocol));
console.log('[0/3] Input files (absolute directory):',base);
console.log('[0/3] Input public URL:',url.href);
console.log('[0/3] Output: terminal HTTP/content validation; no file changes.');
const files=[];
async function walk(dir='') {
  for(const entry of await readdir(path.join(base,dir),{withFileTypes:true})) {
    const file=path.posix.join(dir,entry.name);
    if(entry.isDirectory())await walk(file);
    else if(/\.(html|css|js|svg|png|json)$/.test(file)||['references.md','poster/artwork.mjs'].includes(file))files.push(file);
  }
}
await walk();console.log(`[1/3] ${files.length} public files enumerated.`);
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
for(let i=0;i<files.length;i++) {
  const file=files[i],remote=await fetch(new URL(file,url),{signal:AbortSignal.timeout(20000)});
  assert.equal(remote.status,200,file+' HTTP');
  let expected=await readFile(path.join(base,file)),actual=Buffer.from(await remote.arrayBuffer());
  if(!file.endsWith('.png')){expected=Buffer.from(expected.toString().replace(/\r\n/g,'\n'));actual=Buffer.from(actual.toString().replace(/\r\n/g,'\n'));}
  assert.equal(hash(actual),hash(expected),file+' content');
  if(/\.(m?js)$/.test(file))assert(/javascript/.test(remote.headers.get('content-type')),file+' module MIME');
  if(i%7===6||i===files.length-1)console.log(`[2/3] ${i+1}/${files.length} HTTP 200, matching content and script MIME.`);
}
console.log('[3/3] All public files match. Viewport and interaction checks are separate browser tests.');
