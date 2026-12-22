import {WIDTH,HEIGHT,DEPTH,LEVELS,definition,shape} from './levels.js?v=1';
const copy=x=>JSON.parse(JSON.stringify(x));
function core(g){return copy({level:g.level,mode:g.mode,guards:g.guards,items:g.items,potOpen:g.potOpen,won:g.won,kicks:g.kicks});}
// Reserve protection for the round; only cozy mode may spend it.
export function createGame(level=0,mode='challenge'){return {level,mode,guards:3,items:Object.fromEntries(LEVELS[level].items.map(d=>[d.id,{turn:0,pose:null,inside:d.id==='lid'?'lid':null,compressed:false,broken:false}])),potOpen:false,won:false,kicks:0,history:[]};}
export function cells(g,id,pose=g.items[id].pose,turn=g.items[id].turn){if(!pose)return [];return shape(definition(g.level,id),turn).map(([x,y])=>[x+pose.x,y+pose.y]);}
export function packed(g,id){const i=g.items[id];if(!i)return false;if(i.inside==='lid')return !g.potOpen&&packed(g,'pot');if(i.inside)return packed(g,i.inside);return !!i.pose;}
export function occupants(g,exclude=null){const out=new Map();for(const [id,i]of Object.entries(g.items)){if(id===exclude||i.inside||!i.pose)continue;for(const [x,y]of cells(g,id))out.set(x+','+y,id);}return out;}
export function calmGoose(g){if(!g.items.goose?.pose||!g.items.toy?.pose)return false;return cells(g,'goose').some(([x,y])=>cells(g,'toy').some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)===1));}
export function itemHeight(g,id){const i=g.items[id],d=definition(g.level,id);if(id==='pot')return g.potOpen?2:3;if(id==='goose')return calmGoose(g)?2:3;return i.compressed?1:d.height;}
export function placementIssue(g,id,x,y,turn=g.items[id].turn){if(!Number.isInteger(x)||!Number.isInteger(y))return '請放在完整格子上。';const ps=cells(g,id,{x,y},turn);if(ps.some(([a,b])=>a<0||a>=WIDTH||b<0||b>=HEIGHT))return '有一部分跑出箱緣了，原位保留。';const occupied=occupants(g,id);const hit=ps.map(p=>occupied.get(p.join(','))).find(Boolean);return hit?`碰到${definition(g.level,hit).name}了，原位保留。`:null;}
function nestIssue(g,id,target){const d=definition(g.level,target),item=definition(g.level,id);if(!d?.accepts?.includes(id))return '這個物品收不進那裡。';if(g.items[id].broken)return '先用復原救回損壞的物品。';if(target==='pot'&&!g.potOpen)return '先選電鍋，按「打開電鍋」。';const used=Object.entries(g.items).filter(([other,i])=>other!==id&&i.inside===target).reduce((sum,[other])=>sum+definition(g.level,other).cells.length,0);return used+item.cells.length>d.capacity?'裡面的空間不夠，先取出一件。':null;}
function change(g,label,mutate){const draft=core(g),result=mutate(draft);if(!result.ok)return result;draft.won=false;g.history.push({before:core(g),label});if(g.history.length>100)g.history.shift();Object.assign(g,draft);return result;}
// Difficulty is a current preference, not an undoable packing action.
export function act(g,command){const {type,id}=command;if(type==='undo'){const last=g.history.pop();if(!last)return {ok:false,message:'還沒有需要復原的操作。'};const mode=g.mode;Object.assign(g,copy(last.before),{mode});return {ok:true,message:'已復原：'+last.label};}
  if(!g.items[id]&&!['pot','press'].includes(type))return {ok:false,message:'先選一件物品。'};
  if(type==='place')return change(g,'移動'+definition(g.level,id).name,d=>{
    if(d.items[id].inside==='lid')return {ok:false,message:'鍋蓋還扣在電鍋上，先打開電鍋。'};
    const target=occupants(d,id).get(command.x+','+command.y);if(target&&definition(d.level,target).accepts?.includes(id)){const error=nestIssue(d,id,target);if(error)return {ok:false,message:error};d.items[id].inside=target;d.items[id].pose=null;return {ok:true,message:`${definition(d.level,id).name}收進${definition(d.level,target).name}了。`};}
    const error=placementIssue(d,id,command.x,command.y);if(error)return {ok:false,message:error};d.items[id].pose={x:command.x,y:command.y};d.items[id].inside=null;return {ok:true,message:definition(d.level,id).name+'放好了。'};
  });
  if(type==='rotate')return change(g,'旋轉'+definition(g.level,id).name,d=>{if(d.items[id].inside)return {ok:false,message:'先按「取出／退回」，再旋轉。'};const turn=(d.items[id].turn+1)%4;if(d.items[id].pose){const error=placementIssue(d,id,d.items[id].pose.x,d.items[id].pose.y,turn);if(error)return {ok:false,message:'旋轉後'+error};}d.items[id].turn=turn;return {ok:true,message:'轉了90度。形狀已更新。'};});
  if(type==='stow')return change(g,'取回'+definition(g.level,id).name,d=>{if(d.items[id].inside==='lid')return {ok:false,message:'先打開電鍋，鍋蓋才拿得下來。'};d.items[id].pose=null;d.items[id].inside=null;return {ok:true,message:'已退回待打包區，狀態與裡面的物品保留。'};});
  if(type==='nest')return change(g,'收好'+definition(g.level,id).name,d=>{const target=command.target||definition(d.level,id).fits,error=nestIssue(d,id,target);if(error)return {ok:false,message:error};d.items[id].inside=target;d.items[id].pose=null;return {ok:true,message:`已收進${definition(d.level,target).name}。取出鍵可再拿出來。`};});
  if(type==='pot')return change(g,g.potOpen?'扣上鍋蓋':'打開電鍋',d=>{if(!d.items.pot)return {ok:false,message:'這關沒有電鍋。'};d.potOpen=!d.potOpen;d.items.lid.pose=null;d.items.lid.inside=d.potOpen?null:'lid';return {ok:true,message:d.potOpen?'電鍋變矮了！鍋蓋回到待打包區，別忘了帶。':'鍋蓋扣回去了，把手現在高出箱緣。鍋內小物仍保留。'};});
  if(type==='press')return change(g,'坐下硬壓',d=>{
    if(d.level===2&&packed(d,'goose')){d.kicks++;return {ok:true,kick:true,message:'鵝：我可以自己頂開！擺法沒變。玩具放旁邊，再輕闔。'};}
    const flat=[],broken=[],protectedItems=[];for(const [key,i]of Object.entries(d.items)){if(!i.pose||i.inside)continue;const def=definition(d.level,key);if(def.soft&&!i.compressed){i.compressed=true;flat.push(def.name);}if(def.fragile&&!i.broken){if(d.mode==='cozy'&&d.guards>0){d.guards--;protectedItems.push(def.name);}else{i.broken=true;broken.push(def.name);}}}
    return {ok:true,message:broken.length?`喀！${broken.join('、')}壓壞了。按復原可救回。`:protectedItems.length?`${flat.length?flat.join('、')+'壓扁了；':''}防撞墊保護了${protectedItems.join('、')}，還有${d.guards}次。`:flat.length?flat.join('、')+'壓扁了！硬物不會跟著變小。':d.items.pot&&!d.potOpen?'電鍋：我不退讓。打開電鍋、把鍋蓋分開放。':'硬物不會縮小，換個擺法再試。'};
  });
  return {ok:false,message:'沒有這個動作。'};
}
export function problems(g){const out=[];for(const d of LEVELS[g.level].items){const i=g.items[d.id];if(i.broken)out.push({id:d.id,type:'broken',message:d.name+'壓壞了',cells:cells(g,d.id)});if(!packed(g,d.id)){out.push({id:d.id,type:'missing',message:d.name+'還沒帶',cells:[]});continue;}if(i.inside)continue;if(itemHeight(g,d.id)>DEPTH){const reason=d.soft?'太蓬了':d.id==='pot'?'鍋蓋把手太高':d.id==='goose'?'頭還伸在外面':'超過箱深';out.push({id:d.id,type:'height',message:d.name+'：'+reason,cells:cells(g,d.id)});}}
  return out;
}
export function attempt(g,mode='gentle'){let pressure=null;if(mode==='press'){pressure=act(g,{type:'press'});if(pressure.kick){g.won=false;return {ok:false,kick:true,message:pressure.message,issues:[{id:'goose',type:'kick',message:'硬壓一定被鵝踹開',cells:cells(g,'goose')}]};}}
  const issues=problems(g);g.won=issues.length===0;if(g.won)return {ok:true,message:g.level===2?'牠抱著玩具縮頭了。通風安全箱輕闔成功！':'喀噠！指定物品都完好，箱子關上了。',issues:[]};
  const blocking=issues.filter(x=>x.type!=='missing'),missing=issues.filter(x=>x.type==='missing');const message=pressure?.message||(blocking.length?blocking.map(x=>x.message).join('；'):missing.length+'件還沒帶齊。先放進箱子或容器裡。');return {ok:false,message,issues};
}
export function reset(g){Object.assign(g,createGame(g.level,g.mode));return g;}
export function itemStatus(g,id){const i=g.items[id];if(i.broken)return '壓壞・可復原';if(i.inside==='lid')return '扣在電鍋上';if(i.inside)return '在'+definition(g.level,i.inside).name+'裡';if(i.pose)return '已放入';return '待打包';}
