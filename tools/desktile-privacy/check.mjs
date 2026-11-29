import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHTML} from 'linkedom';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..');
const urlIndex=process.argv.indexOf('--url');
const base=urlIndex>=0?new URL(process.argv[urlIndex+1]):null;
const report=path.resolve(root,'../desktile-privacy-evidence',base?.hostname==='nicoathesix.github.io'?'live-check-report.json':base?'local-http-report.json':'content-check-report.json');
const site=new URL('https://nicoathesix.github.io/MyPortfolio/');
const manifestPath=path.join(root,'desktiles/privacy-source-manifest.json');
console.log(`輸入來源清單：${manifestPath}\n輸入政策原文：${path.join(here,'sources')}\n輸入公開網站：${base?.href||root}\n輸出檢查報告：${report}`);
const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
const normalize=text=>text.replaceAll('\r\n','\n');
const words=text=>text.replace(/\s+/g,'');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(manifest.documents.length,2);
assert.equal(manifest.updated,'2026-11-29');
assert.equal(manifest.publicFiles.length,4);
assert(!JSON.stringify(manifest).includes('D:'));
let links=0;
const pages=[];
for(const record of manifest.documents){
  const raw=await readFile(path.join(here,'sources',record.source));
  assert.equal(sha(raw),record.sha256);
  const html=await readFile(path.join(root,'desktiles',record.html),'utf8');
  const {document}=parseHTML(html);
  assert.equal(document.documentElement.lang,record.language);
  assert.equal(document.querySelectorAll('h1').length,1);
  assert.equal(document.querySelectorAll('.privacy-body h2').length,7);
  assert.equal(words(document.querySelector('.privacy-body').textContent),words(raw.toString('utf8').replace(/^#{1,6} /gm,'')),'原文不可改寫或漏段');
  assert.equal(document.querySelectorAll('script').length,0,'政策閱讀不依賴JavaScript');
  assert(!document.querySelector('meta[name="robots"][content*="noindex"]'));
  const canonical=new URL('desktiles/'+record.html.replace(/index\.html$/,''),site).href;
  assert.equal(document.querySelector('link[rel="canonical"]').href,canonical);
  for(const language of ['zh-Hant','en','x-default'])assert(document.querySelector(`link[hreflang="${language}"]`));
  const other=manifest.documents.find(d=>d.language!==record.language);
  const switchLink=document.querySelector('header nav a');
  assert.equal(new URL(switchLink.getAttribute('href'),canonical).href,new URL('desktiles/'+other.html.replace(/index\.html$/,''),site).href);
  assert(document.querySelector('.privacy-body').textContent.includes('nick5901879@gmail.com'));
  assert.equal(document.querySelector('.privacy-body a').href,'https://privacy.microsoft.com/privacystatement');
  const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
  assert.equal(ids.length,new Set(ids).size);
  for(const node of document.querySelectorAll('a[href],link[href],img[src]')){
    const value=node.getAttribute('href')||node.getAttribute('src');
    if(/^(https?:|mailto:)/i.test(value))continue;
    const target=new URL(value,canonical);
    if(target.hash&&target.pathname===new URL(canonical).pathname)assert(ids.includes(decodeURIComponent(target.hash.slice(1))));
    else{
      let relative=decodeURIComponent(target.pathname.slice('/MyPortfolio/'.length));
      if(relative.endsWith('/'))relative+='index.html';
      assert((await stat(path.join(root,relative))).isFile(),`Missing ${relative}`);
    }
    links++;
  }
  pages.push({language:record.language,url:canonical,sourceSha256:record.sha256});
}
console.log(`[1/3] 兩份完整原文、來源雜湊、日期、語言互連與${links}個本機連結通過。`);
for(const file of ['desktiles/index.html','desktiles/en/index.html']){
  const {document}=parseHTML(await readFile(path.join(root,file),'utf8'));
  assert.equal(document.querySelectorAll('.privacy-policy-link').length,1);
}
const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
for(const page of pages)assert(sitemap.includes(page.url));
for(const file of ['desktiles/source-manifest.json','desktiles/release.mjs'])assert.equal(normalize(await readFile(path.join(root,file),'utf8')),normalize(execFileSync('git',['show','6ed83c1ad47ea9aff8e1116500aa319d6affff70:'+file],{cwd:root,encoding:'utf8'})),'App版本與發行清單不可變更');
console.log('[2/3] 雙語產品入口與sitemap通過；App版本及下載來源清單未變。');
const http=[];
if(base){
  for(const file of [...manifest.publicFiles.map(p=>'desktiles/'+p),'desktiles/index.html','desktiles/en/index.html','sitemap.xml']){
    const url=new URL(file.replace(/index\.html$/,''),base);
    if(base.hostname==='nicoathesix.github.io')url.searchParams.set('release','v1.39');
    const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(20000)});
    assert.equal(response.status,200,`${url} HTTP ${response.status}`);
    if(file.endsWith('.html'))assert(response.headers.get('content-type')?.includes('text/html'));
    const actual=await response.text(),expected=await readFile(path.join(root,file),'utf8');
    assert.equal(normalize(actual),normalize(expected),`${file} HTTP內容不同`);
    http.push({file,url:url.href,status:response.status,sha256:sha(actual)});
    console.log(`[3/3] 公開HTTP內容核對 ${http.length}/7：${file}`);
  }
}
await mkdir(path.dirname(report),{recursive:true});
await writeFile(report,JSON.stringify({passed:true,pages,localLinks:links,publicReadWithoutScripts:true,appReleaseUnchanged:true,http,hardwareMobileTest:false},null,2)+'\n');
console.log(`[3/3] 完成：${report}`);
