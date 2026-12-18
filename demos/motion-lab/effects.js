import {motion,clamp} from './shared.js';
const effect=document.body.dataset.effect;
const status=document.querySelector('[data-status]');
const say=text=>{status.textContent=text;};

if(effect==='paper') {
  const board=document.querySelector('[data-note-board]');let count=1;
  document.querySelector('[data-add-note]').addEventListener('click',()=>{
    if(board.children.length>=4){say('最多保留四張便條。可先按「只留第一張」。');return;}
    const note=document.createElement('details');note.className='paper-note';note.open=true;
    const title=document.createElement('summary');title.textContent=document.querySelector('[data-note-title]').value.trim()||'一個還沒有名字的念頭';
    const text=document.createElement('p');text.textContent='先把它留在這裡。你可以收合這張便條，再慢慢打開。';
    const number=document.createElement('small');number.textContent=`FIELD NOTE / ${String(++count).padStart(3,'0')}`;
    note.append(title,text,number);board.append(note);say(`已新增便條，目前有 ${board.children.length} 張。`);
  });
  document.querySelector('[data-clear-notes]').addEventListener('click',()=>{while(board.children.length>1)board.lastElementChild.remove();say('已留下第一個想法。');});
}

if(effect==='orb') {
  const canvas=document.querySelector('[data-orb]'),ctx=canvas.getContext('2d');
  const speed=document.querySelector('[data-orb-speed]'),light=document.querySelector('[data-orb-light]'),pause=document.querySelector('[data-orb-pause]');
  let x=.35,y=.3,t=0,frame=0,last=0,paused=false,visible=true,w=400,h=400,pointer=null;
  function draw() {
    if(!ctx)return;ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2,r=Math.min(w,h)*.37;
    ctx.save();ctx.shadowColor='#203f3d33';ctx.shadowBlur=28;ctx.shadowOffsetY=18;
    const base=ctx.createRadialGradient(cx-r*.4,cy-r*.5,2,cx,cy,r);
    base.addColorStop(0,'#e2d6b4');base.addColorStop(.35,'#b2cfb1');base.addColorStop(.65,'#64978d');base.addColorStop(1,'#234755');
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=base;ctx.fill();ctx.shadowColor='transparent';ctx.clip();
    for(let i=0;i<8;i++) {
      const wave=Math.sin(t*.6+i*.6)*r*.12;
      ctx.beginPath();ctx.moveTo(cx-r*1.3,cy-r+i*r*.28);
      ctx.bezierCurveTo(cx-r*.5,cy+r*Math.sin(t*.4+i)*.8,cx+r*.5,cy+wave,cx+r*1.3,cy-r+i*r*.32);
      ctx.lineWidth=r*.15;ctx.strokeStyle=['#e7c7a133','#e8e5ba40','#7ed4c240','#234c6245'][i%4];ctx.stroke();
    }
    const glow=ctx.createRadialGradient(cx+(x-.5)*r*1.4,cy+(y-.5)*r*1.2,0,cx+(x-.5)*r,cy+(y-.5)*r,r*.8);
    glow.addColorStop(0,'#fff5dabb');glow.addColorStop(.35,'#f0eac833');glow.addColorStop(1,'#ffffff00');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  function canRun(){return ctx&&visible&&!document.hidden&&motion.enabled&&!paused&&Number(speed.value)>0;}
  function tick(now){frame=0;const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;t+=dt*Number(speed.value)/25;draw();if(canRun())frame=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(frame);last=0;draw();if(canRun())frame=requestAnimationFrame(tick);}
  new ResizeObserver(()=>{const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx?.setTransform(dpr,0,0,dpr,0,0);sync();}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  speed.addEventListener('input',()=>{document.querySelector('[data-speed-output]').value=`${speed.value}%`;sync();});
  light.addEventListener('input',()=>{x=Number(light.value)/100;draw();say(`光線位置 ${light.value}%。`);});
  pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'繼續光球':'暫停光球';pause.setAttribute('aria-pressed',String(paused));sync();});
  function move(event){if(event.pointerType!=='mouse'&&pointer!==event.pointerId)return;const rect=canvas.getBoundingClientRect();x=clamp((event.clientX-rect.left)/rect.width,0,1);y=clamp((event.clientY-rect.top)/rect.height,0,1);light.value=Math.round(x*100);draw();}
  canvas.addEventListener('pointerdown',event=>{pointer=event.pointerId;canvas.setPointerCapture(pointer);move(event);});canvas.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{pointer=null;});
  motion.listeners.add(sync);document.addEventListener('visibilitychange',sync);
  if(!ctx)say('此瀏覽器無法繪製 Canvas，仍可瀏覽其他示範。');
}

