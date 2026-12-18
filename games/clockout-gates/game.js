import {DURATION,GATES,LIMITS,createRun,tick,choose,preview,pause,resume,verdict} from './rules.js';
import {makeScene} from './scene.js';
console.info('[0/3] Inputs:',location.href,import.meta.url,new URL('./rules.js',import.meta.url).href,new URL('./scene.js',import.meta.url).href);
console.info('[0/3] Output:',location.href,'in-memory game and original Canvas graphics; no files, storage or transmission.');
const $=selector=>document.querySelector(selector),root=$('[data-game]'),buttons=[...document.querySelectorAll('[data-lane]')],feedback=$('[data-feedback]');
const scene=makeScene($('[data-scene]'));if(!scene){$('[data-scene]').hidden=true;$('[data-fallback]').hidden=false;}
let run=null,timer=0,raf=0,lastFrame=0,shownGate=-1,shownStatus='ready',historyCount=0,sound=false,audio=null,swipe=null;
const media=matchMedia('(prefers-reduced-motion: reduce)');let reduced=media.matches;
function syncMotion(){root.dataset.motion=reduced?'off':'on';const b=$('[data-reduce]');b.textContent=reduced?'啟用動態':'減少動態';b.setAttribute('aria-pressed',String(reduced));syncFrames();}
function frame(now){raf=0;if(run?.status!=='active'||reduced||document.hidden)return;if(now-lastFrame>32){scene?.render(run,reduced);lastFrame=now;}raf=requestAnimationFrame(frame);}
function syncFrames(){cancelAnimationFrame(raf);raf=0;scene?.render(run,reduced);if(run?.status==='active'&&!reduced&&!document.hidden)raf=requestAnimationFrame(frame);}
$('[data-reduce]').addEventListener('click',()=>{reduced=!reduced;syncMotion();});media.addEventListener('change',()=>{reduced=media.matches;syncMotion();});syncMotion();
function beep(success){if(!sound)return;try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('Audio unavailable');audio||=new Context();if(audio.state==='suspended')audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(success?660:180,now);o.frequency.exponentialRampToValueAtTime(success?880:80,now+.14);g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+.19);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+.20);}catch{sound=false;const b=$('[data-sound]');b.textContent='音效不可用';b.disabled=true;b.setAttribute('aria-pressed','false');}}
$('[data-sound]').addEventListener('click',event=>{sound=!sound;event.currentTarget.textContent=sound?'音效：開':'音效：關';event.currentTarget.setAttribute('aria-pressed',String(sound));if(sound)beep(true);});
function paintControls(){
  const gate=GATES[run.gate];$('[data-stage]').textContent=gate?`第 ${run.gate+1} / 3 道門`:'3道門已通過';$('[data-gate-title]').textContent=gate?gate.title:'電梯正在檢查你的行李…';
  buttons.forEach(button=>{const lane=button.dataset.lane,door=gate?.[lane],p=preview(run,lane),active=run.status==='active'&&!!gate;button.disabled=!active;button.setAttribute('aria-pressed',String(run.choice===lane));button.setAttribute('aria-label',`${lane==='left'?'左':'右'}門：${door?.title||'電梯判定中'}`);$(`[data-${lane}-title]`).textContent=door?.title||'抵達電梯';$(`[data-${lane}-preview]`).textContent=gate?`過門後 ${p.tasks}件 / ${p.meeting}分`:'20秒到，立即結算';});
  $('[data-door-detail]').textContent=gate?(run.choice?gate[run.choice].detail:'還沒選門！滑走廊或點按鈕，過門前可改選。'):'三道算術做完了。電梯：我有自己的想法。';
}
function finish(){
  clearInterval(timer);cancelAnimationFrame(raf);raf=0;root.dataset.result=run.success?'success':'failure';$('[data-result-title]').textContent=run.success?'下班成功！':'電梯：超載了。';$('[data-result-code]').textContent=run.success?'APPROVED / 主管暫時追不上你':'OVERLOAD / 下班申請被退回';$('[data-verdict]').textContent=verdict(run);
  const list=$('[data-result-route]');list.replaceChildren();for(const entry of run.history){const li=document.createElement('li');li.textContent=`${entry.gate+1} · ${entry.lane==='left'?'左門':entry.lane==='right'?'右門':'沒選門'} ${entry.title} → ${entry.tasks}件 / ${entry.meeting}分`;list.append(li);}
  feedback.textContent=run.success?'成功搭上電梯。':'電梯超載，請看結算原因。';beep(run.success);$('[data-replay]').focus({preventScroll:true});
}
function draw(){
  if(!run)return;root.dataset.state=run.status;root.dataset.gateIndex=run.gate;$('[data-tasks]').value=run.tasks;$('[data-meeting]').value=run.meeting;$('[data-time]').value=(run.remaining/1000).toFixed(1);$('[data-progress]').value=run.elapsed;
  $('[data-tasks]').parentElement.className=run.tasks>LIMITS.tasks?'over':'safe';$('[data-meeting]').parentElement.className=run.meeting>LIMITS.meeting?'over':'safe';
  $('[data-welcome]').hidden=true;$('[data-paused]').hidden=run.status!=='paused';$('[data-result]').hidden=run.status!=='ended';$('[data-pause]').disabled=run.status!=='active';
  $('[data-route-summary]').textContent='路線：'+[0,1,2].map(i=>{const e=run.history[i];return e?(e.lane==='left'?'左':e.lane==='right'?'右':'×'):'○';}).join(' → ');
  if(run.history.length>historyCount){const entry=run.history.at(-1);feedback.textContent=`通過第${entry.gate+1}門：${entry.title}。目前 ${run.tasks}件待辦、${run.meeting}分會議。`;historyCount=run.history.length;beep(!!entry.lane);}
  if(shownGate!==run.gate||shownStatus!==run.status)paintControls();
  if(run.status==='ended'&&shownStatus!=='ended')finish();
  $('[data-scene-label]').textContent=run.status==='ended'?(run.success?'電梯開了。走，現在就走！':'超載：請勿假裝沒看見主管。'):run.gate===3?'電梯正在判定…':run.choice?`${run.choice==='left'?'左':'右'}門已選，過門前可改選`:'選一扇門，別讓主管替你選。';
  shownGate=run.gate;shownStatus=run.status;if(reduced||run.status!=='active')scene?.render(run,reduced);
}
function startClock(){clearInterval(timer);timer=setInterval(()=>{tick(run,performance.now());draw();},60);syncFrames();}
function start(){clearInterval(timer);cancelAnimationFrame(raf);run=createRun(performance.now());shownStatus='ready';shownGate=-1;historyCount=0;swipe=null;delete root.dataset.result;$('[data-result-route]').replaceChildren();feedback.textContent='第一道門來了。先看預估，再選方向！';draw();startClock();}
function stop(){if(run?.status!=='active')return;pause(run,performance.now());clearInterval(timer);draw();syncFrames();if(run.status==='paused')feedback.textContent='計時已暫停，選好的門仍保留。';}
function continueRun(){if(run?.status!=='paused')return;resume(run,performance.now());draw();startClock();feedback.textContent='繼續衝電梯。還有選門時間！';}
function select(lane,expectedGate){if(!run)return;if(choose(run,lane,performance.now(),expectedGate)){paintControls();feedback.textContent=`選擇${lane==='left'?'左':'右'}門。`+GATES[run.gate][lane].detail;scene?.render(run,reduced);}draw();}
buttons.forEach(button=>{let pressedGate=null;button.addEventListener('pointerdown',()=>{pressedGate=run?.gate;});button.addEventListener('pointercancel',()=>{pressedGate=null;});button.addEventListener('click',event=>{const expected=event.detail===0||pressedGate===null?run?.gate:pressedGate;pressedGate=null;select(button.dataset.lane,expected);});});
const world=$('[data-world]');world.addEventListener('pointerdown',event=>{if(run?.status!=='active'||event.target.closest('button'))return;swipe={id:event.pointerId,x:event.clientX,y:event.clientY,gate:run.gate};world.setPointerCapture(event.pointerId);});world.addEventListener('pointerup',event=>{if(!swipe||swipe.id!==event.pointerId)return;const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y,gate=swipe.gate;swipe=null;if(Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.2)select(dx<0?'left':'right',gate);});for(const name of ['pointercancel','lostpointercapture'])world.addEventListener(name,()=>{swipe=null;});
$('[data-start]').addEventListener('click',start);$('[data-replay]').addEventListener('click',start);$('[data-pause]').addEventListener('click',stop);$('[data-resume]').addEventListener('click',continueRun);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',()=>{stop();clearInterval(timer);cancelAnimationFrame(raf);audio?.suspend().catch(()=>{});});
console.info('[1/3] Original scene, three gate pairs and arithmetic preview ready.');console.info('[2/3] Native buttons, horizontal swipe, pause, replay and reduced motion ready.');console.info('[3/3] Ready for a real 20-second run; no login, tracking or data persistence.');
