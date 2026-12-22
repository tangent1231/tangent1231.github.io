(function () {
'use strict';
var $=function(id){return document.getElementById(id);};
var preview=$('preview'), sample=new Image(), source=null, filtered=null;
var cameras={
 classic:{src:'camera.webp',screen:[171,218,924,647]},
 silver:{src:'silver.webp',screen:[177,304,867,548]},
 champagne:{src:'champagne.webp',screen:[158,225,932,628]},
 waist:{src:'waist.webp',screen:[234,366,786,576]},
 slr:{src:'slr.webp',screen:[205,398,591,445]},
 ccd:{src:'ccd.webp',screen:[155,195,712,494]},
 ricoh:{src:'ricoh.webp',screen:[119,259,703,466]},
 flipup:{src:'flipup.webp',screen:[274,41,565,369]},
 flipout:{src:'flipout.webp',screen:[56,188,467,303]},
 instant:{src:'instant.webp',screen:[250,270,462,574],nativePortrait:true}
};
Object.keys(cameras).forEach(function(key){cameras[key].image=new Image();});
var backgroundImages={},backgroundSeq=0,backgroundPending=false;
var state={frame:'classic',orientation:'landscape',ratio:.75,bg:'#f5f2eb',background:'solid',bgFade:0,sceneLight:75,lightDirection:'auto',size:84,preset:'original',strength:75,zoom:1,exposure:0,warmth:0,grain:0,contrast:0,saturation:0,highlights:0,shadows:0,tint:0,vignette:0,x:0,y:0,caption:false,text:'',info:true,brand:'oneframe',model:'',iso:'',shutter:'',aperture:'',focal:''};
var brandLogos={leica:{name:'Leica',width:.072},fujifilm:{name:'FUJIFILM',width:.16},ricoh:{name:'RICOH',width:.14},sony:{name:'SONY',width:.14},canon:{name:'Canon',width:.14},nikon:{name:'Nikon',width:.072},hasselblad:{name:'HASSELBLAD',width:.18}};
Object.keys(brandLogos).forEach(function(key){var logo=brandLogos[key];logo.image=new Image();logo.image.onload=function(){schedule(false);};logo.image.onerror=function(){toast(logo.name+' 标识未能加载，将显示品牌文字');};logo.image.src='./assets/'+key+'.svg';});
['sony','hasselblad','fujifilm'].forEach(function(key){var mark=brandLogos[key];mark.darkImage=new Image();mark.darkImage.onload=function(){schedule(false);};mark.darkImage.onerror=function(){mark.darkImage=null;schedule(false);};mark.darkImage.src='./assets/'+key+'-dark.svg';});
function detectPhotoBrand(meta){var name=((meta.make||'')+' '+(meta.model||'')).toLowerCase();if(/pentax/.test(name))return 'none';var keys=Object.keys(brandLogos);for(var i=0;i<keys.length;i++){if(name.indexOf(keys[i])>=0)return keys[i];}return 'none';}

var metadataOrigins={};
var presets=[{id:'original',name:'原图',css:'none'},{id:'warm',name:'暖胶片',css:'sepia(.25) saturate(.85)'},{id:'airy',name:'日系晴天',css:'brightness(1.13) saturate(.72)'},{id:'cool',name:'海盐冷调',css:'saturate(.7) hue-rotate(12deg)'},{id:'retro',name:'旧日时光',css:'sepia(.4) contrast(.85)'},{id:'mono',name:'黑白纪事',css:'grayscale(1)'},{id:'forest',name:'森系清透',css:'saturate(.85) hue-rotate(5deg)'},{id:'sea',name:'夏日海蓝',css:'saturate(1.12) brightness(1.06)'},{id:'coffee',name:'咖啡暖棕',css:'sepia(.4) contrast(.95)'},{id:'cream',name:'奶油柔光',css:'contrast(.8) brightness(1.15)'},{id:'cinema',name:'电影青橙',css:'contrast(1.1) saturate(.9)'},{id:'flash',name:'CCD直闪',css:'contrast(1.12) brightness(1.12)'}];
var comparing=false,scheduled=false,needsFilter=true,ready=false,photoBox=null,drag=null,toastTimer,uploadSeq=0,lastFocus;
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){$('toast').hidden=true;},3500);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function rounded(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function rebuildFilter(){
 if(!source)return;filtered=document.createElement('canvas');filtered.width=source.width;filtered.height=source.height;
 var c=filtered.getContext('2d');c.drawImage(source,0,0);var pixels=c.getImageData(0,0,filtered.width,filtered.height);window.OneFrameColor.apply(pixels,state);c.putImageData(pixels,0,0);needsFilter=false;
}
function drawPhoto(c,img,box){
 var fit=Math.max(box.w/img.width,box.h/img.height)*state.zoom,dw=img.width*fit,dh=img.height*fit;
 var ox=clamp(state.x,-1,1)*(dw-box.w)/2,oy=clamp(state.y,-1,1)*(dh-box.h)/2;
 c.save();rounded(c,box.x,box.y,box.w,box.h,box.r||2);c.clip();c.drawImage(img,box.x+(box.w-dw)/2+ox,box.y+(box.h-dh)/2+oy,dw,dh);
 if(state.frame!=='print'){var light=c.createLinearGradient(box.x,box.y,box.x+box.w*.7,box.y+box.h);light.addColorStop(0,'rgba(255,255,255,.055)');light.addColorStop(.5,'rgba(255,255,255,0)');light.addColorStop(1,'rgba(0,0,0,.06)');c.fillStyle=light;c.fillRect(box.x,box.y,box.w,box.h);}c.restore();
}
function drawBackground(c,w,h){
 c.fillStyle=state.bg;c.fillRect(0,0,w,h);
 var img=backgroundImages[state.background];
 if(state.background==='solid'||!img)return;
 var scale=Math.max(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;
 c.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
 if(state.bgFade){c.fillStyle='rgba(255,255,255,'+(state.bgFade/100)+')';c.fillRect(0,0,w,h);}
}
function setBackground(key){
 state.background=key;
 document.querySelectorAll('[data-background]').forEach(function(b){var on=b.dataset.background===key;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on?'true':'false');});
 schedule(false);
}
function backgroundBusy(busy){backgroundPending=busy;$('export').disabled=busy;}
function chooseBackground(key){
 var seq=++backgroundSeq;
 if(key==='solid'||backgroundImages[key]){backgroundBusy(false);setBackground(key);return;}
 if(key==='custom')return;
 backgroundBusy(true);var img=new Image();
 img.onload=function(){backgroundImages[key]=img;if(seq!==backgroundSeq)return;backgroundBusy(false);setBackground(key);};
 img.onerror=function(){if(seq!==backgroundSeq)return;backgroundBusy(false);toast('背景未能加载，请再试一次');};
 img.src='./assets/bg-'+key+'.webp';
}

// Cache one camera+lighting layer. Dragging the screen photo does not rebuild shadows.
var cameraSceneCache=null;
function sceneLighting(){
 var profiles={
  wood:{direction:1,dx:.036,dy:.047,blur:.025,cast:.45,ambient:.25,contact:.62,tint:'151,97,47',warm:.075,shade:.22,shine:.14},
  linen:{direction:1,dx:.017,dy:.024,blur:.043,cast:.31,ambient:.27,contact:.54,tint:'178,164,141',warm:.035,shade:.11,shine:.07},
  window:{direction:-1,dx:.044,dy:.058,blur:.019,cast:.51,ambient:.20,contact:.64,tint:'181,131,69',warm:.06,shade:.28,shine:.19},
  custom:{direction:1,dx:.026,dy:.035,blur:.035,cast:.35,ambient:.23,contact:.53,tint:'167,152,127',warm:.025,shade:.16,shine:.10},
  forest:{direction:1,dx:.025,dy:.032,blur:.028,cast:.37,ambient:.23,contact:.58,tint:'123,145,83',warm:.035,shade:.15,shine:.1},
  sea:{direction:-1,dx:.026,dy:.035,blur:.024,cast:.32,ambient:.22,contact:.55,tint:'127,165,172',warm:.025,shade:.18,shine:.13},
  desk:{direction:1,dx:.033,dy:.041,blur:.026,cast:.44,ambient:.25,contact:.62,tint:'148,96,49',warm:.065,shade:.21,shine:.14},
  notebook:{direction:1,dx:.018,dy:.025,blur:.032,cast:.3,ambient:.24,contact:.53,tint:'172,159,130',warm:.03,shade:.12,shine:.08},
  solid:{direction:1,dx:.013,dy:.018,blur:.038,cast:.14,ambient:.14,contact:.3,tint:'160,154,139',warm:0,shade:0,shine:0}
 };
 var p=profiles[state.background]||profiles.custom,copy={};Object.keys(p).forEach(function(key){copy[key]=p[key];});
 if(state.lightDirection!=='auto')copy.direction=state.lightDirection==='left'?1:-1;
 return copy;
}
function drawCameraInScene(c,camera,vertical,x,y,width,height){
 var key=[state.frame,vertical,state.background,state.sceneLight,state.lightDirection].join('|');
 if(!cameraSceneCache||cameraSceneCache.key!==key){
  var ow=vertical?camera.naturalHeight:camera.naturalWidth,oh=vertical?camera.naturalWidth:camera.naturalHeight;
  var scale=Math.min(1,1400/Math.max(ow,oh)),cw=Math.round(ow*scale),ch=Math.round(oh*scale);
  var body=document.createElement('canvas');body.width=cw;body.height=ch;var b=body.getContext('2d');
  if(vertical){b.translate(0,ch);b.rotate(-Math.PI/2);b.drawImage(camera,0,0,ch,cw);b.setTransform(1,0,0,1,0,0);}else b.drawImage(camera,0,0,cw,ch);
  var light=sceneLighting(),power=state.sceneLight/100,sourceX=light.direction>0?0:cw;
  // source-atop preserves the alpha silhouette; only the camera body receives ambient colour.
  b.globalCompositeOperation='source-atop';
  if(power>0){
   b.fillStyle='rgba('+light.tint+','+(light.warm*power)+')';b.fillRect(0,0,cw,ch);
   var shade=b.createLinearGradient(sourceX,0,cw-sourceX,ch);
   shade.addColorStop(0,'rgba(22,18,14,0)');shade.addColorStop(.35,'rgba(22,18,14,'+(light.shade*.12*power)+')');shade.addColorStop(1,'rgba(22,18,14,'+(light.shade*power)+')');b.fillStyle=shade;b.fillRect(0,0,cw,ch);
   var shine=b.createRadialGradient(sourceX,ch*.05,0,sourceX,ch*.05,Math.max(cw,ch)*.9);
   shine.addColorStop(0,'rgba(255,242,216,'+(light.shine*power)+')');shine.addColorStop(.7,'rgba(255,242,216,'+(light.shine*.15*power)+')');shine.addColorStop(1,'rgba(255,242,216,0)');b.fillStyle=shine;b.fillRect(0,0,cw,ch);
  }
  b.globalCompositeOperation='source-over';
  var padding=Math.ceil(cw*.23),layer=document.createElement('canvas');layer.width=cw+padding*2;layer.height=ch+padding*2;var s=layer.getContext('2d');
  function shadow(alpha,blur,dx,dy){s.save();s.shadowColor='rgba(30,24,17,'+(alpha*power)+')';s.shadowBlur=cw*blur;s.shadowOffsetX=cw*dx;s.shadowOffsetY=cw*dy;s.drawImage(body,padding,padding);s.restore();}
  if(power>0){
   shadow(light.ambient,.055,light.direction*.006,.015);
   shadow(light.cast,light.blur,light.dx*light.direction,light.dy);
   shadow(light.contact,.006,light.direction*.0025,.005);
  }
  s.drawImage(body,padding,padding);
  // Replacing the cache releases the previous large canvas rather than keeping every variant.
  if(cameraSceneCache){cameraSceneCache.layer.width=1;cameraSceneCache.layer.height=1;}
  cameraSceneCache={key:key,layer:layer,width:cw,height:ch,pad:padding};body.width=1;body.height=1;
 }
 var cache=cameraSceneCache,unit=width/cache.width;
 c.drawImage(cache.layer,x-cache.pad*unit,y-cache.pad*unit,cache.layer.width*unit,cache.layer.height*unit);
}

function render(target,original){
 if(!ready)return;var c=target.getContext('2d'),w=target.width,h=target.height;c.clearRect(0,0,w,h);drawBackground(c,w,h);
 var info=photoInfoLayout(w,h),contentH=h-info.height;var bw=w*state.size/100,bh,px,py,box,cy=contentH*(state.caption ? .46 : .49);
 if(state.frame==='print'){bw=w*(state.size-8)/100;bh=Math.min(bw*.8,contentH*.74);px=(w-bw)/2;py=cy-bh/2;box={x:px,y:py,w:bw,h:bh,r:0};}
 else {
 var item=cameras[state.frame],camera=item.image;
 if(!camera.complete||!camera.naturalWidth)return;
 var vertical=(state.orientation==='portrait')!==!!item.nativePortrait,nw=camera.naturalWidth,nh=camera.naturalHeight;
 var iw=vertical?nh:nw,ih=vertical?nw:nh,screen=item.screen;
 bh=bw*ih/iw;if(bh>contentH*.77){bh=contentH*.77;bw=bh*iw/ih;}px=(w-bw)/2;py=cy-bh/2;var sc=bw/iw;
 drawCameraInScene(c,camera,vertical,px,py,bw,bh);
 box=vertical?{x:px+screen[1]*sc,y:py+(nw-screen[0]-screen[2])*sc,w:screen[3]*sc,h:screen[2]*sc,r:4*sc}:{x:px+screen[0]*sc,y:py+screen[1]*sc,w:screen[2]*sc,h:screen[3]*sc,r:4*sc};
 }
 drawPhoto(c,original?source:filtered,box);
 if(state.caption&&state.text){c.fillStyle=isDarkBackground()?'#dde0d9':'#827e74';c.font=(w*.028)+'px sans-serif';c.textAlign='center';var textY=Math.min(contentH*.88,py+bh+w*.085);if(state.background!=='solid'){var tw=Math.min(c.measureText(state.text).width,w*.8)+w*.035;c.fillStyle='rgba(250,248,242,.88)';rounded(c,(w-tw)/2,textY-w*.034,tw,w*.05,w*.008);c.fill();c.fillStyle='#55594e';}c.fillText(state.text,w/2,textY,w*.8);}
 if(info.height)drawPhotoInfo(c,w,h,info);
 if(target===preview)photoBox=box;
}

function fitText(c,text,x,y,maxWidth,size,weight){
 c.font=(weight||'400')+' '+size+'px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
 var shown=text;if(c.measureText(shown).width>maxWidth){while(shown.length&&c.measureText(shown+'…').width>maxWidth)shown=shown.slice(0,-1);shown+='…';}c.fillText(shown,x,y);
}
function isDarkBackground(){var color=state.bg.slice(1);return .299*parseInt(color.slice(0,2),16)+.587*parseInt(color.slice(2,4),16)+.114*parseInt(color.slice(4,6),16)<128;}
function photoInfoLayout(w,h){
 var model=state.model.trim(),header=state.brand!=='none'||!!model;
 var items=[['iso','ISO ',''],['shutter','','s'],['aperture','f/',''],['focal','','mm']].map(function(item){var value=window.OneFrameMetadata.normalize(item[0],state[item[0]]);return value?item[1]+value+item[2]:'';}).filter(function(value){return !!value;});
 return {model:model,header:header,items:items,height:!state.info||(!header&&!items.length)?0:w*(header&&items.length?(h<w?.16:.20):.125)};
}
function drawPhotoInfo(c,w,h,info){
 var wide=h<w,band=info.height,y=h-band,pad=w*.055,dark=state.background==='solid'&&isDarkBackground(),text=dark?'#f2f1e9':'#30312e';
 c.save();c.fillStyle=state.background==='solid'?state.bg:'#faf9f5';c.fillRect(0,y,w,band);
 c.strokeStyle=dark?'rgba(255,255,255,.18)':'rgba(80,75,65,.18)';c.lineWidth=w*.001;c.beginPath();c.moveTo(pad,y);c.lineTo(w-pad,y);c.stroke();
 var x=pad,mid=y+w*.065,logoSize=w*.058;
 if(state.brand!=='none'){
  var mark=brandLogos[state.brand],markWidth=mark?w*mark.width:logoSize;
  var logoImage=mark&&(dark&&['sony','hasselblad','fujifilm'].indexOf(state.brand)>=0?mark.darkImage:mark.image);
  if(logoImage&&logoImage.complete&&logoImage.naturalWidth){var scale=Math.min(markWidth/logoImage.naturalWidth,logoSize/logoImage.naturalHeight),mw=logoImage.naturalWidth*scale,mh=logoImage.naturalHeight*scale;c.drawImage(logoImage,pad+(markWidth-mw)/2,mid-mh/2,mw,mh);}
  else if(state.brand==='oneframe'){c.strokeStyle=text;c.lineWidth=w*.003;var top=mid-logoSize/2,arm=logoSize*.3;c.beginPath();[[pad,top,1,1],[pad+logoSize,top,-1,1],[pad,top+logoSize,1,-1],[pad+logoSize,top+logoSize,-1,-1]].forEach(function(q){c.moveTo(q[0]+q[2]*arm,q[1]);c.lineTo(q[0],q[1]);c.lineTo(q[0],q[1]+q[3]*arm);});c.stroke();c.strokeRect(pad+logoSize*.33,mid-logoSize*.17,logoSize*.34,logoSize*.34);}
  else if(mark){c.fillStyle=text;c.font='600 '+w*.025+'px Arial';c.textBaseline='middle';c.fillText(mark.name,pad,mid,markWidth);}
  x+=markWidth+w*.035;
 }
 c.fillStyle=text;c.textAlign='left';c.textBaseline='middle';if(info.model)fitText(c,info.model,x,mid,(w-pad)-x,w*.033,'600');
 var items=info.items,column=(w-pad*2)/Math.max(1,items.length);
 items.forEach(function(value,i){c.fillStyle=text;c.font='500 '+(w*.033)+'px "SFMono-Regular",Consolas,"Liberation Mono",monospace';c.fillText(value,pad+column*i,info.header?y+w*(wide?.125:.144):mid,column-w*.016);});
 c.restore();
}
var photoKeys=['model','iso','shutter','aperture','focal'];
function updateMetadataStatus(){
 var summary=window.OneFrameMetadata.summary(metadataOrigins);$('metadata-status').textContent=['iso','shutter','aperture','focal'].every(function(key){return !state[key].trim();})?'参数留空 · 不显示数值':summary.editor;
 document.querySelectorAll('[data-origin-for]').forEach(function(el){var source=metadataOrigins[el.dataset.originFor];el.textContent=source==='example'?'示例':source==='exif'?'原图':source==='manual'?'已改':'';});
}
function applyPhotoMetadata(meta){
 var resolved=window.OneFrameMetadata.resolve(meta);metadataOrigins=resolved.origins;
 photoKeys.forEach(function(key){state[key]=resolved.values[key];$('photo-'+key).value=state[key];});
 state.brand=detectPhotoBrand(meta);var selectedBrand=document.querySelector('[data-brand="'+state.brand+'"]');activate($('brand-options'),selectedBrand);$('brand-options').scrollLeft=Math.max(0,selectedBrand.offsetLeft-$('brand-options').offsetLeft-8);
 updateMetadataStatus();schedule(false);
}
var initialMetadata=window.OneFrameMetadata.resolve({});metadataOrigins=initialMetadata.origins;photoKeys.forEach(function(key){state[key]=initialMetadata.values[key];$('photo-'+key).value=state[key];});updateMetadataStatus();
$('clear-params').addEventListener('click',function(){['iso','shutter','aperture','focal'].forEach(function(key){state[key]='';$('photo-'+key).value='';metadataOrigins[key]='empty';});updateMetadataStatus();schedule(false);toast('数值已清空，品牌和型号保留');});
$('info-on').addEventListener('change',function(){state.info=this.checked;schedule(false);});
$('brand-options').addEventListener('click',function(e){var b=e.target.closest('[data-brand]');if(!b)return;state.brand=b.dataset.brand;activate($('brand-options'),b);schedule(false);});
photoKeys.forEach(function(key){
 var input=$('photo-'+key);
 function sync(){state[key]=key==='model'?input.value:window.OneFrameMetadata.normalize(key,input.value);metadataOrigins[key]=state[key].trim()?'manual':'empty';updateMetadataStatus();schedule(false);}
 input.addEventListener('input',sync);
 if(key!=='model')input.addEventListener('blur',function(){
  var raw=input.value.trim(),value=window.OneFrameMetadata.normalize(key,raw);
  input.value=value;state[key]=value;
  if(raw&&!value){metadataOrigins[key]='empty';toast(window.OneFrameMetadata.hints[key]+'，已留空');}
  updateMetadataStatus();schedule(false);
 });
});

function schedule(filter){if(filter)needsFilter=true;if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;if(!ready)return;if(needsFilter)rebuildFilter();render(preview,comparing);});}
function activate(container,button){Array.prototype.forEach.call(container.querySelectorAll('button'),function(b){b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',b===button?'true':'false');});}
function resetPosition(){state.x=0;state.y=0;state.zoom=1;$('zoom').value=100;$('zoom-out').textContent='1.00×';}
function setSource(img){var scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));source=document.createElement('canvas');source.width=Math.max(1,Math.round(img.naturalWidth*scale));source.height=Math.max(1,Math.round(img.naturalHeight*scale));source.getContext('2d').drawImage(img,0,0,source.width,source.height);resetPosition();ready=true;schedule(true);}
function resize(){preview.height=Math.round(preview.width/state.ratio);$('resolution').textContent='1800 × '+Math.round(1800/state.ratio)+' · PNG';fitPreview();schedule(false);}
function modal(title,copy,data){lastFocus=document.activeElement;$('modal-title').textContent=title;$('modal-copy').textContent=copy;$('result').hidden=!data;if(data)$('result').src=data;else $('result').removeAttribute('src');$('modal').hidden=false;$('close').focus();}
function closeModal(){$('modal').hidden=true;$('result').removeAttribute('src');if(lastFocus)lastFocus.focus();}
$('close').addEventListener('click',closeModal);$('modal-done').addEventListener('click',closeModal);$('modal').addEventListener('click',function(e){if(e.target===$('modal'))closeModal();});
document.addEventListener('keydown',function(e){if($('modal').hidden)return;if(e.key==='Escape')closeModal();if(e.key==='Tab'){var first=$('close'),last=$('modal-done');if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
$('help').addEventListener('click',function(){modal('留下一格喜欢的日常','1. 顶部「换照片」导入图片，底部选择相机。相机直接左右滑动选择。\n2. 在「背景」选择场景或上传背景图，在「色调」选择风格，在「微调」调整冷暖和颗粒。\n3. 在「标注」选择品牌标识，填写 ISO、快门等拍摄信息。JPEG 原图会尝试自动读取，没有记录的数值填入可编辑示例；可一键清空，只保留品牌或型号。留空的项目不会出现在成片上。\n4. 拖动预览中的照片调整构图，预览下方切换相机方向和画布比例，顶部「保存」导出 PNG。\n\n小红书内通过相册接口保存；浏览器预览会显示完整成片，可用图片菜单保存。\n照片在当前设备处理，关闭页面后不会保留。');});
document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){activate(document.querySelector('.tabs'),b);document.querySelectorAll('.tab-panel').forEach(function(p){p.hidden=p.id!=='panel-'+b.dataset.tab;});$('controls-scroll').scrollTop=0;document.body.classList.toggle('camera-tools',b.dataset.tab==='frame');updateLayout();});});
$('frames').addEventListener('click',function(e){var b=e.target.closest('[data-frame]');if(!b)return;state.frame=b.dataset.frame;activate($('frames'),b);$('orientation-control').hidden=state.frame==='print';resetPosition();schedule(false);});
$('rotate-camera').addEventListener('click',function(){state.orientation=state.orientation==='landscape'?'portrait':'landscape';this.querySelector('span').textContent=state.orientation==='landscape'?'横拍':'竖拍';this.setAttribute('aria-label','切换相机为'+(state.orientation==='landscape'?'竖拍':'横拍'));resetPosition();schedule(false);});
$('ratios').addEventListener('click',function(e){var b=e.target.closest('[data-ratio]');if(!b)return;state.ratio=Number(b.dataset.ratio);activate($('ratios'),b);resize();});
$('background-presets').addEventListener('click',function(e){var b=e.target.closest('[data-background]');if(b)chooseBackground(b.dataset.background);});
$('scene-light').addEventListener('input',function(){state.sceneLight=Number(this.value);$('scene-light-out').textContent=this.value+'%';schedule(false);});
$('light-directions').addEventListener('click',function(e){var b=e.target.closest('[data-light-direction]');if(!b)return;state.lightDirection=b.dataset.lightDirection;activate($('light-directions'),b);schedule(false);});
$('bg-fade').addEventListener('input',function(){state.bgFade=Number(this.value);$('bg-fade-out').textContent=this.value+'%';schedule(false);});
$('background-upload').addEventListener('change',function(){
 var file=this.files&&this.files[0];this.value='';if(!file)return;
 if(!/^image\//.test(file.type)){toast('请选择 JPG、PNG 或 WebP 图片');return;}
 if(file.size>25*1024*1024){toast('背景图片请控制在 25 MB 以内');return;}
 var seq=++backgroundSeq,url=URL.createObjectURL(file),img=new Image();backgroundBusy(true);
 img.onload=function(){
  if(seq!==backgroundSeq){URL.revokeObjectURL(url);return;}
  try{var scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));var canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);backgroundImages.custom=canvas;
  var thumb=document.createElement('canvas');thumb.width=120;thumb.height=Math.max(1,Math.round(120*canvas.height/canvas.width));thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);$('custom-background-thumb').src=thumb.toDataURL('image/jpeg',.7);$('custom-background').hidden=false;setBackground('custom');toast('背景已换好');}
  catch(error){toast('这张背景暂时无法读取，请换一张试试');}
  backgroundBusy(false);URL.revokeObjectURL(url);
 };
 img.onerror=function(){URL.revokeObjectURL(url);if(seq!==backgroundSeq)return;backgroundBusy(false);toast('背景读取失败，请转为 JPG 或 PNG');};img.src=url;
});
$('backgrounds').addEventListener('click',function(e){var b=e.target.closest('[data-color]');if(!b)return;state.bg=b.dataset.color;$('bg-name').textContent=b.dataset.name;activate($('backgrounds'),b);chooseBackground('solid');});
presets.forEach(function(p){var b=document.createElement('button');b.className='preset'+(p.id==='original'?' active':'');b.dataset.preset=p.id;b.setAttribute('aria-pressed',p.id==='original'?'true':'false');b.innerHTML='<img src="./assets/sample.jpg" alt=""><span>'+p.name+'</span>';b.querySelector('img').style.filter=p.css;b.addEventListener('click',function(){state.preset=p.id;activate($('presets'),b);schedule(true);});$('presets').appendChild(b);});
var adjustmentDefaults={exposure:0,contrast:0,saturation:0,highlights:0,shadows:0,warmth:0,tint:0,grain:0,vignette:0};
function syncSlider(id){$(id).value=id==='zoom'?Math.round(state.zoom*100):state[id];$(id+'-out').textContent=id==='zoom'?state.zoom.toFixed(2)+'×':state[id]+(['size','strength'].indexOf(id)>=0?'%':'');}
['size','strength','zoom'].concat(Object.keys(adjustmentDefaults)).forEach(function(id){$(id).addEventListener('input',function(){state[id]=Number(this.value)/(id==='zoom'?100:1);syncSlider(id);schedule(id!=='size'&&id!=='zoom');});});
$('auto-tone').addEventListener('click',function(){if(!source)return;var small=document.createElement('canvas');small.width=160;small.height=Math.max(1,Math.round(160*source.height/source.width));var c=small.getContext('2d');c.drawImage(source,0,0,small.width,small.height);var result=window.OneFrameColor.auto(c.getImageData(0,0,small.width,small.height));Object.keys(result).forEach(function(key){state[key]=result[key];syncSlider(key);});schedule(true);toast('已按照片亮度自动调整，可继续微调');});
$('caption-on').addEventListener('change',function(){state.caption=this.checked;$('caption').disabled=!this.checked;schedule(false);});$('caption').addEventListener('input',function(){state.text=this.value;schedule(false);});
$('upload').addEventListener('change',function(){var file=this.files&&this.files[0];if(!file)return;this.value='';if(!/^image\//.test(file.type)){toast('请选择 JPG、PNG 或 WebP 图片');return;}if(file.size>25*1024*1024){toast('图片较大，请先缩小到 25 MB 以内');return;}var seq=++uploadSeq,url=URL.createObjectURL(file),img=new Image(),metadataTask=window.OneFrameExif.read(file);$('upload-label').textContent='正在读取照片…';img.onload=async function(){if(seq!==uploadSeq){URL.revokeObjectURL(url);return;}try{var metadata=await metadataTask;if(seq!==uploadSeq){URL.revokeObjectURL(url);return;}setSource(img);applyPhotoMetadata(metadata);$('sample-tag').hidden=true;$('upload-label').textContent='换一张照片';var thumb=source.toDataURL('image/jpeg',.65);document.querySelectorAll('.preset img,.print-thumb img').forEach(function(el){el.src=thumb;});toast('照片已放入，可以拖动调整构图');}catch(e){toast('这张照片暂时无法读取，请换一张试试');$('upload-label').textContent='重新选择照片';}URL.revokeObjectURL(url);};img.onerror=function(){URL.revokeObjectURL(url);if(seq!==uploadSeq)return;toast('暂不支持这张图片，请转成 JPG 或 PNG');$('upload-label').textContent='重新选择照片';};img.src=url;});
function compareOn(e){if(e)e.preventDefault();comparing=true;$('compare').classList.add('comparing');$('compare').textContent='未调色';schedule(false);}function compareOff(){if(!comparing)return;comparing=false;$('compare').classList.remove('comparing');$('compare').textContent='按住对比';schedule(false);}
$('compare').addEventListener('pointerdown',compareOn);window.addEventListener('pointerup',compareOff);window.addEventListener('pointercancel',compareOff);window.addEventListener('blur',compareOff);$('compare').addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter')compareOn(e);});$('compare').addEventListener('keyup',compareOff);
$('reset').addEventListener('click',function(){resetPosition();Object.keys(adjustmentDefaults).forEach(function(id){state[id]=adjustmentDefaults[id];syncSlider(id);});state.strength=75;state.preset='original';syncSlider('strength');activate($('presets'),$('presets').firstChild);schedule(true);toast('照片调色已重置');});
function pos(e){var r=preview.getBoundingClientRect();return{x:(e.clientX-r.left)*preview.width/r.width,y:(e.clientY-r.top)*preview.height/r.height};}
preview.addEventListener('pointerdown',function(e){if(!photoBox)return;var p=pos(e),b=photoBox;if(p.x<b.x||p.x>b.x+b.w||p.y<b.y||p.y>b.y+b.h)return;var fit=Math.max(b.w/source.width,b.h/source.height)*state.zoom;drag={x:p.x,y:p.y,sx:state.x,sy:state.y,dx:source.width*fit-b.w,dy:source.height*fit-b.h};if(preview.setPointerCapture)preview.setPointerCapture(e.pointerId);preview.style.cursor='grabbing';});
preview.addEventListener('pointermove',function(e){if(!drag)return;var p=pos(e);state.x=drag.dx>1?clamp(drag.sx+(p.x-drag.x)*2/drag.dx,-1,1):0;state.y=drag.dy>1?clamp(drag.sy+(p.y-drag.y)*2/drag.dy,-1,1):0;schedule(false);});function endDrag(){drag=null;preview.style.cursor='grab';}preview.addEventListener('pointerup',endDrag);preview.addEventListener('pointercancel',endDrag);
preview.addEventListener('keydown',function(e){if(e.key.indexOf('Arrow')!==0)return;e.preventDefault();if(e.key==='ArrowLeft')state.x-=.04;if(e.key==='ArrowRight')state.x+=.04;if(e.key==='ArrowUp')state.y-=.04;if(e.key==='ArrowDown')state.y+=.04;state.x=clamp(state.x,-1,1);state.y=clamp(state.y,-1,1);schedule(false);});
$('export').addEventListener('click',async function(){if(backgroundPending){toast('背景正在读取，请稍后再保存');return;}if(!ready){toast('素材正在准备，请稍后再试');return;}var button=this;button.disabled=true;button.textContent='生成中';try{if(needsFilter)rebuildFilter();var out=document.createElement('canvas');out.width=1800;out.height=Math.round(1800/state.ratio);render(out,false);var data=out.toDataURL('image/png'),mt=window.xhs&&window.xhs.miniTool;if(mt&&typeof mt.saveImageToPhotosAlbum==='function'){var path=data;if(typeof mt.writeTempFile==='function'){var result=await mt.writeTempFile({data:data});path=result.filePath;}await mt.saveImageToPhotosAlbum({filePath:path});toast('已保存到相册');}else{modal('这一格，做好了。','浏览器预览：电脑右键图片保存，手机长按图片保存。小红书内使用时会直接调用相册保存。',data);}out.width=1;out.height=1;}catch(e){toast('未能保存，请检查相册权限后重试');}finally{button.disabled=false;button.textContent='保存';}});


// Two flat tool rows: one category switch and its options, no nested panels.
function wireToolRow(id,attribute,paneAttribute){
 $(id).addEventListener('click',function(e){var button=e.target.closest('['+attribute+']');if(!button)return;activate($(id),button);var value=button.getAttribute(attribute);document.querySelectorAll('['+paneAttribute+']').forEach(function(p){p.hidden=p.getAttribute(paneAttribute)!==value;});});
}
wireToolRow('background-modes','data-background-mode','data-background-pane');
wireToolRow('adjust-options','data-adjust','data-adjust-pane');
wireToolRow('info-options','data-info','data-info-pane');
document.querySelector('.background-upload').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('background-upload').click();}});

