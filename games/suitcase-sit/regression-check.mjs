import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createGame,act,attempt,reset} from './rules.js';
const dir=fileURLToPath(new URL('.',import.meta.url));
console.log('[0/3] 輸入絕對路徑：'+dir+'rules.js、levels.js；輸出：終端回歸檢查，不寫檔。');
const put=g=>assert.equal(act(g,{type:'place',id:'chips',x:0,y:0}).ok,true);
let failures=0;
function test(name,fn){try{fn();console.log('PASS '+name);}catch(error){failures++;console.error('FAIL '+name+': '+error.message);}}
console.log('[1/3] A：輕鬆放置→切挑戰→復原；B：挑戰重置→切輕鬆→第一次硬壓。');
test('A: undo restores luggage without restoring a previous difficulty',()=>{
 const g=createGame(0,'cozy');put(g);g.mode='challenge';
 assert.equal(act(g,{type:'undo'}).ok,true);
 assert.equal(g.mode,'challenge','undo must preserve the current challenge mode');
 assert.equal(g.items.chips.pose,null);
 assert.equal(g.guards,3);
});
test('B: challenge reset reserves three guards for a later cozy switch',()=>{
 const g=createGame(0,'challenge');reset(g);g.mode='cozy';put(g);attempt(g,'press');
 assert.equal(g.items.chips.broken,false,'first cozy press must protect chips');
 assert.equal(g.guards,2);
});
console.log('[2/3] 保護使用、耗盡、復原、重置與三關模式一致。');
test('switching difficulty never refills guards; challenge never uses guards',()=>{
 const g=createGame(0,'cozy');put(g);attempt(g,'press');assert.equal(g.guards,2);
 g.mode='challenge';g.mode='cozy';assert.equal(g.guards,2);
 g.mode='challenge';attempt(g,'press');assert.equal(g.items.chips.broken,true);assert.equal(g.guards,2);
 g.mode='cozy';act(g,{type:'undo'});assert.equal(g.mode,'cozy');assert.equal(g.items.chips.broken,false);assert.equal(g.guards,2);
 for(let i=0;i<2;i++)attempt(g,'press');
 assert.equal(g.guards,0);assert.equal(g.items.chips.broken,false);
 g.mode='challenge';g.mode='cozy';assert.equal(g.guards,0);
 attempt(g,'press');assert.equal(g.items.chips.broken,true);
 act(g,{type:'undo'});assert.equal(g.guards,0);assert.equal(g.items.chips.broken,false);
 act(g,{type:'undo'});assert.equal(g.guards,1);
});
test('all three stages retain selected mode when undoing or returning',()=>{
 const games=[0,1,2].map(i=>createGame(i,'cozy'));
 const ids=['chips','eggs','glasses'];
 for(let i=0;i<3;i++)assert.equal(act(games[i],{type:'place',id:ids[i],x:0,y:0}).ok,true);
 for(const g of games)g.mode='challenge';
 for(const g of games){act(g,{type:'undo'});assert.equal(g.mode,'challenge');reset(g);assert.equal(g.guards,3);assert.equal(g.mode,'challenge');}
 for(const g of games)g.mode='cozy';
 for(let i=2;i>=0;i--){assert.equal(games[i].mode,'cozy');assert.equal(games[i].guards,3);}
});
console.log('[3/3] '+(failures?failures+'項回歸未通過。':'全部回歸通過；瀏覽器流程另行驗證。'));
process.exitCode=failures?1:0;
