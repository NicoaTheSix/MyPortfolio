import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {writeFile,readFile} from 'node:fs/promises';
import {BANK,KEYS,DURATIONS,CHORDS,idx,chroma,pc,ledgers,staffY,intervalQuality,deck,rng,emptyProgress,sanitizeProgress,newSession,nextCard,submit,paused,resumed,remaining,expire,finish,pulseResult} from './rules.js';
import {notation} from './notation.js';
import {mountArt} from './art.js';
const root=path.dirname(fileURLToPath(import.meta.url)),out=path.join(root,'check-report.json');
console.log(`輸入（絕對路徑）：${root}`);console.log(`輸出（絕對路徑）：${out}`);
const checks=[];let count=0;
function check(name,fn){fn();checks.push(name);console.log(`[${++count}/7] PASS ${name}`);}
const N=s=>({letter:s[0],octave:Number(s.at(-1)),...(s.includes('#')?{acc:1}:s.includes('b')?{acc:-1}:{})});
const letterValue={C:0,D:2,E:4,F:5,G:7,A:9,B:11},sharpOrder='FCGDAEB',flatOrder='BEADGCF';
function referencePitch(n,k=0){const effective=n.acc??(k>0&&sharpOrder.slice(0,k).includes(n.letter)?1:k<0&&flatOrder.slice(0,-k).includes(n.letter)?-1:0);return n.octave*12+letterValue[n.letter]+effective;}
check('pitch, clef, ledger and accidental fixtures',()=>{
 assert.equal(staffY(N('E4'),'treble'),112);assert.equal(staffY(N('G4'),'treble'),100);assert.equal(staffY(N('F3'),'bass'),76);
 assert.deepEqual(ledgers(N('C4'),'treble'),[-2]);assert.deepEqual(ledgers(N('C2'),'bass'),[-2,-4]);assert.deepEqual(ledgers(N('G5'),'treble'),[]);assert.deepEqual(ledgers(N('A5'),'treble'),[10]);
 assert.equal(pc(N('F4'),1),6);assert.equal(pc({...N('F4'),acc:0},1),5);assert.equal(pc(N('B4'),-1),10);assert.equal(pc({...N('B4'),acc:0},-1),11);assert.equal(pc(N('C4'),7),1);assert.equal(pc(N('C4'),-7),11);
 assert.equal(intervalQuality(N('F4'),N('B4')),'A4');assert.equal(intervalQuality(N('B4'),N('F5')),'d5');assert.equal(intervalQuality(N('E4'),N('F4')),'m2');
});
check('all five banks and every answer independently verified',()=>{
 const ids=new Set();for(const q of BANK){assert(!ids.has(q.id),q.id);ids.add(q.id);assert(q.level>=1&&q.level<=5);assert(q.explain[0]&&q.explain[1]);
  if(q.kind==='pulse'){assert.equal(q.level,2);continue;}
  assert.equal(new Set(q.choices.map(x=>x.id)).size,q.choices.length,q.id);assert.equal(q.choices.filter(x=>x.id===q.answer).length,1,q.id);
  if(q.topic==='key')assert.equal(q.answer,String((referencePitch(q.notes[0],q.key)%12+12)%12),q.id);
  if(['note','ledger'].includes(q.topic))assert.equal(q.answer,q.notes[0].letter);
  if(q.kind==='duration')assert.equal(Number(q.answer),{whole:4,half:2,quarter:1,eighth:.5,sixteenth:.25}[q.duration]);
  if(q.kind==='chord'){const p=q.upper.map(n=>referencePitch(n));const d=p.map(x=>x-p[0]);assert.deepEqual(d,CHORDS[q.answer].steps,q.id);for(const n of q.upper)assert(Math.abs(n.acc??0)<=2);}
  if(q.kind==='voices'){const all=[...q.upper,...q.lower].sort((a,b)=>referencePitch(a)-referencePitch(b));const n=q.target==='upper'?all.at(-1):all[0];assert.equal(q.answer,n.letter+n.octave,q.id);}
  if(q.kind==='interval'){const [a,b]=q.notes,steps=Math.abs((b.octave-a.octave)*7+'CDEFGAB'.indexOf(b.letter)-'CDEFGAB'.indexOf(a.letter))+1,semi=Math.abs(referencePitch(b)-referencePitch(a));const fixture={m2:[2,1],M2:[2,2],m3:[3,3],M3:[3,4],P4:[4,5],A4:[4,6],d5:[5,6],P5:[5,7],m6:[6,8],M6:[6,9],P8:[8,12]}[q.answer];assert.deepEqual([steps,semi],fixture,q.id);}
  for(const n of [...(q.upper??[]),...(q.lower??[]),...(q.notes??[])])assert.equal(chroma(n,q.key),referencePitch(n,q.key),q.id);
  for(const lang of ['zh','en']){const svg=notation(q,{lang});assert(svg.includes('<svg'));assert(!svg.includes('undefined'));assert(!svg.includes('NaN'));}
 }
 for(let level=1;level<=5;level++){const d=deck(level,rng(99));assert(d.length>=7);assert.equal(d.length,BANK.filter(x=>x.level===level).length);assert.equal(new Set(d.map(x=>x.id)).size,d.length);}
 assert.equal(new Set(BANK.filter(x=>x.level===5&&x.topic==='key').map(x=>x.key)).size,15);
 assert(BANK.some(x=>x.level===5&&x.kind==='voices'&&x.upper.length>1&&x.lower.length>1));
});
check('correct, wrong, retry, assistance and practice for every stage',()=>{
 for(let level=1;level<=5;level++){const p=emptyProgress(),s=newSession(level,'practice',0),q=BANK.find(x=>x.level===level&&x.kind!=='pulse');assert.equal(submit(s,q,'__wrong__',1500,p).ok,false);assert.equal(s.attempts,1);assert.equal(submit(s,q,q.answer,2500,p).ok,true);assert.equal(s.attempts,1);assert.equal(s.correct,0);assert.equal(s.solved,1);assert.equal(p.topics[q.topic].attempts,1);assert.equal(submit(s,q,q.answer,2600,p),null);
 nextCard(s,3000);assert.equal(submit(s,q,q.answer,4000,p).ok,true);assert.equal(s.correct,1);assert.equal(s.attempts,2);assert.equal(s.ms,2500);nextCard(s,5000);s.assisted=true;submit(s,q,q.answer,7000,p);assert.equal(s.attempts,2);assert.equal(s.solved,3);assert.equal(expire(s,1000000),false);finish(s,p);assert.equal(s.phase,'ended');assert.equal(submit(s,q,q.answer,1000001,p),null);}
});
check('challenge clock, hidden/pause freeze, timeout and restart',()=>{const p=emptyProgress(),s=newSession(5,'challenge',1000),q=BANK.find(x=>x.level===5);assert.equal(remaining(s,11000),50000);paused(s,11000);assert.equal(remaining(s,91000),50000);resumed(s,101000);assert.equal(s.deadline,151000);assert.equal(s.questionStart,91000);assert.equal(expire(s,150999),false);assert.equal(expire(s,151000),true);assert.equal(submit(s,q,q.answer,151000,p),null);const fresh=newSession(5,'challenge',200000);assert.equal(fresh.correct,0);assert.equal(remaining(fresh,200000),60000);});
check('steady-tap timing and free error recovery',()=>{assert.equal(pulseResult([0,1000,2000,3000,4000],60).ok,true);assert.equal(pulseResult([0,750,1500,2250,3000],80).ok,true);assert.equal(pulseResult([0,10,20,30,40],60).ok,false);assert.equal(pulseResult([0,1000],60).ok,false);assert.equal(pulseResult([0,2000,4000,6000,8000],60).ok,false);});
check('save schema, corruption, sanitization, scope and no audio/network',()=>{const p=emptyProgress(),q=BANK[0],s=newSession();submit(s,q,q.answer,700,p);assert.deepEqual(sanitizeProgress(JSON.parse(JSON.stringify(p))),p);assert.deepEqual(sanitizeProgress({version:9}),emptyProgress());assert.deepEqual(sanitizeProgress(null),emptyProgress());const bad=sanitizeProgress({version:1,topics:{note:{attempts:-4,correct:999,ms:NaN},foreign:{attempts:99}},levels:{1:{solved:-1,best:Infinity}}});assert.equal(bad.topics.note.correct,0);assert(!bad.topics.foreign);assert.equal(bad.levels[1].best,0);});
check('pixel art pauses scheduling when hidden or reduced motion is enabled',()=>{
 const originals={document:globalThis.document,matchMedia:globalThis.matchMedia,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
 const events=new Map(),mediaEvents=new Map(),frames=new Map(),colors=new Set();let id=0,draws=0;
 const doc={hidden:false,addEventListener:(k,f)=>events.set(k,f),removeEventListener:k=>events.delete(k)};
 const media={matches:false,addEventListener:(k,f)=>mediaEvents.set(k,f),removeEventListener:k=>mediaEvents.delete(k)};
 globalThis.document=doc;globalThis.matchMedia=()=>media;globalThis.requestAnimationFrame=f=>{frames.set(++id,f);return id;};globalThis.cancelAnimationFrame=i=>frames.delete(i);
 const context={set fillStyle(x){assert(/^#[0-9a-f]{6}$/i.test(x));colors.add(x);},fillRect(...xy){assert(xy.every(Number.isInteger));draws++;},clearRect(){},save(){},restore(){},translate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}};
 try{const canvas={getContext:()=>context},dispose=mountArt(canvas);assert.equal(canvas.width,280);assert.equal(frames.size,1);const f=frames.values().next().value;frames.clear();f(100);assert(draws>100);assert(colors.size<=48);doc.hidden=true;events.get('visibilitychange')();assert.equal(frames.size,0);doc.hidden=false;events.get('visibilitychange')();assert.equal(frames.size,1);media.matches=true;mediaEvents.get('change')();assert.equal(frames.size,0);media.matches=false;mediaEvents.get('change')();assert.equal(frames.size,1);dispose();assert.equal(frames.size,0);assert.equal(events.size,0);assert.equal(mediaEvents.size,0);}finally{Object.assign(globalThis,originals);}
});
const client=await readFile(path.join(root,'game.js'),'utf8');assert(!/new Audio|AudioContext|fetch\(|XMLHttpRequest|localStorage\.clear\(\)/.test(client));assert(client.includes("removeItem(KEY)"));
const report={status:'pass',timestamp:new Date().toISOString(),checks,cards:BANK.length,levels:[1,2,3,4,5].map(level=>({level,count:BANK.filter(q=>q.level===level).length,topics:[...new Set(BANK.filter(q=>q.level===level).map(q=>q.topic))]})),limits:['No actual device hardware tested by this script','No continuous score performance, audio or MIDI','Browser entry-point QA recorded separately']};await writeFile(out,JSON.stringify(report,null,2)+'\n');console.log(`PASS ${BANK.length} independent cards; report: ${out}`);
