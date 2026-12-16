import { createMusic } from './weather-music.js?v=2';
import { createInterpreter } from './weather-gesture.js?v=2';
import { createWeather } from './weather.js?v=3';
import { createTracker } from './hand.js';

const $ = s => document.querySelector(s);
const flowers = [
  { id:'peony', name:'芍藥', latin:'Paeonia lactiflora', wash:'#f7e1e0' },
  { id:'lotus', name:'白蓮', latin:'Nelumbo nucifera', wash:'#e5e7d6' },
  { id:'hehua', scale:1, name:'粉荷', latin:'Nelumbo nucifera', wash:'#f8dcd9' },
  { id:'sakura', scale:.99, name:'櫻花', latin:'Prunus × yedoensis', wash:'#f7e4ea' }
];
const canvas = $('#bloom'), ctx = canvas.getContext('2d');
const choices = [...$('#choices').children];
const slider = $('#progress'), auto = $('#auto'), camera = $('#camera');
const guide = $('dialog'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0, Math.min(1, n));

const pad = n => String(n).padStart(2,'0');
const icon = (el, id) => el.querySelector('use').setAttribute('href','#'+id);
let current = 0, level = 1, target = 1, mode = 'manual', clock = 0;
let pending = 0, last = 0, lastPct = -1, noticeTimer, gesture = false, drag;
function notice(message) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  noticeTimer = setTimeout(() => $('#notice').hidden = true, 4200);
}

const scene = $('#scene'), music = createMusic(), weather = createWeather(scene);
const interpreter = createInterpreter();
const skies = [...document.querySelectorAll('[data-sky]')];
const stories = {
  sun:['晴日','Sunlight','攤開手掌，移動陽光'],
  rain:['聽雨','Rainfall','豎起食指，舉高加大雨勢'],
  storm:['驚雷','Lightning','比出 V 字，引來閃電'],
  snow:['飛雪','Snowfall','伸中間三指，越高雪越大'],
  wind:['起風','Breeze','攤掌橫揮，帶動風向'],
  clear:['風止','Stillness','握拳讓湖面恢復平靜']
};
let nature=false, musicOn=false, climate='', thunderAt=-Infinity;
function soundOff(){
  music.stop();
  musicOn=false;
  $('#music').setAttribute('aria-pressed','false');
  $('#music span').textContent='開啟音樂';
}
function setHash(hash){
  if(location.protocol!=='file:' && location.hash!==hash)
    history.replaceState(null,'',location.pathname+location.search+hash);
}
$('#music').onclick = async () => {
  if (musicOn) return soundOff();
  musicOn=true;
  try {
    await music.start();
    if(!musicOn)return;
    $('#music').setAttribute('aria-pressed','true');
    $('#music span').textContent='關閉音樂';
  } catch {
    soundOff();
    notice('音樂未能啟動，請再試一次。');
  }
};
function tellSky(event) {
  const {type,power}=event;
  const now=performance.now();
  const strike=!!event.strike && now-thunderAt>850;
  if (strike) thunderAt=now;
  if(type!==climate) {
    climate=type;
    setHash(type==='snow'?'#snow':'#weather');
    $('.page').dataset.skyMode=type;
    const [zh,en,instruction]=stories[type];
    $('.poem h2').textContent=zh;
    $('.poem em').textContent=en;
    scene.setAttribute('aria-label',zh+'，'+instruction);
    for(const btn of skies)btn.setAttribute('aria-pressed',String(btn.dataset.sky===type));
    if (!gesture) status(instruction);
  }
  weather.apply({...event,strike});
  music.update(type,power,strike);
}
function summon(type,x=.62,y=.36,power=.8,strike=type==='storm'){
  tellSky({type,x,y,power,strike});
}
function switchView(enabled,initial='sun') {
  if(enabled===nature)return;
  if(!gesture) setMode('manual');
  if (gesture) target = level;
  interpreter.reset();
  nature=enabled;
  $('.page').classList.toggle('nature',nature);
  for(const el of [scene,$('.skies'),$('.poem'),$('#music')])el.hidden=!enabled;
  $('#garden').setAttribute('aria-pressed',String(!enabled));
  $('#nature').setAttribute('aria-pressed',String(enabled));
  const label=enabled?'儲存風景':'儲存花箋';
  $('#download span').textContent=label;
  $('#download').title=label;
  $('#download').setAttribute('aria-label',label);
  weather.show(enabled);
  climate='';
  if(enabled) summon(initial);
  else {
    setHash('');
    soundOff();
    status('攤開手掌，讓花綻放');
  }
  if(gesture)status('請將整隻手放進畫面');
}
$('#garden').onclick=()=>switchView(false);
$('#nature').onclick=()=>switchView(true);
for(const sky of skies) sky.onclick=()=>summon(sky.dataset.sky);

