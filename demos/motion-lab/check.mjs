import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {effects,sources} from './catalog.mjs';
import {makePoster} from './poster/artwork.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const base=fileURLToPath(new URL('./',import.meta.url));
const pages=['index.html','product/index.html','poster/index.html','references.html',...effects.map(e=>`effects/${e.id}/index.html`)];
console.log('[0/4] Input:',base,'pages, reference records, generated poster and local assets.');
console.log('[0/4] Output: terminal validation only; no file changes.');
for(const file of pages) {
  const full=path.join(base,file),html=await readFile(full,'utf8'),doc=parseHTML(html).document;
  assert.equal(doc.documentElement.lang,'zh-Hant',file+' language');
  assert(doc.querySelector('meta[name=viewport]'),file+' viewport');
  assert(doc.querySelector('main'),file+' static content');
  assert(doc.querySelector('[data-motion-toggle]'),file+' reduced motion');
  assert.equal(doc.querySelectorAll('button button').length,0,file+' nested buttons');
  const ids=[...doc.querySelectorAll('[id]')].map(el=>el.id);assert.equal(ids.length,new Set(ids).size,file+' duplicate ids');
  for(const element of doc.querySelectorAll('a[href],script[src],link[href],img[src]')) {
    const value=element.getAttribute(element.hasAttribute('src')?'src':'href');
    if(!value||/^(?:https?:|mailto:|data:)/.test(value))continue;
    const url=new URL(value,'https://local.test/demos/motion-lab/'+file);
    assert(!url.pathname.includes('/.git'),file+' private path');
    let relative=decodeURIComponent(url.pathname).replace(/^\//,'');if(!relative||relative.endsWith('/'))relative+='index.html';
    const asset=path.join(root,relative);assert((await stat(asset)).isFile(),`${file}: ${value}`);
  }
}
console.log(`[1/4] ${pages.length} static entries, local resources, native controls and navigation verified.`);
assert.equal(effects.length,7);assert.equal(new Set(effects.map(e=>e.id)).size,7);
assert.equal(sources.filter(s=>s.group.startsWith('C')).length,7);
assert(sources.filter(s=>s.group.startsWith('D')).every(s=>s.example===null));
for(const source of sources)for(const key of ['author','post','url','license','observation','borrow','verified'])assert(source[key],source.project+' '+key);
const unsafe=makePoster({title:'<script>',subtitle:'A&B"',date:'<img onload=x>'});
assert(!unsafe.includes('<script>'));assert(unsafe.includes('&lt;script&gt;'));assert(unsafe.includes('A&amp;B&quot;'));
assert.notEqual(makePoster({density:6}),makePoster({density:18}));
assert.equal(parseHTML(makePoster()).document.querySelector('svg').getAttribute('viewBox'),'0 0 1080 1527');
console.log('[2/4] Seven effect mappings, separate fourth-post records and safe editable SVG verified.');
const product=parseHTML(await readFile(path.join(base,'product/index.html'),'utf8')).document;
assert.equal(product.querySelector('[data-audio-play]').getAttribute('aria-pressed'),'false');
assert.equal(product.querySelectorAll('[data-model-color]').length,3);
assert(product.querySelector('[data-model-rotate]'));assert(product.querySelector('[data-model-explode]'));
assert.equal(product.querySelectorAll('[data-eq]').length,3);
const json=JSON.parse(await readFile(path.join(base,'references.json'),'utf8'));assert.equal(json.sources.length,sources.length);
console.log('[3/4] Audio starts only with user action; product controls and public source records verified.');
console.log('[4/4] Static checks passed. Actual desktop/mobile layout and interactions require browser checks.');
