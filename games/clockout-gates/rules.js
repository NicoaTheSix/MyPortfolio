export const DURATION=20000;
export const CROSSINGS=[6000,12000,18000];
export const LIMITS={tasks:4,meeting:20};
export const GATES=[
  {title:'主管突然很關心你',left:{title:'待辦 ×2',detail:'事情不會自己做完，但會自己繁殖。',tasks:v=>v*2,meeting:v=>v},right:{title:'會議 +30分',detail:'十分鐘講完的事，我們開半小時。',tasks:v=>v,meeting:v=>v+30}},
  {title:'同事願意幫一點點',left:{title:'待辦 −6件',detail:'同事幫你收走六件。人間還有溫暖。',tasks:v=>Math.max(0,v-6),meeting:v=>v},right:{title:'會議 −30分',detail:'會議取消。原因是大家正在開會。',tasks:v=>v,meeting:v=>Math.max(0,v-30)}},
  {title:'電梯前，最後一個要求',left:{title:'待辦歸零',detail:'代價：追加會議 +15分。',tasks:()=>0,meeting:v=>v+15},right:{title:'會議歸零',detail:'代價：臨時待辦 +2件。',tasks:v=>v+2,meeting:()=>0}},
];
export function createRun(now){return {status:'active',deadline:now+DURATION,remaining:DURATION,elapsed:0,tasks:4,meeting:10,gate:0,choice:null,history:[],success:false};}
export function preview(run,lane,index=run.gate){const door=GATES[index]?.[lane];return door?{tasks:door.tasks(run.tasks),meeting:door.meeting(run.meeting)}:{tasks:run.tasks+2,meeting:run.meeting+10};}
export function tick(run,now){
  if(run.status!=='active')return run;
  run.remaining=Math.max(0,run.deadline-now);run.elapsed=DURATION-run.remaining;
  while(run.gate<3&&run.elapsed>=CROSSINGS[run.gate]){
    const gate=run.gate,lane=run.choice,next=preview(run,lane,gate);
    run.tasks=next.tasks;run.meeting=next.meeting;run.history.push({gate,lane,tasks:run.tasks,meeting:run.meeting,title:GATES[gate][lane]?.title||'猶豫被主管抓到：+2件、+10分'});run.gate++;run.choice=null;
  }
  if(!run.remaining){run.status='ended';run.success=run.tasks<=LIMITS.tasks&&run.meeting<=LIMITS.meeting;}
  return run;
}
export function choose(run,lane,now,expectedGate=run.gate){tick(run,now);if(run.status!=='active'||run.gate>=3||run.gate!==expectedGate||!['left','right'].includes(lane))return false;run.choice=lane;return true;}
export function pause(run,now){tick(run,now);if(run.status==='active')run.status='paused';return run;}
export function resume(run,now){if(run.status==='paused'){run.deadline=now+run.remaining;run.status='active';}return run;}
export function verdict(run){if(run.success)return '行李沒超標，你真的下班了。請勿在電梯裡回工作訊息。';const reasons=[];if(run.tasks>LIMITS.tasks)reasons.push(`待辦 ${run.tasks}件，超過4件`);if(run.meeting>LIMITS.meeting)reasons.push(`會議 ${run.meeting}分，超過20分`);return reasons.join('；')+'。電梯說：明天見？不，現在繼續。';}