let touch;
function direct(e,first){
  const b=scene.getBoundingClientRect();
  const x=clamp((e.clientX-b.left)/b.width),y=clamp((e.clientY-b.top)/b.height);
  const strength=first ? .75 : clamp(Math.abs(e.clientX-touch.x)/Math.max(8,e.timeStamp-touch.t));
  touch={x:e.clientX,t:e.timeStamp};
  summon(climate,x,y,climate==='wind'?strength:1-y,first && climate==='storm');
}
scene.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return;
  scene.setPointerCapture(e.pointerId);
  direct(e,true);
};
scene.onpointermove=e=>{if(scene.hasPointerCapture(e.pointerId))direct(e,false);};
// Motion-compensated in-betweens are computed offline. Pick one complete frame
// at a time, including when the user's hand rests midway through a gesture.
function draw(context, flower, amount, x, y, size) {
  const frame = Math.round(amount * 64);
  const sheet = flower.motion?.[frame >> 4];
  context.save();
  context.imageSmoothingQuality = 'high';
  if (frame === 64 && flower.macro) {
    const width = size * (flower.scale || .96);
    const height = width * flower.macro.height / flower.macro.width;
    context.drawImage(flower.macro,x+(size-width)/2,y+(size-height)/2,width,height);
  } else if (sheet) {
    const i = frame % 16, unit = sheet.width / 4;
    context.drawImage(sheet,i%4*unit,Math.floor(i/4)*unit,unit,unit,x,y,size,size);
  } else if (flower.atlas) {
    // A small, immediately usable sequence while the larger sheets download.
    const i = Math.round(frame/8), unit = flower.atlas.width / 3;
    context.drawImage(flower.atlas,i%3*unit,Math.floor(i/3)*unit,unit,unit,x,y,size,size);
  }
  context.restore();
}
function loadMotion(flower) {
  if (flower.motion) return;
  const sheets = flower.motion = [];
  // Hold decoded sheets for the selected flower only.
  for (const other of flowers) if (other !== flower) other.motion = null;
  for (const i of [3,2,1,0]) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (flower.motion !== sheets) return;
      sheets[i] = img;
      if (Math.round(level*64) >> 4 === i) paint();
    };
    img.src = './assets/'+flower.id+'-'+i+'.webp';
  }
}
function paint() {
  const flower = flowers[current];
  if (!flower.atlas && !(flower.macro && Math.round(level*64) === 64)) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    return;
  }
  const size = Math.round(level*64) === 64 ? 1254 : 600;
  if (canvas.width !== size) canvas.width = canvas.height = size;
  ctx.clearRect(0,0,size,size);
  draw(ctx,flower,level,0,0,size);

  const pct = Math.round(level * 100);
  if (pct !== lastPct) {
    lastPct = pct;
    slider.value = pct;
    slider.style.setProperty('--value',pct+'%');
    slider.setAttribute('aria-valuetext',pct+'%');
    $('output').textContent = pct+'%';
  }
  canvas.setAttribute('aria-label',flower.name+'，開花程度 '+pct+'%');
}
function preload(flower) {
  if (flower === flowers[current]) loadMotion(flower);
  if (flower.loading) return;
  flower.loading = true;
  for (const type of ['macro','atlas']) {
    const img = new Image();
    img.onload = () => {
      flower[type] = img;
      if (flowers[current] === flower) paint();
    };
    img.onerror = () => {
      if (type === 'atlas') {
        flower.loading = false;
        if (flowers[current] === flower) notice('花朵載入失敗，請重新選擇花種。');
      }
    };
    img.src = './assets/'+flower.id+(type === 'macro' ? '-full' : '')+'.webp';
  }
}
function select(index) {
  current = (index + flowers.length) % flowers.length;
  const flower = flowers[current];
  preload(flower);
  choices.forEach((button,i) => button.setAttribute('aria-pressed',String(i===current)));
  $('.serial b').textContent = pad(current+1);
  $('#identity h2').textContent = flower.name;
  $('#identity p').textContent = flower.latin;
  document.documentElement.style.setProperty('--wash',flower.wash);
  if (!reduced.matches) {
    canvas.animate([{opacity:.15, transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'});
  }
  paint();
}

function schedule() {
  if (!pending) pending = requestAnimationFrame(tick);
}
function tick(now) {
  pending = 0;
  const before = level;
  const dt = last ? Math.min(80,now-last) : 16;
  last = now;
  if (mode === 'auto' || mode === 'once') {
    // Ease into short rests at both ends of each time-lapse.
    clock += dt / 8400;
    level = target = clamp(.5 + .55 * Math.cos(2*Math.PI*clock));
    if (mode === 'once' && clock >= 1) {
      level = target = 1;
      setMode('manual');
    }
  } else {
    const delta = target - level;
    const step = mode === 'gesture' ? dt/440 : dt/370;
    level += Math.sign(delta) * Math.min(step, Math.abs(delta)*(1-Math.exp(-dt/56)));
    if (Math.abs(level-target)<.001 || reduced.matches) level = target;
  }
  if (level !== before) paint();
  if (level !== target || mode === 'auto' || mode === 'once') schedule();
  else last = 0;
}
function setMode(next) {
  if (gesture && next !== 'gesture') stopCamera();
  mode = next;
  target = level;
  const playing = mode === 'auto' || mode === 'once';
  auto.setAttribute('aria-pressed',String(playing));
  auto.lastElementChild.textContent = playing ? '暫停開合' : '自動開合';
  icon(auto,playing ? 'pause' : 'play');
}
function change(value) {
  if (mode !== 'manual') setMode('manual');
  target = clamp(value);
  schedule();
}
function togglePlay(once = false) {
  if (mode === 'auto' || mode === 'once') {
    setMode('manual');
    return;
  }
  const phase = Math.acos((level - .5)/.55) / (Math.PI * 2);
  const resume = clock > 0 && Math.abs(clamp(.5 + .55*Math.cos(2*Math.PI*clock)) - level)<.01;
  clock = !once && resume ? clock % 1 : (level > .5 ? phase : 1-phase);
  setMode(once ? 'once' : 'auto');
  schedule();
}

choices.forEach((el,i) => el.onclick = () => select(i));
$('#prev').onclick = () => select(current-1);
$('#forward').onclick = () => select(current+1);
slider.oninput = () => {
  if (mode !== 'manual') setMode('manual');
  level = target = slider.valueAsNumber / 100;
  paint();
};
$('#closeBud').onclick = () => change(0);
$('#openFlower').onclick = () => change(1);
auto.onclick = () => togglePlay();
const specimen = $('#specimen');
specimen.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { id:e.pointerId, y:e.clientY, x:e.clientX, level, moved:false };
  specimen.setPointerCapture(e.pointerId);
};
specimen.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  const y = drag.y - e.clientY, x = e.clientX - drag.x;
  if (Math.max(Math.abs(x),Math.abs(y)) > 6) drag.moved = true;
  if (drag.moved) change(drag.level + (Math.abs(y) >= Math.abs(x) ? y : x) / Math.min(310, specimen.clientHeight*.58));
};
specimen.onpointerup = e => {
  if (drag?.id !== e.pointerId) return;
  if (!drag.moved) togglePlay(true);
  drag = null;
};
specimen.onlostpointercapture = () => drag = null;
window.addEventListener('keydown', e => {
  if (guide.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape' && gesture) { stopCamera(); return; }
  if (e.target === slider || (e.code === 'Space' && e.target.closest('button,a'))) return;
  if(nature){
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      const i=skies.findIndex(b=>b.dataset.sky===climate);
      skies[(i+(e.key==='ArrowRight'?1:-1)+skies.length)%skies.length].click();
      e.preventDefault();
    } else if(e.code==='Space'&&!e.repeat) {
      summon(climate);
      e.preventDefault();
    }
    return;
  }
  switch(e.key) {
    case 'ArrowLeft': select(current-1); break;
    case 'ArrowRight': select(current+1); break;
    case 'ArrowUp': change(target+.05); break;
    case 'ArrowDown': change(target-.05); break;
    case ' ': if (!e.repeat) togglePlay(); break;
    default: return;
  }
  e.preventDefault();
});

const preview = $('.live'), video = $('video'), overlay = $('.live canvas');
const pen = overlay.getContext('2d');
const fingerPaths = [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
let seen = 0, session = 0;
function status(text) {
  if ($('#hint').textContent !== text) $('#hint').textContent = text;
}
function onFrame(frame) {
  if (!gesture) return;
  const w = video.videoWidth, h = video.videoHeight;
  if (overlay.width !== w || overlay.height !== h) {
    overlay.width = w;
    overlay.height = h;
  }
  pen.clearRect(0,0,w,h);
  if (!frame) {
    interpreter.read(null,performance.now());
    if (performance.now()-seen > 350) status('請將整隻手放進畫面');
    return;
  }
  seen = performance.now();
  if(nature) {
    const result=interpreter.read(frame,seen);
    if(result)tellSky(result);
    status(result ? stories[result.type][2] : '試試攤掌、握拳或比 V');
  } else {
    status('握拳合攏，張手綻放');
    target = clamp((frame.openness-.04)/.92);
    schedule();
  }
  pen.strokeStyle = '#fff6dd';
  pen.lineWidth = w*.004;
  pen.fillStyle = '#bc4357';
  pen.beginPath();
  for (const path of fingerPaths) path.forEach((i,j) => {
    const {x,y} = frame.landmarks[i];
    if (j === 0) pen.moveTo(x*w, y*h);
    else pen.lineTo(x*w,y*h);
  });
  pen.stroke();
  for (const {x,y} of frame.landmarks) {
    pen.beginPath();
    pen.arc(x*w,y*h,w*.008,0,Math.PI*2);
    pen.fill();
    pen.stroke();
  }
}
function stopCamera() {
  ++session;
  tracker.stop();
  gesture = false;
  preview.hidden = true;
  camera.setAttribute('aria-pressed','false');
  camera.lastElementChild.textContent = '開啟手勢';
  interpreter.reset();
  status(nature ? stories[climate][2] : '攤開手掌，讓花綻放');
  mode = 'manual';
  target = level;
}
const tracker = createTracker(video, {
  onFrame,
  onStatus(state) {
    if (state === 'ended') {
      stopCamera();
      notice('鏡頭已中斷，仍可用手指或滑鼠操作。');
    } else if (state === 'loading') {
      status('正在準備手勢辨識…');
      camera.lastElementChild.textContent = '取消載入';
    } else if (state === 'ready') {
      preview.hidden = false;
      status('請將整隻手放進畫面');
      camera.lastElementChild.textContent = '關閉手勢';
    }
  }
});
camera.onclick = async () => {
  if (gesture) return stopCamera();
  setMode('gesture');
  gesture = true;
  const id = ++session;
  camera.setAttribute('aria-pressed','true');
  try {
    await tracker.start();
  } catch (error) {
    if (id !== session) return;
    stopCamera();
    const reason = {
      NotAllowedError:'未取得鏡頭權限',
      NotFoundError:'找不到鏡頭',
      NotReadableError:'鏡頭正由其他程式使用',
      NotSupportedError:'手勢需要 HTTPS 及支援的瀏覽器'
    }[error.name] || '手勢辨識載入失敗';
    notice(reason+(nature?'，可點選天氣後拖動畫面。':'，可用滑桿或在花朵上拖動。'));
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (gesture) stopCamera();
    soundOff();
  }
});

$('#guide').onclick = () => guide.showModal();
$('#dismiss').onclick = () => guide.close();
guide.onclick = e => {
  if (e.target !== guide) return;
  const box = guide.getBoundingClientRect();
  if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) guide.close();
};
const full = $('#fullscreen');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { notice('這個瀏覽器無法進入全螢幕。'); }
};
document.addEventListener('fullscreenchange', () => {
  icon(full, document.fullscreenElement ? 'shrink' : 'expand');
  full.title = document.fullscreenElement ? '離開全螢幕' : '全螢幕';
  full.setAttribute('aria-label',full.title);
});

