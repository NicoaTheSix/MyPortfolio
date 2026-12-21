import {dispatch,step,jobs} from './rules.js?v=pixel1';
const copy=g=>({...g,pixels:[...g.pixels],queues:g.queues.map(q=>q.map(t=>({...t}))),slots:g.slots.map(s=>s?{...s}:null),before:null,history:[]});
// Predict the actual deterministic transfers if no additional team is dispatched.
export function previewDispatch(g,column){
 const next=copy(g),result=dispatch(next,column);
 if(!result.ok)return {ok:false,column,message:result.message,pixels:[],moved:0};
 const total=next.slots[result.slot].total,pixels=[];let event,steps=0;
 while((event=step(next))){if(event.slot===result.slot)pixels.push(event.pixel);if(++steps>g.pixels.length)throw Error('Preview transfer limit');}
 return {ok:true,column,slot:result.slot,total,moved:pixels.length,remaining:total-pixels.length,pixels};
}
export function relaySlots(beforeJobs,g){
 const afterJobs=jobs(g);
 return g.slots.flatMap((slot,i)=>slot&&beforeJobs[i]?.length===0&&afterJobs[i].length>0?[i]:[]);
}
