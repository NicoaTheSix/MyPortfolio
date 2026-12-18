import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
import {BANK} from './bank.js?v=extreme';import {LEVELS} from './levels.js?v=extreme';
import {selectSet} from './sets.js?v=extreme';
import {createGame,dispatch,step,state,undo,reset} from './rules.js?v=extreme';
import {solveHint,hintSnapshot,hintFingerprint} from './hints.js?v=hint2';
import {evaluate,settle} from './audit.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url)),root=path.resolve(dir,'../..'),args=process.argv.slice(2),at=args.indexOf('--report'),report=at>=0?path.resolve(args[at+1]):null;
console.log('[0/5] Inputs: '+dir+' (BANK, hints, formal rules); baseline 5e7a44f');
console.log('[0/5] Output: '+(report||'terminal only'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const fixed=['bank.js','sets.js','levels.js','rules.js','image-sources.json',...BANK.map(d=>d.source.thumbnail)];
for(const file of fixed){const relative='games/pixel-movers/'+file,old=execFileSync('git',['show','5e7a44f:'+relative],{cwd:root,maxBuffer:3000000});assert.equal(hash(fs.readFileSync(path.join(dir,file))),hash(old),relative);}
console.log('[1/5] Exact hashes unchanged: all 16 artworks, bank, seeds, queues and rules.');
const rows=[];let alternative=null,deadExample=null;
for(const [i,d]of BANK.entries()){
 LEVELS[0]=d;const g=createGame(0),route=[],counts=[];let maxMs=0;
 while(state(g)!=='won'){
  const before=JSON.stringify(g),start=performance.now(),hint=solveHint(g);maxMs=Math.max(maxMs,performance.now()-start);
  assert.equal(JSON.stringify(g),before,'Hint mutated player snapshot');assert.equal(hint.status,'move',d.id+' '+JSON.stringify(hint));
  assert(dispatch(g,hint.column).ok);route.push(hint.column);counts.push(hint.nodes);settle(g);assert(route.length<=20);
 }
 assert.equal(g.removed,120);assert.equal(g.undoLeft,1);assert.equal(g.queues.flat().length,0);assert(g.slots.every(x=>!x));assert.equal(route.length,20);
 rows.push({id:d.id,title:d.name,dispatches:route.length,won:true,remaining:0,maxHintMs:Math.round(maxMs),maxNodes:Math.max(...counts),route});
 console.log(`  ${i+1}/16 ${d.id}: 20 hints -> won, max ${Math.round(maxMs)}ms`);
 const audit=evaluate(d),dead=createGame(0);for(const column of audit.delayedTrap.route){assert(dispatch(dead,column).ok);settle(dead);}assert.equal(state(dead),'blocked');const blockedBefore=JSON.stringify(dead),h=solveHint(dead);assert.equal(h.status,'dead');assert.equal(h.proof,'exhaustive-dispatch-step-search');assert.equal(JSON.stringify(dead),blockedBefore);
 if(!deadExample)deadExample={id:d.id,route:audit.delayedTrap.route,hint:h,canUndo:!!dead.undoLeft};
 if(!alternative){const base=createGame(0);for(let n=0;n<Math.min(8,audit.success.length);n++){
   for(let c=0;c<3;c++){if(c===audit.success[n])continue;const candidate=hintSnapshot(base);if(!dispatch(candidate,c).ok)continue;settle(candidate);const found=solveHint(candidate,{timeLimit:2000,maxStates:60000});if(found.status==='move'){alternative={id:d.id,prefix:audit.success.slice(0,n),alternativeColumn:c,knownColumn:audit.success[n],hintColumn:found.column};break;}}
   if(alternative)break;assert(dispatch(base,audit.success[n]).ok);settle(base);
  }}
}
assert(alternative,'No tested off-route solvable state');
console.log('[2/5] All16 follow-hint wins, all16 certified blocked dead ends, off-route solvable state.');
LEVELS[0]=BANK.find(d=>d.id==='aic-12813');const g=createGame(0),fingerprint=hintFingerprint(g),snapshot=hintSnapshot(g);assert.equal(solveHint(g,{maxStates:0}).status,'unknown');assert.equal(solveHint(g,{timeLimit:0}).status,'unknown');assert.equal(hintFingerprint(g),fingerprint);
assert(dispatch(g,0).ok);assert.equal(state(g),'moving');assert.equal(solveHint(g).status,'waiting');assert.notEqual(hintFingerprint(g),fingerprint);settle(g);assert(undo(g).ok);assert.deepEqual(g.pixels,snapshot.pixels);reset(g);assert.equal(g.undoLeft,1);assert.deepEqual(g.queues,snapshot.queues);assert.equal(solveHint(g).status,'move');
console.log('[3/5] Moving waits, budget exhaustion unknown, fingerprint invalidation, undo/retry and immutability.');
// Exhaustive independent tiny-state oracle covers timing interleavings for dead certification.
const seeded=selectSet(15)[0];assert.equal(seeded.id,'aic-151047');LEVELS[0]=seeded;
const timingGame=createGame(0),timingPrefix=[3,1,1,1,1,1,1,1,2,3,3,3,2,2];
for(const lane of timingPrefix){assert(dispatch(timingGame,lane-1).ok);settle(timingGame);}
assert.equal(timingGame.removed,30);const timingBefore=JSON.stringify(timingGame),timingHint=solveHint(timingGame);
assert.equal(timingHint.status,'timing');assert.equal(timingHint.proof,'exact-winning-continuation');assert(!('column' in timingHint));assert.equal(JSON.stringify(timingGame),timingBefore);assert.equal(timingGame.undoLeft,1);
assert.equal(solveHint(timingGame,{maxStates:0}).status,'unknown');
assert(dispatch(timingGame,1).ok);settle(timingGame);assert.equal(timingGame.removed,31);assert.equal(solveHint(timingGame).status,'dead');
assert(undo(timingGame).ok);assert.equal(timingGame.removed,30);assert.equal(solveHint(timingGame).status,'timing');
reset(timingGame);const cleanHint=solveHint(timingGame);assert.equal(cleanHint.status,'move');assert.equal(cleanHint.proof,'settled-winning-continuation');assert(Number.isInteger(cleanHint.column));
console.log('  Seed15/level1: timing warning at30, no column; ordinary wait advances31 and loses route; undo/retry classifications valid.');
const tiny={width:2,height:2,pixels:['A','B','B','A'],queues:[[{color:'A',total:2,entry:'N'}],[{color:'B',total:2,entry:'S'}],[]]};LEVELS[0]=tiny;
function oracle(s){if(state(s)==='won')return true;for(let c=0;c<3;c++){const n=hintSnapshot(s);if(dispatch(n,c).ok&&oracle(n))return true;}const n=hintSnapshot(s);return step(n)?oracle(n):false;}
const seen=new Set();function checkTiny(s){const k=hintFingerprint(s);if(seen.has(k))return;seen.add(k);if(state(s)!=='moving'){
 const h=solveHint(s);assert.equal(['move','complete','timing'].includes(h.status),oracle(s));assert.notEqual(h.status,'unknown');
 }for(let c=0;c<3;c++){const n=hintSnapshot(s);if(dispatch(n,c).ok)checkTiny(n);}const n=hintSnapshot(s);if(step(n))checkTiny(n);}
checkTiny(createGame(0));
console.log('[4/5] Tiny independent full-interleaving oracle matched '+seen.size+' states.');
const out={baseline:'5e7a44f1ef7ecbad46ed04fa4d74121a6585f518',unchangedHashes:fixed.length,all16HintsWin:true,all16BlockedDead:true,unknownBudget:true,movingWaiting:true,inputImmutable:true,oracleStates:seen.size,timingRegression:{seed:15,stage:1,id:seeded.id,prefix:timingPrefix,removed:30,status:timingHint.status,proof:timingHint.proof,hasColumn:'column' in timingHint,afterOrdinaryWait:{removed:31,status:'dead'},undoReturnsTiming:true,retryReturnsOrdinaryHint:true},alternative,deadExample,rows};
if(report)fs.writeFileSync(report,JSON.stringify(out,null,2));console.log('[5/5] PASS; browser lifecycle and phone viewport checks recorded separately.');
