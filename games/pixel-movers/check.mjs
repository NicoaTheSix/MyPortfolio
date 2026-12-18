import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {LEVELS} from './levels.js';
import {createGame,dispatch,step,state,undo,exposed,reset,waitingReason} from './rules.js';
const dir=fileURLToPath(new URL('.',import.meta.url));console.log('[0/5] 輸入（絕對路徑）：'+dir+'levels.js、rules.js、六個公開檔案');console.log('[0/5] 輸出：終端測試結果，不寫入檔案。');
function launch(g,column){const result=dispatch(g,column);assert(result.ok,result.message);return result;}
function settle(g){let count=0;while(step(g)){count++;assert(count<500);}return count;}
function solve(level,plan){const g=createGame(level);for(const c of plan){launch(g,c);settle(g);}assert.equal(state(g),'won',LEVELS[level].name);assert(g.slots.every(s=>s===null));assert(g.queues.every(q=>q.length===0));return g;}
console.log('[1/5] 每色總載量與三個手工關卡完整解');
for(const d of LEVELS){for(const color of ['A','B','C','D'])assert.equal(d.queues.flat().filter(t=>t.color===color).reduce((n,t)=>n+t.total,0),d.pixels.filter(c=>c===color).length);}
const plans=[[0,1,2],[0,0,1,2],[0,2,0,0,1,1]];for(let level=0;level<3;level++){const a=solve(level,plans[level]),b=solve(level,plans[level]);assert.deepEqual(a,b);}
console.log('[2/5] 同一燈籠關：錯誤順序卡死、解釋等待、一次復原及正確順序');
let g=createGame(1);for(const c of [0,1,2]){launch(g,c);assert.equal(settle(g),0);}assert.equal(state(g),'blocked');assert.deepEqual(g.slots.map(s=>s.color),['B','C','D']);for(let i=0;i<3;i++){const reason=waitingReason(g,i);assert(reason.includes('目前外緣：金╱'));console.log('  '+reason);}assert.equal(dispatch(g,0).ok,false);assert(undo(g).ok);assert.equal(g.undoLeft,0);assert.equal(undo(g).ok,false);launch(g,0);settle(g);launch(g,2);settle(g);assert.equal(state(g),'won');solve(1,plans[1]);
console.log('[3/5] 鳳梨錯序卡死、重試、外界連通規則與搬運中派遣');
g=createGame(2);for(const c of [0,1,1]){launch(g,c);settle(g);}assert.equal(state(g),'blocked');reset(g);assert.equal(g.undoLeft,1);assert.equal(g.removed,0);for(const c of plans[2]){launch(g,c);settle(g);}assert.equal(state(g),'won');g=createGame(0);g.pixels=Array(64).fill('A');g.pixels[27]=null;assert(!exposed(g).has(28),'sealed cavity must not expose inner pixels');assert(exposed(g).has(0));g=createGame(0);launch(g,0);const before=g.slots[0].left;assert(step(g));assert.equal(g.slots[0].left,before-1);launch(g,1);assert.equal(g.slots.filter(Boolean).length,2);assert(undo(g).ok);assert.equal(g.removed,1);assert.equal(g.slots[0].left,before-1);
console.log('[4/5] 入口、可及性與外部執行依賴');
const html=await readFile(new URL('index.html',import.meta.url),'utf8');assert(html.includes('aria-live="polite"'));assert(html.includes('viewport'));assert(!/https?:\/\//.test(html));assert(html.includes('game.js?v=1'));
console.log('[5/5] 選用 HTTP 公開內容、中英入口及舊遊戲');
if(process.argv[2]){const base=new URL(process.argv[2]),site=new URL('../../',base);const get=url=>fetch(url,{signal:AbortSignal.timeout(20000),cache:'no-store'});for(const file of ['index.html','game.css','game.js','levels.js','rules.js','movers.svg']){const r=await get(new URL(file,base));assert.equal(r.status,200,file);assert.equal((await r.text()).replaceAll('\r\n','\n'),(await readFile(new URL(file,import.meta.url),'utf8')).replaceAll('\r\n','\n'),file+' content');if(file.endsWith('.js'))assert(r.headers.get('content-type').includes('javascript'));}for(const file of ['index.html','en/index.html']){const text=await(await get(new URL(file,site))).text();assert(text.includes('id="demo-pixel-movers"'));assert(text.includes('games/pixel-movers/'));}for(const name of ['button-bureau','clockout-gates','suitcase-sit'])assert.equal((await get(new URL('games/'+name+'/',site))).status,200,name);assert.equal((await get(new URL('demos/motion-lab/',site))).status,404);}
console.log('PASS：三關、錯序卡死／改順序成功、復原、重玩、外緣與載量'+(process.argv[2]?'、公開資源與中英入口':'')+'。瀏覽器操作另記，不代表實機。');
