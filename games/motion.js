// Presentation-only tools. These never change puzzle rules, difficulty or game input.
export function createFrameLoop(update,{request=cb=>requestAnimationFrame(cb),cancel=id=>cancelAnimationFrame(id),fps=60}={}){
 let running=false,frame=0,last=null;const interval=1000/fps;
 function visit(now){frame=0;if(!running)return;if(last===null||now-last>=interval-.75){const dt=last===null?0:Math.min(50,Math.max(0,now-last));last=now;update(now,dt);}if(running&&!frame)frame=request(visit);}
 return {start(){if(running)return;running=true;last=null;frame=request(visit);},stop(){running=false;if(frame)cancel(frame);frame=0;last=null;},get running(){return running;}};
}
export const easeOut=t=>1-(1-Math.max(0,Math.min(1,t)))**3;
const copy=map=>Object.fromEntries(Object.entries(map).map(([id,v])=>[id,{points:v.points.map(p=>[...p]),opacity:v.opacity??1}]));
export function createTracks(duration=210){
 let from={},to={},started=-Infinity;
 function sample(now){const t=easeOut((now-started)/duration);if(t>=1)return copy(to);const out={};for(const id of new Set([...Object.keys(from),...Object.keys(to)])){
  const a=from[id]??{points:to[id].points.map(([x,y])=>[x,y-.24]),opacity:0};
  const b=to[id]??{points:a.points.map(([x,y])=>[x,y-.16]),opacity:0};
  out[id]={points:b.points.map(([x,y],i)=>{const p=a.points[i]??[x,y];return [p[0]+(x-p[0])*t,p[1]+(y-p[1])*t];}),opacity:a.opacity+(b.opacity-a.opacity)*t};
 }return out;}
 return {sample,retarget(map,now){from=sample(now);to=copy(map);started=now;},snap(map){from=to=copy(map);started=-Infinity;},active:now=>now-started<duration};
}
export function createAutoAdvance(delay=350){let token=null,deadline=Infinity;return {arm(id,now){token=id;deadline=now+delay;},clear(){token=null;deadline=Infinity;},due(id,now){if(id!==token||now<deadline)return false;token=null;deadline=Infinity;return true;}};}
export function reveal(element,{duration=210,distance=8,reduced=false}={}){
 if(!element||reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 for(const a of element.getAnimations())a.cancel();
 return element.animate([{opacity:.3,transform:`translate3d(0,${distance}px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration,easing:'cubic-bezier(.2,.8,.2,1)'});
}
