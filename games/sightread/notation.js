import {staffY,ledgers,idx,SHARPS,FLATS} from './rules.js';
const INK='#24383e',ACC='#95602e';
const accidental=(n,x,y)=>n===undefined?'':n===0?`<path d="M${x-2},${y-12}v22m6-26v22m-6-12l6-3m-6,12l6-3"/>`:n===-1?`<path d="M${x-2},${y-15}v22q13-7,7-12q-3-2-7,4"/>`:n===1?`<path d="M${x-3},${y-12}v24m7-26v24m-11-13l15-4m-15,13l15-4"/>`:n===2?`<path d="M${x-5},${y-6}l10,12m-10,0l10-12"/>`:`<path d="M${x-5},${y-15}v22q9-7,5-12q-2-2-5,4m8-14v22q9-7,5-12q-2-2-5,4"/>`;
function clef(kind,bottom){if(kind==='bass'){const y=bottom-36;return `<path d="M25,${y+3}c-8-17-25,6-11,7c8,0,8-13,0-11m3-6c24-12,29,20,0,33" stroke-width="3.2"/><circle cx="42" cy="${y-6}" r="2.3" fill="${INK}"/><circle cx="42" cy="${y+6}" r="2.3" fill="${INK}"/>`;}
 const y=bottom-12;return `<path d="M29,${y+24}c-4-20-15-64-3-78c12,10-1,24-8,33c-20,24-3,40,15,30c18-12-5-31-14-16c-5,9,4,14,10,11m0,20c7,22-12,22-13,9" stroke-width="3"/><circle cx="20" cy="${y+33}" r="3.5" fill="${INK}"/>`;}
function signature(key,clef,bottom){const order=key>0?SHARPS:FLATS;const top=clef==='bass'?[24,21,25,22,19,23,20]:[38,35,39,36,33,37,34];const flat=clef==='bass'?[20,23,19,22,18,21,17]:[34,37,33,36,32,35,31];return order.slice(0,Math.abs(key)).map((_,i)=>accidental(key>0?1:-1,61+i*10,bottom-((key>0?top:flat)[i]-(clef==='bass'?18:30))*6)).join('');}
function staff(clef,bottom,key,notes,duration='quarter',highlight=false){let s='';for(let i=0;i<5;i++)s+=`<path d="M10,${bottom-i*12}H350" stroke="#68716c" stroke-width="1.1"/>`;s+=clef==='bass'?clefMark('bass',bottom):clefMark('treble',bottom);s+=`<g stroke="${INK}" stroke-width="1.7" fill="none">${signature(key,clef,bottom)}</g>`;
 const sorted=[...notes].sort((a,b)=>idx(a)-idx(b));
 const up=sorted.reduce((sum,n)=>sum+idx(n),0)/sorted.length-(clef==='bass'?18:30)<4;
 const color=highlight?ACC:INK;
 sorted.forEach((n,i)=>{const x=239+(i>0&&idx(n)-idx(sorted[i-1])===1?(up?15:-15):0),y=staffY(n,clef,bottom);
  s+=`<g stroke="${color}" fill="none" stroke-width="1.8">`;for(const line of ledgers(n,clef))s+=`<path d="M${x-14},${bottom-line*6}h28"/>`;
  s+=accidental(n.acc,213-i*13,y);s+='</g>';
  s+=`<ellipse cx="${x}" cy="${y}" rx="8" ry="5.1" transform="rotate(-18 ${x} ${y})" fill="${duration==='whole'||duration==='half'?'#fffdf4':color}" stroke="${color}" stroke-width="2"/>`;
 });
 if(duration!=='whole'&&sorted.length){const ys=sorted.map(n=>staffY(n,clef,bottom)),stemX=239+(up?7:-7),start=up?Math.max(...ys):Math.min(...ys),end=up?Math.min(...ys)-34:Math.max(...ys)+34;s+=`<path d="M${stemX},${start}V${end}" stroke="${color}" stroke-width="1.8"/>`;const flags=duration==='sixteenth'?2:duration==='eighth'?1:0;for(let j=0;j<flags;j++){const yy=end+(up?j*8:-j*8);s+=`<path d="M${stemX},${yy}q${up?20:-20},${up?14:-14} 2,${up?24:-24}q${up?8:-8},${up?-12:12} -2,${up?-16:16}Z" fill="${color}"/>`;}}
 return s;}
function clefMark(kind,bottom){return `<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${clef(kind,bottom)}</g>`;}
export function notation(q,{guide=false,lang='zh'}={}){const grand=q.clef==='grand',h=grand?280:196;let body='';
 if(q.kind==='pulse')return `<div class="pulse-stage"><span class="pulse-orb" aria-hidden="true"></span><strong>${q.bpm} BPM</strong><span>${lang==='en'?'One steady pulse · no sound':'等距拍點 · 無聲'}</span></div>`;
 if(grand){body+=staff('treble',104,q.key,q.upper,'quarter',q.target==='upper');body+=staff('bass',228,q.key,q.lower,'quarter',q.target==='lower');body+=`<path d="M8,56V228m-3-174q-9,4-9,42v90q0,38,9,44" fill="none" stroke="${INK}" stroke-width="2"/>`;}else body+=staff(q.clef,124,q.key,q.notes,q.duration??'quarter');
 if(guide&&!grand&&q.kind!=='duration'){const bottom=q.clef==='bass'?18:30;for(let d=0;d<=8;d++){const letters=['C','D','E','F','G','A','B'];body+=`<text x="320" y="${128-d*6}" font-size="9" fill="#55776d">${letters[(bottom+d)%7]}</text>`;}body+=`<text x="183" y="181" font-size="11" fill="#55776d">${lang==='en'?'Lines AND spaces count':'線與間各算一個位置'}</text>`;}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${h}" role="img" aria-label="${lang==='en'?'Independent notation card; answer using the buttons below.':'獨立樂譜卡片，請用下方按鍵作答。'}"><rect width="360" height="${h}" fill="#fffdf4"/>${body}</svg>`;}
