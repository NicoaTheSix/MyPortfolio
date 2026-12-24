import {shape,definition} from './levels.js?v=1';
import {cells,itemHeight,calmGoose} from './rules.js?v=guards2';
import {P,painter,prop,shade} from '../arcade-art.js?v=smooth1';
const cache=new Map();
export function icon(c,kind,x,y,size,state={}){const key=kind+Boolean(state.open)+Boolean(state.calm);let tile=cache.get(key);if(!tile){tile=document.createElement('canvas');tile.width=32;tile.height=32;const ctx=tile.getContext('2d');if(!ctx)return;prop(ctx,kind,0,0,32,state);cache.set(key,tile);}const scale=Math.max(1,Math.floor(size/32));c.save();c.imageSmoothingEnabled=false;c.drawImage(tile,Math.round(x-16*scale),Math.round(y-16*scale),32*scale,32*scale);c.restore();}
function fit(canvas,w,h){const width=Math.round(w),height=Math.round(h);if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,width,height);return c;}
function tiles(c,ps,s,ox,oy,color,selected=false,kind=''){const {rect}=painter(c);const occupied=new Set(ps.map(p=>p.join(',')));for(const[x,y]of ps){const xx=Math.round(ox+x*s),yy=Math.round(oy+y*s),ss=Math.ceil(s);rect(xx+1,yy+2,ss-2,ss-2,shade(color));if(!occupied.has([x,y-1].join(',')))rect(xx+2,yy+2,ss-3,3,shade(color,1));if(!occupied.has([x+1,y].join(',')))rect(xx+ss-4,yy+3,3,ss-4,shade(color,2));if(!occupied.has([x,y+1].join(',')))rect(xx+2,yy+ss-3,ss-3,2,shade(color,2));if(kind==='sweater')for(let j=8;j<ss-5;j+=6)for(let i=6;i<ss-4;i+=6)rect(xx+i+(j%12?1:0),yy+j,2,2,shade(color,1));if(selected){c.strokeStyle='#b66e49';c.lineWidth=2;c.strokeRect(xx+2,yy+2,ss-4,ss-4);}}}
export function preview(canvas,d,turn){const w=Math.round(canvas.getBoundingClientRect().width||80),h=58,c=fit(canvas,w,h),ps=shape(d,turn),mw=Math.max(...ps.map(p=>p[0]))+1,mh=Math.max(...ps.map(p=>p[1]))+1,s=Math.min((w-6)/mw,54/mh),ox=Math.round((w-mw*s)/2),oy=Math.round((h-mh*s)/2);tiles(c,ps,s,ox,oy,d.color,false,d.kind);const bw=mw*s,bh=mh*s;icon(c,d.kind,ox+bw/2,oy+bh/2,Math.min(32,bw,bh));}
export function draw(canvas,g,selected,issues=[],ghost=null,visual=null){const r=canvas.getBoundingClientRect(),c=fit(canvas,r.width,r.height),s=r.width/6;const bad=new Set(issues.filter(i=>i.type!=='missing').map(i=>i.id));
 for(const[id,i]of Object.entries(g.items)){const v=visual?.[id];if(visual?!v||v.opacity<=.001:!i.pose||i.inside)continue;const d=definition(g.level,id),ps=v?.points??cells(g,id);c.save();c.globalAlpha=v?.opacity??1;tiles(c,ps,s,0,0,d.color,selected===id,d.kind);
  const minX=Math.min(...ps.map(p=>p[0])),maxX=Math.max(...ps.map(p=>p[0])),minY=Math.min(...ps.map(p=>p[1])),maxY=Math.max(...ps.map(p=>p[1]));
  // Rectangular footprints hold a large item silhouette; L-shaped items keep it
  // in the first cell so artwork never implies occupancy of an empty notch.
  const full=ps.length===(maxX-minX+1)*(maxY-minY+1),at=ps[0];const cx=full?(minX+maxX+1)*s/2:(at[0]+.5)*s,cy=full?(minY+maxY+1)*s/2:(at[1]+.5)*s;
  icon(c,d.kind,cx,cy,full?Math.min((maxX-minX+1)*s-5,(maxY-minY+1)*s-5,96):s-5,{open:g.potOpen,calm:id==='goose'&&calmGoose(g)});
  const[x,y]=ps[0],{rect,poly}=painter(c);
  if(i.broken){c.strokeStyle='#a54147';c.lineWidth=3;for(const[a,b]of ps){c.beginPath();c.moveTo(a*s+6,b*s+6);c.lineTo((a+1)*s-6,(b+1)*s-6);c.moveTo((a+1)*s-6,b*s+6);c.lineTo(a*s+6,(b+1)*s-6);c.stroke();}}
  if(itemHeight(g,id)>2)poly([[(x+1)*s-18,y*s+5],[(x+1)*s-4,y*s+5],[(x+1)*s-11,y*s+18]],'#a54147');
  if(i.compressed){rect(x*s+6,(y+1)*s-9,s-12,3,P.ink);rect(x*s+6,(y+1)*s-13,s-12,1,P.paper);}
  const stored=Object.values(g.items).filter(o=>o.inside===id).length;if(stored){rect((x+1)*s-22,(y+1)*s-21,19,18,P.ink);c.fillStyle=P.paper;c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(String(stored),(x+1)*s-12,(y+1)*s-7);}
  if(bad.has(id)){c.strokeStyle='#a54147';c.lineWidth=3;for(const[a,b]of ps)c.strokeRect(a*s+4,b*s+4,s-8,s-8);}
 }
 if(ghost){const d=definition(g.level,ghost.id);c.fillStyle=ghost.valid?'#3b846780':'#d2533e80';for(const[x,y]of shape(d,g.items[ghost.id].turn))c.fillRect((x+ghost.x)*s+3,(y+ghost.y)*s+3,s-6,s-6);}
}
