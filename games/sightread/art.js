// Original procedural pixel scene. All art pixels are integer coordinates; no image textures.
// Face normals and a shared upper-left key compute the quantized material tones.
const ramps={wall:['#315356','#476f6c','#6c9790','#9ab7a4'],wood:['#493e3d','#73544a','#a77b5b','#d5ac79'],paper:['#8e9986','#b5bf9b','#dfdbba','#fff1d0'],plum:['#302b43','#55415d','#89728e','#bc9dba'],gold:['#715b39','#a98945','#d6b363','#f8d991']};
export function mountArt(canvas){const c=canvas.getContext('2d'),W=280,H=96;canvas.width=W;canvas.height=H;let tick=0,last=0,stopped=false,frame=0,reaction=-Infinity;const media=matchMedia('(prefers-reduced-motion: reduce)');
 const light=(r,n=[0,0,1],x=140,y=50)=>{const key=Math.max(0,-n[0]*.48-n[1]*.55+n[2]*.68),lamp=Math.max(0,1-Math.hypot(x-49,y-61)/72)*.32;return ramps[r][Math.min(3,Math.floor((.28+key*.57+lamp)*3.5))];};
 const box=(x,y,w,h,r,n=[0,0,1])=>{c.fillStyle=light(r,n,x+w/2,y+h/2);c.fillRect(Math.round(x),Math.round(y),w,h);};
 const poly=(points,r,n)=>{c.fillStyle=light(r,n,points[0][0],points[0][1]);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
 const block=(x,y,w,h,r)=>{box(x,y,w,h,r);poly([[x,y],[x+4,y-4],[x+w+4,y-4],[x+w,y]],r,[0,-1,.4]);poly([[x+w,y],[x+w+4,y-4],[x+w+4,y+h-4],[x+w,y+h]],r,[1,0,.4]);};
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 function draw(){c.clearRect(0,0,W,H);box(0,0,W,H,'wall');box(13,10,64,43,'wood');rect(17,14,56,35,'#bed1bb');rect(19,16,24,31,'#789f9d');rect(47,16,24,31,'#9db9ac');rect(40,19,3,28,'#d8d5b3');rect(19,33,52,3,'#dfdbba');
  // Back shelf: one recipe with individually varied books, never a copied bitmap.
  block(119,13,148,35,'wood');rect(124,16,139,27,'#37494c');const widths=[7,10,6,9,8,12,6,9,7,11,8,9];let x=127;for(let i=0;i<widths.length;i++){const w=widths[i],h=16+(i*7)%10;block(x,43-h,w,h,i%3===0?'plum':i%3===1?'paper':'gold');rect(x+2,44-h,w-3,2,'#c5bb96');x+=w+3;}
  box(0,75,W,21,'wood',[0,-1,.6]);rect(0,82,W,3,'#493e3d');for(let i=0;i<6;i++)rect(7+i*46,88+(i%2)*3,26+i%3*4,2,'#73544a');
  // Lamp has a thin metal body, an opaque shade and a computed spill on nearby surfaces.
  block(32,73,35,4,'gold');box(47,44,4,29,'gold',[0,0,1]);poly([[36,43],[42,29],[56,29],[63,43]],'gold',[0,-.5,.8]);rect(37,44,25,2,'#fff1d0');
  // Folded open book, contact shadow then faces with different normals.
  rect(86,78,61,3,'#493e3d');poly([[87,67],[114,71],[114,79],[87,75]],'paper',[-.3,-.6,1]);poly([[114,71],[142,66],[142,74],[114,79]],'paper',[.5,-.5,.7]);rect(113,71,2,8,'#8e9986');for(let i=0;i<3;i++){rect(91,70+i*2,16,1,'#8e9986');rect(121,69+i*2,16,1,'#b5bf9b');}
  // Owl librarian: broad ear tufts, round face, tiny glasses and feet; not a cat.
  const reactionAge=(tick-reaction)/60,bob=-1.6*(1-Math.cos(tick/60*Math.PI/2.8))+(reactionAge>=0&&reactionAge<.5?-6*Math.sin(reactionAge/.5*Math.PI):0),y=0,blink=tick%360>=332&&tick%360<344;rect(175,81,44,3,'#493e3d');c.save();c.translate(0,bob);box(183,52+y,31,29,'plum');box(178,43+y,40,25,'plum');box(182,38+y,8,9,'plum');box(207,38+y,8,9,'plum');box(181,47+y,34,16,'paper');box(184,49+y,11,11,'gold');box(201,49+y,11,11,'gold');rect(187,blink?55+y:51+y,4,blink?2:6,'#263c42');rect(204,blink?55+y:51+y,4,blink?2:6,'#263c42');rect(193,53+y,10,2,'#73544a');poly([[194,60+y],[202,60+y],[198,65+y]],'gold',[0,-.3,1]);box(190,68+y,17,12,'paper');rect(180,80,12,3,'#d6b363');rect(205,80,12,3,'#d6b363');box(175,63+y,7,12,'plum',[-.7,0,.7]);box(215,63+y,7,12,'plum',[.7,0,.7]);
  c.restore();block(244,67,24,14,'plum');block(238,60,28,5,'paper');
 }
 function schedule(){if(!stopped&&!media.matches&&!document.hidden&&!frame)frame=requestAnimationFrame(loop);}
 function loop(t){frame=0;if(stopped||media.matches||document.hidden)return;if(t-last>=1000/60-.75){tick+=last?Math.min(50,t-last)*.06:0;draw();last=t;}schedule();}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(!document.hidden)draw();schedule();}
 media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 draw();schedule();const dispose=()=>{stopped=true;if(frame)cancelAnimationFrame(frame);media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};dispose.react=()=>{reaction=tick;};return dispose;
}
