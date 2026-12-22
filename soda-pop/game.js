(function(){
'use strict';
const $=id=>document.getElementById(id), api=window.xhs && window.xhs.miniTool;
const topics='#无糖可口可乐畅爽创作小会 #自在畅爽我选无糖 #年度存档小工具大赏';
const words=['加班','早八','开会','内耗','失眠'];
const faces=[
'<path d="M6 9l10 4m18-4-10 4M11 24q9-10 18 0"/><circle cx="12" cy="15" r="1.6"/><circle cx="28" cy="15" r="1.6"/>',
'<path d="M4 12q5 6 11 0m10 0q5 6 11 0M30 1h7l-7 6h7"/><ellipse cx="20" cy="22" rx="4" ry="5" fill="currentColor"/>',
'<path d="M5 11h11m8 0h11M12 23h16"/><circle cx="11" cy="14" r="1.2"/><circle cx="29" cy="14" r="1.2"/>',
'<path d="M12 12a2 2 0 1 0-3 2 4 4 0 1 0 6-5 6 6 0 1 0-9 8M30 12a2 2 0 1 0-3 2 4 4 0 1 0 6-5 6 6 0 1 0-9 8M12 25l4-4 4 4 4-4 4 4"/>',
'<circle cx="10" cy="11" r="6"/><circle cx="30" cy="11" r="6"/><path d="M10 11h.5M30 11h.5M16 24q4-3 8 0M6 20l5 1m23-1-5 1"/>'
];
let grid=[],points,moves,counts,charge,cans,busy,muted=false,audio,guide,notice,version=0,windowInfo,playing=true;
function layout(){
 let top=0,base=0;
 const v=$('viewport'),info=windowInfo;
 v.style.removeProperty('--top');v.style.removeProperty('--bottom');
 const style=getComputedStyle(v);
 top=parseFloat(style.paddingTop)||0;base=parseFloat(style.paddingBottom)||0;
 if(info){
  const menu=info.menuButtons||{},safe=info.safeArea||{};
  top=Math.max(top,safe.top||0);
  ['back','me','share','capsule'].forEach(k=>{const a=menu[k];if(a&&a.width&&a.height)top=Math.max(top,a.bottom||0)});
  if(safe.bottom)base=Math.max(base,info.windowHeight-safe.bottom);
 }
 [v,$('overlay')].forEach(el=>{el.style.setProperty('--top',top+'px');el.style.setProperty('--bottom',base+'px')});
 $('game').style.fontSize=Math.max(9,Math.min(20,(v.clientWidth-16)/23,(v.clientHeight-top-base-24)/43.3))+'px';
}
async function size(){
 layout();
 if(version>=9490&&api&&api.getWindowInfo)try{windowInfo=await api.getWindowInfo();layout()}catch(e){}
}
async function init(){
 let opts=window.xhs&&window.xhs.launchOptions;
 if((!opts||!opts.miniToolEnv)&&api&&api.getLaunchOptions)try{opts=await api.getLaunchOptions()}catch(e){}
 const env=(opts&&opts.miniToolEnv)||{};
 version=Math.floor((Number(env.buildVersion)||0)/1000);windowInfo=env.windowInfo;size();window.sodaRank.init(version);
}
window.addEventListener('resize',size);
function toast(s){
 clearTimeout(notice);$('toast').textContent=s;$('toast').hidden=false;
 notice=setTimeout(()=>{$('toast').hidden=true},1900);
}
function ping(big,n){
 if(muted)return;
 if(version>=9500&&api&&api.vibrateShort)try{api.vibrateShort({type:big?'heavy':'light'}).catch(()=>{})}catch(e){}
 try{
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 if(!audio)audio=new AC();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const t=audio.currentTime;
 for(let i=0;i<(big?10:Math.min(n,4));i++){
  const o=audio.createOscillator(),g=audio.createGain(),s=t+i*(big ? .048 : .035);
  o.type='sine';o.frequency.value=280+i*85;
  o.frequency.setValueAtTime(280+i*85,s);o.frequency.exponentialRampToValueAtTime(560+i*140,s+.085);
  g.gain.setValueAtTime(.09,s);g.gain.exponentialRampToValueAtTime(.0001,s+.13);
  o.connect(g);g.connect(audio.destination);o.start(s);o.stop(s+.15);
 }
 if(big){
  const b=audio.createBuffer(1,Math.floor(audio.sampleRate*.55),audio.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.pow(1-i/d.length,3)*.25;
  const src=audio.createBufferSource();src.buffer=b;src.connect(audio.destination);src.start();
 }
 }catch(e){}
}
function group(i){
 const found=[i];
 for(let p=0;p<found.length;p++){
  const a=found[p];
  [a-5,a+5,a%5?a-1:-1,a%5<4?a+1:-1].forEach(b=>{
   if(b>=0&&b<25&&grid[b]===grid[i]&&found.indexOf(b)<0)found.push(b);
  });
 }
 return found;
}
function biggest(){
 let best=[];for(let i=0;i<25;i++){const g=group(i);if(g.length>best.length)best=g}return best;
}
function light(){
 clearTimeout(guide);
 guide=setTimeout(()=>{
  if(playing&&!busy&&!document.hidden&&moves&&charge<20)biggest().forEach(i=>$('board').children[i].classList.add('hot'));
 },4500);
}
function meter(){
 $('points').textContent=points;$('moves').textContent=moves;
 $('charge').textContent=charge+' / 20';$('openCan').classList.toggle('ready',charge===20);
 $('openCan').querySelector('i').style.width=charge*5+'%';
 $('topCan').hidden=charge!==20;
 $('action').textContent=charge===20?'拉环清屏':'攒气泡';
 $('hint').textContent=charge===20?'轻点或上拉拉环，免费清屏':'点掉横竖相连的 2 个或更多相同方块';
}
function draw(falls){
 const frag=document.createDocumentFragment();
 if(biggest().length<2)grid[1]=grid[0];
 grid.forEach((k,i)=>{
  const btn=document.createElement('button');
  btn.className='tile t'+k;btn.style.left=(.4+i%5*20)+'%';btn.style.top=(.4+Math.floor(i/5)*20)+'%';
  if(falls[i]){btn.style.setProperty('--dy',(-104*falls[i])+'%');btn.classList.add('drop')}
  btn.innerHTML='<svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+faces[k]+'</svg>';
  const label=document.createElement('span');label.textContent=words[k];if(Array.from(words[k]).length>2)label.className='long';
  btn.appendChild(label);btn.addEventListener('click',()=>tap(i));frag.appendChild(btn);
 });
 $('board').textContent='';$('board').appendChild(frag);meter();light();
}
const rand=()=>Math.floor(Math.random()*5);
function refill(removed){
 const falls=[];
 for(let col=0;col<5;col++){
  let dest=20+col;
  for(let i=dest;i>=0;i-=5){
   if(removed.indexOf(i)!==-1)continue;
   grid[dest]=grid[i];falls[dest]=(dest-i)/5;dest-=5;
  }
  const height=Math.floor(dest/5)+1;
  for(;dest>=0;dest-=5){grid[dest]=rand();falls[dest]=height}
 }
 draw(falls);
}
function fx(i,msg,big){
 const r=$('board').children[i].getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 const box=$('effects'),spread=$('game').offsetWidth;
 for(let j=0;j<(big?66:10);j++){
  const el=document.createElement('i'),w=(.25+Math.random()*(big?1.7:.6))+'em';
  el.className='bubble';el.style.width=w;el.style.height=w;
  el.style.left=(big?innerWidth/2+(j%2?1:-1)*(.3+Math.random()*.28)*spread:x)+'px';el.style.top=(big?innerHeight+10:y)+'px';
  el.style.setProperty('--x',(Math.random()*160-80)+'px');el.style.setProperty('--y',-(big?innerHeight*(1+Math.random()):Math.random()*115+50)+'px');
  el.style.animationDelay=(big?Math.random()*.26:0)+'s';box.appendChild(el);setTimeout(()=>el.remove(),1150);
 }
 if(big){burst(false);return}
 const el=document.createElement('b');el.textContent=msg;el.style.left=Math.max(53,Math.min(innerWidth-53,x))+'px';el.style.top=(y-r.height*.72)+'px';box.appendChild(el);setTimeout(()=>el.remove(),810);
}
function tap(i){
 if(busy||!playing)return;
 if(charge===20){$('hint').textContent='点上方「开罐」，整屏一起消掉！';return}
 const ids=group(i),node=$('board').children[i];
 if(ids.length<2){
  node.classList.add('jiggle');setTimeout(()=>node.classList.remove('jiggle'),255);
  $('hint').textContent='这个落单了，试试发光的那一组';
  Array.from($('board').children).forEach(el=>el.classList.remove('hot'));
  biggest().forEach(j=>$('board').children[j].classList.add('hot'));return;
 }
 moves--;clear(ids,i,false);
}
function clear(ids,i,big){
 busy=true;clearTimeout(guide);const n=ids.length,delta=big?250:n*n*5;
 points+=delta;
 if(big){cans++;charge=0;$('game').classList.add('pop')}else charge=Math.min(20,charge+n);
 ids.forEach(j=>{counts[grid[j]]++;const el=$('board').children[j];el.classList.remove('drop','hot');el.classList.add('out')});
 meter();ping(big,n);fx(i,(big?'爽！ +':'+')+delta,big);
 if(big)$('hint').textContent='这一屏不爽，全没了！';
 setTimeout(()=>{
  $('game').classList.remove('pop');$('burst').hidden=true;$('burst').style.removeProperty('--lift');
  if(!moves&&charge<20){finish();return}
  refill(ids);busy=false;if(!moves)open();
 },big?1150:170);
}
function open(){
 if(!playing||busy)return;
 if(charge<20){$('hint').textContent='再消 '+(20-charge)+' 块，就能拉环清屏';return}
 clear(grid.map((_,i)=>i),12,true);
}
function start(){
 playing=true;busy=false;points=cans=charge=0;moves=15;counts=words.map(()=>0);
 $('overlay').hidden=$('result').hidden=$('rules').hidden=true;
 grid=Array.from({length:25},rand);
 if(biggest().length<4)grid[6]=grid[7]=grid[12]=grid[11];
 draw([]);
}
const canArt=document.querySelector('.hero .soda').cloneNode(true);
canArt.querySelector('#tab').id='closeTab';
$('canArt').appendChild(canArt);
function burst(drag){
 const panel=$('burst');
 panel.hidden=false;
 panel.classList.toggle('dragging',drag);
 $('burstTitle').textContent=drag?'拉环就绪':'开罐啦！';
 $('burstScore').textContent=drag?'':'+250';
 $('burstSub').textContent=drag?'继续上拉，松手清屏':'一口气清掉 25 个不爽';
}
const handle=$('openCan');
let pull=null;
function stopPull(){
 pull=null;handle.style.removeProperty('--pull');$('game').style.removeProperty('--angle');
 if($('burst').classList.contains('dragging'))$('burst').hidden=true;
}
if(window.PointerEvent){
 handle.addEventListener('pointerdown',e=>{
  if(!playing||busy||charge!==20||!e.isPrimary||e.button!==0)return;
  pull={y:e.clientY,id:e.pointerId,dist:0};
  if(handle.setPointerCapture)handle.setPointerCapture(e.pointerId);
 });
 handle.addEventListener('pointermove',e=>{
  if(!pull||pull.id!==e.pointerId)return;
  const dy=pull.dist=Math.max(0,pull.y-e.clientY);
  if(dy<4){$('burst').hidden=true;handle.style.removeProperty('--pull');$('game').style.removeProperty('--angle');return}
  burst(true);
  handle.style.setProperty('--pull',-Math.min(24,dy*.45)+'px');
  $('game').style.setProperty('--angle',-Math.min(55,dy)+'deg');
  if(dy>=28){$('burstTitle').textContent='松手开罐！';$('burstSub').textContent='清掉整屏，不扣步数'}
 });
 handle.addEventListener('pointerup',e=>{
  if(!pull||pull.id!==e.pointerId)return;
  const enough=pull.dist>=28;
  $('burst').style.setProperty('--lift',-Math.min(55,pull.dist)+'deg');
  stopPull();
  if(enough)open();
 });
 handle.addEventListener('pointercancel',stopPull);
 handle.addEventListener('lostpointercapture',stopPull);
}
handle.onclick=open;$('topCan').onclick=open;
$('rankOpen').onclick=()=>{
 if(!playing||busy)return;
 playing=false;clearTimeout(guide);
 window.sodaRank.show(false,()=>{playing=true;light()});
};
$('resultRank').onclick=()=>window.sodaRank.show(true,()=>{});
$('sound').onclick=()=>{
 muted=!muted;$('waves').setAttribute('d',muted?'M18 10l8 8m0-8-8 8':'M18 10q4 4 0 8m4-12q8 8 0 16');
 $('sound').setAttribute('aria-label',muted?'开启音效':'关闭音效');if(!muted)ping(false,2);
};
$('help').onclick=()=>{
 if(busy||!playing)return;playing=false;clearTimeout(guide);
 $('custom').value=words[2];$('overlay').hidden=$('rules').hidden=false;$('custom').dispatchEvent(new Event('input'));
};
function custom(){return $('custom').value.trim()||'开会'}
$('custom').oninput=()=>{$('resume').textContent=words[2]===custom()?'继续玩':'换词开局'};
$('resetWord').onclick=()=>{$('custom').value='开会';$('custom').oninput()};
function proceed(force){
 const value=custom();
 if(words.some((name,i)=>i!==2&&name===value)||!/^[\u3400-\u9fffA-Za-z0-9]{1,4}$/.test(value)){toast('换个不重复的词，限 1–4 个汉字、字母或数字');return}
 $('custom').blur();$('rules').hidden=$('overlay').hidden=true;
 if(force||value!==words[2]){words[2]=value;start()}else{playing=true;light()}
}
$('resume').onclick=()=>proceed(false);$('restart').onclick=()=>proceed(true);$('again').onclick=start;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopPull();clearTimeout(guide);if(audio&&audio.suspend)audio.suspend().catch(()=>{})}else{size();light()}
});
const total=()=>counts.reduce((a,b)=>a+b,0);
function finish(){
 playing=false;busy=false;window.sodaRank.record(points,cans,total());
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
 const c=canvas.getContext('2d');c.scale(3,3);
 const ink='#1d191a',paper='#fff6df',red='#ee272f';
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function write(t,x,y,sz,col,align,max){
  c.fillStyle=col;c.textAlign=align||'left';c.font='900 '+sz+'px "PingFang SC","Microsoft YaHei",sans-serif';c.fillText(t,x,y,max||310);
 }
 rect(0,0,360,480,red);
 for(let y=4;y<480;y+=7)for(let x=4;x<360;x+=7)rect(x,y,1.5,1.5,'#c62229');
 rect(19,20,329,446,ink);rect(14,14,329,446,paper);
 write('★  人生爽点消消乐',32,45,14,ink);write('2026',325,45,20,red,'right');
 rect(32,57,293,2,ink);
 write('本局消掉了',33,89,19,ink);
 write(String(total()),30,160,80,red,'left',157);write('个不爽！',322,157,32,ink,'right',134);
 rect(32,176,293,37,ink);write('爽点  '+points,45,201,17,paper);write('开罐  '+cans+' 次',310,201,17,paper,'right');
 const order=counts.map((_,i)=>i).sort((a,b)=>counts[b]-counts[a]);
 order.forEach((k,j)=>{
  const y=242+j*29;
  write(words[k],33,y,15,ink,'left',70);rect(110,y-11,155,10,'#e8dcca');rect(110,y-11,155*counts[k]/counts[order[0]],10,j===0?red:ink);
  write('× '+counts[k],323,y,15,ink,'right');
 });
 for(let x=31;x<324;x+=10)rect(x,378,6,1,ink);
 write('「'+words[order[0]]+'」先走，我还想再玩一局。',178,409,18,ink,'center',295);
 write('无糖可口可乐   ✦   自在畅爽我选无糖',178,441,13,red,'center');
 $('poster').classList.remove('zoom');
 $('poster').src=canvas.toDataURL('image/png');
 $('overlay').hidden=$('result').hidden=false;
 $('post').hidden=!(api&&api.postNote);
 if(!api||(!api.saveMediaToPhotosAlbum&&!api.saveImageToPhotosAlbum))$('save').textContent='查看大图';
}
let sending=false;
async function exportCard(post){
 if(sending)return;
 const data=$('poster').src;
 if(!post&&(!api||(!api.saveMediaToPhotosAlbum&&!api.saveImageToPhotosAlbum))){
  $('poster').classList.toggle('zoom');$('save').textContent=$('poster').classList.contains('zoom')?'缩小战报':'查看大图';return;
 }
 sending=true;
 try{
  let filePath=data;
  if(api.writeTempFile&&data.length>380000)filePath=(await api.writeTempFile({data})).filePath;
  if(post){
   await api.postNote({title:'把今年的不爽点掉了',content:'15 步消掉了 '+total()+' 个不爽，开罐 '+cans+' 次！你想先消掉什么？\n'+topics,pageType:'photo_publish',mediaInfo:{image_resources:[{url:filePath}]}});
  }else{
   if(api.saveMediaToPhotosAlbum){
    const res=await api.saveMediaToPhotosAlbum({items:[{type:'image',filePath}]});
    if(!res.results||!res.results[0]||res.results[0].errCode!==0)throw new Error('save');
   }else await api.saveImageToPhotosAlbum({filePath});
   toast('战报已保存至相册');
  }
 }catch(e){toast(post?'未完成发布，可以稍后再试':'未保存，请检查相册权限后重试')}finally{sending=false}
}
$('post').onclick=()=>exportCard(true);$('save').onclick=()=>exportCard(false);
layout();init();start();
})();
