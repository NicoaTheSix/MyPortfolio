export const DURATION=52000;
export const LIMITS={tasks:4,meeting:20};
export const STEPS=[
  {id:'gate1',kind:'gate',start:0,end:4000,title:'事情先翻倍，還是會議先加長？'},
  {id:'gate2',kind:'gate',start:4000,end:8000,title:'找同事幫忙，還是取消會議？'},
  {id:'gate3',kind:'gate',start:8000,end:12000,title:'下班行李，先丟哪一包？'},
  {id:'boss',kind:'dodge',start:12000,end:16000,title:'主管攔路：連續閃開！'},
  {id:'printer',kind:'catch',start:16000,end:20000,title:'影印機正在繁殖公文'},
  {id:'coffee',kind:'choice',start:20000,end:24000,title:'主管：再耽誤你一下下'},
  {id:'storm',kind:'dodge',start:24000,end:28000,title:'文件山倒了！照箭頭閃'},
  {id:'shortcut',kind:'choice',start:28000,end:32000,title:'同事開了一條神祕捷徑'},
  {id:'scanner',kind:'catch',start:32000,end:36000,title:'門禁卡機：拍對邊才有用'},
  {id:'fake',kind:'rhythm',start:36000,end:40000,title:'電梯在假關門，別亂衝！'},
  {id:'rescue',kind:'rhythm',start:40000,end:48000,title:'紅燈等、綠燈衝：攢翻盤條'},
  {id:'exit',kind:'exit',start:48000,end:52000,title:'真電梯到了！這次要自己進去'},
];
export const GATES=[
  {left:{title:'待辦 ×2',note:'紙量增加，影印機多吐紙。',apply:r=>{r.tasks*=2;r.heavy=true;}},right:{title:'會議 +30分',note:'主管多追1次。',apply:r=>{r.meeting+=30;r.heat++;}}},
  {left:{title:'同事 −6件',note:'同事支援：少接紙、翻盤+1。',apply:r=>{r.tasks=Math.max(0,r.tasks-6);r.ally=true;}},right:{title:'取消會議 −30分',note:'現在輕鬆，但後面要靠自己。',apply:r=>{r.meeting=Math.max(0,r.meeting-30);}}},
  {left:{title:'待辦歸零',note:'代價：追加15分會議，主管更黏。',apply:r=>{r.tasks=0;r.meeting+=15;r.heat++;}},right:{title:'會議歸零',note:'代價：臨時待辦+2件。',apply:r=>{r.meeting=0;r.tasks+=2;}}},
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function notify(r,text,tone='info'){r.notice=text;r.tone=tone;r.noticeId++;}
export function withinLimits(r){return r.tasks<=4&&r.meeting<=20;}
export function preview(r,lane){const copy={...r};GATES[r.step]?.[lane]?.apply(copy);return {tasks:copy.tasks,meeting:copy.meeting};}
export function required(r){const id=STEPS[r.step].id;if(id==='boss')return r.heat?3:2;if(id==='printer')return Math.max(2,(r.heavy?4:3)-(r.ally?1:0));if(id==='storm')return r.bribe?2:3;if(id==='scanner')return r.card?2:3;return 1;}
export function cue(r){const id=STEPS[r.step]?.id;if(id==='boss')return (r.heat?['left','right','left']:['right','left'])[r.progress]||null;if(id==='printer')return (r.heavy?['right','left','right','left']:['left','right','left'])[r.progress]||null;if(id==='storm')return ['left','right','left'][r.progress]||null;if(id==='scanner')return (r.card?['right','left']:['left','right','left'])[r.progress]||null;if(id==='fake')return ['left','right'][r.beat]||null;if(id==='rescue')return (r.heat?['right','left','right','left']:['left','right','left','right'])[r.beat]||null;return null;}
function enter(r){r.choice=null;r.progress=0;r.correct=0;r.completed=false;r.beat=0;r.answered=false;r.lastInput=-Infinity;
  const step=STEPS[r.step];if(step.id==='fake')r.rescue=clamp(r.rescue+(r.ally?1:0)+(r.badges===3?1:0),0,6);
  if(step.id==='exit')r.wasOverloaded=!withinLimits(r);
  const intro=step.kind==='gate'?'先看預估，四秒內都能改選。':step.kind==='rhythm'?'看燈號：紅燈按左等，綠燈按右衝。每盞只算第一次。':step.kind==='exit'?'超載就按左翻盤／甩件，過關後按右進電梯！':step.kind==='choice'?'這次是取捨，會改變後面的難度或機會。':'照大箭頭操作！點按和滑動都可以。';
  notify(r,(r.stepWarning?r.stepWarning+' ':'')+intro,r.stepWarning?'bad':'info');r.stepWarning='';
  r.checkpoint=structuredClone({...r,checkpoint:null});
}
export function createRun(now,mode='challenge'){const pace=mode==='cozy'?1.4:1;const r={status:'active',mode,pace,retriesLeft:mode==='cozy'?3:0,deadline:now+DURATION*pace,remaining:DURATION,elapsed:0,step:0,choice:null,tasks:4,meeting:10,heat:0,heavy:false,ally:false,bribe:false,card:false,cardUsed:false,badges:0,rescue:0,progress:0,correct:0,completed:false,beat:0,answered:false,lastInput:-Infinity,skillHits:0,misses:0,combo:0,bestCombo:0,rhythmHits:0,flipUsed:false,jettison:0,wasOverloaded:false,history:[],notice:'',noticeId:0,tone:'info',success:false,ending:null};enter(r);return r;}
export function retryScene(r,now){if(!r.checkpoint||r.retriesLeft<=0||r.success||!['active','ended'].includes(r.status))return false;const left=r.retriesLeft-1,checkpoint=structuredClone(r.checkpoint);Object.assign(r,checkpoint);r.retriesLeft=left;r.status='active';r.success=false;r.ending=null;r.elapsed=STEPS[r.step].start;r.remaining=DURATION-r.elapsed;r.deadline=now+r.remaining*r.pace;r.checkpoint=structuredClone({...r,checkpoint:null});notify(r,`這一幕重新來！前面進度保留，還有${left}次重試。`,'good');return true;}
function missBeat(r){if(!r.answered){r.misses++;r.combo=0;notify(r,'錯過這盞燈！不用等結算，下一盞還能追回來。','bad');}}
function close(r){const step=STEPS[r.step];if(step.kind==='gate'){if(r.choice){GATES[r.step][r.choice].apply(r);r.history.push(`${r.step+1}門：${r.choice==='left'?'左':'右'}`);}else{r.tasks+=2;r.meeting+=10;r.misses++;r.stepWarning='剛才沒選門，+2件、10分！';r.history.push(`${r.step+1}門：被主管攔到`);}}
  else if(step.kind==='rhythm'){const count=step.id==='fake'?2:4;while(r.beat<count){missBeat(r);r.beat++;r.answered=false;}}
  else if(!r.completed){r.misses++;if(step.kind==='catch'){const missing=required(r)-r.progress;r.tasks+=missing;r.stepWarning=`上一幕漏了${missing}次，+${missing}件！`;}else if(step.kind==='dodge'){r.tasks+=2;r.meeting+=5;r.stepWarning='上一幕沒閃完，+2件、5分！';}else{r.meeting+=10;r.stepWarning='沒決定，被主管塞了10分會議！';}}
}
export function tick(r,now){if(r.status!=='active')return r;r.remaining=Math.max(0,(r.deadline-now)/(r.pace||1));r.elapsed=DURATION-r.remaining;
  while(r.step<11&&r.elapsed>=STEPS[r.step].end){close(r);r.step++;enter(r);}
  const step=STEPS[r.step];if(step.kind==='rhythm'){const next=Math.min((step.id==='fake'?2:4)-1,Math.floor((r.elapsed-step.start)/2000));while(r.beat<next){missBeat(r);r.beat++;r.answered=false;notify(r,cue(r)==='left'?'紅燈！先等，按左。':'綠燈！現在衝，按右。');}}
  if(!r.remaining)endRun(r,false);return r;}
export function token(r){return {step:r.step,beat:r.beat};}
export function act(r,lane,now,expected=token(r)){tick(r,now);if(r.status!=='active'||expected.step!==r.step||!['left','right'].includes(lane))return false;const step=STEPS[r.step];if(step.kind==='rhythm'&&expected.beat!==r.beat)return false;
  if(step.kind==='gate'){r.choice=lane;const p=preview(r,lane);notify(r,`${lane==='left'?'左':'右'}門已選：會變成${p.tasks}件、${p.meeting}分。${GATES[r.step][lane].note}`);return true;}
  if(now-r.lastInput<130)return false;r.lastInput=now;
  if(step.kind==='exit'){
    if(lane==='right'){if(withinLimits(r))endRun(r,true);else notify(r,'還超載！快按左翻盤／甩件，再按右進門。','bad');return true;}
    if(r.rescue>=3&&!r.flipUsed){r.rescue-=3;r.flipUsed=true;r.tasks=0;r.meeting=0;notify(r,'翻盤！把工作塞進主管公事包。快按右進電梯！','good');}
    else if(r.jettison<3){r.jettison++;r.tasks=Math.max(0,r.tasks-3);r.meeting=Math.max(0,r.meeting-15);notify(r,`甩掉一包！少3件、15分，還能甩${3-r.jettison}次。過關就按右！`,'good');}
    else notify(r,'已經甩光了！行李過關就按右進門。');return true;
  }
  if(step.kind==='rhythm'){if(r.answered)return false;r.answered=true;const good=cue(r)===lane;if(good){r.rescue=clamp(r.rescue+1,0,6);r.rhythmHits++;hit(r);notify(r,`燈號抓對！翻盤條 ${Math.min(3,r.rescue)}/3。${step.id==='fake'?'假門騙不了你。':'主管快追不上了。'}`,'good');}else{r.rescue=Math.max(0,r.rescue-1);r.misses++;r.combo=0;notify(r,'撞到假門！紅燈等、綠燈衝；下一盞繼續。','bad');}return true;}
  if(r.completed)return false;
  if(step.kind==='choice'){r.choice=lane;r.completed=true;
    if(step.id==='coffee'){if(lane==='left'){r.bribe=true;r.heat=0;r.meeting=Math.max(0,r.meeting-15);notify(r,'咖啡外交成功！等一下文件雨少閃一次。','good');}else{r.heat++;r.tasks=Math.max(0,r.tasks-2);r.meeting+=10;notify(r,'主管信了。但你現在真的多了一通會議。','info');}}
    else if(lane==='left'){r.tasks=Math.max(0,r.tasks-(r.ally?4:1));r.meeting=Math.max(0,r.meeting-10);notify(r,r.ally?'同事幫你扛行李！少4件、10分。':'沒有同事支援，只鑽掉1件、10分。','good');}
    else{r.card=true;notify(r,'拿到通行卡！電梯段可主動刷卡，翻盤條+2。','good');}return true;
  }
  const good=cue(r)===lane;r.choice=lane;
  if(good){r.progress++;r.correct++;hit(r);notify(r,`${step.id==='printer'?'接住！':step.id==='scanner'?'卡機亮了！':'閃過！'} ${r.progress}/${required(r)}${r.combo>=3?' · 連擊'+r.combo:''}`,'good');}
  else{r.misses++;r.combo=0;r.tasks+=step.kind==='dodge'?2:1;if(step.kind==='dodge')r.progress++;notify(r,step.id==='boss'?'主管黏上來了！+2件。下一個箭頭繼續。':step.id==='scanner'?'這邊沒感應！請看箭頭再拍。':'沒接到／撞到了！待辦增加，下一次還能救。','bad');}
  if(r.progress>=required(r)){r.completed=true;if(r.correct===required(r)){if(step.id!=='boss')r.badges++;r.tasks=Math.max(0,r.tasks-(step.id==='printer'?4:1));r.meeting=Math.max(0,r.meeting-5);notify(r,step.id==='boss'?'主管被甩開了！他只好去找影印機。':`完成！下班證明 ${r.badges}/3，行李減輕。`,'good');}else notify(r,'這段撐過去了！別回頭看主管。');}return true;
}
function hit(r){r.skillHits++;r.combo++;r.bestCombo=Math.max(r.bestCombo,r.combo);}
export function useCard(r,now){tick(r,now);if(r.status!=='active'||r.step<9||r.step>10||!r.card||r.cardUsed)return false;r.cardUsed=true;r.card=false;r.rescue=clamp(r.rescue+2,0,6);notify(r,'通行卡刷下去！翻盤條+2，再抓燈號就能救場。','good');return true;}
function endRun(r,success){r.status='ended';r.success=success;
  r.ending=success?(r.cardUsed&&r.flipUsed?['門禁卡傳說','卡不是你的，但下班是你的。主管正在找他的卡。']:r.flipUsed||r.jettison?['極限甩鍋王','在電梯前把工作物理轉移。你和行李都自由了。']:r.badges===3&&r.rhythmHits>=4?['準點下班幻獸','三張下班證明，六道主管的凝視。你全躲掉了。']:r.bribe?['咖啡外交官','一杯冷咖啡，換回熱騰騰的自由。']:['普通但自由的人','沒有奇蹟，只有你真的按下了進電梯。']):withinLimits(r)?['全公司電梯門僮','行李明明合格，你卻忘了按右進門。下次別幫主管按住門。']:['電梯指定留守員',`還有${r.tasks}件待辦、${r.meeting}分會議。下次留張卡，或用左鍵緊急甩件。`];
  notify(r,success?'下班成功！':'下班申請被退回。',success?'good':'bad');}
export function pause(r,now){tick(r,now);if(r.status==='active')r.status='paused';return r;}
export function resume(r,now){if(r.status==='paused'){r.deadline=now+r.remaining*(r.pace||1);r.status='active';}return r;}
export function view(r){const s=STEPS[r.step],goal=required(r),target=cue(r),base={title:s.title,kind:s.kind,id:s.id,prompt:'',left:'',right:'',leftNote:'',rightNote:'',target,locked:false};
  if(s.kind==='gate'){for(const lane of ['left','right']){const p=preview(r,lane);base[lane]=GATES[r.step][lane].title;base[lane+'Note']=`${p.tasks}件 / ${p.meeting}分 · ${GATES[r.step][lane].note}`;}base.prompt='四秒內改選都可以，選擇會影響後面的事件。';}
  else if(s.kind==='choice'){base.locked=r.completed;if(s.id==='coffee'){base.left='請主管喝咖啡';base.leftNote='會議−15分，文件雨少閃一次';base.right='假裝講電話';base.rightNote='待辦−2件，但會議+10分';}else{base.left=r.ally?'跟同事走秘道':'鑽進冷氣維修口';base.leftNote=r.ally?'少4件、10分，現在減負擔':'少1件、10分，現在減負擔';base.right='保留通行卡';base.rightNote='電梯段主動刷卡：翻盤條+2';}base.prompt=r.completed?'選定了！主管正在消化你的決定。':'現在減負擔，還是留下後面的機會？';}
  else if(s.kind==='rhythm'){base.left='紅燈：先等';base.right='綠燈：衝！';base.leftNote=base.rightNote='一盞燈只算第一次，兩秒換燈';base.prompt=`${target==='left'?'紅燈 WAIT ← 按左等':'綠燈 GO → 按右衝'} · 翻盤條 ${Math.min(3,r.rescue)}/3`;base.locked=r.answered;}
  else if(s.kind==='exit'){base.left=r.rescue>=3&&!r.flipUsed?'翻盤！甩給主管':`緊急甩件 ${r.jettison}/3`;base.leftNote=r.rescue>=3&&!r.flipUsed?'消耗3格翻盤條，待辦／會議歸零':'每次少3件、15分，最多3次';base.right='進電梯！';base.rightNote=withinLimits(r)?'行李合格，現在按右就能下班':'超載！先按左減負擔，再按右';base.prompt=withinLimits(r)?'行李過關了！按右進電梯，別幫主管按門。':'最後翻盤：按左甩件／用翻盤條，再按右進電梯。';base.target=withinLimits(r)?'right':'left';}
  else{base.left=s.id==='printer'?'接左邊':s.id==='scanner'?'拍左邊':'往左閃';base.right=s.id==='printer'?'接右邊':s.id==='scanner'?'拍右邊':'往右閃';base.leftNote=base.rightNote=`${r.progress}/${goal} · ${s.id==='boss'?(r.heat?'主管要追3次':'主管追2次'):s.id==='printer'?(r.heavy?'文件加倍！':'普通紙量')+(r.ally?' 同事幫接一張':''):s.id==='storm'?(r.bribe?'咖啡讓主管少倒一次紙':'文件連續倒下'):r.card?'有卡，少拍一次':'卡機要拍3下'}`;base.prompt=r.completed?'這段過了！收好證明，下一幕馬上來。':`${target==='left'?'← 左邊':'右邊 →'}！${s.id==='printer'?'接住文件':s.id==='scanner'?'照箭頭拍卡機':'立刻閃開'} · ${r.progress}/${goal}`;base.locked=r.completed;}
  return base;}
