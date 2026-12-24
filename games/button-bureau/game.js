import {createFrameLoop} from '../motion.js';
import {DURATION,createRound,tick,stamp,pauseRound,resumeRound,rank,coffeeBreak} from './rules.js?v=pixel1';
console.info('[0/3] Input URLs:',location.href,import.meta.url,new URL('./rules.js?v=pixel1',import.meta.url).href);
console.info('[0/3] Output:',location.href,'in-memory game only; no files, storage or network transmission.');
const $=selector=>document.querySelector(selector),game=$('[data-game]');
const slots=[...document.querySelectorAll('[data-slot]')],feedback=$('[data-feedback]'),time=$('[data-time]'),score=$('[data-score]'),hits=$('[data-hits]'),progress=$('[data-progress]');
const welcome=$('[data-welcome]'),paused=$('[data-paused]'),result=$('[data-result]'),pauseButton=$('[data-pause]'),soundButton=$('[data-sound]');
const labels=[['找主管','主管在找你'],['重填','黑筆不算藍筆'],['紙本呢','電子檔請印出來'],['開會中','會議沒有議題'],['先等等','等下一個工作日'],['已讀了','不代表會回覆']];
const excuses=['請補件：少一份「為什麼要下班」說明。','主管說：這張章蓋得太有個性。','請補件：附件的附件，沒有附件。','退回：你的下班理由不夠具體。','請補件：請用藍筆寫「我想回家」。','先別走，影印機想跟你談談。','請補件：缺少「已補件」的證明。','主管說：你看起來很有空。'];
const mistakes=['這是會議室。你又多了一個會。','這個窗口只辦理「先等等」。','你找到了主管，但主管沒找到重點。','這份熱情很好。請送隔壁窗口。'];
let round=null,sound=false,audio=null,shownStatus='ready',renderedTarget=-1,renderedGold=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let reduce=reduced.matches;
function syncMotion(){game.dataset.motion=reduce?'off':'on';$('[data-reduce-motion]').textContent=reduce?'啟用動態':'減少動態';$('[data-reduce-motion]').setAttribute('aria-pressed',String(reduce));}
$('[data-reduce-motion]').addEventListener('click',()=>{reduce=!reduce;syncMotion();});reduced.addEventListener('change',()=>{reduce=reduced.matches;syncMotion();});syncMotion();
function beep(kind){if(!sound)return;try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('Audio unavailable');if(!audio)audio=new Context();if(audio.state==='suspended')audio.resume().catch(()=>{});const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;oscillator.type=kind==='miss'?'sawtooth':'square';oscillator.frequency.setValueAtTime(kind==='hit'?540:kind==='gold'?790:kind==='end'?180:90,now);oscillator.frequency.exponentialRampToValueAtTime(kind==='end'?70:kind==='miss'?65:260,now+.10);gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.001,now+.13);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(now);oscillator.stop(now+.14);}catch{sound=false;soundButton.textContent='音效不可用';soundButton.setAttribute('aria-pressed','false');soundButton.disabled=true;}}
soundButton.addEventListener('click',()=>{sound=!sound;soundButton.setAttribute('aria-pressed',String(sound));soundButton.textContent=sound?'音效：開':'音效：關';if(sound)beep('hit');});
function draw(){
  if(!round)return;
  const state=round.status;if(game.dataset.state!==state)game.dataset.state=state;const urgent=String(round.remaining<=5000&&state==='active');if(game.dataset.urgent!==urgent)game.dataset.urgent=urgent;
  progress.max=round.duration+(round.coffeeUsed?8000:0);$('[data-coffee]').disabled=state!=='active'||round.mode!=='cozy'||round.coffeeUsed;$('[data-goal]').textContent=round.hits>=12?'下班資格達成！剩餘時間挑戰更多金章。':`下班小目標 ${Math.min(12,round.hits)} / 12 章`;
  time.value=(round.remaining/1000).toFixed(1);score.value=round.score;hits.value=round.hits;progress.value=round.remaining;
  pauseButton.disabled=state!=='active';welcome.hidden=true;paused.hidden=state!=='paused';result.hidden=state!=='ended';
  const gold=(round.hits+1)%5===0;
  if(renderedTarget!==round.target||renderedGold!==gold||shownStatus!==state){
    slots.forEach((button,index)=>{const target=index===round.target;button.disabled=state!=='active';button.classList.toggle('target',target);button.classList.toggle('golden',target&&gold);button.dataset.target=String(target);button.setAttribute('aria-label',target?'下班，蓋章':labels[index][0]+'，非下班窗口');button.querySelector('strong').textContent=target?'下班':labels[index][0];button.querySelector('small').textContent=target?(gold?'金章 +3分！':'戳我 +1分'):labels[index][1];});
    renderedTarget=round.target;renderedGold=gold;
  }
  if(state==='ended'&&shownStatus!=='ended'){
    clockLoop.stop();const [title,verdict]=rank(round.score);$('[data-rank]').textContent=round.mode==='cozy'?(round.success?'今天準時下班！':'再練一局就好'):title;$('[data-verdict]').textContent=round.mode==='cozy'?(round.success?'12章小目標完成。廢務蛙幫你打卡了。':'沒關係，錯按不扣分。下次找發亮的下班窗口。'):verdict;$('[data-result-score]').textContent=round.score;$('[data-result-hits]').textContent=round.hits+'次';$('[data-result-misses]').textContent=round.misses+'次';feedback.textContent=round.success?'本局結束：下班資格達成！':'本局結束，再試一次也沒關係。';beep('end');$('[data-replay]').focus({preventScroll:true});
  }
  shownStatus=state;
}
const clockLoop=createFrameLoop(now=>{if(!round||round.status!=='active')return;tick(round,now);draw();});
function runClock(){clockLoop.stop();clockLoop.start();}
function start(){clockLoop.stop();round=createRound(performance.now(),Math.random,$('[data-difficulty]').value);shownStatus='ready';renderedTarget=-1;feedback.textContent='受理中！慢慢找「下班」，蓋滿12章就拿到下班資格。';draw();runClock();beep('hit');}
function pause(){if(!round||round.status!=='active')return;pauseRound(round,performance.now());clockLoop.stop();draw();if(round.status==='paused')feedback.textContent='計時已暫停。你的下班權益暫時安全。';}
function resume(){if(!round||round.status!=='paused')return;resumeRound(round,performance.now());draw();runClock();feedback.textContent='歡迎回來。主管還沒走。';}
slots.forEach((button,index)=>button.addEventListener('click',()=>{
  if(!round||round.status!=='active')return;const outcome=stamp(round,index,performance.now());
  if(outcome.type==='hit'){feedback.textContent=outcome.points===3?'金章！+3分。主管：這份請印三份。':excuses[(round.hits-1)%excuses.length];beep(outcome.points===3?'gold':'hit');}
  else if(outcome.type==='miss'){feedback.textContent=mistakes[(round.misses-1)%mistakes.length];beep('miss');}
  draw();
}));
$('[data-start]').addEventListener('click',start);$('[data-replay]').addEventListener('click',start);pauseButton.addEventListener('click',pause);$('[data-resume]').addEventListener('click',resume);
$('[data-coffee]').addEventListener('click',()=>{if(round&&coffeeBreak(round,performance.now())){feedback.textContent='咖啡續杯！加8秒，分數和窗口全部保留。';draw();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
window.addEventListener('pagehide',()=>{pause();clockLoop.stop();audio?.suspend().catch(()=>{});});
console.info('[1/3] Six native touch buttons and 45-second cozy / original 15-second round ready.');
console.info('[2/3] Pause, replay, optional synthesized sound and reduced motion ready.');
console.info('[3/3] Original game ready; no login, tracking, storage or third-party requests.');
