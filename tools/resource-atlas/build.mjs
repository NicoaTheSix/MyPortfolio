import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {safeURL,TYPES,ACCESS,installation,licenseGroup} from '../../resources/model.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const at=process.argv.indexOf('--source');
assert(at>=0&&process.argv[at+1],'Pass --source with the approved public export directory');
const source=path.resolve(process.argv[at+1]);
const out=path.join(root,'resources/data.json'),report=path.resolve(root,'../resource-atlas-evidence/build-report.json');
console.log('輸入絕對檔案：'+source+'/public-resources.json；'+source+'/public-taxonomy.json');
console.log('輸出絕對檔案：'+out+'；'+report);
const checksums={'public-resources.json':'a029b32a6ad61890cdb75a88a203dfe8976de6df8b292d3d2881b7f43117aeab','public-taxonomy.json':'7279563aaf12ab7b976b6e6cce69b9fabf37de1ae3eb682127acb4bfd88269a2'};
const input={};
for(const [name,hash]of Object.entries(checksums)){const b=await fs.readFile(path.join(source,name));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),hash);input[name]=JSON.parse(b.toString('utf8').replace(/^\uFEFF/,''));}
console.log('[1/4] PASS 兩份來源 SHA256');
const records=input['public-resources.json'],taxonomy=input['public-taxonomy.json'];
assert(Array.isArray(records)&&records.length===1028);assert.equal(taxonomy.schema_version,1);assert.equal(taxonomy.categories.length,10);
const ids=new Set(),cats=new Set(taxonomy.categories.map(c=>c.id));assert.equal(cats.size,10);
const plain=(s,max=20000)=>typeof s==='string'&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
const str=(s,max)=>{assert(plain(s,max),'Expected bounded plain string');return s;};
const nullable=s=>s===null?null:str(s,1000);
const arr=(a,max=2000)=>{assert(Array.isArray(a)&&a.length<=max);return a.map(s=>str(s,20000));};
const privatePattern=/(?:[A-Za-z]:[\\/](?:Users|Dashboard|DeskTile)|file:\/\/|BEGIN [A-Z ]*PRIVATE KEY|Bearer\s+[\w.-]{12,}|[\w.+-]+@(?:gmail|hotmail|outlook)\.com|conversation_id|source_thread_id|client_secret|api_key\s*[:=])/i;
const dangerous=/(?:cryptanalysis|cryptanalytic|破解(?:密碼|密码|加密)|繞過加密|weaponiz(?:e|ed)|ransomware\s+(?:builder|source)|credential\s+(?:stealer|harvester))/i;
const excluded=[],warnings=[],clean=[];
function video(v){if(v===null)return null;assert(v&&typeof v==='object');assert(['full_frame_luminance_statistics_and_eight_distributed_visual_samples','per_attachment_full_frame_statistics'].includes(v.method));
 for(const k of ['frame_count','total_frame_count','fps','duration_seconds'])assert(Number.isFinite(v[k])&&v[k]>=0,k);
 assert(Array.isArray(v.observations));const observations=v.observations.map(o=>{assert(Number.isFinite(o.start)&&Number.isFinite(o.end)&&o.start>=0&&o.end>=o.start&&o.end<=v.duration_seconds+1);return {start:o.start,end:o.end,summary:str(o.summary)};});
 const result={method:v.method,frame_count:v.frame_count,total_frame_count:v.total_frame_count,fps:v.fps,duration_seconds:v.duration_seconds,coverage_status:str(v.coverage_status,100),summary:str(v.summary),observations,limitations:arr(v.limitations,100)};
 if(v.analyzed_window){assert(Number.isFinite(v.analyzed_window.start)&&Number.isFinite(v.analyzed_window.end));result.analyzed_window={start:v.analyzed_window.start,end:v.analyzed_window.end};}
 return result;
}
for(const r of records){
 assert(/^res-[a-f0-9]{16}$/.test(r.id)&&!ids.has(r.id),'Unique resource ID');ids.add(r.id);assert(cats.has(r.category)&&TYPES[r.type]&&ACCESS[r.access_status]);
 assert(!Number.isNaN(Date.parse(r.checked_at)));const url=safeURL(r.canonical_url);const body=JSON.stringify(r);
 if(!url||privatePattern.test(body)||dangerous.test(body)){excluded.push({id:r.id,reason:!url?'unsafe_url':privatePattern.test(body)?'sensitive_pattern':'unsafe_technical_topic'});continue;}
 const item={id:r.id,title:str(r.title,3000),category:r.category,tags:arr(r.tags,500),type:r.type,canonical_url:url,author:nullable(r.author),published_date:nullable(r.published_date),summary:str(r.summary),use_cases:arr(r.use_cases,100),license:str(r.license,2000),access_status:r.access_status,checked_at:r.checked_at,related_ids:arr(r.related_ids,1028),public_video_analysis:video(r.public_video_analysis)};
 if(item.tags.some(t=>t.startsWith('installation:')&&!['installation:installed','installation:unknown','installation:not_installed'].includes(t)))throw Error('Invalid installation state');
 if(/credential dumping|exploited vulnerabilities|malware classification/i.test(r.title))warnings.push({id:r.id,disposition:'Retained: high-level official defensive reference or classification research; no attack procedure in stored summary'});
 clean.push(item);
}
for(const r of records)for(const id of r.related_ids)assert(ids.has(id),'Dangling source relation');
const allowed=new Set(clean.map(r=>r.id));for(const r of clean)r.related_ids=r.related_ids.filter(id=>allowed.has(id)&&id!==r.id);
console.log('[2/4] PASS schema、URL、安全文字與關係；排除 '+excluded.length+' 筆');
const videos=clean.filter(r=>r.public_video_analysis),skills=clean.filter(r=>r.type==='skill');
const statistics={resources:clean.length,categories:10,relations:clean.reduce((n,r)=>n+r.related_ids.length,0),skills:skills.length,installed:skills.filter(r=>installation(r)==='installed').length,installation_unknown:skills.filter(r=>installation(r)==='unknown').length,not_installed:skills.filter(r=>installation(r)==='not_installed').length,video_records:videos.length,numeric_frames:videos.reduce((n,r)=>n+r.public_video_analysis.frame_count,0),license_unknown:clean.filter(r=>licenseGroup(r)==='unknown').length,editorial_pending:clean.filter(r=>r.tags.includes('review:pending')).length};
if(!excluded.length){assert.equal(statistics.relations,700);assert.equal(statistics.skills,76);assert.equal(statistics.installed,37);assert.equal(statistics.installation_unknown,39);assert.equal(statistics.video_records,27);assert.equal(statistics.numeric_frames,250913);}
const publicData={schema_version:1,edition:'01',checked_range:[...clean.map(r=>r.checked_at)].sort((a,b)=>Date.parse(a)-Date.parse(b)).filter((_,i,a)=>i===0||i===a.length-1),categories:taxonomy.categories.map(c=>({id:str(c.id,100),title:str(c.title,100),description:str(c.description,1000)})),statistics,resources:clean};
assert(!privatePattern.test(JSON.stringify(publicData)));
console.log('[3/4] PASS 公開品質指標；不包含對話、配置或來源路徑');
await fs.mkdir(path.dirname(out),{recursive:true});await fs.mkdir(path.dirname(report),{recursive:true});
await fs.writeFile(out,JSON.stringify(publicData)+'\n');
await fs.writeFile(report,JSON.stringify({status:'pass',hashes:checksums,statistics,excluded,warnings,output_bytes:(await fs.stat(out)).size,output_sha256:crypto.createHash('sha256').update(await fs.readFile(out)).digest('hex'),limits:['Stored source checks only; no live verification of all external websites','No media copied or newly analyzed','Installation state is supplied catalogue metadata, not a live device inventory']},null,2)+'\n');
console.log('[4/4] 已輸出 '+clean.length+' 筆公開索引與本機稽核報告');