// Fit the canvas without changing its export resolution; track the visible viewport.
function fitPreview(){
 var paper=document.querySelector('.paper'),stage=document.querySelector('.stage');
 
 var cs=window.getComputedStyle(stage),availableW=stage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),availableH=stage.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 paper.style.setProperty('--paper-width',Math.max(1,Math.min(availableW,availableH*state.ratio))+'px');
}
var layoutQueued=false;
function updateLayout(){
 if(layoutQueued)return;layoutQueued=true;
 requestAnimationFrame(function(){layoutQueued=false;var vv=window.visualViewport;var h=vv&&vv.scale===1?vv.height:window.innerHeight;
 document.documentElement.style.setProperty('--app-height',Math.round(h)+'px');fitPreview();if(document.activeElement&&document.activeElement.classList.contains('caption-input'))document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'});});
}
window.addEventListener('resize',updateLayout);
window.addEventListener('orientationchange',function(){updateLayout();refreshNativeInsets();});
if(window.visualViewport)window.visualViewport.addEventListener('resize',updateLayout);
document.querySelectorAll('.caption-input').forEach(function(input){input.addEventListener('focus',function(){document.body.classList.add('editing-caption');updateLayout();requestAnimationFrame(function(){input.scrollIntoView({block:'nearest',inline:'nearest'});});});input.addEventListener('blur',updateLayout);});
function finishTextEditing(){if(!document.activeElement||!document.activeElement.classList.contains('caption-input')){document.body.classList.remove('editing-caption');updateLayout();}}
document.addEventListener('click',finishTextEditing);document.addEventListener('keyup',function(e){if(e.key==='Tab')finishTextEditing();});
document.querySelector('.mobile-upload').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();$('upload').click();}});
async function refreshNativeInsets(){
 var xhs=window.xhs,mt=xhs&&xhs.miniTool;if(!mt||typeof mt.getWindowInfo!=='function')return;
 try{var opts=xhs.launchOptions;if(!opts&&typeof mt.getLaunchOptions==='function')opts=await mt.getLaunchOptions();var env=opts&&opts.miniToolEnv;if(!env||Math.floor((Number(env.buildVersion)||0)/1000)<9490)return;
 var info=await mt.getWindowInfo(),safe=info.safeArea,top=safe&&Number.isFinite(safe.top)?safe.top:0,bottom=safe&&Number.isFinite(safe.bottom)&&Number.isFinite(info.windowHeight)?Math.max(0,info.windowHeight-safe.bottom):0;
 if(info.menuButtons)Object.keys(info.menuButtons).forEach(function(k){var rect=info.menuButtons[k];if(rect&&Number.isFinite(rect.bottom)&&rect.top<info.windowHeight/2)top=Math.max(top,rect.bottom+6);});
 document.documentElement.style.setProperty('--native-top',Math.max(0,top)+'px');document.documentElement.style.setProperty('--native-bottom',Math.max(0,bottom)+'px');updateLayout();
 }catch(error){/* CSS env and injected safe area variables remain the fallback. */}
}
var nativeResizeTimer;window.addEventListener('resize',function(){clearTimeout(nativeResizeTimer);nativeResizeTimer=setTimeout(refreshNativeInsets,200);});
refreshNativeInsets();updateLayout();

Promise.all(Object.keys(cameras).map(function(key){return new Promise(function(resolve,reject){var img=cameras[key].image;img.onload=resolve;img.onerror=reject;img.src='./assets/'+cameras[key].src;});}).concat([new Promise(function(resolve,reject){sample.onload=resolve;sample.onerror=reject;sample.src='./assets/sample.jpg';})])).then(function(){setSource(sample);resize();}).catch(function(){toast('素材加载失败，请重新打开小工具');});
})();
