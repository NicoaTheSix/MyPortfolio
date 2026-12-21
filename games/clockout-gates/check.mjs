import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {DURATION,STEPS,createRun,tick,act,view,cue,token,required,useCard,pause,resume,withinLimits} from './rules.js';
const abs=f=>fileURLToPath(new URL(f,import.meta.url)),files=['index.html','game.css','game.js','rules.js','scene.js','elevator.svg'];
const args=process.argv.slice(2),url=args.includes('--url')?args[args.indexOf('--url')+1]:null;
console.log('[0/5] Inputs:',...files.map(abs),url||'static mode');console.log('[0/5] Output: terminal tests only; no file changes.');
function route(gates,{master=true,card=false,flip=false,exit=true,bribe=true}={}){
  const r=createRun(0);for(let s=0;s<12;s++){tick(r,STEPS[s].start);let now=STEPS[s].start+200;
    if(s<3)act(r,gates[s],now);
    else if([3,4,6,8].includes(s)&&master){for(let i=0;i<8&&!r.completed;i++){assert(act(r,cue(r),now));now+=200;}}
    else if(s===5)act(r,bribe?'left':'right',now);
    else if(s===7)act(r,card?'right':'left',now);
    else if([9,10].includes(s)){if(card&&s===10)assert(useCard(r,now));if(master){for(let b=0;b<(s===9?2:4);b++){now=STEPS[s].start+b*2000+300;tick(r,now);act(r,cue(r),now);}}else if(card&&s===10){tick(r,now+200);act(r,cue(r),now+200);}}
    else if(s===11){if(flip){assert(!withinLimits(r));assert(r.rescue>=3);act(r,'left',now);assert(r.flipUsed);assert(withinLimits(r));now+=200;}if(exit)act(r,'right',now);}
  }tick(r,DURATION);return r;
}
const master=route(['left','left','right']);assert(master.success);assert.equal(master.badges,3);assert.equal(master.rhythmHits,6);assert.equal(master.ending[0],'準點下班幻獸');assert(master.elapsed>=48000&&master.elapsed<=52000);
const rescue=route(['right','right','left'],{master:false,card:true,flip:true,bribe:false});assert(rescue.success);assert(rescue.flipUsed);assert(rescue.cardUsed);assert.equal(rescue.ending[0],'門禁卡傳說');
const failed=route(['right','right','left'],{master:false,exit:false,bribe:false});assert.equal(failed.status,'ended');assert.equal(failed.success,false);assert(failed.tasks>4||failed.meeting>20);
const missed=createRun(0);tick(missed,52000);assert(!missed.success);assert(missed.misses>0);
console.log('[1/5] Skill route, deliberately overloaded card rescue, failure, no-input timeout and distinct endings passed.');
const hard=createRun(0);act(hard,'right',100);tick(hard,4000);act(hard,'right',4200);tick(hard,8000);act(hard,'left',8200);tick(hard,12000);assert.equal(required(hard),3);const easier=createRun(0);act(easier,'left',100);tick(easier,4000);act(easier,'left',4200);tick(easier,8000);act(easier,'right',8200);tick(easier,12000);assert.equal(required(easier),2);tick(easier,16000);assert.equal(required(easier),3);
const boundary=createRun(0);const oldToken=token(boundary);act(boundary,'left',100);assert.equal(act(boundary,'right',4000,oldToken),false);assert.equal(boundary.choice,null);
const rhythm=createRun(0);tick(rhythm,36000);const first=cue(rhythm);assert(act(rhythm,first,36100));const score=rhythm.rescue;assert.equal(act(rhythm,first,36400),false);assert.equal(rhythm.rescue,score);const stale=token(rhythm);assert.equal(act(rhythm,'right',38100,stale),false);assert.equal(rhythm.answered,false);assert.equal(useCard(rhythm,38200),false);
const held=createRun(0);act(held,'left',100);pause(held,1500);const left=held.remaining;tick(held,90000);assert.equal(held.remaining,left);resume(held,100000);tick(held,102500);assert.equal(held.step,1);assert.equal(held.tasks,8);
const fresh=createRun(7);assert.deepEqual([fresh.tasks,fresh.meeting,fresh.step,fresh.badges,fresh.rescue,fresh.card,fresh.history.length,fresh.remaining],[4,10,0,0,0,false,0,52000]);
const discard=createRun(0);tick(discard,48000);discard.tasks=10;discard.meeting=55;for(let i=0;i<3;i++)act(discard,'left',48200+i*200);assert(withinLimits(discard));act(discard,'right',49000);assert(discard.success);assert.equal(discard.ending[0],'極限甩鍋王');
console.log('[2/5] Gate-dependent event difficulty, missed-input feedback, single light scoring, late input, pause/reset and emergency jettison passed.');
const html=await readFile(abs('index.html'),'utf8'),doc=parseHTML(html).document;
assert.equal(doc.documentElement.lang,'zh-Hant');assert.equal(doc.querySelectorAll('[data-lane]').length,2);for(const attr of ['data-start','data-replay','data-resume','data-power','data-reduce'])assert(doc.querySelector('['+attr+']'));for(const b of doc.querySelectorAll('button'))assert.equal(b.getAttribute('type'),'button');assert(doc.querySelector('noscript'));assert.equal(doc.querySelector('[data-sound]').getAttribute('aria-pressed'),'false');assert(doc.querySelector('link[rel=stylesheet]').href.includes('fun1'));
const source=(await Promise.all(['game.js','rules.js','scene.js'].map(f=>readFile(abs(f),'utf8')))).join('\n');assert(!/fetch\(|sendBeacon|localStorage|sessionStorage|document\.cookie|XMLHttpRequest|serviceWorker|https?:\/\//.test(source));assert(html.includes("connect-src 'none'"));assert(source.includes('./rules.js?v=pixel1'));assert(source.includes('./scene.js?v=pixel1'));
console.log('[3/5] Native controls, opt-in audio, cache-safe modules and no tracking/persistence verified.');
if(url){for(const f of files){const r=await fetch(new URL(f,url),{signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,f);assert.equal((await r.text()).replace(/\r\n/g,'\n'),(await readFile(abs(f),'utf8')).replace(/\r\n/g,'\n'),f+' public content');if(f.endsWith('.js'))assert(/javascript/.test(r.headers.get('content-type')));}assert.equal((await fetch(new URL('../button-bureau/',url))).status,200);assert.equal((await fetch(new URL('../../demos/motion-lab/',url))).status,404);console.log('[4/5] Six public files match; other game online and Motion Lab offline.');}else console.log('[4/5] HTTP not requested.');
console.log('[5/5] Rule/static checks passed; real-time browser operation and actual hardware are separate checks.');
