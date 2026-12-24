import {TYPES,ACCESS,INSTALL,LICENSE,FILTERS,indexed,readState,stateSearch,filterRecords,pageOf,displayTags,dateText,seconds,safeURL} from './model.js?v=atlas1';
import {el,decode} from './dom.js?v=atlas1';
const $=s=>document.querySelector(s),fmt=n=>Number(n).toLocaleString('en-US');
let data,records=[],byId=new Map(),state=readState(location.search),activeId='',timer,lastList=null;
const memories=new Map();
const category=c=>data.categories.find(x=>x.id===c)?.title||'全部資源';
function localURL(id='',s=state){const u=new URL(location.href);u.search=stateSearch(s);u.hash=id?'resource='+encodeURIComponent(id):'';return u.pathname+u.search+u.hash;}
function resourceLink(r,attrs={}){return el('a',{href:localURL(r.id),...attrs,onclick:e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();openResource(r.id);}},r.title);}
function badge(label,unknown=false){return el('span',{class:'badge'+(unknown?' unknown':'')},label);}
function updateURL(replace=true){history[replace?'replaceState':'pushState']({atlas:true},'',localURL());}
function saveList(id){lastList={key:stateSearch(state),scroll:scrollY,id};memories.set(lastList.key,lastList);}
function openResource(id){if(!activeId)saveList(id);history.pushState({atlas:true,fromList:!activeId},'',localURL(id));render();$('#detail-title')?.focus({preventScroll:true});$('#detail-view').scrollIntoView({behavior:'instant',block:'start'});}
function returnList(){if(history.state?.fromList){history.back();return;}history.replaceState({atlas:true},'',localURL());render(true);}
function setFilter(key,value){state.q=$('#query').value.slice(0,300);state.tag=$('#tag').value.slice(0,300);state[key]=value;state.page=1;activeId='';clearTimeout(timer);updateURL();syncControls();render();}
function populate(select,labels,values){for(const value of values)$(select).append(el('option',{value},labels[value]||value));}
function syncControls(){for(const key of ['q','type','source','access','license','install','tag'])$('#'+(key==='q'?'query':key)).value=state[key];}
function categories(){const counts=new Map();for(const r of records)counts.set(r.category,(counts.get(r.category)||0)+1);$('#categories').replaceChildren(...[{id:'',title:'全部資源'},...data.categories].map((c,i)=>el('button',{class:'category-button',type:'button','aria-current':String(state.cat===c.id),onclick:()=>setFilter('cat',c.id)},el('span',{},String(i).padStart(2,'0')),el('span',{},c.title),el('b',{},fmt(c.id?(counts.get(c.id)||0):records.length)))));}
function activeFilters(){const labels={q:'搜尋',cat:'分類',type:'類型',source:'來源',access:'取得',license:'授權',install:'安裝',tag:'標籤'};const value=k=>k==='cat'?category(state[k]):k==='type'?TYPES[state[k]]:k==='access'?ACCESS[state[k]]:k==='install'?INSTALL[state[k]]:k==='license'?LICENSE[state[k]]:state[k];$('#active-filters').replaceChildren(...FILTERS.filter(k=>state[k]).map(k=>el('button',{class:'filter-chip',type:'button','aria-label':'清除'+labels[k]+'篩選',onclick:()=>setFilter(k,'')},labels[k]+'：'+(value(k)||state[k])+' ×')));const n=['type','source','access','license','install','tag'].filter(k=>state[k]).length;$('#filter-count').textContent=n?`${n} 項篩選使用中`:'展開 5 項條件 + 標籤';}
function card(r,index){const pending=r.tags.includes('review:pending');return el('article',{class:'resource-card'},el('div',{class:'card-top'},el('span',{class:'type-label'},TYPES[r.type]),el('span',{class:'card-id'},String(index+1).padStart(4,'0')+' ↗')),el('h3',{},resourceLink(r,{id:'entry-'+r.id})),el('p',{class:'summary'},r.summary||'摘要未提供。'),el('div',{class:'card-meta'},badge(category(r.category)),r.public_video_analysis?badge('影片文字觀察'):null,pending?badge('編輯待核',true):null,r.license_group==='unknown'?badge('授權未知',true):null),el('div',{class:'card-bottom'},el('span',{},r.host),el('span',{},r.author?'BY '+r.author:'作者未提供')));}
function renderList(restore=false){
 $('#list-view').hidden=false;$('#detail-view').hidden=true;$('#search-form').hidden=false;$('#filters').hidden=false;
 const filtered=filterRecords(records,state),page=pageOf(filtered,state.page);if(state.page!==page.current){state.page=page.current;updateURL();}
 $('#result-status').textContent=`${category(state.cat)} · ${fmt(page.total)} 筆${page.total?' / 第 '+page.current+' 頁':''}`;
 $('#results').replaceChildren(...(page.total?page.items.map((r,i)=>card(r,(page.current-1)*24+i)):[el('div',{class:'empty'},el('p',{class:'eyebrow'},'NO MATCHING RECORD'),el('h3',{},'這條線索還沒有結果。'),el('p',{},'試著減少條件、換個關鍵字，或重新瀏覽全部索引。'),el('button',{type:'button',onclick:reset},'重設索引 ↺'))]));
 $('#results').setAttribute('aria-busy','false');
 const changePage=n=>{state.page=n;updateURL();render();$('#result-status').setAttribute('tabindex','-1');$('#result-status').focus({preventScroll:true});$('#search-form').scrollIntoView({behavior:'instant',block:'start'});};
 $('#pagination').replaceChildren(...(page.total?[el('button',{type:'button',disabled:page.current===1,onclick:()=>changePage(page.current-1)},'← 上一頁'),el('p',{},`${page.current} / ${page.pages}`),el('button',{type:'button',disabled:page.current===page.pages,onclick:()=>changePage(page.current+1)},'下一頁 →')]:[]));
 if(restore){const memory=memories.get(stateSearch(state))||lastList;if(memory&&memory.key===stateSearch(state)){requestAnimationFrame(()=>{document.getElementById('entry-'+memory.id)?.focus({preventScroll:true});scrollTo({top:memory.scroll,behavior:'instant'});});}}
}
function definition(label,value){return el('div',{},el('dt',{},label),el('dd',{},value||'未提供'));}
function videoSection(v){
 const multi=v.method==='per_attachment_full_frame_statistics';
 return el('section',{},el('h3',{},'影片觀察 / FRAME NOTES'),el('p',{class:'editorial-note'},'以下為提供資料的數值統計與稀疏畫面觀察。沒有逐幀人工語意判讀，也沒有在此重傳影音或畫格。'),el('div',{class:'video-stats'},el('div',{},el('strong',{},fmt(v.frame_count)),el('span',{},'數值掃描幀數')),el('div',{},el('strong',{},seconds(v.duration_seconds)),el('span',{},multi?'多附件時長加總':'影片時長')),el('div',{},el('strong',{},multi?'各附件獨立':String(v.fps)+' fps'),el('span',{},multi?'不可串成單一時間軸':'來源記錄影格率'))),el('p',{class:'video-summary'},v.summary),el('p',{class:'editorial-note'},multi?'方法：逐附件完整解碼數值統計；多附件的時間都由各自零秒起算。數值總量不代表逐幀理解。':'方法：逐幀縮圖亮度統計，搭配八張分散畫面的視覺觀察。亮度差異不等於鏡頭切換、物體速度或精確動作路徑。'),el('ol',{class:'timeline'},v.observations.map(o=>el('li',{},el('time',{},seconds(o.start)+(o.end!==o.start?' — '+seconds(o.end):'')),el('p',{},o.summary)))),el('details',{class:'limitations',open:true},el('summary',{},'資料範圍與判讀限制'),el('ul',{},v.limitations.map(t=>el('li',{},t)))));
}
function renderDetail(id){
 $('#list-view').hidden=true;$('#detail-view').hidden=false;$('#search-form').hidden=true;$('#filters').hidden=true;
 const r=byId.get(id);$('#result-status').textContent='RESOURCE DOSSIER / 資源詳情';
 const back=el('button',{class:'detail-back',type:'button',onclick:returnList},'← 返回索引（保留條件）');
 if(!r){$('#detail-view').replaceChildren(back,el('div',{class:'empty'},el('h2',{id:'detail-title',tabindex:'-1'},'找不到這份檔案。'),el('p',{},'這個編號不在首版索引內，請返回目錄。')));return;}
 document.title=decode(r.title)+'｜資源檔案庫 Nicoa’Lab';
 const source=safeURL(r.canonical_url),related=r.related_ids.map(id=>byId.get(id)).filter(Boolean);
 $('#detail-view').replaceChildren(back,el('article',{class:'dossier'},el('div',{class:'dossier-head'},el('span',{},r.id.toUpperCase()),el('span',{},TYPES[r.type]+' / '+category(r.category))),el('h2',{id:'detail-title',tabindex:'-1'},r.title),el('p',{class:'lead'},r.summary||'摘要未提供。'),el('div',{class:'detail-badges'},badge(ACCESS[r.access_status],!['verified_public_page','public_post_mirror_verified'].includes(r.access_status)),badge(LICENSE[r.license_group],r.license_group==='unknown'),r.type==='skill'?badge(INSTALL[r.install],r.install==='unknown'):null,r.tags.includes('review:pending')?badge('編輯待核',true):null),source?el('a',{class:'source-link',href:source,target:'_blank',rel:'noopener noreferrer'},'前往原始來源 ↗'):el('p',{},'原網址不符合安全連結條件，未提供外連。'),el('span',{class:'source-domain'},r.canonical_url),el('dl',{class:'metadata'},definition('作者 / AUTHOR',r.author),definition('資源類型 / TYPE',TYPES[r.type]),definition('發布日期 / PUBLISHED',dateText(r.published_date)),definition('資料查核日 / CHECKED',dateText(r.checked_at)),definition('可取得性 / ACCESS',ACCESS[r.access_status]),definition('授權原紀錄 / LICENSE',r.license),r.type==='skill'?definition('安裝紀錄 / INSTALLATION',INSTALL[r.install]):null),el('p',{class:'editorial-note'},'摘要與查核日來自本次資料快照，並非即時網站狀態，也不代表完整深讀或功能評測。公開可讀不等於可自由重製。'),el('section',{},el('h3',{},'可用於 / USE CASES'),r.use_cases.length?el('ul',{},r.use_cases.map(t=>el('li',{},t))):el('p',{},'尚未提供用途。')),el('section',{},el('h3',{},'索引標籤 / TAGS'),el('div',{class:'tags'},displayTags(r).map(t=>el('button',{class:'tag-button',type:'button',onclick:()=>{setFilter('tag',t);$('#query').focus({preventScroll:true});$('#catalog').scrollIntoView({behavior:'instant'});}},t)))),r.public_video_analysis?videoSection(r.public_video_analysis):null,el('section',{},el('h3',{},'相關資源 / CONNECTIONS'),related.length?el('div',{class:'related-grid'},related.map(other=>{const a=resourceLink(other,{class:'related-link'});a.append(el('small',{},TYPES[other.type]+' / '+other.host));return a;})):el('p',{},'本版尚未建立關聯。'))));
}
function render(restore=false){
 const wasDetail=activeId;const hash=new URLSearchParams(location.hash.slice(1));activeId=hash.get('resource')||'';categories();activeFilters();
 if(activeId)renderDetail(activeId);else{document.title='資源檔案庫 Resource Atlas｜Nicoa’Lab';renderList(restore||Boolean(wasDetail));}
}
function reset(){clearTimeout(timer);state=readState();updateURL();syncControls();render();$('#query').focus({preventScroll:true});}
function updateSearch(){state.q=$('#query').value.slice(0,300);state.tag=$('#tag').value.slice(0,300);state.page=1;activeId='';updateURL();render();}
$('#search-form').addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);updateSearch();});
$('#query').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(updateSearch,150);});
for(const key of ['type','source','access','license','install'])$('#'+key).addEventListener('change',e=>setFilter(key,e.target.value));
$('#tag').addEventListener('input',e=>{clearTimeout(timer);timer=setTimeout(()=>setFilter('tag',e.target.value.slice(0,300)),150);});
$('#reset').addEventListener('click',reset);
window.addEventListener('popstate',()=>{state=readState(location.search);syncControls();render(true);});
window.addEventListener('hashchange',()=>{if((new URLSearchParams(location.hash.slice(1)).get('resource')||'')!==activeId)render();});
async function load(){try{
 const response=await fetch('./data.json?v=atlas1');if(!response.ok)throw Error('data HTTP '+response.status);data=await response.json();
 if(data.schema_version!==1||!Array.isArray(data.resources)||!Array.isArray(data.categories))throw Error('Unsupported index');
 records=indexed(data.resources.filter(r=>safeURL(r.canonical_url)));byId=new Map(records.map(r=>[r.id,r]));
 if(state.cat&&!data.categories.some(c=>c.id===state.cat))state.cat='';
 populate('#type',TYPES,Object.keys(TYPES));populate('#access',ACCESS,Object.keys(ACCESS));populate('#source',{},[...new Set(records.map(r=>r.host))].sort());
 $('#tag-list').replaceChildren(...[...new Set(records.flatMap(displayTags))].sort((a,b)=>a.localeCompare(b,'zh-Hant')).map(t=>el('option',{value:t})));
 const s=data.statistics;$('#total-count').textContent=fmt(records.length);$('#relation-count').textContent=fmt(s.relations);$('#video-count').textContent=fmt(s.video_records);
 $('#edition-date').textContent='首版查核至 '+dateText(data.checked_range.at(-1));
 $('#quality-note').textContent=`本版 ${fmt(s.editorial_pending)} 筆編輯待核、${fmt(s.license_unknown)} 筆授權未知。公開可讀不等於可重製；有授權線索仍須確認條款。${s.skills} 筆 Skill 中，${s.installed} 筆記錄為已安裝，${s.installation_unknown} 筆未知，未推論為未安裝。`;
 $('#video-note').textContent=`${fmt(s.video_records)} 筆公開貼文含影片文字分析，共 ${fmt(s.numeric_frames)} 個數值掃描幀。這是亮度等數值分析，視覺敘述只依稀疏抽樣畫面；不是逐幀人工語意判讀。此站不重傳第三方畫格或影音。`;
 syncControls();render();
 }catch(error){$('#result-status').textContent='索引載入失敗';$('#results').setAttribute('aria-busy','false');$('#results').replaceChildren(el('div',{class:'empty'},el('h3',{},'暫時打不開檔案庫。'),el('p',{},'請確認連線後重新載入。搜尋與篩選需要先取得公開索引。'),el('button',{type:'button',onclick:()=>location.reload()},'重新載入 ↻')));console.error('Resource Atlas failed to load:',error.message);}}
load();
