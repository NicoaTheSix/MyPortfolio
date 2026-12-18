const palettes={vermillion:['#ede9de','#203c33','#cc4c2b'],cobalt:['#e8eadd','#253b77','#c4cd6c'],plum:['#f2e8e3','#522f49','#d88153']};
export const posterDefaults={title:'迴響之間',subtitle:'SOUND / IN / SERIES',date:'2027.03.06 — 03.28',palette:'vermillion',density:12};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const fit=(value,size,spacing=0)=>Math.min(size,900/(Array.from(String(value)).reduce((sum,c)=>sum+(/[\u2e80-\uffff]/u.test(c)?1:.7),0)||1)-spacing);
export function makePoster(options={}) {
  const o={...posterDefaults,...options};const [paper,ink,accent]=palettes[o.palette]||palettes.vermillion;
  const count=Math.max(6,Math.min(18,Math.round(Number(o.density)||12)));
  const title=String(o.title).slice(0,9),subtitle=String(o.subtitle).slice(0,45),date=String(o.date).slice(0,35);
  let rings='';
  for(let i=0;i<count;i++) {
    const t=i/(count-1),x=760-t*460,y=465+t*420,w=80+t*440,h=125+t*470;
    rings+=`<rect x="${(x-w/2).toFixed(1)}" y="${(y-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(w*.49).toFixed(1)}" fill="none" stroke="${i===count-3?accent:ink}" stroke-width="${(3+t*7).toFixed(1)}" transform="rotate(-24 ${x} ${y})" opacity="${(.18+t*.82).toFixed(2)}"/>`;
  }
  const marks=Array.from({length:29},(_,i)=>`<path d="M${80+i*33} 1350v${i%7===0?18:7}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1527" viewBox="0 0 1080 1527" role="img" aria-labelledby="title desc"><title id="title">${esc(o.title)}｜聲音序列概念海報</title><desc id="desc">原創聲波拱形以比例、方向與透視序列重複，單一朱紅拱形建立對比。</desc><rect width="1080" height="1527" fill="${paper}"/><g stroke="${ink}" stroke-width="1" opacity=".25"><path d="M65 115H1015M65 1302H1015M65 1430H1015"/><path d="M65 40V1487M1015 40V1487"/></g><g fill="${ink}" font-family="Arial,'Microsoft JhengHei','PingFang TC',sans-serif"><text x="82" y="80" font-size="17" letter-spacing="3">NICOA’LAB / VISUAL STUDY 026</text><text x="998" y="80" font-size="17" text-anchor="end">聲音 × 序列 × 空間</text><text x="76" y="245" font-size="${fit(title,112)}" font-weight="700" letter-spacing="-5">${esc(title)}</text><text x="82" y="298" font-size="${fit(subtitle,24,3)}" letter-spacing="3">${esc(subtitle)}</text></g><g transform="translate(35 -10) scale(.94)">${rings}</g><g fill="${ink}" font-family="Arial,'Microsoft JhengHei','PingFang TC',sans-serif"><text x="80" y="1192" font-size="16" letter-spacing="3">REPETITION IS A WAY OF LISTENING.</text><text x="80" y="1241" font-size="19">同一個形狀，因距離而有了不同的聲音。</text><text x="80" y="1344" font-size="${fit(date,34)}">${esc(date)}</text><text x="80" y="1400" font-size="15" letter-spacing="1">一場關於反覆、節奏與留白的概念展</text><text x="998" y="1400" text-anchor="end" font-size="15">ORIGINAL ARTWORK / 2026</text></g><g stroke="${ink}" stroke-width="1" opacity=".65">${marks}</g><circle cx="965" cy="1193" r="34" fill="${accent}"/><path d="M945 1193h40m-16-16 17 16-17 16" fill="none" stroke="${paper}" stroke-width="3"/></svg>`;
}
