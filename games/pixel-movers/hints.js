import {dispatch,step,state} from './rules.js?v=pixel1';
// Search only disposable copies. The game rules and the player's undo are untouched.
const copy=g=>({...g,pixels:[...g.pixels],queues:g.queues.map(q=>q.map(t=>({...t}))),slots:g.slots.map(s=>s?{...s}:null),before:null,history:[]});
const key=g=>g.pixels.map(c=>c||'.').join('')+'|'+g.queues.map(q=>q.length).join(',')+'|'+g.slots.map(s=>s?s.color+':'+s.left+':'+s.entry:'-').join(',')+'|'+g.cursor;
export function hintSnapshot(g){return copy(g);}
export function hintFingerprint(g){return g.level+'|'+key(g)+'|'+g.moves+'|'+g.undoLeft;}
export function solveHint(snapshot,{timeLimit=5000,maxStates=180000,now=()=>performance.now()}={}){
 const started=now();let nodes=0;const over=Symbol('budget');
 function budget(){if(++nodes>maxStates||now()-started>=timeLimit)throw over;}
 function settle(g){while(step(g)){}return g;}
 function search(g,memo,interleavings){
  budget();const k=key(g);if(memo.has(k))return memo.get(k);
  const phase=state(g);if(phase==='won')return {won:true,column:null};
  if(phase==='blocked'){const r={won:false};memo.set(k,r);return r;}
  // Waiting a step is also a legal choice. Exact fallback includes every dispatch/step ordering.
  if(interleavings&&phase==='moving'){
   const next=copy(g);step(next);const r=search(next,memo,true);
   if(r.won){memo.set(k,r);return r;}
  }
  for(let column=0;column<3;column++){
   const next=copy(g);if(!dispatch(next,column).ok)continue;
   if(!interleavings)settle(next);
   const r=search(next,memo,interleavings);
   if(r.won){const answer={won:true,column};memo.set(k,answer);return answer;}
  }
  const result={won:false};memo.set(k,result);return result;
 }
 if(state(snapshot)==='moving')return {status:'waiting',nodes:0};
 if(state(snapshot)==='won')return {status:'complete',nodes:0};
 try{
  const fast=search(copy(snapshot),new Map(),false);
  if(fast.won)return {status:'move',column:fast.column,nodes,proof:'settled-winning-continuation'};
  // Exhausting only settled routes cannot certify a dead end: timing can matter.
  const exact=search(copy(snapshot),new Map(),true);
  // A timing-dependent route cannot be communicated as a safe dispatch-and-wait hint.
  // Keep the winning proof, but withhold the column rather than omit required timing.
  return exact.won?{status:'timing',nodes,proof:'exact-winning-continuation'}:{status:'dead',nodes,proof:'exhaustive-dispatch-step-search'};
 }catch(error){if(error!==over)throw error;return {status:'unknown',nodes,reason:'budget'};}
}
