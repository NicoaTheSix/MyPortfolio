import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import * as bureau from '../button-bureau/rules.js?v=pixel1';
import * as gates from '../clockout-gates/rules.js?v=pixel1';
import * as suitcase from '../suitcase-sit/rules.js?v=pixel1';
import {packingHint} from '../suitcase-sit/coach.js?v=pixel1';
import * as movers from '../pixel-movers/rules.js?v=pixel1';
import {LEVELS} from '../pixel-movers/levels.js?v=extreme';
import {BANK} from '../pixel-movers/bank.js?v=extreme';
import {solveHint,hintSnapshot} from '../pixel-movers/hints.js?v=pixel1';
import {previewDispatch} from '../pixel-movers/preview.js?v=pixel1';
const root=fileURLToPath(new URL('../',import.meta.url)),report=process.argv[2]||null;
console.log('[0/5] Inputs (absolute): '+root);
console.log('[0/5] Output: '+(report||'terminal only'));
const r=bureau.createRound(0,()=>0,'cozy');
assert.equal(r.remaining,45000);bureau.stamp(r,1,10);assert.equal(r.misses,1);assert.equal(r.score,0);
for(let n=0;n<12;n++)bureau.stamp(r,r.target,100+n,()=>0);
assert.equal(r.score,16);assert(bureau.coffeeBreak(r,1000));assert.equal(r.remaining,52000);
assert(!bureau.coffeeBreak(r,1001));bureau.pauseRound(r,2000);const remaining=r.remaining;
bureau.tick(r,90000);assert.equal(r.remaining,remaining);bureau.resumeRound(r,90000);
bureau.tick(r,90000+remaining);assert(r.success);assert(!bureau.coffeeBreak(r,200000));
assert.equal(bureau.createRound(0).duration,15000);
console.log('[1/5] Bureau: 45s, one +8s, wrong click, 12 stamps, pause, success and original 15s.');
function gateRoute(mode){
 const r=gates.createRun(0,mode),time=t=>t*r.pace;
 for(let s=0;s<12;s++){
  gates.tick(r,time(gates.STEPS[s].start));let now=time(gates.STEPS[s].start+200);
  if(s<3)gates.act(r,['left','left','right'][s],now);
  else if([3,4,6,8].includes(s))for(let n=0;n<8&&!r.completed;n++){assert(gates.act(r,gates.cue(r),now));now+=200;}
  else if(s===5||s===7)gates.act(r,'left',now);
  else if(s===9||s===10)for(let beat=0;beat<(s===9?2:4);beat++){now=time(gates.STEPS[s].start+beat*2000+200);gates.tick(r,now);assert(gates.act(r,gates.cue(r),now));}
  else if(s===11)gates.act(r,'right',now);
 }
 assert(r.success);return r;
}
gateRoute('challenge');gateRoute('cozy');
const retry=gates.createRun(0,'cozy');gates.tick(retry,36000*1.4);
const rescue=retry.rescue,prior=JSON.stringify(retry.history);
for(let n=0;n<3;n++){gates.act(retry,'right',50500+n*100);assert(gates.retryScene(retry,51000+n*100));assert.equal(retry.rescue,rescue);assert.equal(JSON.stringify(retry.history),prior);}
assert.equal(retry.retriesLeft,0);assert(!gates.retryScene(retry,52000));
const paused=gates.createRun(0,'cozy');gates.pause(paused,1400);gates.resume(paused,10000);gates.tick(paused,11400);assert.equal(paused.elapsed,2000);
assert.equal(gates.createRun(0).retriesLeft,0);
console.log('[2/5] Gates: both complete routes, 1.4x real time, pause, three checkpoint retries, no repeated entry bonus.');
const suitcaseRows=[];
for(let level=0;level<3;level++){
 const g=suitcase.createGame(level,'cozy');
 // Start with an intentional wrong placement. The coach must recover without a reset.
 const first=Object.keys(g.items)[0];suitcase.act(g,{type:'place',id:first,x:1,y:0});
 let count=0;
 while(!g.won&&count++<100){
  const before=JSON.stringify(g),hint=packingHint(g);assert.equal(JSON.stringify(g),before);
  const outcome=hint.command.type==='close'?suitcase.attempt(g):suitcase.act(g,hint.command);
  assert(outcome.ok,JSON.stringify({level,hint,outcome}));
 }
 assert(g.won,'coach terminates '+level);assert(Object.values(g.items).every(i=>!i.broken));
 suitcaseRows.push({level:level+1,actions:count,won:true});
}
const protect=suitcase.createGame(0,'cozy');suitcase.act(protect,{type:'place',id:'chips',x:0,y:0});suitcase.act(protect,{type:'press'});
assert(!protect.items.chips.broken);assert.equal(protect.guards,2);suitcase.act(protect,{type:'undo'});assert.equal(protect.guards,3);
const fragile=suitcase.createGame(0);suitcase.act(fragile,{type:'place',id:'chips',x:0,y:0});suitcase.act(fragile,{type:'press'});assert(fragile.items.chips.broken);suitcase.act(fragile,{type:'undo'});assert(!fragile.items.chips.broken);
console.log('[3/5] Suitcase: all three coached wins after wrong placement; protection/undo and original fragile failure.');
const moverRows=[];
for(const d of BANK){
 LEVELS[0]=d;const g=movers.createGame(0,'cozy');let count=0;
 while(movers.state(g)!=='won'&&count++<30){
  const before=JSON.stringify(g),hint=solveHint(hintSnapshot(g));assert.equal(hint.status,'move',d.id);
  previewDispatch(g,hint.column);assert.equal(JSON.stringify(g),before,'hint/preview cannot mutate history');
  assert(movers.dispatch(g,hint.column).ok);while(movers.step(g)){}
 }
 assert.equal(movers.state(g),'won',d.id);assert.equal(g.removed,120);assert.equal(g.undoLeft,10);
 assert(movers.undo(g).ok);assert(movers.undo(g).ok);assert.equal(g.moves,18);assert.equal(g.undoLeft,8);
 for(let n=0;n<8;n++)assert(movers.undo(g).ok);
 assert.equal(g.undoLeft,0);assert(!movers.undo(g).ok);
 movers.reset(g);assert.equal(g.undoLeft,10);assert.equal(g.mode,'cozy');assert.equal(g.slots.length,5);
 moverRows.push({id:d.id,won:true,dispatches:count,tenUndos:true});
}
console.log('[4/5] Movers: all16 cozy wins, ten sequential undos, original five slots, immutable hints and previews.');
for(const slug of ['button-bureau','clockout-gates','suitcase-sit','pixel-movers']){
 const html=fs.readFileSync(root+slug+'/index.html','utf8');
 assert(/value="cozy" selected/.test(html),slug+' page default');assert(html.includes('../pixel-party.js?v=smooth1'));
}
const results={passed:true,bureau:{cozySeconds:45,coffeeSeconds:8,goal:12},gates:{cozySeconds:72.8,retries:3,completeModes:2},suitcase:suitcaseRows,movers:moverRows,note:'Rule and static tests; browser and hardware checks recorded separately.'};
if(report)fs.writeFileSync(report,JSON.stringify(results,null,2));
console.log('[5/5] PASS: actual page defaults match all new cozy rules.');