if(effect==='glass') {
  const tabs=[...document.querySelectorAll('[data-glass-tab]')],panel=document.querySelector('#glass-panel');
  const content={day:['午後的空白','14:30 · 留 20 分鐘給自己'],sound:['今日聲景：微風','給繁忙的一天，一點空間'],place:['一個安靜的角落','帶著耳機，坐在窗邊']};
  function select(tab){tabs.forEach(item=>{item.setAttribute('aria-selected',String(item===tab));item.tabIndex=item===tab?0:-1;});const lines=content[tab.dataset.glassTab];panel.replaceChildren();const title=document.createElement('strong'),description=document.createElement('div');title.textContent=lines[0];description.textContent=lines[1];panel.append(title,description);say(`已切換到「${tab.textContent}」。`);}
  tabs.forEach((tab,index)=>{tab.tabIndex=index===0?0:-1;tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',event=>{const delta={ArrowLeft:-1,ArrowRight:1}[event.key];if(!delta)return;event.preventDefault();const next=tabs[(index+delta+tabs.length)%tabs.length];select(next);next.focus();});});
  const toggle=document.querySelector('[data-sheet-toggle]'),sheet=document.querySelector('[data-glass-sheet]');
  toggle.addEventListener('click',()=>{sheet.hidden=!sheet.hidden;toggle.setAttribute('aria-expanded',String(!sheet.hidden));toggle.textContent=sheet.hidden?'展開底部面板':'收合底部面板';say(sheet.hidden?'已收合面板。':'已展開面板。');});
  document.querySelector('[data-glass-opacity]').addEventListener('input',event=>{document.querySelector('.phone').style.background=`rgba(245,241,227,${Number(event.target.value)/100})`;say(`玻璃濃度 ${event.target.value}%。`);});
}

if(effect==='goo') {
  const svg=document.querySelector('[data-goo]'),drop=document.querySelector('[data-droplet]'),slider=document.querySelector('[data-goo-x]');let pointer=null;
  const set=(x,y=200)=>{drop.setAttribute('cx',clamp(x,140,480));drop.setAttribute('cy',clamp(y,75,325));slider.value=clamp(x,140,480);};
  slider.addEventListener('input',()=>{set(Number(slider.value));say('液滴位置已更新。');});
  document.querySelector('[data-goo-softness]').addEventListener('input',event=>{document.querySelector('[data-goo-blur]').setAttribute('stdDeviation',event.target.value);say('融合柔軟度已更新。');});
  document.querySelector('[data-goo-reset]').addEventListener('click',()=>{set(360);say('液滴已回到中央。');});
  function move(event){if(pointer!==event.pointerId)return;const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;const transform=svg.getScreenCTM();if(!transform)return;const position=point.matrixTransform(transform.inverse());set(position.x,position.y);}
  svg.addEventListener('pointerdown',event=>{pointer=event.pointerId;svg.setPointerCapture(pointer);move(event);});svg.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(name,()=>{pointer=null;});
}

if(effect==='magnet') {
  const button=document.querySelector('[data-magnet]'),zone=document.querySelector('[data-magnet-zone]'),stack=document.querySelector('[data-toasts]');let count=0;
  const reset=()=>{button.style.transform='none';};
  zone.addEventListener('pointermove',event=>{if(!motion.enabled||event.pointerType!=='mouse')return;const rect=zone.getBoundingClientRect(),strength=Number(document.querySelector('[data-magnet-strength]').value);const x=clamp((event.clientX-rect.left)/rect.width-.5,-.5,.5)*strength,y=clamp((event.clientY-rect.top)/rect.height-.5,-.5,.5)*strength;button.style.transform=`translate(${x}px,${y}px)`;});
  zone.addEventListener('pointerleave',reset);button.addEventListener('pointerdown',()=>{if(motion.enabled)button.style.transform='scale(.94)';});button.addEventListener('pointerup',reset);motion.listeners.add(reset);
  button.addEventListener('click',()=>{const toast=document.createElement('div');toast.className='toast';const text=document.createElement('span');text.textContent=`靈感 ${String(++count).padStart(2,'0')}，已經收好。`;const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label',`關閉靈感 ${count} 通知`);close.addEventListener('click',()=>{toast.remove();say('通知已關閉。');});toast.append(text,close);stack.append(toast);while(stack.children.length>3)stack.firstElementChild.remove();say(`已收下靈感，目前顯示 ${stack.children.length} 則通知。`);});
  document.querySelector('[data-toast-clear]').addEventListener('click',()=>{stack.replaceChildren();say('通知已清空。');});
}

if(effect==='ink') {
  const slider=document.querySelector('[data-ink-progress]'),art=document.querySelector('[data-ink]'),output=document.querySelector('[data-ink-output]');let frame=0;
  function set(value){slider.value=Math.round(value);output.value=`${Math.round(value)}%`;art.style.setProperty('--draw-offset',String(1-value/100));}
  function finish(){cancelAnimationFrame(frame);set(100);say('草圖已完成。');}
  slider.addEventListener('input',()=>{cancelAnimationFrame(frame);set(Number(slider.value));say(`描線進度 ${slider.value}%。`);});
  document.querySelector('[data-ink-replay]').addEventListener('click',()=>{cancelAnimationFrame(frame);if(!motion.enabled){finish();return;}const start=performance.now();set(0);function tick(now){const progress=clamp((now-start)/2400,0,1);set(progress*100);if(progress<1)frame=requestAnimationFrame(tick);else say('一條一條，想法已經成形。');}frame=requestAnimationFrame(tick);say('正在畫出草圖…');});
  document.querySelector('[data-ink-finish]').addEventListener('click',finish);motion.listeners.add(enabled=>{if(!enabled)finish();});document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();});
}

if(effect==='trace') {
  const rows=[...document.querySelectorAll('[data-trace-list] li')],progress=document.querySelector('[data-trace-progress]'),start=document.querySelector('[data-trace-start]');let step=0,running=false,timer=0;
  function show(){rows.forEach((row,index)=>{row.classList.toggle('done',index<step);row.classList.toggle('current',running&&index===step);});progress.value=step;start.textContent=running?'暫停模擬':step===4?'再跑一次':'開始模擬';start.setAttribute('aria-pressed',String(running));}
  function pause(){clearTimeout(timer);running=false;show();}
  function advance(){if(step<4)step++;if(step===4)pause();show();say(step===4?'四個步驟已完成，這是一段前端模擬。':`已完成 ${step} / 4 個模擬步驟。`);}
  function schedule(){clearTimeout(timer);if(running)timer=setTimeout(()=>{advance();if(running)schedule();},1200);}
  start.addEventListener('click',()=>{if(running){pause();say('已暫停，可逐步繼續。');return;}if(step===4)step=0;if(!motion.enabled){advance();return;}running=true;show();schedule();say('正在模擬流程，沒有連接外部服務。');});
  document.querySelector('[data-trace-next]').addEventListener('click',()=>{pause();advance();});document.querySelector('[data-trace-reset]').addEventListener('click',()=>{pause();step=0;show();say('已回到起點。');});
  motion.listeners.add(enabled=>{if(!enabled){pause();say('已減少動態，仍可按「前進一步」。');}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});show();
}
