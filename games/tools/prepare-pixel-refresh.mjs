import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const targets=['button-bureau','clockout-gates','suitcase-sit','pixel-movers'];
console.log('輸入／輸出：',...targets.map(name=>path.join(root,'games',name)),path.join(root,'serve.mjs'));
console.log('輸入共用像素美術：',path.join(root,'games/pixel-party.js'),path.join(root,'games/pixel-party.css'));
async function edit(file,changes){const absolute=path.join(root,file);let text=await readFile(absolute,'utf8');for(const [before,after]of changes){if(text.includes(after))continue;assert(text.includes(before),`${file}: missing ${before.slice(0,75)}`);text=text.replace(before,after);}await writeFile(absolute,text);}
for(const name of targets){
 await edit(`games/${name}/index.html`,[
 ['</head>','<link rel="stylesheet" href="../pixel-party.css?v=pixel1"></head>'],
 ['<body>',`<body data-pixel-game="${name}">`],
 ['</body>','<script type="module" src="../pixel-party.js?v=pixel1"></script></body>'],
 ]);
 const location=path.join(root,'games',name,'index.html');let html=await readFile(location,'utf8');
 html=html.replace(/src="game\.js(?:\?v=[^"]*)?"/,'src="game.js?v=pixel1"');await writeFile(location,html);
}
await edit('games/button-bureau/index.html',[
 ['<p>15 秒內，專戳會換位置的','<p>輕鬆模式45秒，專戳會換位置的'],
 ['<button class="big-action" type="button" data-start>開始受苦 <span>15秒</span></button>',`<label class="pixel-mode">玩法 <select data-difficulty aria-label="選擇補件難度"><option value="cozy" selected>輕鬆45秒・可加時</option><option value="challenge">原味15秒挑戰</option></select></label><button class="big-action" type="button" data-start>和廢務蛙下班 →</button>`],
 ['<output data-time>15.0</output>','<output data-time>45.0</output>'],
 ['<progress class="timebar" max="15000" value="15000"','<progress class="timebar" max="45000" value="45000"'],
 ['<div class="bottom-controls">','<p class="pixel-note" data-goal>下班小目標 0 / 12 章</p><div class="bottom-controls"><button type="button" data-coffee disabled>咖啡加8秒</button>'],
 ['下班補件地獄：15秒戳下班章','下班補件地獄：45秒輕鬆蓋章，可選15秒挑戰'],
 ]);
console.log('[1/4] 補件局：輕鬆預設、目標與咖啡加時入口完成。');
await edit('games/clockout-gates/game.js',[
 ['withinLimits} from','withinLimits,retryScene} from'],
 ['run=createRun(performance.now());','run=createRun(performance.now(),$(\'[data-difficulty]\').value);'],
 ['run.elapsed:run.remaining)/1000','run.elapsed*run.pace:run.remaining*run.pace)/1000'],
 ['beatStart+beatDuration-run.elapsed)/1000','beatStart+beatDuration-run.elapsed)*run.pace/1000'],
 ['function render(){if(!run)return;','function render(){if(!run)return;for(const b of document.querySelectorAll(\'[data-retry-scene]\')){b.disabled=run.retriesLeft<=0||run.success;b.textContent=`本幕重試（${run.retriesLeft}）`;}'],
 ["$('[data-start]').addEventListener('click',start);","for(const b of document.querySelectorAll('[data-retry-scene]'))b.addEventListener('click',()=>{if(run&&retryScene(run,performance.now())){noticeId=-1;shownStatus='retry';delete root.dataset.result;render();startClock();}});\n$('[data-start]').addEventListener('click',start);"],
 ]);
await edit('games/clockout-gates/index.html',[
 ['<span class="eyebrow">約50秒 / 三段逃班 / 不只算數</span>','<span class="eyebrow">輕鬆約73秒 / 三段逃班 / 可重試</span>'],
 ['<button type="button" class="primary" data-start>','<label class="pixel-mode">玩法 <select data-difficulty aria-label="選擇乘法門難度"><option value="cozy" selected>輕鬆・慢節奏＋3次本幕重試</option><option value="challenge">原味52秒挑戰</option></select></label><button type="button" class="primary" data-start>'],
 ['<div class="utility">','<div class="utility"><button type="button" data-retry-scene disabled>本幕重試（3）</button>'],
 ['<button type="button" class="primary" data-replay>再逃一局 ↻</button>','<button type="button" data-retry-scene>重試最後一幕</button><button type="button" class="primary" data-replay>再逃一局 ↻</button>'],
 ['約50秒的原創手機辦公室逃脫','輕鬆約73秒、可重試當幕的原創手機辦公室逃脫'],
 ]);
