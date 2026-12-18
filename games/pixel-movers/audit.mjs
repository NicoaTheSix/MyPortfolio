import {LEVELS} from './levels.js?v=hard10';
import {createGame,dispatch,step,state} from './rules.js?v=hard10';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const copy=x=>JSON.parse(JSON.stringify(x));
export function settle(g){let moved=0;while(step(g)){if(++moved>1000)throw Error('Non-finite work');}return moved;}
export function replay(level,route){const g=createGame(level);for(const column of route){const result=dispatch(g,column);if(!result.ok)throw Error(result.message);settle(g);}return g;}
// Enumerate dispatches after work settles, using the actual game engine.
export function analyzeLevel(level){const memo=new Map();let states=0,criticalStates=0;
 function visit(g){settle(g);const key=JSON.stringify([g.pixels,g.queues.map(q=>q.map(t=>t.id)),g.slots,g.cursor]);if(memo.has(key))return memo.get(key);if(++states>25000)throw Error('Search limit exceeded');const phase=state(g);
  if(phase==='won')return {wins:1,deads:0,success:[],failure:null,changes:[0,0,0]};
  if(phase==='blocked')return {wins:0,deads:1,success:null,failure:[],changes:[999,999,999]};
  const children=[];for(let column=0;column<3;column++){if(!g.queues[column].length)continue;const next=copy(g);if(!dispatch(next,column).ok)continue;children.push({column,...visit(next)});}
  if(!children.length)throw Error('Unexpected nonterminal state');const wins=children.reduce((n,c)=>n+c.wins,0),deads=children.reduce((n,c)=>n+c.deads,0),win=children.find(c=>c.success),dead=children.find(c=>c.failure);
  if(children.some(c=>c.wins)&&children.some(c=>!c.wins))criticalStates++;
  const changes=[0,1,2].map(previous=>Math.min(999,...children.filter(c=>c.wins).map(c=>(c.column===previous?0:1)+c.changes[c.column])));
  const result={wins,deads,success:win?[win.column,...win.success]:null,failure:dead?[dead.column,...dead.failure]:null,changes};memo.set(key,result);return result;
 }
 const result=visit(createGame(level));return {level:level+1,name:LEVELS[level].name,dispatches:LEVELS[level].queues.flat().length,states,criticalStates,minimumColumnChanges:Math.min(...result.changes),winningSequences:result.wins,deadSequences:result.deads,success:result.success,failure:result.failure};
}
export function analyzeAll(){return LEVELS.map((_,i)=>{const r=analyzeLevel(i);console.log(`[${i+1}/${LEVELS.length}] ${r.name}: ${r.dispatches} dispatches; ${r.criticalStates} consequential states; ${r.minimumColumnChanges} minimum column changes`);return r;});}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 console.log('[0/3] 輸入（絕對路徑）：'+path.dirname(fileURLToPath(import.meta.url))+'；levels.js、rules.js');const output=process.argv[2]?path.resolve(process.argv[2]):null;console.log('[0/3] 輸出：'+(output||'終端，不寫檔'));
 const levels=analyzeAll();if(output)await writeFile(output,JSON.stringify({schema_version:1,scope:'All dispatch choices after work settles; not every animation-time interleaving. Counts are tool metrics, not human success rates.',levels},null,2));console.log('[3/3] 十關有限搜尋完成。');
}
