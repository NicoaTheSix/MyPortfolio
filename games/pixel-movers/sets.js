import {BANK} from './bank.js?v=extreme';
export function selectSet(seed){let value=Number(seed)>>>0;function rand(){value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;}const order=BANK.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]];}return order.slice(0,10).map(i=>BANK[i]);}
export function freshSeed(){return crypto.getRandomValues(new Uint32Array(1))[0];}