// Only render artwork. Keep camera frames in the preview.
$('#download').onclick = async () => {
  if(nature) return saveArtwork(scene,'掌中天氣-'+stories[climate][0]);
  const flower = flowers[current], stage = Math.round(level*64)/64;
  if (!flower.atlas && !(stage === 1 && flower.macro)) return notice('花朵載入中，請稍後再試。');
  await document.fonts.ready;
  const card = document.createElement('canvas');
  card.width = 1440;
  card.height = 1800;
  const c = card.getContext('2d');
  const ink = '#423433', rose = '#a4435a';
  draw(c,flower,stage,86,205,1268);
  c.globalCompositeOperation = 'destination-over';
  c.fillStyle = '#fbf8f2';
  c.fillRect(0,0,1440,1800);
  c.globalCompositeOperation = 'source-over';

  c.strokeStyle = '#d1bfb7';
  c.lineWidth = 2;
  c.strokeRect(47,47,1346,1706);
  c.textAlign = 'center';
  c.fillStyle = rose;
  c.font = 'italic 64px Cormorant, serif';
  c.fillText('Fingertip Bloom',720,170);
  c.fillStyle = ink;
  c.font = '76px "Songti TC", "Songti SC", serif';
  c.fillText(flower.name,720,1570);
  c.font = 'italic 48px Cormorant, serif';
  c.fillText(flower.latin,720,1650);
  saveArtwork(card,'指尖花開-'+flower.name);
};
function saveArtwork(card,name) {
  card.toBlob(blob => {
    if (!blob) return notice('未能儲存圖片，請再試一次。');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name+'.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  });
};

function followLink(){
  const snow=location.hash==='#snow';
  const initial=snow?'snow':'sun';
  if(nature && (snow || location.hash==='#weather'))summon(initial);
  else switchView(snow || location.hash==='#weather',initial);
}
followLink();
window.addEventListener('hashchange',followLink);
window.addEventListener('pagehide',soundOff);
preload(flowers[0]);
for (const flower of flowers.slice(1)) preload(flower);
