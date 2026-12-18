export const WIDTH=6,HEIGHT=4,DEPTH=2;
const rect=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
export const LEVELS=[
 {title:'兩天一夜',subtitle:'只是住一晚，你卻想帶走半個家。',hint:'先處理蓬鬆的，再放怕壓的。鞋子裡還有空間。',items:[
  {id:'sweater',name:'毛衣',kind:'sweater',cells:rect(3,2),height:3,soft:true,color:'#e7a37f'},
  {id:'shoes',name:'鞋子',kind:'shoes',cells:[[0,0],[0,1],[1,1]],height:2,color:'#98b7c9',capacity:1,accepts:['socks']},
  {id:'chips',name:'洋芋片',kind:'chips',cells:rect(2,2),height:2,fragile:true,color:'#f2ce6d'},
  {id:'brush',name:'牙刷盒',kind:'brush',cells:rect(3,1),height:1,color:'#9ec6a4'},
  {id:'camera',name:'相機',kind:'camera',cells:[[0,0],[1,0],[1,1]],height:2,color:'#b8acc6'},
  {id:'book',name:'睡前讀物',kind:'book',cells:rect(2,2),height:1,color:'#8db1ad'},
  {id:'socks',name:'襪子',kind:'socks',cells:rect(1,1),height:1,color:'#e9b3bb',fits:'shoes'},
  {id:'ticket',name:'車票',kind:'ticket',cells:rect(1,1),height:1,color:'#f0d8a6'},
 ]},
 {title:'阿嬤說都要帶',subtitle:'電鍋也算隨身小物。阿嬤說的。',hint:'電鍋打開會變矮，鍋裡可收小物；鍋蓋也要帶。',items:[
  {id:'quilt',name:'阿嬤棉被',kind:'sweater',cells:rect(3,2),height:3,soft:true,color:'#d7a7bb'},
  {id:'pot',name:'電鍋',kind:'pot',cells:rect(2,2),height:3,color:'#9cbbb6',capacity:3,accepts:['eggs','charm']},
  {id:'lid',name:'鍋蓋',kind:'lid',cells:rect(2,1),height:1,color:'#adc7bf'},
  {id:'eggs',name:'雞蛋盒',kind:'eggs',cells:rect(2,1),height:2,fragile:true,color:'#e8d4ad',fits:'pot'},
  {id:'charm',name:'平安符',kind:'ticket',cells:rect(1,1),height:1,color:'#e8b477',fits:'pot'},
  {id:'rice',name:'白米',kind:'rice',cells:rect(2,2),height:2,color:'#e0cbb0'},
  {id:'snacks',name:'蛋捲盒',kind:'chips',cells:rect(3,1),height:2,fragile:true,color:'#e7c175'},
  {id:'jar',name:'醬菜組',kind:'jar',cells:rect(2,2),height:2,color:'#aac095'},
 ]},
 {title:'鵝也要一起出國',subtitle:'卡通通風安全箱：鵝隨時能自由頂開。',hint:'這是荒誕卡通，不是運送活禽的方法。玩具靠近鵝，牠才肯縮頭；最後輕闔蓋。',items:[
  {id:'blanket',name:'野餐毯',kind:'sweater',cells:rect(3,2),height:3,soft:true,color:'#e6a18b'},
  {id:'goose',name:'卡通鵝',kind:'goose',cells:[[0,0],[0,1],[1,1],[0,2],[1,2]],height:3,color:'#f1ead3'},
  {id:'toy',name:'鵝的玩具',kind:'toy',cells:rect(1,1),height:1,color:'#e8c85f'},
  {id:'glasses',name:'太陽眼鏡',kind:'glasses',cells:rect(2,1),height:1,color:'#a6b8cd'},
  {id:'hat',name:'帽子',kind:'hat',cells:[[0,0],[0,1],[1,1]],height:2,color:'#d2b59a'},
  {id:'water',name:'卡通水壺',kind:'water',cells:rect(2,1),height:2,color:'#8eb8bd'},
  {id:'picnic',name:'野餐點心',kind:'rice',cells:rect(2,2),height:2,color:'#b4c994'},
  {id:'map',name:'小地圖',kind:'book',cells:rect(1,1),height:1,color:'#bfadd1'},
 ]},
];
export function definition(level,id){return LEVELS[level].items.find(x=>x.id===id);}
export function shape(item,turn=0){let cells=item.cells.map(c=>[...c]);for(let n=0;n<((turn%4)+4)%4;n++){const h=Math.max(...cells.map(c=>c[1]))+1;cells=cells.map(([x,y])=>[h-1-y,x]);}const minX=Math.min(...cells.map(c=>c[0])),minY=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-minX,y-minY]);}
