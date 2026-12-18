const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function makeScene(canvas){
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  let width=300,height=220,last=null,less=false,playerX=.5;
  function polygon(points,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function render(run,reduced=false){
    last=run;less=reduced;const w=width,h=height;ctx.clearRect(0,0,w,h);
    box(0,0,w,h,'#bbcabc');polygon([[0,0],[w*.36,h*.25],[w*.36,h*.48],[0,h]],'#e0e0c8');polygon([[w,0],[w*.64,h*.25],[w*.64,h*.48],[w,h]],'#a8b8b1');polygon([[0,h],[w*.36,h*.48],[w*.64,h*.48],[w,h]],'#78939d');box(w*.36,h*.25,w*.28,h*.23,'#8ba2a7');
    ctx.lineWidth=1;ctx.strokeStyle='#ecf1df66';
    for(let i=0;i<7;i++){const p=((i/7+(reduced?0:(run?.elapsed||0)/4000))%1)**2,y=h*.48+h*.55*p;ctx.beginPath();ctx.moveTo(w*.36*(1-p),y);ctx.lineTo(w-w*.36*(1-p),y);ctx.stroke();}
    for(const x of [.12,.3,.7,.88]){ctx.beginPath();ctx.moveTo(w*.5,h*.43);ctx.lineTo(w*x,h);ctx.stroke();}
    polygon([[w*.47,0],[w*.53,0],[w*.515,h*.23],[w*.485,h*.23]],'#f4f0d7');
    const gate=run?.gate||0,elapsed=run?.elapsed||0;
    if(gate<3){
      const local=(elapsed-gate*6000)/6000,p=reduced ? .62 : clamp(local,0,1),scale=.32+p*.63,doorW=w*.34*scale,doorH=h*.85*scale,bottom=h*.53+h*.35*p,gap=w*.018;
      for(const [side,color,letter]of [[-1,'#d6f26b','L'],[1,'#f18772','R']]){const x=side<0?w*.5-gap-doorW:w*.5+gap,y=bottom-doorH;box(x-3,y-3,doorW+6,doorH+6,'#233f60');box(x,y,doorW,doorH,color);box(x+doorW*.18,y+doorH*.18,doorW*.64,doorH*.27,'#f1f0dc77');ctx.fillStyle='#162f5b';ctx.textAlign='center';ctx.font=`bold ${Math.max(12,doorW*.25)}px Arial,sans-serif`;ctx.fillText([['×2','+30′'],['−6','−30′'],['=0','=0']][gate][side<0?0:1],x+doorW*.5,y+doorH*.40);ctx.font=`${Math.max(8,doorW*.13)}px monospace`;ctx.fillText(`${gate+1} / ${letter}`,x+doorW*.5,y+doorH*.65);box(side<0?x+doorW-8:x+5,y+doorH*.65,3,doorH*.12,'#162f5b');}
    }else{
      const good=(run?.tasks||0)<=4&&(run?.meeting||0)<=20,p=reduced?1:clamp((elapsed-18000)/2000,0,1),ew=w*.48,eh=h*.8,x=(w-ew)/2,y=h*.08;
      box(x-5,y-5,ew+10,eh+10,good?'#d6f26b':'#f18772');box(x,y,ew,eh,'#18335c');const opening=good?p*ew*.34:0;box(x-opening,y,ew*.5,eh,'#9cb0b4');box(x+ew*.5+opening,y,ew*.5,eh,'#78939d');box(x+ew*.5-1,y,2,eh,'#18335c');ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillStyle='#162f5b';ctx.fillText(good?'APPROVED':'OVERLOAD',w*.5,y-10);
    }
    const desired=run?.choice==='left' ? .29 : run?.choice==='right' ? .71 : .5;playerX=reduced?desired:playerX+(desired-playerX)*.22;
    const x=w*playerX,base=h*.91,bob=reduced?0:Math.sin(elapsed*.022)*2,unit=clamp(h/32,4,8),leg=reduced?0:Math.sin(elapsed*.025)*unit*.5;
    ctx.fillStyle='#18335c33';ctx.beginPath();ctx.ellipse(x,base+unit*.4,unit*3,unit*.6,0,0,Math.PI*2);ctx.fill();
    box(x-unit*.9,base-unit*2+leg,unit*.7,unit*2,'#18335c');box(x+unit*.2,base-unit*2-leg,unit*.7,unit*2,'#18335c');box(x-unit*.95,base-unit*4.8+bob,unit*1.9,unit*3.4,'#e8ecd9');box(x-unit*.75,base-unit*4.4+bob,unit*1.5,unit*2.5,'#3168a4');box(x-unit*.8,base-unit*6.2+bob,unit*1.6,unit*1.6,'#e0b08a');box(x-unit*.9,base-unit*6.4+bob,unit*1.8,unit*.55,'#203c55');box(x-unit*1.4,base-unit*4+bob,unit*.45,unit*2,'#e0b08a');box(x+unit*.95,base-unit*4+bob,unit*.45,unit*2,'#e0b08a');
    const papers=clamp(run?.tasks||4,1,10);for(let i=0;i<Math.min(5,papers);i++)box(x+unit*1.3,base-unit*(1.9+i*.24)+bob,unit*1.5,unit*.35,i%2?'#f1f0dc':'#d6f26b');
    ctx.textAlign='start';
  }
  new ResizeObserver(()=>{const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);render(last,less);}).observe(canvas);
  return {render};
}
