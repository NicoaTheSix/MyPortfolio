// Independent, silent identification cards. Never a musical sequence or MIDI/audio source.
export const LETTERS=['C','D','E','F','G','A','B'];
const NAT=[0,2,4,5,7,9,11];
export const SHARPS=['F','C','G','D','A','E','B'], FLATS=['B','E','A','D','G','C','F'];
export const KEYS=[['C',0],['G',1],['D',2],['A',3],['E',4],['B',5],['F♯',6],['C♯',7],['F',-1],['B♭',-2],['E♭',-3],['A♭',-4],['D♭',-5],['G♭',-6],['C♭',-7]];
export const PC=['C','C♯ / D♭','D','D♯ / E♭','E','F','F♯ / G♭','G','G♯ / A♭','A','A♯ / B♭','B'];
export const DURATIONS=[{id:'whole',beats:4,zh:'全音符',en:'Whole note'},{id:'half',beats:2,zh:'二分音符',en:'Half note'},{id:'quarter',beats:1,zh:'四分音符',en:'Quarter note'},{id:'eighth',beats:.5,zh:'八分音符',en:'Eighth note'},{id:'sixteenth',beats:.25,zh:'十六分音符',en:'Sixteenth note'}];
export const LEVELS=[
 {zh:'音名起步',en:'First notes',desc:['高音譜號、C–B 音名與提示圖。','Treble clef, C–B names and a guided map.']},
 {zh:'雙譜號與拍點',en:'Clefs & pulse',desc:['高低音譜號、加線、音值與等拍點按。','Treble/bass clefs, ledger lines, durations and steady taps.']},
 {zh:'調號與音程',en:'Keys & intervals',desc:['5 種調號、臨時記號與同時音程。','Five key signatures, accidentals and harmonic intervals.']},
 {zh:'雙譜表與和弦',en:'Grand staff & chords',desc:['上下聲部及大、小、減三和弦。','Two simultaneous voices; major, minor and diminished triads.']},
 {zh:'進階辨識',en:'Advanced cards',desc:['15 種調號、寬音域、七和弦與多聲部。','15 key signatures, wider ranges, seventh chords and multiple voices.']}
];
export const TOPICS={note:['音名','Note names'],ledger:['譜號與加線','Clefs & ledger lines'],duration:['音值','Durations'],pulse:['等拍節奏','Steady pulse'],key:['調號與記號','Keys & accidentals'],interval:['同時音程','Harmonic intervals'],voices:['雙譜表聲部','Grand-staff voices'],chord:['和弦性質','Chord quality']};
export const idx=n=>n.octave*7+LETTERS.indexOf(n.letter);
export const fromIdx=i=>({letter:LETTERS[((i%7)+7)%7],octave:Math.floor(i/7)});
export function keyAlter(letter,key=0){return key>0&&SHARPS.slice(0,key).includes(letter)?1:key<0&&FLATS.slice(0,-key).includes(letter)?-1:0;}
export function chroma(n,key=0){return 12*n.octave+NAT[LETTERS.indexOf(n.letter)]+(n.acc??keyAlter(n.letter,key));}
export const pc=(n,key=0)=>((chroma(n,key)%12)+12)%12;
export const pitchName=n=>n.letter+(n.acc===1?'♯':n.acc===-1?'♭':n.acc===0?'♮':'')+n.octave;
export const staffY=(n,clef,bottom=112)=>bottom-(idx(n)-(clef==='bass'?18:30))*6;
export function ledgers(n,clef){const d=idx(n)-(clef==='bass'?18:30),a=[];for(let i=-2;i>=d;i-=2)a.push(i);for(let i=10;i<=d;i+=2)a.push(i);return a;}
export const intervalQuality=(a,b)=>{const steps=Math.abs(idx(b)-idx(a))+1,semi=Math.abs(chroma(b)-chroma(a));const names={'2,1':'m2','2,2':'M2','3,3':'m3','3,4':'M3','4,5':'P4','4,6':'A4','5,6':'d5','5,7':'P5','6,8':'m6','6,9':'M6','8,12':'P8'};return names[`${steps},${semi}`];};
export const INTERVALS={m2:['小二度','Minor 2nd'],M2:['大二度','Major 2nd'],m3:['小三度','Minor 3rd'],M3:['大三度','Major 3rd'],P4:['完全四度','Perfect 4th'],A4:['增四度','Augmented 4th'],d5:['減五度','Diminished 5th'],P5:['完全五度','Perfect 5th'],m6:['小六度','Minor 6th'],M6:['大六度','Major 6th'],P8:['完全八度','Octave']};
export const CHORDS={major:{steps:[0,4,7],name:['大三和弦','Major triad']},minor:{steps:[0,3,7],name:['小三和弦','Minor triad']},dim:{steps:[0,3,6],name:['減三和弦','Diminished triad']},aug:{steps:[0,4,8],name:['增三和弦','Augmented triad']},dom7:{steps:[0,4,7,10],name:['屬七和弦','Dominant 7th']},maj7:{steps:[0,4,7,11],name:['大七和弦','Major 7th']},min7:{steps:[0,3,7,10],name:['小七和弦','Minor 7th']},half7:{steps:[0,3,6,10],name:['半減七和弦','Half-diminished 7th']}};
const item=(id,zh,en)=>({id,label:[zh,en??zh]});
const naturalChoices=LETTERS.map(x=>item(x,x));
const pitchChoices=PC.map((x,i)=>item(String(i),x));
const durationChoices=DURATIONS.map(x=>item(String(x.beats),`${x.beats} 拍`,`${x.beats} beats`));
const intervalChoices=Object.entries(INTERVALS).map(([id,n])=>item(id,...n));
function noteQuestion(n,clef,level,key=0,kind='note'){
 const name=pitchName(n),answer=kind==='key'?String(pc(n,key)):n.letter;
 const kname=KEYS.find(x=>x[1]===key)[0];
 const effect=n.acc===undefined?(keyAlter(n.letter,key)===0?'♮':keyAlter(n.letter,key)>0?'♯':'♭'):(n.acc===0?'♮':n.acc>0?'♯':'♭');
 return {id:`l${level}-${clef}-${name}-k${key}`,level,topic:kind,kind:'note',clef,key,notes:[n],answer,choices:kind==='key'?pitchChoices:naturalChoices,
 prompt:kind==='key'?['這個音的實際音高類別是？（不問八度）','What pitch class is written? (Ignore octave.)']:['這個音的英文字母音名是？','What is this note’s letter name?'],
 explain:kind==='key'?[`${kname} 大調的調號先套用；本卡的臨時記號優先。這是 ${n.letter}${effect}${n.octave}，對應 ${PC[pc(n,key)]}。`, `Apply the ${kname} major key signature, then any explicit accidental on this card. This is ${n.letter}${effect}${n.octave}, or ${PC[pc(n,key)]}.`]:[`${clef==='bass'?'低音譜號最下線是 G2':'高音譜號最下線是 E4'}，沿每條線、間數音名，這是 ${name}。`,`The bottom line is ${clef==='bass'?'G2 in bass clef':'E4 in treble clef'}. Count each line and space: ${name}.`],
 hint:[`先找${clef==='bass'?'第四線 F3':'第二線 G4'}，每相鄰線或間前進一個字母。`,`Locate ${clef==='bass'?'F3 on line 4':'G4 on line 2'}, then move one letter per line or space.`]};
}
function makeChord(root,quality){const r=fromIdx(root),base=chroma(r),steps=CHORDS[quality].steps;return steps.map((s,i)=>{const n=fromIdx(root+i*2);const alter=base+s-chroma(n);return alter===0?n:{...n,acc:alter};});}
function bank(){const out=[];
 for(let i=28;i<=34;i++)out.push(noteQuestion(fromIdx(i),'treble',1));
 for(const clef of ['treble','bass'])for(let i=(clef==='treble'?26:14);i<=(clef==='treble'?40:29);i++)out.push(noteQuestion(fromIdx(i),clef,2,0,'ledger'));
 for(const d of DURATIONS)out.push({id:`duration-${d.id}`,level:2,topic:'duration',kind:'duration',duration:d.id,clef:'treble',key:0,notes:[{letter:'B',octave:4}],answer:String(d.beats),choices:durationChoices,prompt:['四分音符 = 1 拍。這個音符有幾拍？','Quarter note = 1 beat. How many beats is this note?'],explain:[`${d.zh}是 ${d.beats} 拍。音值減半會多一面符尾；全音符沒有符幹。`,`${d.en}: ${d.beats} beats. Each added flag halves the duration; whole notes have no stem.`],hint:['比較符頭是否空心、有沒有符幹、符尾數量。','Check the open/filled notehead, stem and number of flags.']});
 for(const bpm of [60,80])out.push({id:`pulse-${bpm}`,level:2,topic:'pulse',kind:'pulse',bpm,answer:'pulse',choices:[],prompt:[`依照 ${bpm} BPM 的視覺拍點，等距點按 5 次。`,`Tap 5 evenly spaced beats at ${bpm} BPM, following the visual pulse.`],explain:['五次點按形成四個間隔；各間隔需接近目標 ±25%。第一下只作為起點。','Five taps form four intervals. Each must be within ±25% of the target. The first tap only sets the start.'],hint:['先看兩次拍點再開始，保持相同間距。','Watch two pulses before starting, then keep equal spacing.']});
 for(const level of [3,5])for(const [,key]of (level===3?KEYS.filter(x=>[0,1,-1,2,-2].includes(x[1])):KEYS))for(const clef of ['treble','bass'])for(const i of (clef==='treble'?[28,31,34,35,38,42]:[14,18,21,23,25,29]))for(const acc of [undefined,-1,0,1])out.push(noteQuestion({...fromIdx(i),...(acc===undefined?{}:{acc})},clef,level,key,'key'));
 const pairs=[['C4','D4'],['E4','F4'],['A4','C5'],['C4','E4'],['C4','F4'],['F4','B4'],['B4','F5'],['C4','G4'],['E4','C5'],['C4','A4'],['C4','C5']];
 const parse=s=>({letter:s[0],octave:Number(s[1])});
 for(const p of pairs){const ns=p.map(parse),a=intervalQuality(...ns);out.push({id:`interval-${p.join('-')}`,level:3,topic:'interval',kind:'interval',clef:'treble',key:0,notes:ns,answer:a,choices:intervalChoices,prompt:['這兩個同時發聲的音構成什麼音程？','Which harmonic interval do these simultaneous notes form?'],explain:[`包含兩端數 ${Math.abs(idx(ns[1])-idx(ns[0]))+1} 個字母位置，距離 ${Math.abs(chroma(ns[1])-chroma(ns[0]))} 個半音：${INTERVALS[a][0]}。`,`Count ${Math.abs(idx(ns[1])-idx(ns[0]))+1} letter positions including both ends, and ${Math.abs(chroma(ns[1])-chroma(ns[0]))} semitones: ${INTERVALS[a][1]}.`],hint:['先數字母位置，再數半音以判定大小／完全／增減。','Count letter positions first, then semitones to determine quality.']});}
 for(const level of [4,5]){
  const qualities=level===4?['major','minor','dim']:['aug','dom7','maj7','min7','half7'];
  for(const root of [28,29,30,31,32,33,34])for(const quality of qualities){const ns=makeChord(root,quality);out.push({id:`chord-${root}-${quality}`,level,topic:'chord',kind:'chord',clef:'grand',key:0,upper:ns,lower:[{...fromIdx(root-14)}],notes:ns,answer:quality,choices:qualities.map(id=>item(id,...CHORDS[id].name)),prompt:['這個同時音群的和弦性質是？（原位；低音加倍根音）','Identify the chord quality. (Root position; bass doubles the root.)'],explain:[`根音上方的半音距離為 ${CHORDS[quality].steps.join('、')}：${CHORDS[quality].name[0]}。低音根音加倍不改變性質。`,`Semitone distances above the root: ${CHORDS[quality].steps.join(', ')} — ${CHORDS[quality].name[1]}. The doubled bass root does not change its quality.`],hint:['從最低的根音開始，檢查三音、五音，有七音時也一起檢查。','Start at the root; examine the third, fifth, and seventh if present.']});}
  for(let i=0;i<18;i++){const upper=[fromIdx(30+i%8)],lower=[fromIdx(15+i%8)];if(level===5){upper.push(fromIdx(upper[0].octave*7+LETTERS.indexOf(upper[0].letter)+4));lower.push(fromIdx(18+i%5));}const target=i%2?'upper':'lower';const ns=target==='upper'?upper:lower;const ordered=[...ns].sort((a,b)=>idx(a)-idx(b));const n=target==='upper'?ordered.at(-1):ordered[0];const name=pitchName(n);const candidates=[...new Set([name,pitchName(fromIdx(idx(n)+1)),pitchName(fromIdx(idx(n)-1)),pitchName(fromIdx(idx(n)+7))])];out.push({id:`voices-${level}-${i}`,level,topic:'voices',kind:'voices',clef:'grand',key:0,upper,lower,notes:[n],target,answer:name,choices:candidates.map(x=>item(x,x)),prompt:target==='upper'?['最高聲部的音名與八度是？','Name the highest voice, including octave.']:['最低聲部的音名與八度是？','Name the lowest voice, including octave.'],explain:[`分別讀兩個譜號；${target==='upper'?'最高':'最低'}的音是 ${name}。中央 C 為 C4。`,`Read each clef separately. The ${target==='upper'?'highest':'lowest'} voice is ${name}. Middle C is C4.`],hint:['先確定被問的是最高或最低聲部，再從該譜號的參考線計算。','Locate the requested voice first, then count from that clef’s reference line.']});}
 }
 return out;
}
export const BANK=bank();
export function rng(seed=1){let x=seed>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
export function shuffle(a,random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function deck(level,random){const a=BANK.filter(q=>q.level===level);const topics=[...new Set(a.map(q=>q.topic))];const buckets=topics.map(t=>shuffle(a.filter(q=>q.topic===t),random));const out=[];while(buckets.some(x=>x.length))for(const b of buckets)if(b.length)out.push(b.pop());return out;}
export function emptyProgress(){return {version:1,topics:{},levels:{}};}
export function sanitizeProgress(raw){const p=emptyProgress();if(raw?.version!==1)return p;const safe=n=>Number.isFinite(n)?Math.min(1e8,Math.max(0,Math.floor(n))):0;for(const t of Object.keys(TOPICS)){const v=raw.topics?.[t];if(v){const attempts=safe(v.attempts);p.topics[t]={attempts,correct:Math.min(attempts,safe(v.correct)),ms:safe(v.ms)};}}for(let i=1;i<=5;i++){const v=raw.levels?.[i];if(v)p.levels[i]={solved:safe(v.solved),best:safe(v.best)};}return p;}
export function newSession(level=1,mode='practice',now=0){return {level,mode,phase:'active',started:now,deadline:now+60000,questionStart:now,pausedAt:null,firstRecorded:false,assisted:false,tries:0,attempts:0,correct:0,solved:0,ms:0,feedback:null};}
export function nextCard(s,now){s.questionStart=now;s.firstRecorded=false;s.assisted=false;s.tries=0;s.feedback=null;}
export function paused(s,now){if(s.phase==='active'){s.phase='paused';s.pausedAt=now;}}
export function resumed(s,now){if(s.phase==='paused'){const dt=now-s.pausedAt;s.deadline+=dt;s.questionStart+=dt;s.phase='active';s.pausedAt=null;}}
export function remaining(s,now){return Math.max(0,s.deadline-(s.phase==='paused'?s.pausedAt:now));}
export function expire(s,now){if(s.phase==='active'&&s.mode==='challenge'&&remaining(s,now)<=0){s.phase='ended';return true;}return false;}
export function submit(s,q,value,now,p){if(s.phase!=='active'||s.feedback==='correct'||expire(s,now))return null;const ok=value===q.answer;const ms=Math.max(0,Math.round(now-s.questionStart));s.tries++;
 if(!s.firstRecorded){s.firstRecorded=true;if(!s.assisted){s.attempts++;s.correct+=Number(ok);s.ms+=ms;const t=p.topics[q.topic]??={attempts:0,correct:0,ms:0};t.attempts++;t.correct+=Number(ok);t.ms+=ms;}}
 s.feedback=ok?'correct':'wrong';if(ok){s.solved++;const l=p.levels[s.level]??={solved:0,best:0};l.solved++;}return {ok,ms};
}
export function finish(s,p){s.phase='ended';if(s.mode==='challenge'){const l=p.levels[s.level]??={solved:0,best:0};l.best=Math.max(l.best,s.correct);}}
export function pulseResult(times,bpm){if(times.length!==5)return {ok:false,intervals:[]};const goal=60000/bpm,intervals=times.slice(1).map((t,i)=>t-times[i]);return {ok:intervals.every(x=>x>=goal*.75&&x<=goal*1.25),intervals};}
