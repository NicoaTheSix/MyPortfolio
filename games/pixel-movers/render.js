// Keep grid/berth nodes stable while only their visible contents change.
export function renderPixels(root,pixels,open,orders,colors){
 if(root.children.length!==pixels.length)root.replaceChildren(...pixels.map((_,i)=>{const el=root.ownerDocument.createElement('span');el.dataset.pixel=i;el.setAttribute('aria-hidden','true');return el;}));
 for(let i=0;i<pixels.length;i++){
  const color=pixels[i],el=root.children[i],cls='pixel '+(color?'filled color-'+color+(open.has(i)?' exposed':'')+(orders.has(i)?' predicted':''):'empty'),symbol=color?colors[color].symbol:'';
  if(el.className!==cls)el.className=cls;if(el.textContent!==symbol)el.textContent=symbol;
  const order=orders.get(i);if(order!==undefined){if(el.dataset.order!==String(order))el.dataset.order=String(order);}else if(el.hasAttribute('data-order'))el.removeAttribute('data-order');
 }
}
export function renderSlots(root,slots,work,relayMarks,directions,colors,reason){
 if(root.children.length!==slots.length)root.replaceChildren(...slots.map((_,i)=>{const el=root.ownerDocument.createElement('div');el.dataset.slot=i;return el;}));
 for(let i=0;i<slots.length;i++){
  const slot=slots[i],el=root.children[i],cls=slot?'slot loaded color-'+slot.color+(work[i].length?'':' waiting')+(relayMarks.has(i)?' relay':''):'slot';if(el.className!==cls)el.className=cls;
  if(slot){
   if(!el.querySelector('strong'))el.innerHTML='<strong><span class="team-symbol"></span> <span class="remaining"></span></strong><small></small>';
   const symbol=colors[slot.color].symbol,small=(i+1)+' · '+directions[slot.entry]+' '+(work[i].length?'搬運':'等路');
   if(el.querySelector('.team-symbol').textContent!==symbol)el.querySelector('.team-symbol').textContent=symbol;
   if(el.querySelector('.remaining').textContent!==String(slot.left))el.querySelector('.remaining').textContent=String(slot.left);
   if(el.lastElementChild.textContent!==small)el.lastElementChild.textContent=small;
   const label='泊位'+(i+1)+'，'+reason(i);if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
  }else{
   // A loaded berth also contains nested spans, so inspect the direct child.
   if(el.firstElementChild?.tagName!=='SPAN')el.innerHTML='<span>泊位 '+(i+1)+'</span><small>空位</small>';
   el.setAttribute('aria-label','泊位'+(i+1)+'空位');
  }
 }
}
