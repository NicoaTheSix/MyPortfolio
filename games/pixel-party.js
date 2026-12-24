import {createFrameLoop} from './motion.js';
import {P,painter,block,frog,robot,goose,truck,office,room,paper} from './arcade-art.js?v=smooth1';
console.info('[遊樂場美術 0/3] 輸入絕對URL：',import.meta.url,new URL('./arcade-art.js?v=smooth1',import.meta.url).href,location.href);
console.info('[遊樂場美術 0/3] 輸出：原創Canvas；不寫檔、不傳送資料。');
const game=document.body.dataset.pixelGame;
const host=document.querySelector(game==='button-bureau'?'.masthead':game==='clockout-gates'?'.title-row':game==='suitcase-sit'?'.title':'.notice');
function canvas(parent,cls,w,h){const e=document.createElement('canvas');e.className=cls;e.width=w;e.height=h;e.setAttribute('aria-hidden','true');parent.append(e);return e;}
const mascot=host?canvas(host,'pixel-companion',96,64):null;
let panorama=null;
if(game==='button-bureau'||game==='suitcase-sit'){
 const anchor=document.querySelector(game==='button-bureau'?'.masthead':'.chapter');
 const stage=document.createElement('div');stage.className='art-panorama';stage.setAttribute('aria-hidden','true');anchor.after(stage);panorama=canvas(stage,'arcade-scene',256,64);
}
const counters=game==='button-bureau'?[...document.querySelectorAll('[data-slot]')].map((e,i)=>({button:e,canvas:canvas(e,'counter-art',96,56),i})):[];
const resultParent=document.querySelector(game==='button-bureau'?'[data-result]':game==='clockout-gates'?'[data-result]':'#win');
const resultCanvas=resultParent?canvas(resultParent,'art-result',64,48):null;
const media=matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>media.matches||document.body.classList.contains('reduced')||Boolean(document.querySelector('[data-motion="off"]'))||Boolean(document.querySelector('#motion')?.checked);
let elapsed=0;
const visible=new Set();
const loop=createFrameLoop((now,dt)=>{elapsed+=dt;paint();});
function paint(){
 const t=reduced()?0:elapsed/180;
 if(mascot&&visible.has(mascot)){const c=mascot.getContext('2d');if(c){c.clearRect(0,0,96,64);c.save();c.translate(5,6);if(game==='button-bureau'){frog(c,4,5,t);paper(c,55,19,20,25);block(c,45,40,39,5,P.wood);}else if(game==='clockout-gates')robot(c,23,2,t,P.blue,'run');else if(game==='suitcase-sit'){goose(c,17,3,t);block(c,3,30,20,14,P.teal);block(c,8,27,10,3,P.ink);}else truck(c,13,15,P.teal,t);c.restore();}}
 if(panorama&&visible.has(panorama)){const c=panorama.getContext('2d');if(c)(game==='button-bureau'?office:room)(c,256,64,t);}
 for(const {button,canvas:e,i} of counters){if(!visible.has(e))continue;const c=e.getContext('2d');if(!c)continue;const {rect}=painter(c);const target=button.classList.contains('target'),gold=button.classList.contains('golden');c.clearRect(0,0,96,56);rect(0,2,96,45,target?'#c3d9b6':'#c8c4b0');rect(0,2,3,43,P.darkWood);rect(93,2,3,43,P.darkWood);rect(3,2,90,3,'#e7d5b0');if(i===1||i===4)paper(c,70,9,16,22);else{block(c,9,10,15,20,P.teal);rect(11,13,11,7,'#b9d0be');}frog(c,28,7,t,'idle',target?'#71a97c':['#8b9e86','#8da7a0','#b29cbd','#9caf79','#a5a58e','#8fa5b0'][i]);block(c,0,42,96,14,P.wood,3);rect(4,45,88,1,'#e6bc81');paper(c,8,37,20,12);block(c,70,37,17,7,gold?P.gold:target?P.teal:P.darkWood);block(c,75,31,7,7,gold?P.gold:P.darkWood);if(target){rect(71,46,13,2,P.paper);rect(2,3,2,35,P.gold);}}
 if(resultCanvas&&visible.has(resultCanvas)){const c=resultCanvas.getContext('2d');if(c){c.clearRect(0,0,64,48);const failed=Boolean(document.querySelector('[data-result="failure"]'))||game==='button-bureau'&&!document.querySelector('[data-rank]')?.textContent.includes('準時下班');if(game==='suitcase-sit')goose(c,8,1,t,'win');else if(game==='button-bureau')frog(c,8,3,t,failed?'lose':'win');else if(game==='pixel-movers')truck(c,4,7,P.teal,t);else robot(c,9,2,t,P.blue,failed?'idle':'win');}}
}
const canvases=[mascot,panorama,resultCanvas,...counters.map(x=>x.canvas)].filter(Boolean);
canvases.forEach(c=>visible.add(c));
const visibility=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}if(!loop.running)paint();});
canvases.forEach(c=>visibility.observe(c));
function sync(){loop.stop();document.body.classList.toggle('motion-suspended',document.hidden||reduced()||Boolean(document.querySelector('[data-state="paused"]')));paint();if(!document.hidden&&!reduced()&&!document.querySelector('[data-state="paused"]'))loop.start();}
media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
document.addEventListener('change',e=>{if(e.target.id==='motion')sync();});
const stateRoot=document.querySelector('[data-game]')||document.querySelector('#game');
let previousMotion=reduced(),previousPaused=false;
const observer=new MutationObserver(()=>{const r=reduced(),p=Boolean(document.querySelector('[data-state="paused"]'));if(r!==previousMotion||p!==previousPaused){previousMotion=r;previousPaused=p;sync();}else if(!loop.running)paint();});
function observe(){if(stateRoot)observer.observe(stateRoot,{attributes:true,attributeFilter:['data-state','data-result','data-phase','data-motion']});for(const {button} of counters)observer.observe(button,{attributes:true,attributeFilter:['class']});observer.observe(document.body,{attributes:true,attributeFilter:['class']});}
observe();addEventListener('pagehide',()=>{loop.stop();observer.disconnect();visibility.disconnect();});addEventListener('pageshow',()=>{observe();canvases.forEach(c=>visibility.observe(c));sync();});sync();
console.info('[遊樂場動畫 1/3] 連續時鐘、可見Canvas與原創角色就緒。');
console.info('[遊樂場動畫 2/3] 以螢幕刷新驅動，目標60fps；玩法速度不變。');
console.info('[遊樂場動畫 3/3] 暫停、背景與減少動態會停止裝飾更新。');
