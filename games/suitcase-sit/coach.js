import {definition} from './levels.js?v=pixel1';
import {occupants,cells,packed} from './rules.js?v=pixel1';
// Only the current next action is exposed. It never changes a player's state.
const plans=[
 [['sweater',0,0,0],['shoes',2,2,0],['chips',3,0,0],['brush',5,0,1],['camera',3,2,0],['book',0,2,0],['ticket',5,3,0],['socks','shoes']],
 [['quilt',0,0,0],['rice',3,0,0],['snacks',5,0,1],['pot',0,2,0],['jar',2,2,0],['lid',4,3,0],['charm',4,2,0],['eggs','pot']],
 [['blanket',0,0,0],['picnic',3,0,0],['water',5,0,1],['goose',0,2,1],['toy',2,3,0],['hat',3,2,0],['glasses',4,2,0],['map',5,3,0]],
];
export function packingHint(g){
  const make=(command,message)=>({command,message});
  if(Object.values(g.items).some(i=>i.broken))return make({type:'undo'},'先復原剛才的硬壓，救回壓壞的物品。');
  const soft=plans[g.level][0][0];
  if(!g.items[soft].compressed){
    if(g.level===2&&packed(g,'goose'))return make({type:'stow',id:'goose'},'先讓鵝到旁邊休息，再整理野餐毯。');
    if(g.items[soft].pose)return make({type:'press'},'先只壓扁蓬鬆物；防撞墊會幫忙保護脆物。');
    const blockers=cells(g,soft,{x:0,y:0},0).map(p=>occupants(g,soft).get(p.join(','))).filter(Boolean);
    if(blockers.length)return make({type:'stow',id:blockers[0]},'先取回'+definition(g.level,blockers[0]).name+'，留出整理蓬鬆物的空間。');
    if(g.items[soft].turn)return make({type:'rotate',id:soft},'先把'+definition(g.level,soft).name+'轉回橫放。');
    return make({type:'place',id:soft,x:0,y:0},'先將'+definition(g.level,soft).name+'放在第1排第1格。');
  }
  if(g.level===1&&!g.potOpen)return make({type:'pot'},'打開電鍋，讓鍋身變矮，鍋蓋分開帶。');
  for(const [id,x,y,turn] of plans[g.level]){
    const item=g.items[id],name=definition(g.level,id).name;
    if(typeof x==='string'){
      if(item.inside!==x)return make({type:'nest',id,target:x},`把${name}收進${definition(g.level,x).name}。`);
      continue;
    }
    if(item.turn!==turn){
      if(item.pose||item.inside)return make({type:'stow',id},`先把${name}取回，方便旋轉。`);
      return make({type:'rotate',id},`把${name}順時針轉一次。`);
    }
    if(item.pose?.x===x&&item.pose?.y===y)continue;
    const blockers=cells(g,id,{x,y}).map(p=>occupants(g,id).get(p.join(','))).filter(Boolean);
    if(blockers.length)return make({type:'stow',id:blockers[0]},`先取回${definition(g.level,blockers[0]).name}，為${name}讓出位置。`);
    return make({type:'place',id,x,y},`下一步：${name}放在第${y+1}排第${x+1}格。`);
  }
  if(Object.keys(g.items).every(id=>packed(g,id)))return make({type:'close'},'東西都帶齊了，輕闔試關看看！');
  return make({type:'undo'},'先復原一步，教練再幫你確認目前擺法。');
}
