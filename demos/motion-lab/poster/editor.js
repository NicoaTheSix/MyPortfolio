import {makePoster,posterDefaults} from './artwork.mjs';
import {download} from '../shared.js';
const preview=document.querySelector('[data-poster-preview]');
const fields=Object.fromEntries(['title','subtitle','date','palette','density'].map(key=>[key,document.querySelector(`[data-poster-${key}]`)]));
const status=document.querySelector('[data-poster-status]');
let current='';
function render() {
  current=makePoster(Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.value])));
  preview.innerHTML=current;
  document.querySelector('[data-density-output]').value=fields.density.value;
  status.textContent='已更新預覽，可下載目前版本。';
}
for(const input of Object.values(fields))input.addEventListener('input',render);
document.querySelector('[data-save-svg]').addEventListener('click',()=>{
  download(new Blob([current],{type:'image/svg+xml;charset=utf-8'}),'echoes-in-series.svg');
  status.textContent='已產生可編輯的 SVG 原檔。';
});
document.querySelector('[data-save-png]').addEventListener('click',async event=>{
  const button=event.currentTarget;button.disabled=true;status.textContent='正在產生高解析 PNG…';
  const url=URL.createObjectURL(new Blob([current],{type:'image/svg+xml;charset=utf-8'}));
  try {
    const image=new Image();image.src=url;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=2160;canvas.height=3054;
    canvas.getContext('2d').drawImage(image,0,0,2160,3054);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error('PNG encode failed');
    download(blob,'echoes-in-series-2160.png');status.textContent='已產生 2160 × 3054 PNG。';
  } catch {status.textContent='PNG 暫時無法匯出，仍可下載 SVG 原檔。';}
  finally {URL.revokeObjectURL(url);button.disabled=false;}
});
document.querySelector('[data-reset-poster]').addEventListener('click',()=>{
  for(const [key,input]of Object.entries(fields))input.value=posterDefaults[key];render();
});
render();