console.log('[2/4] 乘法門：真實秒數與當幕復原入口完成。');
await edit('games/suitcase-sit/game.js',[
 ["const $=s=>", "import {packingHint} from './coach.js?v=pixel1';\nconst $=s=>"],
 ['createGame(i));let level=0','createGame(i,\'cozy\'));let level=0'],
 ['function render(){',"let guide=null;\nfunction render(){\n $('#coach').hidden=g.mode!=='cozy';$('#coach-apply').disabled=g.mode!=='cozy';\n if(guide?.command?.type==='place')$('#coach-text').textContent=guide.message;"],
 ["function redraw(){draw(scene,g,selected,issues,ghost);}","function redraw(){draw(scene,g,selected,issues,ghost);for(const cell of board.querySelectorAll('[data-cell]'))cell.classList.toggle('pixel-coach-cell',guide?.command?.type==='place'&&Number(cell.dataset.cell)===guide.command.y*6+guide.command.x);}"],
 ["const tell=message=>", "$('#difficulty').addEventListener('change',e=>{for(const item of games)item.mode=e.target.value;guide=null;render();});\nconst tell=message=>"],
 ["function doAct(command){const result=act(g,command);", "function doAct(command){guide=null;const result=act(g,command);"],
 ["switch(b.id){case'rotate':", "switch(b.id){case'coach-hint':guide=packingHint(g);$('#coach-text').textContent=guide.message;render();break;case'coach-apply':{const h=packingHint(g);if(h.command.type==='close')closeCase('gentle');else{if(h.command.id)selected=h.command.id;doAct(h.command);}guide=null;break;}case'rotate':"],
 ["function changeLevel(n){dialog.close();", "function changeLevel(n){dialog.close();guide=null;"],
 ["function resetCurrent(){dialog.close();", "function resetCurrent(){dialog.close();guide=null;"],
 ]);
await edit('games/suitcase-sit/index.html',[
 ['<nav id="chapters"','<label class="pixel-mode">玩法 <select id="difficulty" aria-label="選擇行李箱難度"><option value="cozy" selected>輕鬆教練・3次防撞保護</option><option value="challenge">原味挑戰・自行規劃</option></select></label><nav id="chapters"'],
 ['<section class="controls"','<section id="coach" class="pixel-coach" aria-label="單步打包教練"><strong>慢慢來，一次一步。</strong><p id="coach-text" role="status">先看下一步，也可以自己規劃。每次只協助一個動作。</p><button id="coach-hint">看下一步</button> <button id="coach-apply">幫忙做這一步</button></section><section class="controls"'],
 ]);
console.log('[3/4] 行李箱：單步教練與輕鬆模式入口完成。');
for(const file of ['games/pixel-movers/hints.js','games/pixel-movers/preview.js'])await edit(file,[['before:null});','before:null,history:[]});']]);
await edit('games/pixel-movers/game.js',[
 ['let games=[],g,selected=0','let difficulty=\'cozy\';\nlet games=[],g,selected=0'],
 ['createGame(i));wins.clear();',"createGame(i,difficulty));wins.clear();$('#game').dataset.difficulty=difficulty;"],
 ["setTimeout(tick,100)","setTimeout(tick,difficulty==='cozy'?180:100)"],
 ["g.undoLeft?'↶ 復原一次':'↶ 已用完'","g.undoLeft?`↶ 復原 ${g.undoLeft}`:'↶ 已用完'"],
 ["case'show-levels':", "case'apply-difficulty':difficulty=$('#difficulty').value;newGroup(setSeed);break;\n case'show-levels':"],
 ]);
await edit('games/pixel-movers/index.html',[
 ['<nav id="chapters"','<label class="pixel-mode">玩法 <select id="difficulty" aria-label="選擇搬家隊難度"><option value="cozy" selected>輕鬆・10次復原＋慢搬運</option><option value="challenge">原味挑戰・1次復原</option></select></label><p class="pixel-note">套用玩法會重新開始本組，圖與隊列不變。</p><button id="apply-difficulty">套用玩法並重開本組</button><nav id="chapters"'],
 ['每次重試有一次復原，回到上次出發前。','輕鬆模式每次重試可復原10次，逐步退回先前出發前；原味挑戰保留1次。'],
 ['無倒數、無廣告、不登入、無追蹤。','無倒數、無廣告、不登入、無追蹤。慢搬運讓你有時間觀察開路與接力。'],
 ]);
// Changed modules get one cache version throughout their import graph.
for(const [name,files]of Object.entries({'button-bureau':['game.js'],'clockout-gates':['game.js'],'suitcase-sit':['game.js','rules.js','art.js'],'pixel-movers':['game.js','hints.js','hint-worker.js','preview.js']})){
 for(const file of files){const absolute=path.join(root,'games',name,file);let source=await readFile(absolute,'utf8');source=source.replace(/(\.\/(?:rules|game|scene|art|coach|hints|hint-worker|preview)\.js)(?:\?v=[\w-]+)?/g,'$1?v=pixel1');await writeFile(absolute,source);}
}
await edit('serve.mjs',[["for(const file of ['index.html','game.css','bureau.svg','game.js','rules.js'])", "for(const file of ['pixel-party.css','pixel-party.js'])publicFiles.add('games/'+file);\npublicFiles.add('games/suitcase-sit/coach.js');\nfor(const file of ['index.html','game.css','bureau.svg','game.js','rules.js'])"]]);
console.log('[4/4] 搬家隊多次撤回、預演隔離、快取版本與本機白名單完成。');
