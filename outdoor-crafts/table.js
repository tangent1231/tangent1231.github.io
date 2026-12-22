/* Shared drawing surface for the three tabletop workshops. */
(function(){
'use strict';
window.CraftTable=function(canvas,actions){
 const c=canvas.getContext('2d');
 let active=null,drawing=null,key='',frame=0,pointer=null,w=0,h=0,dpr=1;
 function draw(now){
  frame=0;if(!active||canvas.hidden||!w||!h)return;
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.save();
  const animate=active.draw(c,w,h,now);
  c.restore();if(animate)redraw()
 }
 function redraw(){if(!frame&&active&&!canvas.hidden)frame=requestAnimationFrame(draw)}
 function resize(){
  if(!active||canvas.hidden)return;
  const r=canvas.getBoundingClientRect();
  dpr=Math.min(2.3,window.devicePixelRatio||1);w=r.width;h=r.height;
  if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
  if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
  redraw()
 }
 function finish(){
   const image=document.createElement('canvas');image.width=image.height=1080;
   active.art(image.getContext('2d'),1080,1080);pointer=null;canvas.hidden=true;
   actions.finish(image,key)
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);frame=0;
  if(active)active.stop();active=null;pointer=null;canvas.hidden=true
 }
 function start(id,variant,ranked){
   stop();key=id;drawing=null;active=window.Crafts[id]({variant,ranked,
    plan:()=>drawing,pattern:()=>drawing?drawing.image:null,clearPattern:()=>{const prev=drawing;drawing=null;return prev},restorePattern:d=>{drawing=d},change:actions.change,finish,redraw,toast:actions.toast,sound:window.PaperSound.play,pulse:window.CraftBridge.feedback});
   canvas.hidden=false;actions.change()
 }
 ['down','move','up','cancel'].forEach(type=>canvas.addEventListener('pointer'+type,e=>{
   if(!active||canvas.hidden||e.button>0)return;
   if(type==='down'){
    if(pointer!==null)return;
    canvas.setPointerCapture(e.pointerId);pointer=e.pointerId
   }
   if(pointer!==e.pointerId)return;
   e.preventDefault();
   const b=canvas.getBoundingClientRect();
   if(type==='cancel'||type==='up')pointer=null;
   active.pointer(type,e.clientX-b.left,e.clientY-b.top,w,h);redraw()
 }));
 function preview(id,variant){
  const b=document.createElement('canvas');b.width=b.height=360;
  const noop=()=>{},inst=window.Crafts[id]({variant,ranked:false,pattern:()=>null,clearPattern:noop,toast:noop,finish:noop,sound:noop,change:noop,pulse:noop,redraw:noop});
  inst.art(b.getContext('2d'),360,360);inst.stop();return b.toDataURL('image/png')
 }
 function applyDrawing(d){
   const prev=drawing;drawing=d;if(active.patternChanged)active.patternChanged(prev);
   actions.change()
 }
 function base(c,w,h,decorated){
  if(key==='kite'){if(decorated)active.backdrop(c,w,h);else active.mask(c,w,h)}
  else if(key==='bamboo')active.blankMat(c,w,h)
 }
 return {start,stop,resize,preview,base,drawing:()=>drawing,applyDrawing,marks:()=>active.marks(),view:()=>active.view(),next:()=>{if(pointer===null)active.next()},undo:()=>{if(pointer===null)active.undo()}}
}
})();
