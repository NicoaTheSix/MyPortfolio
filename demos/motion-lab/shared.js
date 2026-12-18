export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const button = document.querySelector('[data-motion-toggle]');
export const motion = { enabled: !reduced.matches, listeners:new Set() };
function sync() {
  document.documentElement.dataset.motion = motion.enabled ? 'on' : 'off';
  if (button) {
    button.setAttribute('aria-pressed', String(!motion.enabled));
    button.textContent = motion.enabled ? '減少動態' : '啟用動態';
  }
  motion.listeners.forEach(fn=>fn(motion.enabled));
}
button?.addEventListener('click',()=>{motion.enabled=!motion.enabled;sync();});
reduced.addEventListener('change',()=>{motion.enabled=!reduced.matches;sync();});
sync();
export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function download(blob,name) {
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
console.info('[Motion Lab 0/2] Input:', location.href, import.meta.url);
console.info('[Motion Lab 0/2] Output:', location.href, 'interactive display only');
console.info('[Motion Lab 1/2] Native controls and reduced motion ready.');
console.info('[Motion Lab 2/2] Original experiments visible.');
