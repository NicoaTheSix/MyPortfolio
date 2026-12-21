import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
import {BANK} from './bank.js?v=extreme';import {LEVELS} from './levels.js?v=extreme';import {selectSet} from './sets.js?v=extreme';
import {createGame,dispatch,step,state,jobs,undo,reset,exposed,SLOT_COUNT} from './rules.js?v=screen1';
import {solveHint,hintSnapshot} from './hints.js?v=screen1';import {previewDispatch,relaySlots} from './preview.js?v=screen1';
export const dir=fileURLToPath(new URL('.',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
export function checkGame(){
 console.log('[1/6] Five-slot rotation/capacity/undo and genuine relay fixture.');assert.equal(SLOT_COUNT,5);
 LEVELS[0]={width:5,height:1,pixels:Array(5).fill('A'),queues:[Array.from({length:6},()=>({color:'A',total:1,entry:'N'})),[],[]]};
 const cap=createGame(0);for(let n=0;n<5;n++)assert.equal(dispatch(cap,0).slot,n);assert.equal(dispatch(cap,0).ok,false);const serviced=[];while(state(cap)==='moving')serviced.push(step(cap).slot);assert.deepEqual(serviced,[0,1,2,3,4]);assert(undo(cap).ok);assert.equal(cap.removed,0);assert.equal(cap.slots.length,5);assert.equal(cap.slots.filter(Boolean).length,4);assert.equal(undo(cap).ok,false);reset(cap);assert.equal(cap.slots.length,5);
 LEVELS[0]={width:2,height:1,pixels:['A','B'],queues:[[],[],[]]};const relay=createGame(0);relay.slots[0]={color:'B',left:1,total:1,entry:'W'};relay.slots[1]={color:'A',left:1,total:1,entry:'W'};const before=jobs(relay);assert.equal(step(relay).slot,1);assert.deepEqual(relaySlots(before,relay),[0]);const active=jobs(relay);assert.deepEqual(relaySlots(active,relay),[]);
 console.log('[2/6] All16 actual rules: hints, preview vs actual pixel order, relay, retry.');
 const rows=[];let relayExample=null,deadExample=null;
 for(const [i,d]of BANK.entries()){
  LEVELS[0]=d;const g=createGame(0),route=[];let previewChecks=0,relays=0,maxHintMs=0;
  while(state(g)!=='won'){
   const original=JSON.stringify(g),started=performance.now(),h=solveHint(g);maxHintMs=Math.max(maxHintMs,performance.now()-started);assert.equal(h.status,'move',d.id+' '+JSON.stringify(h));
   const p=previewDispatch(g,h.column);assert.equal(JSON.stringify(g),original);assert(p.ok);assert.equal(g.undoLeft,1);
   const r=dispatch(g,h.column),actual=[];assert(r.ok);route.push(h.column);
   let e;while(true){const waiting=jobs(g);e=step(g);if(!e)break;if(e.slot===r.slot)actual.push(e.pixel);const opened=relaySlots(waiting,g);if(opened.length){relays+=opened.length;if(!relayExample)relayExample={id:d.id,route:[...route],removed:g.removed,slots:opened};}}
   assert.deepEqual(actual,p.pixels);assert.equal(actual.length,p.moved);assert.equal(p.total-p.moved,p.remaining);assert(route.length<=20);previewChecks++;
  }
  assert.equal(g.removed,120);assert(g.slots.every(s=>!s));assert.equal(g.queues.flat().length,0);assert.equal(g.undoLeft,1);reset(g);assert.equal(g.removed,0);assert.deepEqual(g.queues,d.queues);
  rows.push({id:d.id,title:d.name,slots:5,dispatches:route.length,previewChecks,relays,maxHintMs:Math.round(maxHintMs),route});console.log(`  ${i+1}/16 ${d.id}: ${route.length} moves, ${previewChecks} exact previews, ${relays} relays, hint max ${Math.round(maxHintMs)}ms`);
 }
 assert(relayExample);
 console.log('[3/6] Dead/unknown/waiting and historical timing-warning regression.');
 LEVELS[0]=BANK[0];const fresh=createGame(0);assert.equal(solveHint(fresh,{maxStates:0}).status,'unknown');assert.equal(solveHint(fresh,{timeLimit:0}).status,'unknown');
 const moving=hintSnapshot(fresh);moving.slots[4]={color:moving.pixels[0],entry:'N',total:1,left:1};assert.equal(solveHint(moving).status,'waiting');
 let random=12345;for(let attempt=0;attempt<200&&!deadExample;attempt++){const g=createGame(0),route=[];for(let n=0;n<20;n++){const choices=g.queues.flatMap((q,c)=>q.length?[c]:[]);if(!choices.length||state(g)==='blocked'||state(g)==='won')break;random=(Math.imul(random,1664525)+1013904223)>>>0;const c=choices[random%choices.length];if(!dispatch(g,c).ok)break;route.push(c);while(step(g)){};}if(state(g)==='blocked'){assert.equal(solveHint(g).status,'dead');deadExample={id:BANK[0].id,route,removed:g.removed};}}
 assert(deadExample,'Five-slot real blocked example');
 const seeded=selectSet(15)[0];LEVELS[0]=seeded;const timing=createGame(0);timing.slots=[null,null,null];for(const lane of [3,1,1,1,1,1,1,1,2,3,3,3,2,2]){assert(dispatch(timing,lane-1).ok);while(step(timing)){}}
 const warning=solveHint(timing);assert.equal(warning.status,'timing');assert(!('column' in warning));
 console.log('[4/6] Original image/queue/seed files unchanged; 10000 unique reproducible draws.');
 const registry=JSON.parse(fs.readFileSync(path.join(dir,'image-sources.json'),'utf8'));assert.equal(BANK.length,16);assert.equal(registry.works.length,16);let imageBytes=0;
 for(const file of ['bank.js','sets.js','levels.js','image-sources.json']){const old=execFileSync('git',['show','19a84af:games/pixel-movers/'+file],{cwd:path.resolve(dir,'../..'),maxBuffer:3000000});assert.equal(fs.readFileSync(path.join(dir,file),'utf8').replaceAll('\r\n','\n'),old.toString().replaceAll('\r\n','\n'),file+' unchanged text across Windows checkout');}
 for(const d of BANK){const img=fs.readFileSync(path.join(dir,d.source.thumbnail));assert.equal(hash(img),d.source.sha256);imageBytes+=img.length;assert.equal(d.source.imageRights,'CC0 Public Domain Designation');for(const color of 'ABCD')assert.equal(d.pixels.filter(c=>c===color).length,d.queues.flat().filter(t=>t.color===color).reduce((n,t)=>n+t.total,0));}
 const seen=new Set();for(let seed=0;seed<10000;seed++){const a=selectSet(seed).map(d=>d.id),b=selectSet(seed).map(d=>d.id);assert.equal(new Set(a).size,10);assert.deepEqual(a,b);assert(!seen.has(a.join()));seen.add(a.join());}
 console.log('[5/6] Preview flooding, no input mutation while moving/full and selector validation.');
 LEVELS[0]=BANK[0];const g=createGame(0);for(let n=0;n<5;n++)assert(dispatch(g,0).ok);assert.equal(previewDispatch(g,1).ok,false);const snap=JSON.stringify(g);step(g);for(let c=0;c<3;c++){const frozen=JSON.stringify(g);previewDispatch(g,c);assert.equal(JSON.stringify(g),frozen);}assert.notEqual(JSON.stringify(g),snap);assert.equal(previewDispatch(createGame(0),99).ok,false);
 const result={slots:5,lanes:3,poolSize:16,selectionSize:10,rows,all16Won:true,previewChecks:rows.reduce((n,r)=>n+r.previewChecks,0),fifthSlotServiced:true,capacityRejectsSixth:true,relayExample,deadExample,historicalThreeSlotTimingWarning:true,unknown:true,imagesAndSeedDataUnchanged:true,imageBytes,seedSamples:10000,note:'Five slots intentionally changes available capacity and difficulty; old three-slot extreme metrics do not describe this release.'};
 console.log('[6/6] PASS: 16 five-slot wins, exact previews and actual relay events.');return result;
}
