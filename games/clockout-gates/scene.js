import {P,painter,block,robot,frog,paper,shade} from '../arcade-art.js?v=smooth1';
export function makeScene(canvas){
 const c=canvas.getContext('2d');if(!c)return null;canvas.width=320;canvas.height=180;c.imageSmoothingEnabled=false;
 const {rect,poly}=painter(c);let player=144;
 const label=(text,x,y,color=P.ink,size=12)=>{c.fillStyle=color;c.font=`bold ${size}px "Cubic 11",monospace`;c.textAlign='center';c.fillText(text,Math.round(x),Math.round(y));};
 function plant(x,y){block(c,x,y+17,16,11,P.wood);rect(x+7,y+2,3,19,P.green);poly([[x+7,y+8],[x-1,y],[x+1,y+11],[x+7,y+14]],'#628c75');poly([[x+10,y+10],[x+19,y+3],[x+17,y+15],[x+10,y+18]],'#7cab7b');}
 function printer(x,y,done){block(c,x+4,y+2,44,9,P.paper);block(c,x,y+11,52,33,'#9bb9b6');block(c,x+3,y+15,46,9,P.ink);rect(x+9,y+18,21,3,'#608791');rect(x+41,y+17,4,4,done?P.green:P.pink);block(c,x+9,y+39,35,14,P.ink);paper(c,x+14,y+37,25,19);rect(x+12,y+56,31,2,P.ink);}
 function backdrop(t){rect(0,0,320,180,'#a9c6c0');rect(0,0,320,12,'#385c6c');rect(0,12,320,4,'#e5d9b4');
  for(const x of [0,246]){block(c,x+4,24,66,69,'#4b7885');rect(x+8,28,58,60,'#edbc9e');for(let i=0;i<6;i++){const xx=x+8+i*10;rect(xx,52-i%3*8,8,35+i%3*8,'#6f929b');rect(xx+2,57-i%3*8,2,3,P.paper);rect(xx+2,65-i%3*8,2,3,P.gold);}rect(x+34,27,3,61,'#e8dec0');rect(x+8,56,58,3,'#e8dec0');}
  rect(75,17,170,87,'#d3dfca');rect(79,20,162,3,'#b0c5b9');rect(0,104,320,76,'#8faeaa');rect(0,104,320,5,'#638784');
  for(let i=0;i<6;i++){const yy=113+i*14+(t*4)%14;rect(0,yy,320,1,'#bfd0ba');}for(let i=-2;i<5;i++)poly([[151+i*7,108],[154+i*7,108],[160+i*65,180],[158+i*65,180]],'#6c9392');
  block(c,121,20,78,7,'#e6d9b5');rect(127,22,64,2,P.paper);block(c,14,107,58,6,P.wood);rect(18,113,4,25,P.darkWood);rect(65,113,4,25,P.darkWood);block(c,21,95,24,12,'#6a929b');rect(25,98,16,6,'#b5d1c6');plant(286,101);plant(80,66);
 }
 function render(r,reduced=false,dt=0){const step=r?.step||0,t=reduced?0:(r?.elapsed||0)/160;backdrop(t);
  if(step<3){for(const [i,x]of [[0,93],[1,177]]){const color=i? '#df9d83':'#86b8a2';block(c,x-5,39,66,80,P.darkWood);block(c,x,43,56,71,color,4);rect(x+4,47,46,2,shade(color,1));block(c,x+8,53,40,24,P.paper);label([['×2','+30'],['−6','−30'],['=0','=0']][step][i],x+28,70,P.ink,15);rect(x+46,89,3,6,P.gold);label(i?'R':'L',x+27,101,P.ink,10);rect(x-5,119,66,4,'#405c61');}}
  else if(step===3||step===5){frog(c,135,63,t,'idle','#94a47b');block(c,119,107,78,7,P.wood);if(step===5&&r?.bribe){block(c,179,94,12,13,P.paper);rect(180,94,10,2,P.darkWood);}label(step===3?'!':'…',157,49,'#944b53',20);}
  else if(step===4||step===8){printer(134,55,Boolean(r?.completed));if(step===4)for(let i=0;i<(r?.heavy?6:4);i++){const q=(t*3+i*19)%65;paper(c,104+(i%3)*42,66+q,14,18);} }
  else if(step===6){for(let i=0;i<(r?.bribe?5:8);i++){const q=(t*4+i*23)%130;paper(c,92+(i%4)*39,17+q,15,21);}block(c,132,73,55,10,P.wood);}
  else if(step===7){block(c,99,51,45,59,'#7eab96');label('→',121,83,P.paper,20);block(c,175,64,38,25,P.paper);rect(178,68,32,5,P.teal);rect(181,78,12,3,P.gold);if(r?.ally)robot(c,200,85,t,P.green);}
  else{const sequence=step===9?['left','right']:r?.heat?['right','left','right','left']:['left','right','left','right'];const green=step===11||sequence[r?.beat||0]==='right',open=r?.success?14:green?3+(reduced?0:t%3):0;
   block(c,112,27,96,99,P.darkWood);rect(117,31,86,91,'#305365');block(c,117-open,36,43,86,'#9ab6b5');block(c,160+open,36,43,86,'#7fa4a7');rect(159-open,38,2,81,'#d2e0cd');rect(161+open,38,2,81,'#426d7d');block(c,139,15,43,12,green?P.green:P.pink);label(green?'GO':'WAIT',160,25,P.ink,9);block(c,216,63,11,23,P.cream);rect(220,68,3,3,green?P.green:P.pink);if(step===11&&(r?.flipUsed||r?.jettison))for(let i=0;i<4;i++)paper(c,95+i*38,80+(i%2)*20,13,17);
  }
  const target=r?.choice==='left'?73:r?.choice==='right'?205:144;player=reduced?target:player+(target-player)*(1-Math.exp(-dt/85));robot(c,player,133,t,P.blue,r?.status==='ended'?(r.success?'win':'idle'):'run');
  if(r?.completed&&step>=3&&step<9){block(c,139,42,40,13,'#a8c99e');label('OK!',159,52,'#2e564c',10);}
  if(r?.tone==='bad'){rect(0,0,3,180,P.pink);rect(317,0,3,180,P.pink);}
  if(r?.success)for(let i=0;i<12;i++){const x=29+i*23,y=24+((i*31+(reduced?0:t*3))%95);rect(x,y,3,3,[P.gold,P.pink,P.paper][i%3]);}
 }
 render(null,true);return {render};
}
