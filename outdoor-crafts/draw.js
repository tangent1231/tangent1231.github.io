/* Draw on a separate transparent layer. Strokes are private to this work
   and remain editable until the user leaves the workshop. */
(function(win){
'use strict';
const t=win.Lang.t;
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const palette=['#ac201a','#053d4d','#efa929','#186cb1','#e58493','#ffefd5'];
const clamp=(n,max)=>Math.min(max,Math.max(0,n));
function path(q,points,loop){
  const a=points[0];q.beginPath();q.moveTo(a.x,a.y);
  for(let i=1;i<points.length-1;i++){
    const p=points[i],b=points[i+1];q.quadraticCurveTo(p.x,p.y,(p.x+b.x)/2,(p.y+b.y)/2)
  }
  const last=points[points.length-1];q.lineTo(last.x,last.y);
  if(loop)q.closePath()
}
function stroke(q,obj,w,h){
 const pts=obj.pts;
 q.save();q.lineCap='round';q.lineJoin='round';q.lineWidth=obj.size;
 q.fillStyle=q.strokeStyle=obj.color;
 if(obj.erase)q.globalCompositeOperation='destination-out';
 const paint=(mirror,turn)=>{
  q.save();q.translate(w/2,h/2);if(turn)q.scale(1,-1);if(mirror)q.scale(-1,1);q.translate(-w/2,-h/2);
  if(pts.length>1){path(q,pts,false);q.stroke()}
  else {q.beginPath();q.arc(pts[0].x,pts[0].y,obj.size/2,0,2*Math.PI);q.fill()}
  q.restore()
 };
 paint(false,false);if(obj.sym>=2)paint(true,false);
 if(obj.sym===4){paint(false,true);paint(true,true)}
 q.restore()
}
function open(kind,opt){
 const bamboo=kind==='bamboo',kite=kind==='kite',dye=kind==='dye',paper=kind==='paper';
 const w=paper?480:840,h=paper?600:840,old=opt.data;
 const history=old?old.history.slice():[],redo=[];
 const root=document.getElementById('content');
 let color=old?old.color:kite?palette[0]:'#fff5d7',size=old?old.size:paper?6:20,sym=old?old.sym:kite?2:dye?4:1;
 let decorated=!!(old&&old.decorated),erase=false,live=null,id=null,raf=0;
 const ctl=(k,name)=>'<button data-pad="'+k+'">'+name+'</button>';
 const title=bamboo?t('自繪剪裁','自绘剪裁','Cut a shape'):kite?t('手繪鳶面','手绘鸢面','Paint the kite'):dye?t('自繪花版','自绘花版','Draw a stencil'):t('手繪底稿','手绘底稿','Draw a guide');
 const tip=bamboo?t('一筆圈出要保留的形狀，鬆手自動合攏。','一笔圈出要保留的形状，松手自动合拢。','Draw one loop around what you want to keep.'):kite?t('在鳶面上畫出花紋，輪廓外的筆觸會被裁走。','在鸢面上画出花纹，轮廓外的笔触会被裁走。','Paint inside the kite. Strokes stay within its outline.'):dye?t('白色筆觸就是防染漿，蓋到布上會留下白花。','白色笔触就是防染浆，盖到布上会留下白花。','White marks resist the dye and become your motif.'):t('先畫再剪。底稿不會印在成品上。','先画再剪。底稿不会印在成品上。','Sketch first, then cut. The lines won’t appear in the finished piece.');
 const sizes=paper?[3,6,11]:[9,20,36];
 const pigments=t(['朱砂','松石','藤黃','石青','胭脂','月白'],['朱砂','松石','藤黄','石青','胭脂','月白'],['Vermilion','Teal','Gold','Blue','Rose','Ivory']);
 const colors=kite?'<div class="pots">'+palette.map((v,i)=>'<button data-pad="pigment" data-pick="'+i+'" aria-label="'+pigments[i]+'"><i style="background:'+v+'"></i></button>').join('')+'</div>':'';
 const brushes=bamboo?'':'<div class="inkTools"><div class="pens">'+sizes.map((v,i)=>'<button data-pad="width" data-pick="'+i+'" aria-label="'+t(['細筆','中筆','粗筆'],['细笔','中笔','粗笔'],['Fine','Medium','Bold'])[i]+'"><i style="width:'+(i*4+4)+'px;height:'+(i*4+4)+'px"></i></button>').join('')+'</div>'+ctl('eraser',t('橡皮','橡皮','Eraser'))+ctl('mirror','')+'</div>';
 opt.sheet(title,'<div class="padRoot pad-'+kind+'"><div class="artHint">'+tip+'</div><canvas id="sketchpad" width="'+w+'" height="'+h+'" aria-label="'+title+'"></canvas>'+colors+brushes+'<div class="history">'+ctl('undo',t('撤回','撤回','Undo'))+ctl('redo',t('重做','重做','Redo'))+(kite?ctl('decor',''):'')+ctl('clear',bamboo?t('還原剪樣','还原剪样','Reset'):t('清空','清空','Clear'))+'</div><div class="row"><button class="secondary" data-to="close">'+t('取消','取消','Cancel')+'</button><button class="primary" data-pad="apply">'+(bamboo?t('沿線剪下','沿线剪下','Cut shape'):paper?t('套用底稿','套用底稿','Use guide'):t('套用圖案','套用图案','Apply'))+'</button></div></div>');
 document.getElementById('sheet').classList.add('drawing');
 const canvas=root.querySelector('#sketchpad'),c=canvas.getContext('2d');
 const layer=surface(w,h),q=layer.getContext('2d'),base=surface(w,h),b=base.getContext('2d');
 const get=k=>root.querySelector('[data-pad="'+k+'"]');
 function backdrop(){b.clearRect(0,0,w,h);opt.base(b,w,h,decorated)}
 if(bamboo||kite)backdrop();
 else{
  const g=b.createLinearGradient(0,0,w,h);
  g.addColorStop(0,dye?'#265c8a':'#db2b1d');g.addColorStop(1,dye?'#0e305a':'#9c1610');b.fillStyle=g;b.fillRect(0,0,w,h);
  if(dye){
    b.fillStyle='rgba(248,244,216,.045)';
    for(let i=0;i<w;i+=5){b.fillRect(i,0,1,h);b.fillRect(0,i,w,1)}
    b.strokeStyle='#d5e6ee55';b.lineWidth=3;b.strokeRect(15,15,w-30,h-30)
  }
 }
 const steps=()=>history.slice(history.map(o=>!!o.clear).lastIndexOf(true)+1);
 function repaint(){
   q.clearRect(0,0,w,h);
   if(bamboo){
     const obj=steps().slice(-1)[0];if(obj){path(q,obj.pts,true);q.fillStyle='#fff';q.fill()}
   }else steps().forEach(obj=>stroke(q,obj,w,h))
 }
 const frame=surface(w,h),f=frame.getContext('2d');
 function draw(){
  raf=0;c.clearRect(0,0,w,h);c.drawImage(base,0,0);
  if(bamboo){
    const obj=live||steps().slice(-1)[0];
    if(obj){
      c.save();path(c,obj.pts,true);c.rect(0,0,w,h);c.fillStyle='#39211299';c.fill('evenodd');
      path(c,obj.pts,!live);c.strokeStyle='#572308';c.lineWidth=8;c.lineJoin='round';c.stroke();c.lineWidth=4;c.strokeStyle='#fff2b5';c.stroke();
      if(live){const p=live.pts[live.pts.length-1],a=live.pts[Math.max(0,live.pts.length-5)];win.drawShears(c,p.x,p.y,Math.atan2(p.y-a.y,p.x-a.x),152,.35+.22*Math.cos(live.pts.length*.48))}
      c.restore()
    }
  }else{
    f.clearRect(0,0,w,h);f.drawImage(layer,0,0);if(live)stroke(f,live,w,h);
    if(kite){f.save();f.globalCompositeOperation='destination-in';f.drawImage(base,0,0);f.restore()}
    c.drawImage(frame,0,0);
    if(sym>1){c.save();c.strokeStyle=dye||paper?'#fff9da66':'#89482188';c.lineWidth=2;c.setLineDash([8,10]);c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);
     if(sym===4){c.moveTo(0,h/2);c.lineTo(w,h/2)}c.stroke();c.restore()}
  }
 }
 function refresh(){
  repaint();draw();
  get('undo').disabled=!history.length;get('redo').disabled=!redo.length;get('clear').disabled=!steps().length;
  if(bamboo)return;
  if(kite){
   get('decor').textContent=decorated?t('疊彩紋','叠彩纹','Overprint'):t('純手繪','纯手绘','Freehand');
   get('decor').setAttribute('aria-pressed',String(decorated))
  }
  get('eraser').setAttribute('aria-pressed',String(erase));
  get('mirror').textContent=sym===1?t('自由畫','自由画','Free'):sym===2?t('左右對稱','左右对称','Mirror'):t('四向對稱','四向对称','Fourfold');
  get('mirror').setAttribute('aria-pressed',String(sym!==1));
  root.querySelectorAll('[data-pick]').forEach(el=>{
   const index=Number(el.dataset.pick);
   el.setAttribute('aria-pressed',String(el.dataset.pad==='width'?sizes[index]===size:!erase&&palette[index]===color))
  })
 }
 function commit(obj){redo.length=0;history.push(obj);refresh()}
 function point(e){
  const r=canvas.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width*w,w),y:clamp((e.clientY-r.top)/r.height*h,h)}
 }
 canvas.addEventListener('pointerdown',e=>{
  if(id!==null||e.button>0)return;e.preventDefault();id=e.pointerId;canvas.setPointerCapture(id);
  live={pts:[point(e)],color,size,sym,erase};draw()
 });
 function move(e){
   if(id!==e.pointerId||!live)return;
   const p=point(e),a=live.pts[live.pts.length-1];if(Math.hypot(p.x-a.x,p.y-a.y)<1.5)return;
   live.pts.push(p);if(live.pts.length%6===0)opt.sound(bamboo?'snip':'rub',.45);
   if(!raf)raf=requestAnimationFrame(draw)
 }
 canvas.addEventListener('pointermove',move);
 function up(e){
   if(id!==e.pointerId)return;
   if(e.type==='pointerup')move(e);
   const obj=live;id=live=null;
   if(raf){cancelAnimationFrame(raf);raf=0}
   if(e.type!=='pointerup'){refresh();return}
   if(bamboo){
    const pts=obj.pts;let area=0;
    pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];area+=a.x*b.y-a.y*b.x});
    if(Math.abs(area)<w*h*.06){refresh();opt.toast(t('再畫大一點，圈起想留下的竹片。','再画大一点，圈起想留下的竹片。','Draw a larger loop around the bamboo.'));return}
   }
   commit(obj)
 }
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
 root.querySelector('.padRoot').onclick=e=>{
  const el=e.target.closest('[data-pad]');if(!el||el.disabled||live)return;
  const action=el.dataset.pad,n=Number(el.dataset.pick);opt.sound('tap',.5);
  if(action==='width'){size=sizes[n];erase=false}
  if(action==='pigment'){color=palette[n];erase=false}
  if(action==='mirror')sym=sym===1?2:sym===2&&dye?4:1;
  if(action==='decor'){decorated=!decorated;backdrop()}
  if(action==='eraser')erase=!erase;
  if(action==='clear'){commit({clear:true});return}
  if(action==='undo'&&history.length)redo.push(history.pop());
  if(action==='redo'&&redo.length)history.push(redo.pop());
  if(action==='apply'){
    const ink=kite?frame:layer;
    const pixels=ink.getContext('2d').getImageData(0,0,w,h).data;
    let count=0;
    const cells=Array(16).fill(0);
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>90){
      count++;
      if(kite){const at=(i-3)/4;cells[Math.floor((at%w)*4/w)+4*Math.floor(at*4/(w*h))]++}
    }
    const painted=cells.filter(n=>n>w*h*.001).length;
    if(!count&&(!old||steps().length&&kite)){
     opt.toast(t('請先在畫布上畫出圖案。','请先在画布上画出图案。','Draw on the surface first.'));return
    }
    opt.close();opt.apply(count?{image:ink,history,color,size,sym,decorated,painted}:null);opt.sound(bamboo?'snip':'stamp');return
  }
  refresh()
 };
 refresh()
}
win.ArtPad={open}
})(window);
