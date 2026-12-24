import {createFrameLoop,createTracks} from '../motion.js';
import {LEVELS,definition} from './levels.js?v=1';
import {createGame,act,attempt,reset,occupants,packed,itemStatus,itemHeight,placementIssue,cells} from './rules.js?v=guards2';
import {preview,draw} from './art.js?v=smooth1';
import {packingHint} from './coach.js?v=pixel1';
const $=s=>document.querySelector(s),root=$('#game'),board=$('#board'),scene=$('#scene'),tray=$('#tray'),dialog=$('#win');
const games=LEVELS.map((_,i)=>createGame(i,'cozy'));let level=0,g=games[0],selected=null,issues=[],pointer=null,ghost=null,suppress=0,fxTimer;
$('#difficulty').addEventListener('change',e=>{for(const item of games)item.mode=e.target.value;guide=null;render();});
const tell=message=>{$('#feedback').textContent=message;};
const tracks=createTracks(210);
const motionLoop=createFrameLoop(now=>{redraw(now);if(!tracks.active(now)&&!pointer?.drag)motionLoop.stop();});
function positions(){return Object.fromEntries(Object.entries(g.items).filter(([,i])=>i.pose&&!i.inside).map(([id])=>[id,{points:cells(g,id),opacity:1}]));}
function moveItems(){const map=positions();if($('#motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches){tracks.snap(map);motionLoop.stop();}else{tracks.retarget(map,performance.now());motionLoop.start();}}
function redraw(now=performance.now()){draw(scene,g,selected,issues,ghost,tracks.sample(now));for(const cell of board.querySelectorAll('[data-cell]'))cell.classList.toggle('pixel-coach-cell',guide?.command?.type==='place'&&Number(cell.dataset.cell)===guide.command.y*6+guide.command.x);}
let guide=null;
function render(){
 $('#coach').hidden=g.mode!=='cozy';$('#coach-apply').disabled=g.mode!=='cozy';
 if(guide?.command?.type==='place')$('#coach-text').textContent=guide.message;
 $('#chapters').innerHTML=LEVELS.map((d,i)=>`<button data-level="${i}" aria-current="${i===level}">${games[i].won?'✓ ':''}${i+1} ${['兩天一夜','阿嬤的電鍋','鵝也要去'][i]}</button>`).join('');
 $('#heading').textContent=LEVELS[level].title;$('#subtitle').textContent=LEVELS[level].subtitle;$('#hint').textContent=LEVELS[level].hint;
 const defs=LEVELS[level].items;$('#count').textContent=`帶齊 ${defs.filter(d=>packed(g,d.id)).length} / ${defs.length}`;
 $('#grid').innerHTML=Array.from({length:24},(_,n)=>{const id=occupants(g).get(n%6+','+Math.floor(n/6));return `<button data-cell="${n}" aria-label="第${Math.floor(n/6)+1}排第${n%6+1}格${id?'，'+definition(level,id).name:'，空位'}"></button>`;}).join('');
 tray.innerHTML=defs.map(d=>`<button data-item="${d.id}" aria-pressed="${selected===d.id}" class="${packed(g,d.id)?'packed ':''}${g.items[d.id].broken?'broken':''}" aria-label="${d.name}，${itemStatus(g,d.id)}"><canvas aria-hidden="true"></canvas><strong>${d.name}</strong><small>${itemStatus(g,d.id)}</small></button>`).join('');
 for(const d of defs)preview(tray.querySelector(`[data-item="${d.id}"] canvas`),d,g.items[d.id].turn);
 const d=selected?definition(level,selected):null;$('#selected').textContent=d?d.name:'先選一件物品';$('#selected-state').textContent=d?`${itemStatus(g,d.id)} · 高 ${itemHeight(g,d.id)}`:'';
 $('#rotate').disabled=!d||!!g.items[d.id].inside;$('#stow').disabled=!d||(!g.items[d.id].pose&&!g.items[d.id].inside);$('#undo').disabled=!g.history.length;
 $('#nest').hidden=!d?.fits;$('#nest').textContent=d?.fits?'收進'+definition(level,d.fits).name:'';$('#pot').hidden=selected!=='pot';$('#pot').textContent=g.potOpen?'扣回鍋蓋':'打開電鍋';
 $('#issues').innerHTML=issues.map(i=>`<button data-issue="${i.id}">${i.message} ↗</button>`).join('');redraw();
}
function doAct(command){guide=null;$('#coach-text').textContent='擺法更新了，按「看下一步」重新確認。';const result=act(g,command);issues=[];tell(result.message);moveItems();render();return result;}
function select(id){selected=id;issues=[];tell(`${definition(level,id).name}已選取。點格放置；再點物品或按旋轉鍵可旋轉。`);render();}
function effect(name){clearTimeout(fxTimer);$('.case-shell').classList.remove('shut','kick','bump');void board.offsetWidth;$('.case-shell').classList.add(name);fxTimer=setTimeout(()=>$('.case-shell').classList.remove(name),650);}
function closeCase(mode){const result=attempt(g,mode);issues=result.issues;tell(result.message);render();effect(result.ok?'shut':result.kick?'kick':'bump');if(result.ok){$('#win-title').textContent=['一晚，帶了一個家。','阿嬤批准你出門。','鵝表示：這才像話。'][level];$('#win-copy').textContent=result.message;$('#next').textContent=level<2?'下一箱 →':'回到第一箱';dialog.showModal();}}
function changeLevel(n){dialog.close();guide=null;level=n;g=games[n];motionLoop.stop();tracks.snap(positions());selected=null;issues=[];tell(LEVELS[n].hint);render();window.scrollTo({top:0,behavior:'instant'});}
function resetCurrent(){dialog.close();guide=null;reset(g);motionLoop.stop();tracks.snap(positions());selected=null;issues=[];tell('這一箱重新開始，其他關的擺法保留。');render();}
root.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();return;}const b=e.target.closest('button');if(!b)return;
 if(b.dataset.level!==undefined){changeLevel(Number(b.dataset.level));return;}if(b.dataset.issue){select(b.dataset.issue);return;}
 if(b.dataset.item){if(selected===b.dataset.item)doAct({type:'rotate',id:selected});else select(b.dataset.item);return;}
 if(b.dataset.cell!==undefined){const n=Number(b.dataset.cell),x=n%6,y=Math.floor(n/6),hit=occupants(g).get(x+','+y);if(selected&&hit!==selected)doAct({type:'place',id:selected,x,y});else if(hit){if(selected===hit)doAct({type:'rotate',id:hit});else select(hit);}else tell('先從待打包清單選一件物品。');return;}
 switch(b.id){case'coach-hint':guide=packingHint(g);$('#coach-text').textContent=guide.message;render();break;case'coach-apply':{const h=packingHint(g);if(h.command.type==='close')closeCase('gentle');else{if(h.command.id)selected=h.command.id;doAct(h.command);guide=packingHint(g);$('#coach-text').textContent=guide.message;render();}break;}case'rotate':doAct({type:'rotate',id:selected});break;case'stow':doAct({type:'stow',id:selected});break;case'nest':doAct({type:'nest',id:selected});break;case'pot':doAct({type:'pot'});break;case'undo':doAct({type:'undo'});break;case'close':closeCase('gentle');break;case'press':closeCase('press');break;case'reset':case'replay':resetCurrent();break;case'next':changeLevel((level+1)%3);break;case'adjust':dialog.close();break;}
});
function location(e){const r=board.getBoundingClientRect();return {x:Math.floor((e.clientX-r.left)/(r.width/6)),y:Math.floor((e.clientY-r.top)/(r.height/4)),inBox:e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom};}
root.addEventListener('pointerdown',e=>{if(e.button!==0)return;const item=e.target.closest('[data-item]'),cell=e.target.closest('[data-cell]');let id=item?.dataset.item,offset={x:0,y:0};if(cell){const n=Number(cell.dataset.cell);id=occupants(g).get(n%6+','+Math.floor(n/6));if(id)offset={x:n%6-g.items[id].pose.x,y:Math.floor(n/6)-g.items[id].pose.y};}if(id)pointer={id,pointerId:e.pointerId,x:e.clientX,y:e.clientY,offset,drag:false};});
root.addEventListener('pointermove',e=>{if(!pointer||pointer.pointerId!==e.pointerId)return;if(!pointer.drag&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8){pointer.drag=true;selected=pointer.id;root.setPointerCapture(e.pointerId);document.body.classList.add('dragging');}if(!pointer.drag)return;e.preventDefault();const p=location(e),x=p.x-pointer.offset.x,y=p.y-pointer.offset.y;ghost=p.inBox?{id:pointer.id,x,y,valid:!placementIssue(g,pointer.id,x,y)}:null;motionLoop.start();});
root.addEventListener('pointerup',e=>{if(!pointer||pointer.pointerId!==e.pointerId)return;const p=pointer;pointer=null;if(!p.drag)return;suppress=performance.now()+250;document.body.classList.remove('dragging');if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);ghost=null;const pos=location(e);if(pos.inBox)doAct({type:'place',id:p.id,x:pos.x-p.offset.x,y:pos.y-p.offset.y});else{const r=tray.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)doAct({type:'stow',id:p.id});else{tell('沒有放進箱子，原位保留。');render();}}});
root.addEventListener('pointercancel',()=>{pointer=null;ghost=null;document.body.classList.remove('dragging');redraw();});
$('#motion').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#motion').addEventListener('change',e=>{document.body.classList.toggle('reduced',e.target.checked);tracks.snap(positions());motionLoop.stop();redraw();});document.body.classList.toggle('reduced',$('#motion').checked);new ResizeObserver(()=>{for(const d of LEVELS[level].items){const c=tray.querySelector(`[data-item="${d.id}"] canvas`);if(c)preview(c,d,g.items[d.id].turn);}redraw();}).observe(board);
document.addEventListener('visibilitychange',()=>{if(document.hidden)motionLoop.stop();else{tracks.snap(positions());redraw();}});
tell(LEVELS[0].hint);tracks.snap(positions());render();
