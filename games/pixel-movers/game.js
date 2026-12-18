import {LEVELS,COLORS} from './levels.js?v=extreme';
import {BANK} from './bank.js?v=extreme';
import {selectSet,freshSeed} from './sets.js?v=extreme';
import {createGame,exposed,jobs,state,dispatch,step,undo,waitingReason,reset} from './rules.js?v=extreme';
import {hintSnapshot,hintFingerprint} from './hints.js?v=hint2';
const $=s=>document.querySelector(s),directions={all:'全部',N:'上口↓',E:'右口←',S:'下口↑',W:'左口→'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=c=>COLORS[c].name+COLORS[c].symbol;
let games=[],g,selected=0,timer=null,announcedWin=false,previewEntry='all',setSeed=0;const wins=new Set();
let hintWorker=null,hintTimeout=null,hintRequest=0,hintPending=false,hintColumn=null;
function markHint(){for(const button of document.querySelectorAll('[data-column]')){const marked=Number(button.dataset.column)===hintColumn;button.classList.toggle('hinted',marked);if(marked)button.setAttribute('aria-describedby','hint-text');else button.removeAttribute('aria-describedby');}}
function stopHintWorker(){hintWorker?.terminate();hintWorker=null;clearTimeout(hintTimeout);hintTimeout=null;}
function clearHint(){hintRequest++;stopHintWorker();hintPending=false;hintColumn=null;$('#hint').disabled=false;$('#hint').textContent='? 提示';$('#hint-panel').hidden=true;delete $('#hint-panel').dataset.status;$('#hint-text').textContent='';markHint();}
function hintMessage(message,status){$('#hint-panel').hidden=false;$('#hint-panel').dataset.status=status;$('#hint-text').textContent=message;$('#hint-panel').scrollIntoView({block:'center',behavior:'instant'});}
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
   hintMessage(`提示：第 ${hintColumn+1} 列 ${label(team.color)}隊，載量 ${team.total}，${directions[team.entry]}。這一步仍有完整通關路線。按隊伍才會出發。`,'move');markHint();
  }else if(result.status==='dead')hintMessage('已驗證目前盤面沒有通關路線。'+(g.undoLeft&&g.before?'可試著復原最後一隊，但不保證救回；若錯在更早，請重試本關。':'請重試本關，保留同圖重新規劃。'),'dead');
  else hintMessage('這次未能在計算上限內確認下一步，結果未知，不代表無解。可以稍後再按提示，或自己繼續規劃。','unknown');
 };
 try{
  hintWorker=new Worker(new URL('./hint-worker.js?v=hint2',import.meta.url),{type:'module'});
  hintWorker.onmessage=({data})=>{if(data.request===request)finish(data);};
  hintWorker.onerror=()=>finish({status:'unknown'});
  hintTimeout=setTimeout(()=>finish({status:'unknown'}),6500);
  hintWorker.postMessage({request,snapshot,definition});
 }catch{finish({status:'unknown'});}
}
function render(queues=true){const d=LEVELS[g.level],open=exposed(g,previewEntry),work=jobs(g),phase=state(g),total=d.pixels.filter(Boolean).length;
 if(queues){$('#chapters').innerHTML=LEVELS.map((level,i)=>`<button data-level="${i}" aria-current="${g.level===i}" aria-label="第${i+1}關 ${esc(level.name)}" title="${esc(level.name)}">${wins.has(i)?'✓ ':''}${String(i+1).padStart(2,'0')}</button>`).join('');
  d.palette.forEach((rgb,i)=>{const key='ABCD'[i],variable=['gold','pink','blue','green'][i];document.documentElement.style.setProperty('--'+variable,`rgb(${rgb.join(',')})`);document.documentElement.style.setProperty('--ink-'+key,rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722<120?'#fff9ea':'#172c2a');});
  $('#art-title').textContent=d.source.title;$('#artist').textContent=d.source.artist;$('#source-link').href=d.source.page;$('#original').src=d.source.thumbnail;$('#original').alt=d.source.title+'，CC0原作參考';$('#pixels').style.setProperty('--columns',d.width);
 }
 $('#heading').textContent=String(g.level+1).padStart(2,'0')+'｜極難名畫';$('#game').dataset.phase=phase;$('#game').dataset.puzzle=d.id;$('#progress').textContent=`${g.removed} / ${total} 格`;$('#meter').max=total;$('#meter').value=g.removed;
 const firstByColor=new Map();for(const i of [...open].sort((a,b)=>a-b))if(!firstByColor.has(g.pixels[i]))firstByColor.set(g.pixels[i],i);
 $('#pixels').innerHTML=g.pixels.map((c,i)=>`<span class="pixel ${c?'filled color-'+c+(open.has(i)?' exposed':'')+(firstByColor.get(c)===i?' next-pick':''):'empty'}" data-pixel="${i}" aria-hidden="true">${c?COLORS[c].symbol:''}</span>`).join('');
 const available=[...new Set([...open].map(i=>g.pixels[i]))].map(label).join('、');$('#board').setAttribute('aria-label',d.name+'，'+g.removed+'格已搬；預覽'+directions[previewEntry]+'可取：'+available);$('#edge-info').textContent=directions[previewEntry]+'可取：'+available;for(const b of document.querySelectorAll('[data-entry]'))b.setAttribute('aria-pressed',String(b.dataset.entry===previewEntry));
 $('#slots').innerHTML=g.slots.map((s,i)=>s?`<div class="slot loaded color-${s.color} ${work[i].length?'':'waiting'}" data-slot="${i}" aria-label="${esc(waitingReason(g,i))}"><img src="movers.svg" alt=""><strong><span>${COLORS[s.color].symbol}</span><span class="remaining">${s.left}</span></strong><small>${directions[s.entry]}・${work[i].length?'搬運中':'等開路'}</small></div>`:`<div class="slot" data-slot="${i}"><span class="slot-label">暫存 ${i+1}</span><small>空位</small></div>`).join('');
 if(queues)$('#queues').innerHTML=g.queues.map((q,i)=>`<div class="queue"><span class="queue-label">第 ${i+1} 列</span>${q.length?q.map((t,n)=>n?`<div class="team back color-${t.color}" aria-label="後排${label(t.color)}隊 ${t.total}，${directions[t.entry]}"><span class="symbol">${COLORS[t.color].symbol}</span><strong>${t.total}</strong><small>${directions[t.entry]}</small></div>`:`<button class="team color-${t.color}" data-column="${i}" aria-label="派出第${i+1}列${label(t.color)}隊，載量${t.total}，${directions[t.entry]}"><span class="symbol">${COLORS[t.color].symbol}</span><strong>${t.total}</strong><small>${directions[t.entry]}・點我出發</small></button>`).join(''):'<span class="queue-empty">出發完畢</span>'}</div>`).join('');
 for(const b of document.querySelectorAll('[data-column]'))b.disabled=g.slots.every(Boolean)||phase==='won';$('#undo').disabled=!g.undoLeft||!g.before;$('#undo').textContent=g.undoLeft?'↶ 復原一次':'↶ 復原已用完';$('#level-note').textContent=d.note;
 $('.notice').classList.toggle('blocked',phase==='blocked');$('#status-heading').textContent=phase==='blocked'?'暫存塞住了！三隊都在等':phase==='moving'?'搬運中，有空位仍可派隊':phase==='won'?'整張圖搬完了！':'看入口、看後排，再派隊';
 $('#waiting').innerHTML=g.slots.map((s,i)=>s&&!work[i].length?`<p>${esc(waitingReason(g,i))}</p>`:'').join('');if(phase==='blocked')$('#feedback').textContent='三隊都碰不到指定入口的同色格。可撤回最後一隊；若錯在更早，重試同圖重新規劃。';markHint();
}
function clearWork(){clearTimeout(timer);timer=null;for(const a of $('#flights').getAnimations({subtree:true}))a.cancel();$('#flights').replaceChildren();}
function fly(e){if($('#motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=$(`[data-pixel="${e.pixel}"]`).getBoundingClientRect(),b=$(`[data-slot="${e.slot}"]`).getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;const y=Math.max(18,Math.min(innerHeight-40,a.y+4)),bot=document.createElement('span');bot.className='bot';bot.innerHTML=`<img src="movers.svg" alt=""><b class="color-${e.color}">${COLORS[e.color].symbol}</b>`;$('#flights').append(bot);const animation=bot.animate([{transform:`translate(${b.x+b.width/2-12}px,${b.y+10}px)`,opacity:.4},{transform:`translate(${a.x+a.width/2-12}px,${y}px)`,opacity:1,offset:.45},{transform:`translate(${b.x+b.width/2-12}px,${b.y+10}px)`,opacity:0}],{duration:650,easing:'ease-in-out'});animation.onfinish=()=>bot.remove();}
function schedule(){if(timer===null)timer=setTimeout(tick,100);}
function tick(){timer=null;const e=step(g);if(e){render(false);fly(e);if(e.finished)$('#feedback').textContent=label(e.color)+'隊裝滿離場，空出一個泊位。';}const phase=state(g);if(phase==='won'&&!announcedWin){clearHint();announcedWin=true;wins.add(g.level);render();$('#win-title').textContent='第'+(g.level+1)+'關，順利搬空！';$('#next').textContent=g.level<9?'下一張圖 →':'回第一張圖';$('#win').showModal();}else if(phase==='moving')schedule();else if(hintPending)requestHint();}
function retry(){clearHint();clearWork();$('#win').close();reset(g);announcedWin=false;$('#feedback').textContent='同圖、同盤、同隊列重新開始。復原機會已補回。';render();}
function changeLevel(i){clearHint();clearWork();$('#win').close();selected=i;g=games[i];announcedWin=state(g)==='won';previewEntry='all';$('#feedback').textContent=LEVELS[i].note;render();if(state(g)==='moving')schedule();window.scrollTo({top:0,behavior:'instant'});}
function newGroup(seed){clearWork();$('#win').close();setSeed=Number(seed)>>>0;LEVELS.splice(0,LEVELS.length,...selectSet(setSeed));games=LEVELS.map((_,i)=>createGame(i));wins.clear();const url=new URL(location.href);url.searchParams.set('seed',String(setSeed));history.replaceState(null,'',url);$('#seed-link').href=url.href;$('#seed-link').textContent='組號 '+setSeed;$('#set-info').textContent='本地 '+BANK.length+' 題抽 10 題';$('#game').dataset.seed=String(setSeed);changeLevel(0);}
$('#game').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.column!==undefined){clearHint();const r=dispatch(g,Number(b.dataset.column));$('#feedback').textContent=r.message;render();if(r.ok)schedule();return;}if(b.dataset.level!==undefined){changeLevel(Number(b.dataset.level));return;}if(b.dataset.entry){previewEntry=b.dataset.entry;render(false);return;}switch(b.id){case'hint':requestHint();break;case'undo':clearHint();clearWork();$('#feedback').textContent=undo(g).message;announcedWin=false;render();if(state(g)==='moving')schedule();break;case'retry':case'replay':retry();break;case'next':changeLevel((selected+1)%10);break;case'inspect':$('#win').close();break;case'new-set':{let seed=freshSeed();if(seed===setSeed)seed=(seed+1)>>>0;newGroup(seed);break;}}});
$('#motion').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#motion').addEventListener('change',e=>{document.body.classList.toggle('reduced',e.target.checked);if(e.target.checked)$('#flights').replaceChildren();});document.body.classList.toggle('reduced',$('#motion').checked);$('#color-key').innerHTML=Object.entries(COLORS).map(([c,d])=>`<span class="color-${c}">${d.name} ${d.symbol}</span>`).join('');
const requested=new URL(location.href).searchParams.get('seed');newGroup(requested!==null&&/^\d{1,10}$/.test(requested)?Number(requested):freshSeed());
