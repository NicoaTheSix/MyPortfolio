// Procedural original art: shape -> material ramps -> stepped movement. No images.
console.info('[像素夥伴 0/2] 輸入絕對URL：',import.meta.url,location.href);
console.info('[像素夥伴 0/2] 輸出：目前頁面Canvas；不寫入檔案、不傳送資料。');
const game=document.body.dataset.pixelGame;
const host=document.querySelector(game==='button-bureau'?'.masthead':game==='clockout-gates'?'.title-row':game==='suitcase-sit'?'.title':'.notice');
if(host){
  const canvas=document.createElement('canvas');canvas.className='pixel-companion';canvas.width=64;canvas.height=40;canvas.setAttribute('aria-hidden','true');host.append(canvas);
  const c=canvas.getContext('2d'),ink='#263c3b',paper='#fff6d8';
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  function face(x,y){rect(x,y,2,3,ink);rect(x+9,y,2,3,ink);rect(x+4,y+5,4,1,ink);rect(x-2,y+4,3,2,'#e6a29a');rect(x+11,y+4,3,2,'#e6a29a');}
  function paint(time){
    c.clearRect(0,0,64,40);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduced')||document.querySelector('[data-motion="off"]');
    const lift=reduced?0:[0,0,-1,-1,0,0,1,1][Math.floor(time/240)%8];
    rect(14,34,36,3,'#263c3b22');c.save();c.translate(0,lift);
    if(game==='button-bureau'){
      rect(18,13,29,18,ink);rect(20,11,25,19,'#8eae71');rect(22,13,21,15,'#b1ce8a');rect(21,8,8,8,'#b1ce8a');rect(36,8,8,8,'#b1ce8a');face(25,16);
      rect(20,28,9,5,'#6a865b');rect(38,28,9,5,'#6a865b');rect(39,22,12,10,paper);rect(42,24,5,2,'#c8ae80');rect(49,24,4,5,'#c8ae80');
    }else if(game==='clockout-gates'){
      rect(23,8,20,22,ink);rect(25,10,16,9,'#aacecd');face(27,11);rect(25,20,16,10,'#678bb6');rect(26,20,13,2,'#a4b7cb');rect(27,30,5,5,ink);rect(36,30,5,5,ink);
      rect(17,22,6,8,'#b5cd9d');rect(43,22,7,9,'#e9c778');rect(45,20,3,2,ink);rect(28,5,9,2,'#edc674');
    }else if(game==='suitcase-sit'){
      rect(18,20,29,12,paper);rect(21,17,25,14,'#f0e5c1');rect(38,7,9,17,paper);rect(40,5,9,9,paper);rect(47,9,7,3,'#db9d53');rect(44,7,2,2,ink);
      rect(25,22,12,6,'#d4c7a0');rect(23,32,8,2,'#db9d53');rect(37,32,8,2,'#db9d53');rect(10,25,10,9,'#b2c58e');rect(12,23,6,2,ink);
    }else{
      rect(9,20,32,13,ink);rect(11,17,27,13,'#a3bb86');rect(13,19,23,4,'#cce1aa');rect(39,22,15,11,ink);rect(41,19,9,10,'#d8bb79');rect(42,21,7,5,paper);face(18,24);
      rect(15,32,8,5,ink);rect(42,32,8,5,ink);rect(17,33,4,2,'#b5c3ab');rect(44,33,4,2,'#b5c3ab');rect(19,11,12,6,'#dfbe85');
    }
    c.restore();
  }
  paint(0);let timer;
  const update=()=>{clearInterval(timer);if(!document.hidden)timer=setInterval(()=>paint(performance.now()),180);};
  document.addEventListener('visibilitychange',update);addEventListener('pagehide',()=>clearInterval(timer));addEventListener('pageshow',update);update();
}
console.info('[像素夥伴 1/2] 原創角色以整數像素繪製。');
console.info('[像素夥伴 2/2] 呼吸動畫、減少動態及背景暫停就緒。');
