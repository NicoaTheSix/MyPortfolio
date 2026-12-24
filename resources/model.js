export const PAGE_SIZE=24;
export const TYPES={website:'網站',repository:'程式儲存庫',skill:'Skill',documentation:'文件',post:'貼文',article:'文章',paper:'論文',video:'影片'};
export const ACCESS={verified_public_page:'公開頁面已核對',public_post_mirror_verified:'公開貼文鏡像已核對',access_limited:'存取受限',check_failed:'查核失敗',content_unverified_error_or_challenge_page:'內容待驗證',pending_access:'待取得',pending_content:'正文待取得',unavailable:'無法取得',unavailable_soft404:'頁面內容不存在'};
export const INSTALL={installed:'已記錄安裝',unknown:'安裝狀態未知',not_installed:'已確認未安裝',na:'非 Skill'};
export const LICENSE={unknown:'授權未知',reviewed:'已有授權線索'};
export function safeURL(value){
 try{const u=new URL(value);const h=u.hostname.toLowerCase();
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!h.includes('.')||h==='localhost'||h.endsWith('.local')||h.endsWith('.internal')||h.endsWith('.localhost')||h.includes(':')||/^\d+(?:\.\d+){3}$/.test(h)||/%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(value))return null;
  if([...u.searchParams.keys()].some(k=>/token|secret|password|credential|api[_-]?key|signature|auth/i.test(k)))return null;
  return u.href;
 }catch{return null;}
}
export function installation(r){return r.type==='skill'?(r.tags.includes('installation:installed')?'installed':r.tags.includes('installation:not_installed')?'not_installed':'unknown'):'na';}
export function licenseGroup(r){return /^unknown\b/i.test(r.license)?'unknown':'reviewed';}
export function fold(value){return String(value).normalize('NFKC').toLocaleLowerCase().trim();}
export function indexed(records){return records.map(r=>({...r,host:new URL(r.canonical_url).hostname.replace(/^www\./,''),install:installation(r),license_group:licenseGroup(r),search:fold([r.title,r.author,r.summary,r.canonical_url,...r.tags,...r.use_cases].join(' '))}));}
export const FILTERS=['q','cat','type','tag','source','access','license','install'];
export function readState(search=''){const p=new URLSearchParams(search);const s=Object.fromEntries(FILTERS.map(k=>[k,(p.get(k)||'').slice(0,300)]));s.page=Math.max(1,Math.min(10000,Number(p.get('page'))||1));return s;}
export function stateSearch(s){const p=new URLSearchParams();for(const k of FILTERS)if(s[k])p.set(k,s[k]);if(s.page>1)p.set('page',String(s.page));return p.toString();}
export function filterRecords(records,s){const words=fold(s.q||'').split(/\s+/).filter(Boolean);return records.filter(r=>words.every(w=>r.search.includes(w))&&(!s.cat||r.category===s.cat)&&(!s.type||r.type===s.type)&&(!s.tag||r.tags.includes(s.tag))&&(!s.source||r.host===s.source)&&(!s.access||r.access_status===s.access)&&(!s.license||r.license_group===s.license)&&(!s.install||r.install===s.install));}
export function pageOf(records,page){const pages=Math.max(1,Math.ceil(records.length/PAGE_SIZE)),current=Math.max(1,Math.min(Math.floor(page)||1,pages));return {items:records.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE),current,pages,total:records.length};}
export function displayTags(r){return r.tags.filter(t=>!t.startsWith('installation:')&&!t.startsWith('review:'));}
export function dateText(value){if(!value)return '未提供';const d=new Date(value);return Number.isNaN(d.valueOf())?'未提供':new Intl.DateTimeFormat('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Taipei'}).format(d);}
export function seconds(value){return Number.isFinite(value)?Number(value.toFixed(2))+'s':'未知';}
