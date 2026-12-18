import {LEVELS} from './levels.js?v=extreme';
import {createGame,dispatch,step,state} from './rules.js?v=extreme';
const copy=g=>({...g,pixels:[...g.pixels],queues:g.queues.map(q=>q.map(t=>({...t}))),slots:g.slots.map(s=>s?{...s}:null),before:null});
export function settle(g){let n=0;while(step(g)){if(++n>1000)throw Error('work limit');}return n;}
export function evaluate(def,limit=15000,startGame=null){LEVELS[0]=def;const memo=new Map(),preMemo=new Map();let states=0,fatalEdges=0,criticalStates=0;
 function keyOf(g){return g.pixels.map(c=>c||'.').join('')+'|'+g.queues.map(q=>q.length).join(',')+'|'+g.slots.map(s=>s?s.color+s.left+(s.entry||'all'):'-').join(',')+'|'+g.cursor;}
 function visit(g){const preKey=keyOf(g);if(preMemo.has(preKey))return preMemo.get(preKey);settle(g);const key=keyOf(g);if(memo.has(key))return memo.get(key);if(++states>limit)throw Error('state limit');const phase=state(g);
  if(phase==='won'){const r={wins:true,success:[],failure:null,minDecisions:0,changes:[0,0,0],death:999,trap:null};memo.set(key,r);preMemo.set(preKey,r);return r;}
  if(phase==='blocked'){const r={wins:false,success:null,failure:[],minDecisions:999,changes:[999,999,999],death:0,trap:null};memo.set(key,r);preMemo.set(preKey,r);return r;}
  const children=[];for(let c=0;c<3;c++){if(!g.queues[c].length)continue;const next=copy(g);if(!dispatch(next,c).ok)continue;const moved=settle(next);children.push({c,moved,...visit(next)});}
  if(!children.length)throw Error('nonterminal stall');const good=children.filter(c=>c.wins),bad=children.filter(c=>!c.wins),risky=good.length>0&&bad.length>0;
  if(risky){criticalStates++;fatalEdges+=bad.length;}
  const win=good[0],dead=children.find(c=>c.failure),minDecisions=good.length?Math.min(...good.map(c=>c.minDecisions))+(risky?1:0):999;
  const changes=[0,1,2].map(prev=>Math.min(999,...good.map(c=>(prev===c.c?0:1)+c.changes[c.c]))),death=Math.min(999,...children.map(c=>1+c.death));
  const traps=[];if(risky)for(const c of bad)if(c.death>=3&&c.moved>0)traps.push({route:[c.c,...c.failure],choiceAt:0,delay:c.death,movedOnChoice:c.moved});
  for(const c of good)if(c.trap)traps.push({...c.trap,route:[c.c,...c.trap.route],choiceAt:c.trap.choiceAt+1});
  traps.sort((a,b)=>b.delay-a.delay||a.choiceAt-b.choiceAt);const result={wins:!!win,success:win?[win.c,...win.success]:null,failure:dead?[dead.c,...dead.failure]:null,minDecisions,changes,death,trap:traps[0]||null};memo.set(key,result);preMemo.set(preKey,result);return result;
 }
 const r=visit(startGame||createGame(0));let greedy=createGame(0),greedyRoute=[];for(let k=0;k<60&&state(greedy)!=='won'&&state(greedy)!=='blocked';k++){const choices=[];for(let c=0;c<3;c++){const g=copy(greedy);if(dispatch(g,c).ok){const moved=settle(g);choices.push({c,g,moved,free:g.slots.filter(s=>!s).length});}}choices.sort((a,b)=>b.moved-a.moved||b.free-a.free||a.c-b.c);if(!choices.length)break;greedy=choices[0].g;greedyRoute.push(choices[0].c);}
 return {name:def.name,dispatches:def.queues.flat().length,states,criticalStates,fatalEdges,minimumConsequentialDecisions:r.minDecisions,minimumColumnChanges:Math.min(...r.changes),success:r.success,failure:r.failure,delayedTrap:r.trap,greedyResult:state(greedy),greedyRoute};
}

// CLI output is evidence only; no solution routes are loaded by the game.
