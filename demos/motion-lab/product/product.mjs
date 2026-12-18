import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {motion,clamp} from '../shared.js';

const canvas=document.querySelector('[data-product-canvas]');
const frameElement=document.querySelector('.object-frame');
const modelStatus=document.querySelector('[data-model-status]');
const rotate=document.querySelector('[data-model-rotate]'),explode=document.querySelector('[data-model-explode]');
const descriptions={shell:'外殼｜霧面弧線，讓觸感也安靜下來。',driver:'驅動｜把訊號，化為能被感覺的振動。',mesh:'聲學網｜在聲音經過的路上，留下一層細緻的秩序。',cushion:'耳墊｜柔軟的接觸，是聲音與日常的交界。'};
console.info('[GAP 02 0/3] Input:',import.meta.url,location.href,'Output: original procedural headphone scene and local synthetic audio.');

function makeModel() {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,60);
  const environment=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(environment,.08).texture;environment.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xfffae8,0x627b69,2.1));
  const key=new THREE.DirectionalLight(0xfff0d0,3);key.position.set(-4,6,7);scene.add(key);
  const fill=new THREE.DirectionalLight(0xe6f1ed,2.1);fill.position.set(5,2,-4);scene.add(fill);
  const root=new THREE.Group();root.position.y=-.3;scene.add(root);
  const palettes={moss:0x496353,ivory:0xd5d7c8,graphite:0x29323a};
  const body=new THREE.MeshPhysicalMaterial({color:palettes.moss,roughness:.29,metalness:.22,clearcoat:.25});
  const dark=new THREE.MeshStandardMaterial({color:0x1e3027,roughness:.83});
  const metal=new THREE.MeshStandardMaterial({color:0xc5ccc0,metalness:.85,roughness:.28});
  const copper=new THREE.MeshStandardMaterial({color:0xb77b50,metalness:.72,roughness:.3});
  const driverMaterial=new THREE.MeshStandardMaterial({color:0x34413a,metalness:.55,roughness:.42});
  const parts=[],pickables=[];
  const band=new THREE.Mesh(new THREE.TorusGeometry(1.62,.11,18,90,Math.PI),body);band.position.y=.55;root.add(band);
  const bandPad=new THREE.Mesh(new THREE.TorusGeometry(1.50,.095,16,90,Math.PI),dark);bandPad.position.y=.55;root.add(bandPad);
  const bandLine=new THREE.Mesh(new THREE.TorusGeometry(1.64,.018,10,90,Math.PI),copper);bandLine.position.set(0,.55,.085);root.add(bandLine);
  function part(mesh,side,index,id) {mesh.position.set(side*(1.63+index*.15),-.25,0);mesh.userData.part=id;mesh.userData.baseX=mesh.position.x;root.add(mesh);parts.push({mesh,side,index});pickables.push(mesh);return mesh;}
  function rounded(x,y,z,r,material){return new THREE.Mesh(new RoundedBoxGeometry(x,y,z,5,r),material);}
  function disc(radius,thickness,material){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,thickness,48),material);mesh.rotation.z=Math.PI/2;mesh.scale.x=1.3;return mesh;}
  for(const side of [-1,1]) {
    const arm=rounded(.09,.75,.14,.035,metal);arm.position.set(side*1.62,.30,0);root.add(arm);
    const hinge=new THREE.Mesh(new THREE.SphereGeometry(.14,20,16),copper);hinge.position.set(side*1.64,.18,0);root.add(hinge);
    part(rounded(.23,1.3,1.02,.16,body),side,0,'shell');
    part(disc(.46,.10,metal),side,1,'driver');
    part(disc(.42,.10,driverMaterial),side,2,'driver');
    const coil=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,10,48),copper);coil.rotation.y=Math.PI/2;coil.scale.y=1.3;part(coil,side,3,'driver');
    const net=part(rounded(.035,1.05,.8,.15,dark),side,4,'mesh');
    const grid=new THREE.Group();
    for(let j=-4;j<=4;j++){const line=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.71,5),metal);line.position.z=j*.07;grid.add(line);}
    grid.position.set(side*(1.63+4*.15+.025),-.25,0);grid.userData.baseX=grid.position.x;root.add(grid);parts.push({mesh:grid,side,index:4});
    const cushion=new THREE.Mesh(new THREE.TorusGeometry(.40,.12,20,60),dark);cushion.rotation.y=Math.PI/2;cushion.scale.y=1.35;part(cushion,side,5,'cushion');
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.41,.017,10,60),copper);rim.rotation.y=Math.PI/2;rim.scale.y=1.35;part(rim,side,5.1,'cushion');
    net.userData.baseX+=side*.02;
  }
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
  const shadowCtx=shadowCanvas.getContext('2d');const gradient=shadowCtx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#19312455');gradient.addColorStop(1,'#19312400');shadowCtx.fillStyle=gradient;shadowCtx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(7,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.45;scene.add(shadow);
  let targetYaw=-25*Math.PI/180,yaw=targetYaw,targetSpread=0,spread=0,visible=true,raf=0,last=0,aspect=1,selected='shell',drag=null;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function choose(id) {selected=id;document.querySelectorAll('[data-part]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.part===id)));modelStatus.textContent=descriptions[id];requestDraw();}
  function render(now=0) {
    const ease=motion.enabled ? .12 : 1;yaw+=(targetYaw-yaw)*ease;spread+=(targetSpread-spread)*ease;
    root.rotation.set(.05,yaw,0);root.position.y=-.3+(motion.enabled?Math.sin(now*.0008)*.025:0);
    for(const {mesh,side,index}of parts)mesh.position.x=mesh.userData.baseX+side*spread*index*.46;
    band.position.y=.55+spread*.35;bandPad.position.y=band.position.y;bandLine.position.y=band.position.y;
    const distance=(aspect<.8?11.2:9.6)+spread*4.1;camera.position.set(0,.65,distance);camera.lookAt(0,.35,0);
    renderer.render(scene,camera);
  }
  function canRun(){return visible&&!document.hidden;}
  function tick(now){raf=0;if(!canRun())return;if(now-last>25){render(now);last=now;}if(motion.enabled)raf=requestAnimationFrame(tick);}
  function requestDraw(){if(!canRun())return;if(!motion.enabled)render();else if(!raf)raf=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(raf);raf=0;requestDraw();}
  new ResizeObserver(()=>{const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;aspect=rect.width/rect.height;camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(rect.width,rect.height,false);render();requestDraw();}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  document.addEventListener('visibilitychange',sync);motion.listeners.add(sync);
  function setYaw(degrees){targetYaw=clamp(degrees,-180,180)*Math.PI/180;rotate.value=Math.round(degrees);document.querySelector('[data-rotate-output]').value=`${Math.round(degrees)}°`;canvas.dataset.angle=String(Math.round(degrees));requestDraw();}
  rotate.addEventListener('input',()=>setYaw(Number(rotate.value)));
  explode.addEventListener('input',()=>{targetSpread=Number(explode.value)/100;canvas.dataset.explode=explode.value;document.querySelector('[data-explode-output]').value=`${explode.value}%`;requestDraw();});
  document.querySelectorAll('[data-model-color]').forEach(button=>button.addEventListener('click',()=>{const color=button.dataset.modelColor;body.color.setHex(palettes[color]);canvas.dataset.color=color;document.querySelectorAll('[data-model-color]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));requestDraw();}));
  document.querySelectorAll('[data-part]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.part)));
  document.querySelector('[data-model-reset]').addEventListener('click',()=>{setYaw(-25);targetSpread=0;explode.value=0;canvas.dataset.explode='0';document.querySelector('[data-explode-output]').value='0%';choose('shell');requestDraw();});
  canvas.addEventListener('pointerdown',event=>{drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw:targetYaw,moved:0};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;drag.moved=Math.max(drag.moved,Math.abs(event.clientX-drag.x));const angle=(drag.yaw+(event.clientX-drag.x)*.009)*180/Math.PI;setYaw(clamp(angle,-180,180));});
  canvas.addEventListener('pointerup',event=>{if(!drag)return;if(drag.moved<6){const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(pickables,false)[0];if(hit)choose(hit.object.userData.part);}drag=null;});
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
  canvas.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();setYaw(clamp(Number(rotate.value)+(event.key==='ArrowLeft'?-15:15),-180,180));}if(event.key==='Home'){event.preventDefault();setYaw(-25);}});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(raf);fallback();});
  canvas.dataset.modelReady='true';canvas.dataset.explode='0';canvas.dataset.color='moss';frameElement.classList.add('is-ready');requestDraw();
  console.info('[GAP 02 1/3] Original headphone geometry, touch rotation, layers and materials ready.');
}
function fallback() {canvas.hidden=true;frameElement.classList.remove('is-ready');document.querySelector('.object-controls').disabled=true;modelStatus.textContent='目前顯示靜態耳機圖。此瀏覽器暫時無法使用 3D，仍可試聽聲音與瀏覽作品。';}
try{makeModel();}catch(error){console.warn('GAP 02 static fallback:',error.message);fallback();}

const play=document.querySelector('[data-audio-play]'),audioStatus=document.querySelector('[data-audio-status]'),wave=document.querySelector('[data-audio-wave]');
const audioCtx2d=wave.getContext('2d');let audio=null,playing=false,noiseCancelled=false,waveFrame=0;
const presets={balanced:[0,0,0],night:[4,-2,1],voice:[-2,3,0]};
function initAudio() {
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('Audio unavailable');
  const context=new Context(),master=context.createGain(),analyser=context.createAnalyser();master.gain.value=Number(document.querySelector('[data-volume]').value)/100;master.connect(analyser);analyser.connect(context.destination);analyser.fftSize=256;
  const filters={bass:context.createBiquadFilter(),mid:context.createBiquadFilter(),treble:context.createBiquadFilter()};filters.bass.type='lowshelf';filters.bass.frequency.value=180;filters.mid.type='peaking';filters.mid.frequency.value=900;filters.mid.Q.value=.65;filters.treble.type='highshelf';filters.treble.frequency.value=3000;filters.bass.connect(filters.mid);filters.mid.connect(filters.treble);filters.treble.connect(master);
  for(const frequency of [110,164.81,220,329.63,440]){const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.value=.08;oscillator.connect(gain);gain.connect(filters.bass);oscillator.start();}
  const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate);const values=buffer.getChannelData(0);let previous=0;for(let i=0;i<values.length;i++){previous=(previous+(Math.random()*2-1)*.07)/1.03;values[i]=previous;}
  const noise=context.createBufferSource(),noiseGain=context.createGain();noise.buffer=buffer;noise.loop=true;noiseGain.gain.value=noiseCancelled ? .07 : .42;noise.connect(noiseGain);noiseGain.connect(master);noise.start();
  return {context,master,analyser,filters,noiseGain,data:new Uint8Array(analyser.frequencyBinCount)};
}
function drawWave() {
  if(!audioCtx2d)return;const ctx=audioCtx2d,w=wave.width,h=wave.height;ctx.clearRect(0,0,w,h);
  if(playing&&audio)audio.analyser.getByteFrequencyData(audio.data);
  const bars=52;for(let i=0;i<bars;i++){const value=playing&&audio?audio.data[Math.floor(i*audio.data.length/bars)]/255:.06+Math.sin(i*.35)**2*.08;const height=6+value*h*.8;ctx.fillStyle=i%9===0?'#dba375':'#d5e2b0';ctx.globalAlpha=.45+value*.5;ctx.fillRect(i*w/bars+3,(h-height)/2,w/bars-6,height);}ctx.globalAlpha=1;
  if(playing&&motion.enabled&&!document.hidden)waveFrame=requestAnimationFrame(drawWave);
}
function syncAudioUi(){play.setAttribute('aria-pressed',String(playing));play.textContent=playing?'Ⅱ 暫停試聽':'▷ 開始試聽';document.querySelector('[data-audio-indicator]').textContent=playing?'PLAYING':'READY';document.body.dataset.audioState=playing?'playing':'paused';cancelAnimationFrame(waveFrame);drawWave();}
function syncEq(){if(audio)for(const [name,filter]of Object.entries(audio.filters))filter.gain.setTargetAtTime(Number(document.querySelector(`[data-eq="${name}"]`).value),audio.context.currentTime,.05);document.querySelectorAll('[data-eq]').forEach(input=>{const value=Number(input.value);document.querySelector(`[data-eq-output="${input.dataset.eq}"]`).value=`${value>0?'+':''}${value} dB`;});}
play.addEventListener('click',async()=>{play.disabled=true;try{audio??=initAudio();syncEq();if(playing){await audio.context.suspend();playing=false;audioStatus.textContent='試聽已暫停。';}else{await audio.context.resume();playing=true;audioStatus.textContent='正在播放瀏覽器合成的和聲與環境底噪。';}syncAudioUi();}catch{audioStatus.textContent='此瀏覽器暫時無法播放音效，仍可探索模型及其他作品。';}finally{play.disabled=false;}});
document.querySelectorAll('[data-eq]').forEach(input=>input.addEventListener('input',()=>{syncEq();document.querySelectorAll('[data-audio-preset]').forEach(button=>button.setAttribute('aria-pressed','false'));audioStatus.textContent='音色已調整；播放時可聽見變化。';}));
document.querySelectorAll('[data-audio-preset]').forEach(button=>button.addEventListener('click',()=>{const values=presets[button.dataset.audioPreset];document.querySelectorAll('[data-eq]').forEach((input,index)=>{input.value=values[index];});syncEq();document.querySelectorAll('[data-audio-preset]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));audioStatus.textContent=`已套用「${button.textContent}」合成音色。`;}));
document.querySelector('[data-volume]').addEventListener('input',event=>{if(audio)audio.master.gain.setTargetAtTime(Number(event.target.value)/100,audio.context.currentTime,.08);});
document.querySelector('[data-noise-toggle]').addEventListener('click',event=>{noiseCancelled=!noiseCancelled;event.currentTarget.setAttribute('aria-pressed',String(noiseCancelled));event.currentTarget.textContent=`降噪模擬：${noiseCancelled?'開':'關'}`;if(audio)audio.noiseGain.gain.setTargetAtTime(noiseCancelled ? .07 : .42,audio.context.currentTime,.12);audioStatus.textContent=noiseCancelled?'已降低合成環境底噪，這是概念模擬。':'已恢復合成環境底噪。';});
motion.listeners.add(()=>{cancelAnimationFrame(waveFrame);drawWave();});document.addEventListener('visibilitychange',async()=>{if(document.hidden&&playing&&audio){await audio.context.suspend();playing=false;syncAudioUi();audioStatus.textContent='離開頁面後已自動暫停試聽。';}});
drawWave();syncEq();console.info('[GAP 02 2/3] User-initiated synthetic sound, EQ, volume and noise simulation ready.');console.info('[GAP 02 3/3] Interactive product visible.');
