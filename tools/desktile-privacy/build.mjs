import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {Marked} from 'marked';
import {parseHTML} from 'linkedom';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..');
const source=path.join(here,'sources');
const importPosition=process.argv.indexOf('--source-root');
const importRoot=importPosition>=0?path.resolve(process.argv[importPosition+1]):null;
const site='https://nicoathesix.github.io/MyPortfolio/';
const records=[
  {lang:'zh-Hant',file:'zh-tw.md',input:'zh-tw/privacy.md',html:'privacy/index.html',hash:'6fc5ebe19fa4a454aa2be672bbf47acfab38489217fcdb59492e5dc8024d0ddd'},
  {lang:'en',file:'en-us.md',input:'en-us/privacy.md',html:'en/privacy/index.html',hash:'8d2e4eb8400aed02a5cd90c23745a1862c38d0f0f6a197670df92b2dfbb037d6'},
];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=s=>s.replace(/\s+/g,'');
console.log(`輸入政策目錄：${importRoot||source}\n輸入／輸出原文封存：${source}\n輸出繁中：${path.join(root,'desktiles/privacy/index.html')}\n輸出英文：${path.join(root,'desktiles/en/privacy/index.html')}\n輸入／輸出入口：${path.join(root,'desktiles/index.html')}\n輸入／輸出入口：${path.join(root,'desktiles/en/index.html')}\n輸出來源清單：${path.join(root,'desktiles/privacy-source-manifest.json')}`);
await mkdir(source,{recursive:true});
for(const record of records){
  if(importRoot){
    const incoming=path.join(importRoot,record.input);
    assert.equal(sha(await readFile(incoming)),record.hash,`來源雜湊不符：${incoming}`);
    await copyFile(incoming,path.join(source,record.file));
  }
  const bytes=await readFile(path.join(source,record.file));
  assert.equal(sha(bytes),record.hash,`原文封存雜湊不符：${record.file}`);
  record.markdown=bytes.toString('utf8');
}
console.log('[1/3] 兩份來源文件與已核對SHA-256完全相同。');
const parser=new Marked({gfm:false});
const metadata=[];
for(const record of records){
  const english=record.lang==='en';
  const prefix=english?'../../':'../';
  const other=english?'../../privacy/':'../en/privacy/';
  const title=record.markdown.match(/^# (.+)$/m)[1];
  let section=0;
  const toc=[];
  const policy=parser.parse(record.markdown).replace(/<h2>(.*?)<\/h2>/g,(_,label)=>{section++;toc.push(`<a href="#section-${section}">${label}</a>`);return `<h2 id="section-${section}">${label}</h2>`;}).replaceAll('https://privacy.microsoft.com/privacystatement','<a href="https://privacy.microsoft.com/privacystatement" rel="noopener noreferrer">https://privacy.microsoft.com/privacystatement</a>');
  const rendered=parseHTML(`<article>${policy}</article>`).document.querySelector('article');
  assert.equal(text(rendered.textContent),text(record.markdown.replace(/^#{1,6} /gm,'')),'轉HTML不可改動政策文字');
  const canonical=new URL('desktiles/'+record.html.replace(/index\.html$/,''),site).href;
  const zh=new URL('desktiles/privacy/',site).href;
  const en=new URL('desktiles/en/privacy/',site).href;
  const css=english?'../../privacy/privacy.css':'privacy.css';
  const description=english?'DeskTile Windows privacy policy. Last updated 29 November 2026.':'DeskTile Windows 版隱私權政策，更新日期：2026年11月29日。';
  const html=`<!doctype html><html lang="${record.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f6f5f0"><title>${escape(title)} | Nicoa’Lab</title><meta name="description" content="${description}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="zh-Hant" href="${zh}"><link rel="alternate" hreflang="en" href="${en}"><link rel="alternate" hreflang="x-default" href="${en}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:url" content="${canonical}"><link rel="icon" type="image/svg+xml" href="${prefix}assets/DeskTiles.svg"><link rel="stylesheet" href="${prefix}desktiles.css"><link rel="stylesheet" href="${css}"></head><body class="privacy-page"><a class="skip-link" href="#main">${english?'Skip to policy':'跳到政策內容'}</a><header class="privacy-header"><a class="privacy-brand" href="../"><img src="${prefix}assets/DeskTiles.svg" width="34" height="34" alt=""><span>DeskTile<small>Nicoa’Lab</small></span></a><nav aria-label="${english?'Language':'語言'}"><span aria-current="page">${english?'English':'繁體中文'}</span><a href="${other}" lang="${english?'zh-Hant':'en'}" hreflang="${english?'zh-Hant':'en'}">${english?'繁體中文':'English'} ↗</a></nav></header><div class="privacy-layout"><aside class="privacy-toc" aria-label="${english?'Contents':'目錄'}"><p>${english?'Contents':'本頁內容'}</p><nav>${toc.join('')}</nav></aside><main id="main" tabindex="-1"><article class="privacy-body">${policy}</article><footer class="privacy-footer"><a href="../">${english?'DeskTile product page':'DeskTile 產品頁'} ↗</a><a href="${other}" lang="${english?'zh-Hant':'en'}">${english?'繁體中文政策':'English policy'} ↗</a></footer></main></div></body></html>\n`;
  const output=path.join(root,'desktiles',record.html);
  await mkdir(path.dirname(output),{recursive:true});await writeFile(output,html);
  metadata.push({language:record.lang,source:record.file,sha256:record.hash,html:record.html,htmlSha256:sha(Buffer.from(html))});
}
console.log('[2/3] 中英文全文、日期、聯絡資訊、語言互連與SEO網址已輸出。');
for(const [file,label] of [['desktiles/index.html','隱私權政策'],['desktiles/en/index.html','Privacy policy']]){
  const location=path.join(root,file),html=await readFile(location,'utf8');
  const link=`<a class="privacy-policy-link" href="privacy/">${label} ↗</a>`;
  assert(html.includes('<footer class="page-footer">'));
  await writeFile(location,html.includes(link)?html:html.replace('<footer class="page-footer">','<footer class="page-footer">'+link));
}
await copyFile(path.join(here,'privacy.css'),path.join(root,'desktiles/privacy/privacy.css'));
await writeFile(path.join(root,'desktiles/privacy-source-manifest.json'),JSON.stringify({schemaVersion:1,project:'DeskTile privacy policy',updated:'2026-11-29',sourceCommit:'de3d0639b61e09a7115ebeae5d6afb1a92cf74cd',sourceInstruction:'b17c84059a6f2d3e',documents:metadata,generatedHtml:records.map(r=>r.html),publicFiles:[...records.map(r=>r.html),'privacy/privacy.css','privacy-source-manifest.json']},null,2)+'\n');
console.log('[3/3] 產品頁入口與政策來源清單完成；未改動DeskTile應用程式。');
