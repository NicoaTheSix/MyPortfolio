export const DURATION=15000;
export function nextTarget(current,rng=Math.random){return (current+1+Math.floor(Math.max(0,Math.min(.999999,rng()))*5))%6;}
export function createRound(now,rng=Math.random,mode='challenge'){const duration=mode==='cozy'?45000:DURATION;return {status:'active',mode,duration,deadline:now+duration,remaining:duration,coffeeUsed:false,target:Math.floor(Math.max(0,Math.min(.999999,rng()))*6),score:0,hits:0,misses:0};}
export function coffeeBreak(round,now){tick(round,now);if(round.status!=='active'||round.mode!=='cozy'||round.coffeeUsed)return false;round.coffeeUsed=true;round.deadline+=8000;round.remaining+=8000;return true;}
export function tick(round,now){if(round.status==='active'){round.remaining=Math.max(0,round.deadline-now);if(!round.remaining){round.status='ended';round.success=round.hits>=12;}}return round;}
export function stamp(round,slot,now,rng=Math.random){tick(round,now);if(round.status!=='active')return {type:'inactive',points:0};if(slot!==round.target){round.misses++;return {type:'miss',points:0};}round.hits++;const points=round.hits%5===0?3:1;round.score+=points;round.target=nextTarget(round.target,rng);return {type:'hit',points};}
export function pauseRound(round,now){tick(round,now);if(round.status==='active')round.status='paused';return round;}
export function resumeRound(round,now){if(round.status==='paused'){round.deadline=now+round.remaining;round.status='active';}return round;}
export function rank(score){if(score>=30)return ['人類補件機','你下班了。只是你的靈魂還在跑簽核。'];if(score>=18)return ['公文界的傳說','主管決定給你更多工作，當作獎勵。'];if(score>=8)return ['補件小能手','恭喜，你的補件已送交「補件審查處」。'];if(score>0)return ['試用期再延長','你的努力，本局已經選擇性看見。'];return ['拒絕內耗大師','你什麼都沒做。精神狀態領先全公司。'];}
