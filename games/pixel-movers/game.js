import {renderPixels,renderSlots} from './render.js?v=smooth1';
import {reveal} from '../motion.js';
import {LEVELS,COLORS} from './levels.js?v=extreme';
import {BANK} from './bank.js?v=extreme';
import {selectSet,freshSeed} from './sets.js?v=extreme';
import {createGame,exposed,jobs,state,dispatch,step,undo,waitingReason,reset} from './rules.js?v=pixel1';
import {hintSnapshot,hintFingerprint} from './hints.js?v=pixel1';
import {previewDispatch,relaySlots} from './preview.js?v=pixel1';
import {truck,P} from '../arcade-art.js?v=smooth1';
const $=s=>document.querySelector(s),directions={all:'全邊',N:'上↓',E:'右←',S:'下↑',W:'左→'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=c=>COLORS[c].name+COLORS[c].symbol;
let difficulty='cozy';
let games=[],g,selected=0,timer=null,announcedWin=false,previewEntry='all',setSeed=0,selectedColumn=null,relayTotal=0;
const wins=new Set(),relayMarks=new Set();
let hintWorker=null,hintTimeout=null,hintRequest=0,hintPending=false,hintColumn=null;
function markHint(){for(const button of document.querySelectorAll('#queues [data-column]')){const marked=Number(button.dataset.column)===hintColumn;button.classList.toggle('hinted',marked);if(marked)button.setAttribute('aria-describedby','hint-text');else button.removeAttribute('aria-describedby');}}
function stopHintWorker(){hintWorker?.terminate();hintWorker=null;clearTimeout(hintTimeout);hintTimeout=null;}
function clearHint(){hintRequest++;stopHintWorker();hintPending=false;hintColumn=null;$('#hint').disabled=false;$('#hint').textContent='? 提示';$('#hint-panel').hidden=true;delete $('#hint-panel').dataset.status;$('#hint-text').textContent='';markHint();}
function hintMessage(message,status){$('#hint-panel').hidden=false;$('#hint-panel').dataset.status=status;$('#hint-text').textContent=message;}
function requestHint(){
 stopHintWorker();const request=++hintRequest;hintColumn=null;markHint();
 if(state(g)==='won'){hintMessage('這張圖已經搬完，可以選下一關或重玩。','complete');return;}
 $('#hint').disabled=true;
 if(state(g)==='moving'){hintPending=true;$('#hint').textContent='等搬完…';hintMessage('先等目前搬運穩定，再依當時盤面計算。你仍可派隊；新操作會取消這次提示。','waiting');return;}
 hintPending=false;$('#hint').textContent='計算中…';hintMessage('正在驗證一個可通關的下一步…','calculating');
 const fingerprint=hintFingerprint(g),snapshot=hintSnapshot(g),definition=LEVELS[g.level];
 const finish=result=>{
  if(request!==hintRequest||fingerprint!==hintFingerprint(g))return;
  stopHintWorker();$('#hint').disabled=false;$('#hint').textContent='? 提示';
  if(result.status==='timing'||result.proof==='exact-winning-continuation'){
   hintMessage('這個盤面仍可通關，但需要在機器人搬運中接著派隊。目前沒有可供「派一隊、等搬完、再看提示」的安全單步提示，因此不標記下一隊。'+(g.undoLeft&&g.before?'可以試著復原上一隊（不保證回到能逐步提示的局面），或重試本關，保留同圖重新規劃。':'可以重試本關，保留同圖重新規劃。'),'timing');
  }else if(result.status==='move'&&Number.isInteger(result.column)&&g.queues[result.column]?.length){
   hintColumn=result.column;const team=g.queues[hintColumn][0];
   hintMessage(`提示：第 ${hintColumn+1} 列 ${label(team.color)}隊，載量 ${team.total}，${directions[team.entry]}。這一步仍有完整通關路線。先點隊伍預演，再按出發。`,'move');markHint();
  }else if(result.status==='dead')hintMessage('已驗證目前盤面沒有通關路線。'+(g.undoLeft&&g.before?'可試著復原最後一隊，但不保證救回；若錯在更早，請重試本關。':'請重試本關，保留同圖重新規劃。'),'dead');
  else hintMessage('這次未能在計算上限內確認下一步，結果未知，不代表無解。可以稍後再按提示，或自己繼續規劃。','unknown');
 };
 try{
  hintWorker=new Worker(new URL('./hint-worker.js?v=pixel1',import.meta.url),{type:'module'});
  hintWorker.onmessage=({data})=>{if(data.request===request)finish(data);};
  hintWorker.onerror=()=>finish({status:'unknown'});
  hintTimeout=setTimeout(()=>finish({status:'unknown'}),6500);
  hintWorker.postMessage({request,snapshot,definition});
 }catch{finish({status:'unknown'});}
}

function paintTeamArt(root=document){for(const canvas of root.querySelectorAll('canvas.team-art')){const c=canvas.getContext('2d');if(c){c.clearRect(0,0,48,40);truck(c,0,4,{A:P.gold,B:P.pink,C:P.blue,D:P.green}[canvas.dataset.teamColor]);}}}
function teamMarkup(t,column,back=false){return `<${back?'div':'button'} class="team ${back?'back ':''}color-${t.color}" ${back?'':`data-column="${column}" aria-pressed="${selectedColumn===column}" aria-label="預覽第${column+1}列${label(t.color)}隊，載量${t.total}，${directions[t.entry]}"`}><canvas class="team-art" data-team-color="${t.color}" width="48" height="40" aria-hidden="true"></canvas><span class="symbol">${COLORS[t.color].symbol}</span><strong>${t.total}</strong><small>${directions[t.entry]}${back?'':'・點選預演'}</small></${back?'div':'button'}>`;}
function render(queues=true){
 const d=LEVELS[g.level],open=exposed(g,previewEntry),work=jobs(g),phase=state(g),total=d.pixels.filter(Boolean).length;
 if(queues){
  $('#chapters').innerHTML=LEVELS.map((level,i)=>`<button data-level="${i}" aria-current="${g.level===i}" aria-label="第${i+1}關 ${esc(level.name)}">${wins.has(i)?'✓ ':''}${String(i+1).padStart(2,'0')}</button>`).join('');
  d.palette.forEach((rgb,i)=>{const key='ABCD'[i];document.documentElement.style.setProperty('--'+['gold','pink','blue','green'][i],`rgb(${rgb.join(',')})`);document.documentElement.style.setProperty('--ink-'+key,rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722<120?'#fff9ea':'#172c2a');});
  $('#art-title').textContent=d.source.title;$('#artist').textContent=d.source.artist;$('#source-link').href=d.source.page;$('#original').src=d.source.thumbnail;$('#original').alt=d.source.title+'，CC0原作參考';$('#level-note').textContent='觀察取貨入口與後排，預演只說眼前結果。';
  $('#queues').innerHTML=g.queues.map((q,i)=>`<div class="queue">${q.length?teamMarkup(q[0],i):'<span class="queue-empty">出發完畢</span>'}<span class="queue-peek">第${i+1}列 · ${q.length>1?'後 '+q.slice(1,3).map(t=>label(t.color)+t.total+directions[t.entry]).join(' '):'後排空'}</span></div>`).join('');
  paintTeamArt($('#queues'));for(const b of $('#queues').querySelectorAll('button.team'))reveal(b,{distance:12,duration:240,reduced:$('#motion').checked});
 }
 const p=Number.isInteger(selectedColumn)?previewDispatch(g,selectedColumn):null,orders=new Map(p?.pixels.map((pixel,i)=>[pixel,i+1])||[]);
 $('#game').dataset.phase=phase;$('#game').dataset.puzzle=d.id;$('#game').dataset.queued=g.queues.flat().length;$('#game').dataset.relay=relayTotal;$('#game').dataset.selectedColumn=selectedColumn??'';
 $('#heading').textContent=String(g.level+1).padStart(2,'0')+' / 10';$('#progress').textContent=`${g.removed} / ${total}`;$('#meter').max=total;$('#meter').value=g.removed;
 renderPixels($('#pixels'),g.pixels,open,orders,COLORS);
 const available=[...new Set([...open].map(i=>g.pixels[i]))].map(label).join(' ');$('#board').setAttribute('aria-label',d.name+'，'+g.removed+'格已搬；'+directions[previewEntry]+'可取 '+available+(p?.ok?'；本隊預演可搬'+p.moved+'格，還等'+p.remaining+'格':''));$('#edge-info').textContent='可取 '+available;$('#entry-select').value=previewEntry;
 renderSlots($('#slots'),g.slots,work,relayMarks,directions,COLORS,i=>waitingReason(g,i));
 for(const b of document.querySelectorAll('#queues [data-column]')){b.disabled=g.slots.every(Boolean)||phase==='won';b.setAttribute('aria-pressed',String(Number(b.dataset.column)===selectedColumn));}
 $('#undo').disabled=!g.undoLeft||!g.before;$('#undo').textContent=g.undoLeft?`↶ 復原 ${g.undoLeft}`:'↶ 已用完';$('#send').disabled=!p?.ok||phase==='won';
 if(p?.ok){const t=g.queues[selectedColumn][0];$('#preview-title').textContent=`第${selectedColumn+1}列 ${label(t.color)} ${directions[t.entry]} · 可搬 ${p.moved}/${p.total}`;$('#preview-text').textContent=`還等 ${p.remaining} 格。暫不再派隊的預演，非通關保證。`;$('#send').textContent=p.moved?'出發 →':'出發等路';}
 else{$('#preview-title').textContent=p?'暫時不能出發':'點選一隊，先看能搬多少';$('#preview-text').textContent=p?p.message:'預演不出車，也不消耗復原。';$('#send').textContent='出發 →';}
 $('#send').dataset.previewMoved=p?.ok?p.moved:'';$('#send').dataset.previewRemaining=p?.ok?p.remaining:'';
 $('.notice').classList.toggle('blocked',phase==='blocked');$('.notice').classList.toggle('active-relay',relayTotal>0);$('#relay-badge').textContent=relayTotal?'接力 ×'+relayTotal:phase==='blocked'?'泊位塞住了':'五泊位待命';
 if(phase==='blocked')$('#feedback').textContent='五隊都在等路，可復原或重試。';markHint();
}
function clearWork(){clearTimeout(timer);timer=null;for(const a of $('#flights').getAnimations({subtree:true}))a.cancel();$('#flights').replaceChildren();}
function clearEffects(){relayTotal=0;relayMarks.clear();selectedColumn=null;}
function closeDialogs(){for(const d of document.querySelectorAll('dialog[open]'))d.close();}
function fly(e){if($('#motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=$('[data-pixel="'+e.pixel+'"]').getBoundingClientRect(),b=$('[data-slot="'+e.slot+'"]').getBoundingClientRect(),bot=document.createElement('span');bot.className='bot';bot.innerHTML='<img src="movers.svg" alt="">';bot.style.setProperty('--cargo',{A:'#eac56a',B:'#e897a5',C:'#71b5cf',D:'#619b80'}[e.color]);$('#flights').append(bot);const x1=a.x+a.width/2-12,y1=a.y-5,x2=b.x+b.width/2-12,y2=b.y+5,top=Math.min(y1,y2)-30;
 const animation=bot.animate([{transform:'translate3d('+x1+'px,'+y1+'px,0) scale(.7)',opacity:0},{transform:'translate3d('+(x1+(x2-x1)*.35)+'px,'+top+'px,0) scale(1)',opacity:1,offset:.35},{transform:'translate3d('+x2+'px,'+y2+'px,0) scale(.55)',opacity:0}],{duration:420,easing:'cubic-bezier(.25,.6,.35,1)'});animation.onfinish=animation.oncancel=()=>bot.remove();}
function schedule(){if(!document.hidden&&timer===null)timer=setTimeout(tick,difficulty==='cozy'?180:100);}
function tick(){timer=null;const before=jobs(g),e=step(g);if(e){const opened=relaySlots(before,g);if(opened.length){opened.forEach(i=>relayMarks.add(i));relayTotal+=opened.length;$('#feedback').textContent='接力開路！泊位 '+opened.map(i=>i+1).join('、')+' 的隊伍動起來了。';}else if(e.finished)$('#feedback').textContent=label(e.color)+'隊裝滿，空出泊位。';render(false);if(opened.length&&!$('#motion').checked&&!matchMedia('(prefers-reduced-motion: reduce)').matches){for(const a of $('#relay-badge').getAnimations())a.cancel();$('#relay-badge').animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:280});}fly(e);}const phase=state(g);if(phase==='won'&&!announcedWin){clearHint();selectedColumn=null;announcedWin=true;wins.add(g.level);render();$('#win-title').textContent='第'+(g.level+1)+'關，順利搬空！';$('#next').textContent=g.level<9?'下一張圖 →':'回第一張圖';$('#win').showModal();}else if(phase==='moving')schedule();else if(hintPending)requestHint();}
function retry(){clearHint();clearWork();closeDialogs();clearEffects();reset(g);announcedWin=false;$('#feedback').textContent='同圖、同隊列重來，復原已補回。';render();}
function changeLevel(i){clearHint();clearWork();closeDialogs();clearEffects();selected=i;g=games[i];announcedWin=state(g)==='won';previewEntry='all';$('#feedback').textContent='先點隊伍看預演，再按出發。';render();if(state(g)==='moving')schedule();}
function newGroup(seed){clearWork();closeDialogs();setSeed=Number(seed)>>>0;LEVELS.splice(0,LEVELS.length,...selectSet(setSeed));games=LEVELS.map((_,i)=>createGame(i,difficulty));wins.clear();$('#game').dataset.difficulty=difficulty;const url=new URL(location.href);url.searchParams.set('seed',String(setSeed));history.replaceState(null,'',url);$('#seed-link').href=url.href;$('#seed-link').textContent='組號 '+setSeed;$('#set-info').textContent='本地 '+BANK.length+' 題抽 10 題';$('#game').dataset.seed=String(setSeed);changeLevel(0);}
function fullQueues(){const out=$('#full-queues');out.innerHTML=g.queues.map((q,i)=>`<div class="full-queue"><h3>第${i+1}列</h3>${q.length?q.map((t,n)=>teamMarkup(t,i,n>0)).join(''):'已出發完'}</div>`).join('');paintTeamArt(out);$('#queue-dialog').showModal();}
$('#game').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.close){$('#'+b.dataset.close).close();return;}
 if(b.dataset.column!==undefined){clearHint();$('#queue-dialog').close();selectedColumn=Number(b.dataset.column);previewEntry=g.queues[selectedColumn][0]?.entry||'all';render(false);return;}
 if(b.dataset.level!==undefined){changeLevel(Number(b.dataset.level));return;}
 switch(b.id){
 case'send':{if(selectedColumn===null)return;clearHint();relayMarks.clear();const r=dispatch(g,selectedColumn);selectedColumn=null;$('#feedback').textContent=r.message;render();if(r.ok&&state(g)==='moving')schedule();break;}
 case'hint':requestHint();break;case'close-hint':$('#hint-panel').hidden=true;break;
 case'undo':clearHint();clearWork();clearEffects();$('#feedback').textContent=undo(g).message;announcedWin=false;render();if(state(g)==='moving')schedule();break;
 case'retry':case'replay':retry();break;case'next':changeLevel((selected+1)%10);break;case'inspect':$('#win').close();break;
 case'apply-difficulty':difficulty=$('#difficulty').value;newGroup(setSeed);break;
 case'show-levels':$('#levels-dialog').showModal();break;case'show-help':$('#help-dialog').showModal();break;case'show-queues':fullQueues();break;
 case'new-set':{let seed=freshSeed();if(seed===setSeed)seed=(seed+1)>>>0;newGroup(seed);break;}
 }});
$('#entry-select').addEventListener('change',e=>{previewEntry=e.target.value;render(false);});
$('#motion').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#motion').addEventListener('change',e=>{document.body.classList.toggle('reduced',e.target.checked);if(e.target.checked){for(const a of $('#flights').getAnimations({subtree:true}))a.cancel();$('#flights').replaceChildren();}});document.body.classList.toggle('reduced',$('#motion').checked);$('#color-key').innerHTML=Object.entries(COLORS).map(([c,d])=>`<span class="color-${c}">${d.name} ${d.symbol}</span>`).join('');
const requested=new URL(location.href).searchParams.get('seed');newGroup(requested!==null&&/^\d{1,10}$/.test(requested)?Number(requested):freshSeed());

document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);timer=null;for(const a of $('#flights').getAnimations({subtree:true}))a.cancel();}else if(state(g)==='moving')schedule();});
