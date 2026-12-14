import {build,clearPath,boundary,walls} from './world.js'
const $=s=>document.getElementById(s),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false})
const paths={
 map:'M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14M12 17v.15',
 full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',exit:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
 x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 center:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4M12 19v4M1 12h4m14 0h4M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 tag:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 16l5-5 5 5 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 cube:'m12 2 9.1 5.1v9.8L12 22l-9.1-5.1V7.1L12 2ZM3.3 7.4 12 12.3l8.7-4.9M12 12.3V22',
 walk:'M15.5 4a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 1 1 3.4 0M5 13l1.6-4L12 7l3.1 4.3 3.8.9M12 7l-1.4 7 4 2.7 1.6 5.3M10.6 14l-1.9 4.8L5 22',
 route:'M9 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM9 6h8a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8',
 play:'M7 4 20 12 7 20Z',pause:'M8 5v14m8-14v14',back:'m14 6-6 6 6 6',forward:'m10 6 6 6-6 6',
 mouse:'M19 9V15a7 7 0 1 1-14 0V9a7 7 0 1 1 14 0ZM12 7v4',
 drag:'m8 5-2 5a6 6 0 1 0 12 3V9a1.5 1.5 0 0 0-3 0V8a1.5 1.5 0 0 0-3 0V4a1.5 1.5 0 0 0-3 0v9L6 10q-2-1-3 1l4 7',
 move:'M3 12a9 6 0 1 0 3-4.6M3.5 4l2.5 3.5L2 9m10-5v10m-3-3 3 3 3-3',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2v20M5 5q7 7 0 14m14 0q-7-7 0-14',
 gate:'M3 21h18M5 21V6h14v15M3 6V3h18v3ZM9 21V11h6v10'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const ico=k=>'<i data-i="'+k+'">'+icon(k)+'</i>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const stops=[
 {k:'gate',title:'高士德校門',sub:'高士德大馬路 7 號',text:'從高士德大馬路出發，抬頭可以看到 H 座的玻璃外牆。沿校門通道往前走，便會來到兩個並排的籃球場。',eye:[-15,-44,pi,-.08],view:[-15.1,6.4,-40,3.05,.12,22],pic:3},
 {k:'H',title:'綜合大樓',sub:'圖書館、培正堂與科創空間',text:'站在球場望向 H 座，橫跨立面的玻璃窗是這座大樓的特色。樓內設有圖書館、培正堂、創新科教館和 AI 創藝坊。',pin:[-7,51.4,-30],eye:[-6,8,.055,-.61],view:[-7,25,-25,.21,.29,79],pic:4},
 {k:'field',title:'大操場',sub:'籃球場與升旗區',text:'兩片紅綠相間的籃球場位於校園中央。從這裡可以望見行政大樓的紅瓦頂、B 座的拱廊和 H 座的大片玻璃窗。',pin:[-8.8,.4,-2],eye:[-15,-9,-2.22,-.178],view:[-8,1,1,-.07,1.14,53],pic:1},
 {k:'E',title:'教學大樓',sub:'創校九十五周年紀念堂',text:'E 座沿賈伯樂提督街一側延伸，面向大操場。樓內除了課室，亦有物理實驗室、地理室和樂隊排練室等學習空間。',pin:[-33,25,5],eye:[-4,2,1.82,-.34],view:[-32,12,8,1.53,.44,49]},
 {k:'D',title:'小學教學樓',sub:'高小課室與實驗室',text:'沿 E 座走到球場另一端便來到 D 座。這裡有高小課室、生物及化學實驗室，與旁邊的 B 座一起圍出一片活動空間。',pin:[-35,25,43],eye:[-23.5,24,2.42,-.52],view:[-34,11,40,2.23,.77,50]},
 {k:'B',title:'幼稚園',sub:'創校一百一十五周年紀念大樓',text:'B 座面向操場的拱廊和高窗很容易辨認。這裡設有幼稚園課室、雨天操場和顧嘉煇體育館。',pin:[-.3,27,39],eye:[-5,9,-3.04,-.32],view:[-1,12,38,-2.83,.44,54],pic:1},
 {k:'A',title:'行政大樓',sub:'前盧廉若公館',text:'這幢薄荷綠色的兩層洋樓原為盧廉若公館，現為培正中學行政大樓。沿操場看過去，留意紅瓦屋頂、白色灰塑和深色木窗。',pin:[22.5,15.5,6.5],eye:[-6.4,-2,-1.86,-.19],view:[22,6,6,-1.49,.46,44],pic:0},
 {k:'C',title:'中學教學樓',sub:'中學課室與電腦室',text:'C 座在行政大樓另一邊，面向小操場，設有中學課室及電腦室。回望兩座建築之間，還可以找到連接它們的天橋。',pin:[53,25,-17],eye:[40,2,-.63,-.45],view:[52,11,-15,.16,.54,50]}
]
const photos=[['courtyard','行政大樓與大操場'],['field','操場旁的拱廊'],['blossom','花影下的校舍'],['entrance','H 座臨街外觀'],['arcade','從操場望向 H 座'],['history','昔日校園的噴水池']]
const symbol=k=>k==='gate'?ico('gate'):k==='field'?ico('ball'):k
function control(id,fn){$(id).addEventListener('click',fn)}
stops.forEach((p,i)=>{
 let b=document.createElement('button')
 b.innerHTML='<span class="locicon '+p.k+'">'+symbol(p.k)+'</span><span>'+p.title+'<small>'+p.sub+'</small></span>'
 b.onclick=()=>{toggleDrawer(false);if(mode==='tour'){pause();show(i)}else if(mode==='walk')enterWalk(i);else show(i)}
 $('placeList').append(b)
 if(!p.pin)return
 let pin=document.createElement('button')
 pin.className='pin';pin.dataset.key=p.k;pin.innerHTML='<b>'+symbol(p.k)+'</b><span>'+p.title+'</span>'
 pin.onclick=()=>show(i)
 pin.setAttribute('aria-label',nameOf(p));p.el=pin;$('pins').append(pin)
})
function nameOf(p){return p.k.length===1?p.k+' 座 · '+p.title:p.title}
let W,H,engine,mode='orbit',idx=-1,labels=true,cam,auto=0,transition,photo=0
const mobile=()=>W<=720,tiny=()=>H<530
const homeCam=()=>[10,14.6,6,.94,.776,224]
let dirty=true,rest=0,rendered=false,proj,go=null,walkPos=0,joystick=[0,0],keys=new Set(),pointers=new Map(),trav=0,lastTime=0
function redraw(){dirty=true;rest=performance.now()+135}
function animate(target,duration=830){
 go=null
 let from=cam.slice(),delta=target.map((v,i)=>v-from[i])
 delta[3]=Math.atan2(sin(delta[3]),cos(delta[3]))
 let lift=mode==='walk'||duration<600?0:Math.min(58,Math.max(0,Math.hypot(delta[0],delta[2])*.9+Math.abs(delta[3])*12-15))
 transition={from,delta,lift,start:performance.now(),duration:reduced.matches?0:duration}
 redraw()
}
function viewCam(v){
 let [x,y,z,a,b,d]=v
 
 let focal=Math.min(W*(mobile()?1.39:1.23),H*1.575)
 if(mode==='walk')focal=Math.min(Math.max(.62*W,Math.min(H*.62,W*.84)),H*.94)
 if(idx!==-1&&mode!=='walk'){
  focal=Math.min(W*.928,H*1.23)
  if(mobile()&&!tiny())focal=W*.90
 }
 let cx=W*.5,cy=H*.495
 if(idx!==-1&&mode!=='walk'){
  if(mobile()&&!tiny())cy=H*.374
  else cx=W*.5+Math.min(W*.18,tiny()?111:151)
 }
 const s=sin(a),c=cos(a),t=sin(b),r=cos(b)
 return {x:x+d*s*r,y:y+d*t,z:z+d*c*r,s,c,t,r,f:focal,cx,cy}
}
function project([x,y,z]){
 let p=proj
 x-=p.x;y-=p.y;z-=p.z
 let l=p.s*x+p.c*z,b=-p.r*l-p.t*y
 if(b<=.15)return [-1000,-1000]
 return [p.cx+(p.c*x-p.s*z)*p.f/b,p.cy+(p.t*l-p.r*y)*p.f/b]
}
function pinLayout(){
 if(mode!=='orbit'||!labels||idx!==-1)return
 const small=mobile(),safe=[]
 for(let i of [6,1,5,7,3,4,2]){
  let p=stops[i],el=p.el,[x,y]=project(p.pin)
  let stem=small?14:24
  if(p.k==='field')stem=small?13:17
  if(W<=560&&p.k==='D')stem=25
  let ww=el.offsetWidth||105,hh=el.offsetHeight||36
  let top=y-stem-hh
  let close=top<5||x-ww/2<4||x+ww/2>W-4||top+hh>H-22||
   (top<(small?65:92)&&(x< (small?205:300)||x>W-(small?174:300)))||
   (top>H-136&&Math.abs(x-W/2)<240)
  for(let [u,v,w,h] of safe){
   if(Math.abs(x-u)<(ww+w)/2+6&&top<v+h+5&&top+hh>v-5){
    if(v-hh-9>34&&top-v+hh<39){top=v-hh-9;stem=y-top-hh}
    else close=true
   }
  }
  el.style.visibility=close?'hidden':'visible'
  if(close)continue
  safe.push([x,top,ww,hh])
  el.style.left=Math.round(x)+'px';el.style.top=Math.round(y-stem)+'px';el.style.setProperty('--stem',Math.round(stem)+'px')
 }
}
function miniMap(){
 const g=$('radar').getContext('2d')
 g.setTransform(2.42,0,0,2.42,130,122);g.clearRect(-54,-51,144,120)
 g.fillStyle='#d2e6d0';g.beginPath()
 for(let [x,z] of boundary)g.lineTo(x,z)
 g.closePath();g.fill()
 g.fillStyle='#7fc4a2';g.fillRect(-23,-11,29,26)
 for(let [x,z,c,s,w,d] of walls){
  g.save();g.translate(x,z);g.rotate(Math.atan2(s,c));g.fillStyle='#97adbd';g.fillRect(-w,-d,2*w,2*d);g.restore()
 }
 g.fillStyle='#19385a';g.font='bold 11px sans-serif';g.textAlign='center'
 for(let p of stops)if(p.k.length===1)g.fillText(p.k,p.pin[0],p.pin[2]+3)
 g.translate(cam[0],cam[2]);g.rotate(-cam[3]);g.fillStyle='#1558d9';g.lineWidth=1.7;g.strokeStyle='#fff'
 g.beginPath();g.moveTo(0,-10);g.lineTo(6,5);g.lineTo(0,3);g.lineTo(-6,5);g.closePath();g.fill();g.stroke()
}
function render(fine){
 proj=viewCam(cam)
 const p=proj
 const ratio=fine?Math.min(2.4,Math.sqrt(4050000/(W*H))):Math.min(1.08,Math.sqrt(502000/(W*H)))
 const w=Math.max(2,Math.round(W*ratio)),h=Math.max(2,Math.round(H*ratio))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 engine.draw(w,h,p.f*ratio,p.cx*ratio,p.cy*ratio,p.x,p.y,p.z,p.s,p.c,p.t,p.r,fine?1:0)
 ctx.putImageData(new ImageData(new Uint8ClampedArray(engine.memory.buffer,engine.image(),w*h*4),w,h),0,0)
 $('needle').setAttribute('transform','rotate('+((cam[3]-.75747)*180/pi)+')')
 if(mode==='walk')miniMap();else pinLayout()
 if(!rendered){rendered=true;$('loader').hidden=true}
}
function toggleDrawer(show){
 $('drawer').hidden=!show;$('places').setAttribute('aria-expanded',show)
 if(show){pause();if(W<790)$('detail').hidden=true}
 else if(idx!==-1)$('detail').hidden=false
}
function hint(){
 let touch=mobile()||navigator.maxTouchPoints>0
 $('hint').innerHTML=mode==='tour'||idx!==-1?'':mode==='walk'?ico('walk')+(touch?'搖桿移動':'WASD 移動')+'<em></em>拖動環視':ico('move')+'拖動旋轉<em></em>'+ico(touch?'drag':'mouse')+(touch?'雙指縮放':'滾輪縮放')
}
function changeMode(m){
 mode=m;pause();idx=-1;toggleDrawer(false)
 $('detail').hidden=true
 $('app').className=m==='walk'?'walking':m==='tour'?'touring':''
 for(let k of ['orbit','walk','tour'])$(k).setAttribute('aria-pressed',k===mode)
 $('walkMap').hidden=$('stick').hidden=m!=='walk'
 keys.clear();joystick=[0,0];go=null;transition=null;hint();redraw()
}
function overview(instant=false){
 let fromWalk=mode==='walk'
 changeMode('orbit')
 if(instant||fromWalk)cam=homeCam()
 else animate(homeCam())
}
function enterWalk(i){
 changeMode('walk')
 walkPos=i;let [x,z,a,b]=stops[i].eye;cam=[x,1.75,z,a,b,0]
 redraw()
}
function show(i){
 if(mode==='walk')return enterWalk(i)
 toggleDrawer(false)
 idx=i;let item=stops[idx],tour=mode==='tour'
 $('app').className=tour?'touring':'focused'
 $('detail').hidden=false
 $('zone').textContent=tour?'第 '+(i+1)+' 站，共 '+stops.length+' 站':item.sub
 $('placeName').textContent=nameOf(item)
 $('desc').textContent=item.text
 $('actions').hidden=tour;$('tourButtons').hidden=!tour
 $('prev').disabled=!i;$('next').textContent=i===stops.length-1?'完成導覽':'下一站'
 $('seePhoto').hidden=item.pic===undefined
 document.querySelector('.progress div').style.width=((idx+1)*100/stops.length)+'%'
 hint();animate(item.view)
}
function pause(){
 clearInterval(auto);auto=0;$('auto').innerHTML=ico('play');$('auto').setAttribute('aria-label','自動導覽');$('auto').title='自動導覽'
}
function play(){
 if(auto)return pause()
 if(idx===stops.length-1)show(0)
 $('auto').innerHTML=ico('pause');$('auto').title='暫停導覽';$('auto').setAttribute('aria-label','暫停導覽')
 auto=setInterval(()=>{if(idx<stops.length-1)show(idx+1);if(idx===stops.length-1)pause()},8500)
}
function zoom(factor){
 if(mode==='walk')return
 const next=cam.slice()
 const d=transition?.zoom?transition.to:cam[5]
 next[5]=clamp(d*factor,19,388)
 animate(next,230);transition.zoom=true;transition.to=next[5]
}
function photoAt(i){
 photo=(i+photos.length)%photos.length
 let [file,name]=photos[photo]
 $('bigPhoto').src=file+'.jpg';$('bigPhoto').alt=name
 $('photoTitle').textContent=name
 $('picCount').textContent=(photo+1)+' / '+photos.length
 $('byline').textContent=photo===3||photo===4?'新域城市規劃暨工程顧問有限公司':'澳門培正中學'
}
function openGallery(i){pause();photoAt(i);$('gallery').showModal()}
control('home',()=>overview())
control('orbit',()=>overview())
control('walk',()=>enterWalk(idx<0?2:idx))
control('tour',()=>{if(mode==='walk')cam=homeCam();changeMode('tour');show(0)})
control('places',()=>toggleDrawer($('drawer').hidden))
control('goWalk',()=>enterWalk(idx))
control('prev',()=>{pause();if(idx>0)show(idx-1)})
control('next',()=>{pause();if(idx===stops.length-1)overview();else show(idx+1)})
control('closeDetail',()=>overview())
control('auto',play)
control('center',()=>{if(mode==='walk')enterWalk(walkPos);else if(mode==='tour')show(idx);else overview()})
control('compass',()=>{let next=cam.slice();next[3]=.75747;animate(next,520)})
control('plus',()=>zoom(.79));control('minus',()=>zoom(1.255))
control('labels',()=>{
 labels=!labels;$('pins').hidden=!labels;$('labels').setAttribute('aria-pressed',labels)
 $('labels').title=labels?'隱藏地標':'顯示地標';$('labels').setAttribute('aria-label',$('labels').title)
 redraw()
})
control('help',()=>{pause();toggleDrawer(false);$('instructions').showModal()})
control('credits',()=>{pause();$('about').showModal()})
control('moreInfo',()=>{$('instructions').close();$('about').showModal()})
control('seePhoto',()=>openGallery(stops[idx].pic))
control('album',()=>openGallery(0))
control('backPic',()=>photoAt(photo-1));control('nextPic',()=>photoAt(photo+1))
for(let b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.dataset.close==='drawer'?toggleDrawer(false):$(b.dataset.close).close()
for(let d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})
if(!document.fullscreenEnabled)$('full').hidden=true
control('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}})
document.addEventListener('fullscreenchange',()=>{let active=!!document.fullscreenElement;$('full').innerHTML=ico(active?'exit':'full');$('full').title=active?'退出全螢幕':'全螢幕';$('full').setAttribute('aria-label',$('full').title)})
// Drag, pinch, keyboard and touch controls
function pan(dx,dy){
 let k=cam[5]/proj.f,co=cos(cam[3]),si=sin(cam[3])
 cam[0]=clamp(cam[0]-k*(dx*co+dy*si),-55,82)
 cam[2]=clamp(cam[2]-k*(dy*co-dx*si),-45,58)
}
function rotate(dx,dy){
 if(mode==='walk'){
  cam[3]+=dx*.0048;cam[4]=clamp(cam[4]+dy*.0048,-1.25,1.18)
 }else{
  cam[3]-=dx*.006;cam[4]=clamp(cam[4]+dy*.005,.13,1.53)
 }
}
canvas.addEventListener('pointerdown',e=>{
 canvas.focus({preventScroll:true});toggleDrawer(false)
 if(auto)pause();transition=null;go=null
 canvas.setPointerCapture(e.pointerId)
 if(!pointers.size)trav=0
 pointers.set(e.pointerId,[e.clientX,e.clientY])
})
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return
 const old=pointers.get(e.pointerId),to=[e.clientX,e.clientY],dx=to[0]-old[0],dy=to[1]-old[1]
 trav+=Math.abs(dx)+Math.abs(dy)
 pointers.set(e.pointerId,to)
 if(pointers.size>=2&&mode!=='walk'){
  const other=[...pointers.values()].find(p=>p!==to)
  const dist=p=>Math.max(6,Math.hypot(p[0]-other[0],p[1]-other[1]))
  cam[5]=clamp(cam[5]*dist(old)/dist(to),19,388);pan(dx/2,dy/2)
 }else if((e.shiftKey||e.buttons===2)&&mode!=='walk')pan(dx,dy)
 else rotate(dx,dy)
 redraw()
})
function release(e){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(trav<6&&!pointers.size&&e.type==='pointerup'&&mode==='walk'){
  let p=proj,rx=(e.clientX-p.cx)/p.f,ry=(e.clientY-p.cy)/p.f,dl=p.t*ry-p.r
  let t=p.y/(p.r*ry+p.t)
  if(t>.2)go=[p.x+(p.c*rx+p.s*dl)*t,p.z+(p.c*dl-p.s*rx)*t]
 }
 redraw()
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release)
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.044:.0012),-.42,.42)))},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()
const stick=$('stick')
function moveStick(e){
 let r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width*.5,y=e.clientY-r.y-r.height*.5
 let s=Math.max(r.width*.3,Math.hypot(x,y))
 joystick=[x/s,-y/s];go=null
 $('knob').style.transform='translate('+joystick[0]*r.width*.28+'px,'+(-joystick[1]*r.width*.28)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
stick.onlostpointercapture=()=>{joystick=[0,0];$('knob').style.transform='none'}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(document.querySelector('dialog[open]')){
  if($('gallery').open&&['arrowleft','arrowright'].includes(k))photoAt(photo+(k==='arrowleft'?-1:1))
  return
 }
 if(k==='escape'){if(!$('drawer').hidden)toggleDrawer(false);else overview();return}
 if(mode==='tour'&&['arrowleft','arrowright'].includes(k)){pause();show(clamp(idx+(k==='arrowright'?1:-1),0,stops.length-1));return}
 if(k==='+'||k==='=')zoom(.84);if(k==='-')zoom(1.2)
 if(['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();keys.add(k);go=transition=null
 }
})
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.onblur=()=>{keys.clear();go=null;joystick=[0,0];pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function update(dt){
 if(!keys.size&&!go&&!joystick[0]&&!joystick[1])return
 let f=(keys.has('w')||keys.has('arrowup'))-(keys.has('s')||keys.has('arrowdown'))+joystick[1],r=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft'))+joystick[0]
 if(mode!=='walk'){rotate(-r*dt*230,dt*f*178);redraw();return}
 let dx=cos(cam[3])*r-sin(cam[3])*f,dz=-sin(cam[3])*r-cos(cam[3])*f
 if(go){dx=go[0]-cam[0];dz=go[1]-cam[2];if(Math.hypot(dx,dz)<.22){go=null;return}}
 let norm=Math.hypot(dx,dz)
 let scale=Math.min(norm,5.9*dt)/Math.max(go ? .01 : 1,norm)
 let x=cam[0]+scale*dx,z=cam[2]+scale*dz
 let moved=false
 if(clearPath(x,cam[2])){cam[0]=x;moved=true}
 else if(go){go=null;return}
 if(clearPath(cam[0],z)){cam[2]=z;moved=true}
 else if(go)go=null
 if(moved)redraw()
}
function tick(t){
 let dt=clamp((t-lastTime)*.001,0,.068);lastTime=t
 if(transition){
  let {start,from,delta,duration}=transition
  let k=duration?clamp((t-start)/duration,0,1):1
  let ease=k*k*(3-2*k)
  cam=from.map((v,i)=>v+ease*delta[i])
  cam[1]+=transition.lift*Math.sin(ease*pi)
  if(k===1)transition=null
  redraw()
 }
 update(dt)
 if(dirty){render(!rendered);dirty=false}
 else if(rest&&t>rest&&!transition&&!pointers.size){rest=0;render(true)}
 requestAnimationFrame(tick)
}
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight
 hint();redraw()
}
window.addEventListener('resize',resize)
async function start(){
 resize();cam=homeCam()
 const buf=await (await fetch('scene.wasm')).arrayBuffer()
 engine=(await WebAssembly.instantiate(buf)).instance.exports
 build(engine)
 rest=0;requestAnimationFrame(tick)
}
start().catch(err=>{
 $('loader').innerHTML='<p>無法載入立體地圖，請重新整理頁面。</p><button id="retry" class="secondary">重新載入</button><button class="secondary" id="alternate">先看校園相簿</button>'
 control('retry',()=>location.reload());control('alternate',()=>openGallery(0));console.error(err)
})
