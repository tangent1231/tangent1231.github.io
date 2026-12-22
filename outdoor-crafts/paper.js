/* Four alternating folds of the same sheet. All cuts are made in folded-sheet
 * coordinates. The live alpha mask is also the source for the final print. */
(function(){
'use strict';
const tr=window.Lang.t;
const W=240,H=300,R=2,TAU=2*Math.PI;
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)), mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const reduced=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function surface(w,h){const c=document.createElement('canvas');c.width=w||W*R;c.height=h||H*R;return c}
function clone(c){const b=surface();b.getContext('2d').drawImage(c,0,0);return b}
function trace(c,path){
  c.beginPath();path.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
}
function samples(d){
  const e=document.createElementNS('http://www.w3.org/2000/svg','path');
  e.setAttribute('d',d);
  const n=Math.ceil(e.getTotalLength()),a=[];
  for(let i=0;i<=n;i++){const p=e.getPointAtLength(i);a.push({x:p.x,y:p.y})}return a
}
// A paper doll with twin buns, wide bell sleeves, a pleated coat and embroidered shoes.
const silhouette=[
'M-4 116 L20 116 L23 107 Q42 111 62 106 C78 102 86 98 96 101 L103 97 Q79 88 81 61 Q62 70 54 54 C45 33 69 21 82 33 L87 40 Q91 31 99 28 Q96 18 108 20 Q120 5 132 20 Q144 18 141 28 Q149 31 153 40 L158 33 C171 21 195 33 186 54 Q178 70 159 61 Q161 88 137 97 L144 101 C154 98 162 102 178 106 Q198 111 217 107 L220 116 L244 116',
'M244 132 L219 132 L216 152 Q193 153 172 146 L160 141 L155 155 Q162 185 191 212 L178 219 L184 231 Q174 237 154 239 L155 258 C178 249 181 268 169 275 L133 275 L131 245 L109 245 L107 275 L71 275 C59 268 62 249 85 258 L86 239 Q66 237 56 231 L62 219 L49 212 Q78 185 85 155 L80 141 L68 146 Q47 153 24 152 L21 132 L-4 132'];
const lotus='M120 165 Q105 153 120 135 Q135 153 120 165Z M115 172 Q93 171 94 151 Q112 153 115 172Z M125 172 Q147 171 146 151 Q128 153 125 172Z M120 177 Q135 189 120 203 Q105 189 120 177Z M111 177 Q94 175 89 194 Q108 194 111 177Z M129 177 Q146 175 151 194 Q132 194 129 177Z';
const detail=[
'M88 62 Q108 61 117 45 Q111 66 89 67 Z M152 62 Q132 61 123 45 Q129 66 151 67 Z M99 76 Q105 64 113 74 Q106 71 99 76 Z M127 74 Q135 64 141 76 Q134 71 127 74 Z M110 82 Q120 94 130 82 Q120 86 110 82 Z',
'M105 103 L120 116 L135 103 Q121 109 105 103 Z M89 108 L120 133 L154 106 L120 125 Z',
'M87 207 Q120 220 153 207 Q120 233 87 207Z M68 224 Q120 241 172 224 Q120 250 68 224Z',
'M111 31 Q120 20 129 31 L120 40 Z'];
const side=[
'M61 48 Q64 31 77 44 Q64 40 70 56 Z M82 55 Q91 31 106 35 Q94 40 82 55Z',
'M31 114 L35 144 L40 144 L36 114 Z M42 127 Q52 109 72 116 Q70 123 42 127Z M45 134 Q62 128 71 132 Q50 145 45 134Z',
'M81 204 Q76 195 86 188 Q86 195 81 204Z M76 210 L62 211 L72 203 Z M91 252 L100 252 L100 264 Q85 269 75 263 Q97 267 91 252 Z'];
function decor(c,part){
  if(part===0){c.fill(new Path2D(lotus),'evenodd');return}
  const sides=()=>side.forEach(d=>c.fill(new Path2D(d),'evenodd'));
  if(part===1 || part===2){c.save();if(part===2){c.translate(W,0);c.scale(-1,1)}sides();c.restore()}
  if(part===3)detail.forEach(d=>c.fill(new Path2D(d),'evenodd'))
}
// Each closed opening has its own start and finish; the shears travel through
// air between apertures rather than leaving a slash from one hole to the next.
function tracks(){
 const paths=silhouette.map(samples);
 for(let n=0;n<4;n++){
   const cuts=n===0?[lotus]:n===3?detail:side;
   const chain=[];
   cuts.join(' ').match(/M[^Z]+Z/g).forEach(d=>{
     const piece=samples(d);
     if(n===2)piece.forEach(p=>p.x=W-p.x);
     piece[0].lift=true;
     piece[piece.length-1].remove=d;
     chain.push.apply(chain,piece)
   });
   paths.push(chain)
 }
 return paths
}
function pierce(b,d,mirror){
 const q=b.getContext('2d');q.save();q.scale(R,R);if(mirror){q.translate(W,0);q.scale(-1,1)}
 q.globalCompositeOperation='destination-out';q.fill(new Path2D(d));q.restore()
}
function texture(){
  const b=surface(),c=b.getContext('2d'),w=b.width,h=b.height;
  let seed=75017; const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const g=c.createLinearGradient(0,0,w*.65,h);
  ['#f74531','#dd231b','#c61611','#b71610'].forEach((v,i)=>g.addColorStop(i/3,v));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let size=6;size<120;size*=2){
    let m=surface(size,size),a=m.getContext('2d');
    for(let j=0;j<size*size;j++){a.fillStyle=rnd()>.5?'#fff':'#270407';a.fillRect(j%size,Math.floor(j/size),1,1)}
    c.globalAlpha=.021;c.drawImage(m,0,0,w,h)
  }
  c.globalAlpha=1;
  const im=c.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){const n=(rnd()+rnd()-1)*17;d[i]+=n;d[i+1]+=n*.76;d[i+2]+=n*.56}c.putImageData(im,0,0);
  for(let i=0;i<7600;i++){
    c.strokeStyle=rnd()>.35?'rgba(255,223,164,.08)':'rgba(65,0,0,.14)';
    let x=w*rnd(),y=h*rnd(),ang=rnd()*TAU,r=rnd()*10;
    c.lineWidth=.2+rnd();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r*Math.cos(ang)/2+.8,y+r*Math.sin(ang)/2,x+r*Math.cos(ang),y+r*Math.sin(ang));c.stroke()
  }
  return b
}
// When cutting the doll, favor the piece that contains the figure.
// Blank sheets and photo tracings always retain the largest connected piece.
function separate(b,target,portrait){
 const c=b.getContext('2d'),w=b.width,h=b.height,n=w*h,im=c.getImageData(0,0,w,h),d=im.data;
 const ids=new Int32Array(n),q=new Int32Array(n);let win=0,count=0,tag=0,best=0;
 for(let j=0;j<n;j++){
   if(ids[j]||d[j*4+3]<105)continue;
   let end=1,overlap=0;tag++;ids[j]=tag;q[0]=j;
   for(let k=0;k<end;k++){
     const i=q[k],x=i%w;
     if(target&&target[4*i+3]>=105)overlap++;
     if(x && !ids[i-1] && d[i*4-1]>=105){ids[i-1]=tag;q[end++]=i-1}
     if(x<w-1 && !ids[i+1] && d[i*4+7]>=105){ids[i+1]=tag;q[end++]=i+1}
     if(i>=w && !ids[i-w] && d[(i-w)*4+3]>=105){ids[i-w]=tag;q[end++]=i-w}
     if(i<n-w && !ids[i+w] && d[(i+w)*4+3]>=105){ids[i+w]=tag;q[end++]=i+w}
   }
   // The bird or flower can be much smaller than the surrounding scrap.
   const weight=end+(portrait?24:3)*overlap;
   if(weight>best){win=tag;count=end;best=weight}
 }
 for(let j=0;j<n;j++){if(ids[j]!==win)d[j*4+3]=0}
 c.putImageData(im,0,0);return count
}
function stroke(b,points,width){
 if(points.length<2)return;
 const c=b.getContext('2d');c.save();c.scale(R,R);c.globalCompositeOperation='destination-out';
 trace(c,points);c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke();c.restore();
}
function remove(b,d,even){const c=b.getContext('2d');c.save();c.scale(R,R);c.globalCompositeOperation='destination-out';c.fill(new Path2D(d),even?'evenodd':'nonzero');c.restore()}
function cutouts(b,i){
 const c=b.getContext('2d');c.save();c.scale(R,R);c.globalCompositeOperation='destination-out';decor(c,i);c.restore()
}
function stencil(b,i){remove(b,silhouette[i]+(i?' L-4 301 L244 301 Z':' L244 -1 L-4 -1 Z'))}

function PaperWorkshop(canvas,ui){
const c=canvas.getContext('2d'), S=window.PaperSound,feedback=window.CraftBridge.feedback;
let w=1,h=1,dpr=1,scale=1,px=0,py=0;
let wind=0,art=null,craftName='',motif=null,design=null,limit=6,outer=2,spans=[],visible=false;
const icons={};
let level='advanced', ranked=false, showModel=true, cuts=0, stamp=0, tint=null;
let blank,ideal,target,overlay,guide,pattern,base,sheet,stats,record=[],scraps=[],tiny=[],points=[],free=false;
let phase='fold',step=0,pos=0,held=false,hand=null,angle=.4,hinge=0,tween=null,frame=0,last=0,moved=0,done=false;
let sketch=null,tracing=null,activeAssist=0,cutHover=null,painted=0,viewer={x:.5,y:.61,size:.9},background,manual=false,score=0;
let cutTip=false,assisted=0,angTarget=0,cycle=0,assist=false,snips=0,token=0,fingers=new Map(),drag,offset=0;
const lake=new Image();
let sceneLake=null;
lake.onload=()=>{
 const probe=surface(1,1).getContext('2d');
 try{probe.drawImage(lake,0,0,1,1);probe.getImageData(0,0,1,1);sceneLake=lake}
 catch(_){sceneLake=null}
 dirty()
};
lake.src='./assets/lake.webp';
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;if(!h||!w)return;
 dpr=Math.min(2.25,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);dirty()
}
function form(b,d){
 if(!d){stencil(b,0);stencil(b,1);for(let i=0;i<4;i++)cutouts(b,i);return}
 const q=b.getContext('2d');
 q.save();q.scale(R,R);q.globalCompositeOperation='destination-in';q.fill(new Path2D(d.outline+' Z'));q.restore();
 d.holes.forEach(set=>pierce(b,set,false))
}
function thumbnail(m){
 if(!icons[m.id]){
  if(!blank)blank=texture();
  const b=clone(blank);form(b,m.design);
  const im=surface(m.design?480:768,m.design?300:240),q=im.getContext('2d');
  for(let i=0;i<(m.design?2:4);i++){
   const n=m.design?240:192;
   q.save();q.translate((i+(m.design?1-i: i%2))*n,0);if(m.design?!i:i%2)q.scale(-1,1);
   q.drawImage(b,0,0,n,n*1.25);q.restore()
  }
  if(m.id==='plum'||m.id==='lattice'){
   const round=surface(350,300);round.getContext('2d').drawImage(im,-65,0);
   icons[m.id]=round.toDataURL('image/png')
  }else icons[m.id]=im.toDataURL('image/png')
 }
 return icons[m.id]
}
function buildTracks(d){
 const all=[samples(d.outline)];
 d.holes.forEach(set=>{
  const chain=[];
  set.match(/M[^Z]+Z/g).forEach(piece=>{
   const pts=samples(piece);pts[0].lift=true;pts[pts.length-1].remove=piece;
   chain.push.apply(chain,pts)
  });
  all.push(chain)
 });
 return all
}
function evaluate(){
 const a=window.judgePaper(sheet,ideal,!!design);
 if(design)a.links=a.left?3:0;
 return a
}
function start(challenge,difficulty,item){
 stop();token++;visible=true;art=null;craftName='';
 motif=item||window.Motifs[4];design=motif.design;
 if(!blank)blank=texture();
 ideal=clone(blank);form(ideal,design);
 guide=design?buildTracks(design):tracks();pattern=clone(ideal);
 limit=guide.length;outer=design?1:2;
 target=ideal.getContext('2d').getImageData(0,0,ideal.width,ideal.height).data;overlay=surface();
 spans=[];let st=-1;
 for(let y=0;y<=H*R;y++){
  if(y<H*R&&target[4*y*W*R+3]>100){if(st===-1)st=y}
  else if(st!==-1){spans.push([st/R,(y-st)/R]);st=-1}
 }
 tint=clone(ideal);const tx=tint.getContext('2d');tx.globalCompositeOperation='source-in';tx.fillStyle='#ffdaa4';tx.fillRect(0,0,tint.width,tint.height);
 sheet=clone(blank);base=sheet;phase='fold';step=pos=hinge=snips=score=assisted=0;free=done=manual=assist=false;
 ranked=!!challenge;level=ranked?'advanced':(difficulty||'advanced');
 cutTip=false;free=level!=='guided';showModel=level==='advanced';cuts=0;stamp++;
 stats=evaluate();record=[];scraps=[];tiny=[];points=[];cutHover=null;
 sketch=null;tracing=null;background=lake;viewer={x:.5,y:.61,size:.9};resize();notify()
}
function stop(){visible=false;cancelAnimationFrame(frame);frame=0;held=false;hand=drag=tween=null;fingers.clear();last=0;token++}
function chooseLevel(v){
 if(phase!=='fold'||tween||ranked||!['guided','advanced','blank'].includes(v))return;
 level=v;free=v!=='guided';showModel=v==='advanced';notify()
}
function toggleModel(){
 if(phase!=='cut'||!free||hand)return;
 showModel=!showModel;notify()
}
function modelCard(){return ideal.toDataURL('image/png')}
function state(){return {sketch:tracing&&sketch,hasSketch:!!(sketch&&tracing===sketch.image),motif,limit,outer,level,showModel,cuts,stamp,phase,step,free,stats,score,done,held,progress:guide&&step<limit?pos/(guide[step].length-1):0,canUndo:!!(record.length||pos),hasPhoto:background!==lake,manual,tracing:!!tracing}}
function notify(){ui.change(state());dirty()}
function dirty(){if(visible&&!frame)frame=requestAnimationFrame(draw)}
function shift(to,duration,fn){
 if(tween)return;
 tween={from:hinge,to,start:performance.now(),duration:reduced?120:duration,fn};dirty()
}
function fold(){
 if(phase!=='fold'||tween)return;
 S.play('fold');shift(1,1080*(1-hinge)+160,()=>{phase='cut';S.play('tap',.7);feedback();notify()})
}
function unfold(){
 if(tween||phase!=='cut'||hand!==null)return;
 if(!cuts){ui.toast(tr('先從紙邊剪下一小塊。','先从纸边剪下一小块。','Make a cut at the edge first.'));return}
 held=false;hand=null;stats=evaluate();phase='open';hinge=1;notify();
 S.play('unfold');shift(0,1330,()=>{
  score=stats.score;
  done=true;S.play(stats.links===3?'chime':'scrap');feedback();notify()
 })
}
function returnToCut(){
 if(!done||tween)return;
 done=false;phase='open';S.play('fold');shift(1,590,()=>{phase='cut';notify()});notify()
}
function scene(){
 if(!done)return;
 phase='scene';notify()
}
function photo(img){background=img||lake;notify()}
function drawPlan(d){
 if(phase!=='cut'||ranked)return;
 if(!free)switchMode();
 if(tracing&&!sketch)background=lake;
 sketch=d;tracing=d?d.image:null;showModel=false;notify()
}
function tracePhoto(img){
 sketch=null;
 if(phase!=='cut')return;
 if(!free&&img)switchMode();
 if(tracing&&!img)background=lake;
 tracing=null;showModel=false;
 if(img){
  tracing=surface();const q=tracing.getContext('2d'),iw=img.naturalWidth,ih=img.naturalHeight;
  const s=Math.max(W*R/iw,H*R/ih);q.drawImage(img,(W*R-iw*s)/2,(H*R-ih*s)/2,iw*s,ih*s);
  const im=q.getImageData(0,0,W*R,H*R),a=im.data;
  for(let i=0;i<a.length;i+=4){
    const z=clamp((a[i]*.28+a[i+1]*.59+a[i+2]*.13-45)*1.22,0,230);
    a[i]=62+z*.84;a[i+1]=6+z*.64;a[i+2]=4+z*.47
  }
  q.putImageData(im,0,0);background=img
 }
 notify()
}
function snapshot(){record.push({sheet:clone(base),step,stats,manual,assisted,free,cuts});if(record.length>16)record.shift()}
function undo(){
 if(phase!=='cut'||tween||hand!==null)return;
 held=false;hand=null;scraps=[];tiny=[];points=[];
 if(pos){pos=0;sheet=clone(base)}
 else if(record.length){const prev=record.pop();step=prev.step;sheet=base=prev.sheet;stats=prev.stats;manual=prev.manual;assisted=prev.assisted;free=prev.free;cuts=prev.cuts;stamp++;cutHover=null;if(!free){showModel=false;if(tracing){tracing=null;background=lake}}}
 else return;
 S.play('undo');notify()
}
function switchMode(){
 if(phase!=='cut'||tween||ranked||hand!==null)return;
 if(pos){pos=0;sheet=clone(base)}
 hand=null;held=false;points=[];free=!free;showModel=false;if(!free&&tracing){tracing=null;background=lake}notify()
}
function scrapsFrom(old,now){
 const cut=clone(old),q=cut.getContext('2d');q.globalCompositeOperation='destination-out';q.drawImage(now,0,0);
 if(scraps.length>8)scraps.shift();
 scraps.push({cut,start:performance.now(),dir:step===0?-1:1,dx:(Math.random()-.5)*.15,spin:(Math.random()-.5)*.75});
 S.play('scrap',.55)
}
function finish(){
 if(free){
   const area=separate(sheet,level==="advanced"&&!tracing?target:null,!!design);
   if(area<1800){sheet=clone(base);ui.toast(tr('剩紙太小了，這一刀已撤回','剩纸太小了，这一刀已撤回','Too little paper left. Last cut undone.'));hand=null;points=[];dirty();return}
   if(1-area/(W*H*R*R)<=stats.removed+.000001){sheet=clone(base);points=[];hand=null;dirty();return}
   // A slit is a real cut. Tell a first-time cutter how to release the scrap.
   const loss=(1-stats.removed)*W*H*R*R-area;
   if(!cutTip&&moved>20&&loss<2.25*moved*R*R){
     cutTip=true;
     ui.toast(tr('剪口已留下。接著剪到紙邊，或把剪口合成一圈。','剪口已留下。接着剪到纸边，或把剪口合成一圈。','Cut recorded. Continue to the edge or close the loop to release the piece.'))
   }
   manual=true
 }else if(step<outer){
   if(design){
     sheet=clone(base);
     const q=sheet.getContext('2d');q.save();q.scale(R,R);q.globalCompositeOperation='destination-in';
     if(points.length){trace(q,points);q.closePath();q.fill()}else q.fill(new Path2D(design.outline+' Z'));
     q.restore()
   }
   else if(!points.length){stencil(sheet,step)}
   else{
     const a=points.slice();a.push({x:step?-5:245,y:step?305:-5},{x:step?245:-5,y:step?305:-5});
     const q=sheet.getContext('2d');q.save();q.scale(R,R);q.globalCompositeOperation='destination-out';trace(q,a);q.closePath();q.fill();q.restore()
   }
   separate(sheet)
 }else{sheet=clone(base);if(design)pierce(sheet,design.holes[step-1],false);else cutouts(sheet,step-2);separate(sheet)}
 snapshot();
 if(step<outer||free)scrapsFrom(base,sheet);
 if(!free&&step<outer)assisted+=activeAssist;
 base=sheet;stats=evaluate();cuts++;stamp++;
 if(!free)step++;
 held=false;hand=null;points=[];pos=0;assist=false;feedback();notify()
}
function bit(p){
 if(reduced)return;
 for(let i=0;i<2;i++)tiny.push({x:p.x,y:p.y,d:Math.random()*28-14,v:12+Math.random()*16,a:Math.random()*TAU,start:performance.now()})
}
function snip(p,len){
 cycle+=len;painted+=len;
 if(painted>20){painted%=20;snips++;S.play('snip',.78+Math.random()*.2);bit(p);if(snips%4===1)feedback()}
}
function advance(to,actual){
 if(step>=limit||free)return;
 const path=guide[step],end=path.length-1;to=Math.min(end,Math.floor(to));
 if(to<=pos)return;
 if(!pos){activeAssist=0;sheet=clone(base);points=[path[0]]}
 const start=pos,pl=points[points.length-1],dx=pl.x-path[pos].x,dy=pl.y-path[pos].y;
 const ex=actual?clamp((actual.x-path[to].x)*.28,-4,4):0,ey=actual?clamp((actual.y-path[to].y)*.28,-4,4):0;
 for(let i=pos+1;i<=to;i++){
  const f=(i-pos)/(to-pos),p=path[i],fade=Math.min(1,i/20,(end-i)/20);
  points.push({x:p.x+fade*mix(dx,ex,f),y:p.y+fade*mix(dy,ey,f)})
 }
 if(step<outer){
   if(held)activeAssist+=to-start;
   stroke(sheet,points.slice(start),1.28)
 }else{
   let from=start;
   for(let i=start+1;i<=to;i++){
    if(path[i].lift)from=i;
    if(path[i].remove){
      const old=clone(sheet);pierce(sheet,path[i].remove,!design&&step===4);scrapsFrom(old,sheet);
      from=i+1
    }
   }
   if(from<to)stroke(sheet,points.slice(from,to+1),.95)
 }
 pos=to;snip(points[pos],to-start);ui.progress(pos/end);
 if(to===end)finish();dirty()
}
function hold(on){
 if(phase!=='cut'||ranked||free||step>=limit||hand||tween)return;
 held=on;assist=on;offset=0;if(on){S.play('snip',.6);dirty()}
}
function model(){
 const room=Math.max(84,h-56),unit=Math.min(w*.70,room*.76*W/H);
 const zoom=ease(clamp((hinge-.55)/.45,0,1));
 const u= mix(.216*w,unit,zoom);
 const center=(h-36*zoom)*.5+5;
 scale=u/W;px=(w-u)/2;py=center-u*H/W/2;return {u,center}
}
function outline(ctx,b,x,y,width,height){
 ctx.save();ctx.shadowOffsetX=width*.01;ctx.shadowOffsetY=width*.027;ctx.shadowBlur=width*.049;ctx.shadowColor='rgba(52,12,1,.65)';ctx.drawImage(b,x,y,width,height);ctx.restore()
}
function panel(ctx,img,x,y,u,v,flip,shade,lift,cast){
 ctx.save();ctx.translate(x,y);ctx.transform(flip?-1:1,lift,0,1,0,0);
 if(cast)outline(ctx,img,0,0,u,v);else ctx.drawImage(img,0,0,u,v);
 if(shade&&u>1){
  ctx.save();ctx.globalCompositeOperation='source-atop';
  const g=ctx.createLinearGradient(0,0,u,0);g.addColorStop(0,'rgba(69,5,1,'+shade+')');g.addColorStop(.12,'rgba(75,8,0,'+shade*.18+')');g.addColorStop(.82,'rgba(255,206,135,'+shade*.08+')');g.addColorStop(1,'rgba(255,178,129,'+shade*.63+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,u,v);ctx.restore()
 }
 ctx.restore()
}
function concertina(ctx,b,x,y,u,amount,isOpening,cast){
 const theta=Math.PI*amount, cs=Math.cos(theta),s=Math.sin(theta);
 const xs=[0,1,1+cs,2+cs,2+2*cs],zs=[0,0,s,s,2*s];
 const mid=(Math.max.apply(null,xs)+Math.min.apply(null,xs))/2;
 let gap=0;
 for(let i=0;i<4;i++){
  if(isOpening && i && !(i===2?stats.left:stats.right))gap++;
  const fall=gap*clamp(1-amount*2,0,1)*(stats.links===0 ? .42:stats.links===1 ? .65:1);
  const j=i%2?i+1:i,k=i%2?i:i+1;
  const dx=(xs[k]-xs[j])*u,dy=(zs[j]-zs[k])*.21*u;
  const th=u*H/W;
  ctx.save();
  ctx.translate(x+(xs[j]-mid)*u+fall*u*.065,y-th/2-(zs[j]-s)*u*.21+fall*u*.36-i*amount*1.1);
  if(fall)ctx.rotate(.09*fall);
  if(Math.abs(dx)>1){
    ctx.transform(dx/u,dy/u,0,1,0,0);
    if(cast){ctx.shadowColor='rgba(47,15,0,.4)';ctx.shadowOffsetY=(4+zs[j]*8);ctx.shadowBlur=4+zs[j]*9}
    ctx.drawImage(b,0,0,u+.24,th);ctx.shadowColor='transparent';
    if(!isOpening){
     const g=ctx.createLinearGradient(0,0,u,0);
     g.addColorStop(0,'rgba(54,0,0,.25)');g.addColorStop(.06,'rgba(28,0,0,.03)');g.addColorStop(.95,'rgba(255,211,160,.05)');g.addColorStop(1,'rgba(255,200,160,.32)');ctx.fillStyle=g;ctx.fillRect(0,0,u,th);
     if(i%2){ctx.fillStyle='rgba(64,0,0,'+(.08+s*.27)+')';ctx.fillRect(0,0,u,th)}
     ctx.strokeStyle='#ffaf8780';ctx.lineWidth=.75;ctx.strokeRect(0,0,u,th);
     if(amount<.2 && i){ctx.setLineDash([5,4]);ctx.strokeStyle='#ffdf9f';ctx.beginPath();ctx.moveTo(i%2?u:0,1);ctx.lineTo(i%2?u:0,th-1);ctx.stroke()}
    }
  }
  ctx.restore()
 }
}
function textAt(msg,x,y,size,color){
 c.save();c.font='600 '+size+'px "Songti TC","Songti SC",serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color||'#fff2d6';c.shadowColor='#3d1d05';c.shadowOffsetY=1;c.shadowBlur=5;c.fillText(msg,x,y);c.restore()
}
function halfFold(q,b,x,y,u,amount,broken,shadow){
 const co=Math.cos(Math.PI*amount),lift=Math.sin(Math.PI*amount),height=u*H/W;
 const origin=x-u*(1-Math.max(0,co))*.5;
 const split=broken?(1-amount)*.046*u:0;
 function face(flip){
  q.save();q.translate(origin+(flip?-split:split),y-height/2+(flip?split:0));
  if(flip){q.transform(-co,.15*lift,0,1,0,0);if(split)q.rotate(-split/u)}
  if(shadow){q.shadowColor='#38100980';q.shadowBlur=7+lift*9;q.shadowOffsetY=4+lift*8}
  q.drawImage(b,0,0,u+.3,height);q.shadowColor='transparent';
  if(b===blank){
   const g=q.createLinearGradient(0,0,u,0);g.addColorStop(0,'#58160988');g.addColorStop(.05,'#4b0a070a');g.addColorStop(1,flip?'#ff977530':'#400b0628');
   q.fillStyle=g;q.fillRect(0,0,u,height);
   if(flip){q.setLineDash([5,4]);q.strokeStyle='#ffd7ab';q.beginPath();q.moveTo(0,0);q.lineTo(0,height);q.stroke()}
  }
  q.restore()
 }
 face(false);if(Math.abs(co)>.001)face(true)
}
function singleView(now){
 const opening=phase==='open',small=h<330;
 const unit=model().u;
 const flat=opening?Math.min(w*.422,h*.47):Math.min(w*.412,h*.349);
 const u=mix(flat,unit,ease(hinge));
 const y=mix(opening?h*.51:h*.592,h*.5-13,hinge);
 const alpha=clamp(1-4*hinge,0,1);
 if(alpha){
  c.save();c.globalAlpha=alpha;
  if(!opening){
    const z=Math.min(w*.222,h*.159),top=y-u*.625-z*.78-9;
    c.translate(w/2,top);c.rotate(-.048);c.fillStyle='#fff0ce';c.shadowColor='#38160088';c.shadowBlur=7;c.shadowOffsetY=3;
    c.fillRect(-z*1.16,-z*.72,z*2.32,z*1.44);
    c.shadowColor='transparent';c.strokeStyle='#ba965c88';c.strokeRect(-z*1.16+3,-z*.72+3,z*2.32-6,z*1.44-6);
    halfFold(c,ideal,0,0,z,0,false,false);
    c.restore();c.save();c.globalAlpha=alpha;
    const ay=y+u*.625+(small?15:22),slide=reduced?0:Math.sin(now/450)*6;
    c.translate(w/2+slide,ay);c.strokeStyle='#fff4cf';c.lineWidth=1.7;c.lineCap='round';c.beginPath();c.arc(-46,0,6,0,TAU);c.moveTo(-40,0);c.lineTo(46,0);c.lineTo(38,-5);c.moveTo(46,0);c.lineTo(38,5);c.stroke();
    if(h>393)textAt(tr('向 右 對 摺','向 右 对 折','Fold to the right'),0,23,14);
    if(h>442)window.drawShears(c,w*.06,h*.96-ay,-2.95,Math.min(w*.32,h*.2),.22)
  }else{
    const high=Math.min(w*.87,h*.79);
    c.translate(w/2,y);c.rotate(-.025);c.fillStyle='#f9ebce';c.shadowColor='#30100390';c.shadowOffsetY=5;c.shadowBlur=12;
    c.fillRect(-w*.465,-high*.5,w*.93,high);c.shadowColor='transparent';c.strokeStyle='#ba965788';c.strokeRect(-w*.465+6,-high*.5+6,w*.93-12,high-12);
    c.fillStyle='#8b3924';c.font='600 15px "Songti TC",Georgia,serif';c.textAlign='center';c.fillText(motif.title,0,-high*.39);
    if(stats.left){c.strokeStyle='#af281d';c.strokeRect(w*.36,high*.34,21,21);c.fillStyle='#ad291b';c.fillText('剪',w*.36+10.5,high*.34+16)}
  }
  c.restore()
 }
 halfFold(c,opening?sheet:blank,w/2,y,u,hinge,opening&&!stats.left,true)
}
function foldView(now){
 if(design){singleView(now);return}
 const a=model(),u=a.u,y=a.center;
 if(phase==='open'){
   const l=ease(clamp(1-hinge*2,0,1)),ph=w*.58;
   if(l){
    c.save();c.globalAlpha=l;c.translate(w/2,y);
    c.rotate(-.032);
    c.shadowColor='#30100390';c.shadowOffsetY=6;c.shadowBlur=16;
    c.fillStyle='#f6e8c6';c.fillRect(-w*.47,-ph*.5,w*.94,ph);c.shadowColor='transparent';
    c.strokeStyle='#ba99657a';c.strokeRect(-w*.47+6,-ph*.5+6,w*.94-12,ph-12);
    c.fillStyle='#7c4326';c.font='600 14px "Songti TC",serif';c.textAlign='center';c.fillText(tr('連  紋  剪  紙','连  纹  剪  纸','P A P E R   C H A I N'),0,-ph*.335);
    if(stats.links===3){c.strokeStyle='#b53822';c.lineWidth=1.3;c.strokeRect(w*.323,ph*.254,26,26);c.fillStyle='#aa2717';c.font='bold 17px serif';c.fillText('剪',w*.323+13,ph*.254+19);}
    c.restore();
    if(h>360)window.drawShears(c,w*.55,h*.81,-2.8,Math.min(140,w*.36,h*.30),.22);
   }
 }
 if(phase==='fold'&&hinge<.12){
   c.save();c.globalAlpha=clamp(1-hinge/.12,0,1);
   const d=Math.min(54,(h-132)*.19,w*.14);
   c.save();c.translate(w/2,y-u*.82-1.37*d);c.rotate(-.058);
   c.shadowColor='#46220b8a';c.shadowBlur=9;c.shadowOffsetY=4;c.fillStyle='#f7ebce';
   c.fillRect(-2.23*d,-.14*d,4.46*d,1.51*d);c.shadowColor='transparent';c.strokeStyle='#b99156aa';c.strokeRect(-2.23*d+4,-.14*d+4,4.46*d-8,1.51*d-8);
   for(let i=0;i<4;i++)panel(c,pattern,(i-2+(i%2))*d,0,d,d*1.25,i%2,.2,0,true);
   c.restore();
   const zz=(reduced?0:Math.sin(now/480))*6;
   const ay=y+u*.66+32;
   c.save();c.lineWidth=1.8;c.strokeStyle='#fff1ca';c.lineCap='round';c.shadowBlur=4;c.shadowColor='#542700';
   c.beginPath();c.moveTo(w*.67+zz,ay);c.lineTo(w*.33+zz,ay);c.lineTo(w*.33+zz+8,ay-5);c.moveTo(w*.33+zz,ay);c.lineTo(w*.33+zz+8,ay+5);c.stroke();
   c.beginPath();c.arc(w*.67+zz,ay,8,0,TAU);c.fillStyle='#fef3cb80';c.fill();c.stroke();c.restore();
   if(h>356)textAt(tr('向 左 推 摺','向 左 推 折','Slide left to fold'),w/2,ay+27,14);
   if(h>323)window.drawShears(c,w*.55,h*.837,-2.86,Math.min(147,w*.38,h*.32),.22);c.restore()
 }
 concertina(c,phase==='fold'?blank:sheet,w/2,y,u,hinge,phase==='open',true);
 if(phase==='open'&&done&&stats.links<3){
   textAt(tr('斷開的地方，少留了一小截紙','断开的地方，少留了一小截纸','Leave more paper at the fold'),w/2,y-w*.34,15)
 }
}
function drawGuide(b,now){
 if(free){
  if(showModel||tracing){
    const q=overlay.getContext('2d');
    q.clearRect(0,0,overlay.width,overlay.height);
    q.save();q.globalAlpha=showModel ? .28 : .58;
    q.drawImage(showModel?tint:tracing,0,0);
    if(showModel){
      q.globalAlpha=.96;q.fillStyle='#ffe7a1';
      if(design)spans.forEach(a=>q.fillRect(0,a[0]*R,2.2*R,a[1]*R));else{q.fillRect(0,117*R,3.3*R,14*R);q.fillRect((W-3.3)*R,117*R,3.3*R,14*R)}
    }
    q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(b,0,0);q.restore();
    c.drawImage(overlay,px,py,W*scale,H*scale)
  }
  return
 }
 if(step>=limit)return;
 const path=guide[step];
 c.save();c.translate(px,py);c.scale(scale,scale);
 if(design){
  c.save();c.globalAlpha=.32;c.drawImage(tint,0,0,W,H);c.restore();
  c.fillStyle='#ffcf8a';spans.forEach(a=>c.fillRect(0,a[0],2.2,a[1]));
  if(step){c.fillStyle='rgba(255,225,164,.64)';c.fill(new Path2D(design.holes[step-1]))}
 }else{
 if(step<outer){
  c.fillStyle='#ffcf8a';c.fillRect(0,117,3.4,14);c.fillRect(W-3.4,117,3.4,14);
  c.fillStyle='rgba(99,6,0,.2)';c.fill(new Path2D(silhouette[step]+(step?' L-4 305 L244 305Z':' L244 -5 L-4 -5Z')));
  c.strokeStyle='#ffd4a791';c.setLineDash([3,5]);c.lineWidth=1.15;
  if(!step)c.stroke(new Path2D(silhouette[1]));
 }
 c.fillStyle='rgba(255,205,151,.32)';for(let k=Math.max(step-2,0);k<4;k++)decor(c,k);
 if(step>=outer){c.fillStyle='rgba(255,225,164,.62)';decor(c,step-2)}
 }
 c.strokeStyle='#fff4bf';c.lineWidth=1.6/scale;c.lineJoin='round';c.setLineDash([5/scale,4/scale]);
 let segmentEnd=pos+1;
 while(segmentEnd<path.length&&!path[segmentEnd].lift)segmentEnd++;
 trace(c,path.slice(pos,segmentEnd));c.stroke();
 c.setLineDash([]);c.lineCap='round';trace(c,path.slice(pos,Math.min(segmentEnd,pos+25)));c.lineWidth=2.2/scale;c.stroke();
 c.restore()
}
function shears(which){
 if(free&&hand===null||!free&&step>=limit)return;
 let v=free?cutHover:(pos?points[points.length-1]:guide[step][pos]);
 if(!v)return;
 if(!free){
  const path=guide[step],p=path[Math.max(pos-6,0)],q=path[Math.min(pos+10,path.length-1)];
  angTarget=Math.atan2(q.y-p.y,q.x-p.x);
  if(!pos)angTarget=step===0?-1.45:step===1?-1.692:-1.95
 }
 if(which==='under'){
   const old=angle;angle=angTarget;
   const x=px+v.x*scale,y=py+v.y*scale;
   const reach= Math.max(0,Math.cos(angle)*Math.min(134,w*.35)-x, -Math.cos(angle)*Math.min(134,w*.35)-(w-x));
   if(reach>8){const a=angle>=0?1:-1;angle+=a*Math.sign(Math.cos(angle))*Math.min(.85,reach*.008)}
   if(!free&&pos>4&&held){const delta=Math.atan2(Math.sin(angle-old),Math.cos(angle-old));angle=old+delta*.53}
 }
 const open=(hand||held) ? .48+.46*Math.cos(cycle*TAU/20) : .48;
 const xx=px+v.x*scale,yy=py+v.y*scale,len=Math.min(145,w*.36,h*.265);
 if(which==='over'){
   c.save();c.translate(xx,yy);c.rotate(angle);
   c.beginPath();c.rect(-len*1.15,-len*.48,len*1.19,len*.96);c.clip();
   window.drawShears(c,0,0,0,len,open,'under');c.restore()
 }
 window.drawShears(c,xx,yy,angle,len,open,which)
}
function loupe(){
 if(!free||hand===null||!cutHover)return;
 const cx=px+cutHover.x*scale,cy=py+cutHover.y*scale;
 const r=Math.min(45,w*.112,h*.113),x=cx>w*.5?r+14:w-r-14,y=Math.max(r+12,Math.min(h-r-55,cy-32));
 c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,TAU);
 c.fillStyle='#ebd6ae';c.shadowColor='#281508aa';c.shadowOffsetY=3;c.shadowBlur=10;c.fill();
 c.shadowColor='transparent';c.strokeStyle='#7a471e';c.lineWidth=4;c.stroke();c.strokeStyle='#fdd69a';c.lineWidth=2;c.stroke();
 c.clip();const z=scale*2.15;
 c.drawImage(sheet,-cutHover.x*z,-cutHover.y*z,W*z,H*z);
 if(showModel||tracing)c.drawImage(overlay,-cutHover.x*z,-cutHover.y*z,W*z,H*z);
 c.strokeStyle='#fff9df';c.lineWidth=1.4;c.beginPath();c.arc(0,0,3.5,0,TAU);
 c.moveTo(0,-17);c.lineTo(0,-8);c.moveTo(0,8);c.lineTo(0,17);c.moveTo(-17,0);c.lineTo(-8,0);c.moveTo(8,0);c.lineTo(17,0);c.stroke();
 c.restore()
}
function cutView(now){
 model();const u=scale*W,v=scale*H;
 c.save();c.translate(px,py);
 c.shadowColor='#371000ad';c.shadowBlur=10;c.shadowOffsetX=4;c.shadowOffsetY=7;
 c.drawImage(sheet,1.1,1.25,u,v);c.shadowColor='transparent';c.globalCompositeOperation='source-atop';
 c.fillStyle='#560600bb';c.fillRect(1.1,1.25,u,v);
 c.restore();
 for(let i=3;i>0;i--){c.drawImage(sheet,i*.28+px,i*.32+py,u,v)}
 shears('under');c.drawImage(sheet,px,py,u,v);
 if(points.length>1&&(step<outer||free)){
   c.save();c.translate(px,py);c.scale(scale,scale);c.translate(0,-.95);
   trace(c,points);c.strokeStyle='#ffbfa3bd';c.lineWidth=.84;c.stroke();
   c.translate(0,1.2);trace(c,points);c.strokeStyle='#480901bf';c.lineWidth=1.22;c.stroke();c.restore()
 }
 c.save();c.translate(px,py);
 c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,0,u,0);
 g.addColorStop(0,'#ffbf9999');g.addColorStop(.023,'#fff3ce00');g.addColorStop(.965,'#60000000');g.addColorStop(1,'#5a050473');c.fillStyle=g;c.fillRect(0,0,u,v);c.restore();
 drawGuide(sheet,now);
 if(!free&&step<limit&&!held&&!hand){
  const p=guide[step][pos],x=px+p.x*scale,y=py+p.y*scale;
  c.save();c.fillStyle='#fff5d2';c.strokeStyle='#ae3215';c.lineWidth=2;c.beginPath();c.arc(x,y,6,0,TAU);c.fill();c.stroke();
  c.beginPath();c.arc(x,y,12+1.7*Math.sin(now/315),0,TAU);c.strokeStyle='#ffecba';c.stroke();c.restore()
 }
 if(free&&hand===null){
   // Rest the tool just outside the stock; never imply an enforced entry point.
   const len=Math.min(114,w*.28,h*.205);
   window.drawShears(c,px-5,py+v*.32,-1.61,len,.26);
 }
 shears('over');
 scraps=scraps.filter(obj=>{
   let t=(now-obj.start)/(reduced?160:900);if(t>=1)return false;
   t=clamp(t,0,1);c.save();c.globalAlpha=1-ease(clamp((t-.46)/.52,0,1));
   c.translate(w/2+u*t*obj.dx,py+v*.5+obj.dir*v*.16*Math.sin(Math.PI*t)+v*t*t*.68);
   c.rotate(t*obj.spin);c.scale(1-.12*t,1-.5*Math.sin(t*2.84));outline(c,obj.cut,-u*.5,-v*.5,u,v);c.restore();return true
 });
 tiny=tiny.filter(o=>{
  const t=(now-o.start)/700;if(t>=1)return false;
  c.save();c.globalAlpha=1-t;c.translate(px+scale*o.x+t*o.d,py+scale*o.y+t*t*88-o.v*t);c.rotate(7*t+o.a);c.fillStyle='#ea3821';
  c.beginPath();c.moveTo(-2,-3);c.lineTo(2,0);c.lineTo(-2,3);c.fill();c.restore();return true
 });
}


function bounds(){
 const width=Math.max(40,Math.min(w*.88,(h-58)*.70));
 return {x:(w-width)/2,y:(h-42-width*4/3)/2,width,height:width*4/3}
}
function frameArt(image,name,keep){
 record=[];scraps=[];tiny=[];points=[];pos=0;
 stop();visible=true;wind=0;art=image;craftName=name;phase='scene';done=true;motif=design=null;tracing=null;
 if(!keep){background=lake;viewer={x:.5,y:name==='kite' ? .295:.59,size:name==='kite' ? .57:.69}}
 resize();notify()
}
function sceneOn(q,ww,hh,includePaper){
  q.save();q.beginPath();q.rect(0,0,ww,hh);q.clip();
  if(!sceneLake)sceneLake=window.CraftLandscape();
  const b=background&&background!==lake&&background.naturalWidth?background:sceneLake;
  const bw=b.naturalWidth||b.width,bh=b.naturalHeight||b.height;
  q.fillStyle='#d6d8bf';q.fillRect(0,0,ww,hh);
  if(bw&&bh){
    const s=Math.max(ww/bw,hh/bh);
    q.drawImage(b,(ww-bw*s)/2,(hh-bh*s)/2,bw*s,bh*s)
  }
  if(includePaper){
   const u=viewer.size*ww/4;
   q.save();q.shadowColor='rgba(34,14,6,.32)';q.shadowOffsetY=.012*ww;q.shadowBlur=.016*ww;
   if(art){
    const gust=craftName==='kite'?Math.sin(wind)*.67+Math.sin(2.23*wind)*.33:0;
    const x=(viewer.x+.025*gust)*ww,y=(viewer.y+.013*gust)*hh,k=viewer.size*ww;
    if(craftName==='kite'){
      q.beginPath();q.moveTo(x,y+k*.09);q.quadraticCurveTo(x+(.05+gust*.036)*ww,hh*.86,ww*.19,hh*1.02);
      q.lineWidth=ww*.0025;q.strokeStyle='#fff6dbd6';q.stroke()
    }
    q.translate(x,y);q.rotate(craftName==='kite'?-.16+gust*.065:-.09);q.drawImage(art,-k/2,-k/2,k,k)
   }else if(design)halfFold(q,sheet,viewer.x*ww,viewer.y*hh,u*2,0,!stats.left,false);
   else concertina(q,sheet,viewer.x*ww,viewer.y*hh,u,0,true,false);
   q.restore()
  }
  q.restore()
}
function sceneView(){
 const r=bounds();
 c.save();c.translate(r.x,r.y);c.shadowColor='rgba(22,8,0,.64)';c.shadowBlur=19;c.shadowOffsetY=9;c.fillStyle='#fff3d9';
 c.fillRect(-6,-6,r.width+12,r.height+12);c.shadowColor='transparent';sceneOn(c,r.width,r.height,true);c.restore()
}
function exportPic(size,quality){
 const a=surface(size,size*4/3),q=a.getContext('2d');sceneOn(q,a.width,a.height,true);
 return a.toDataURL('image/jpeg',quality||.94)
}
function print(){return window.paperPattern(sheet,stats,manual||level!=='guided',motif)}
function draw(now){
 frame=0;if(!visible||(!blank&&!art)||!w||!h||!canvas.clientWidth)return;
 const dt=last?clamp(now-last,0,48):16;last=now;
 if(tween){
   const t=clamp((now-tween.start)/tween.duration,0,1);
   hinge=mix(tween.from,tween.to,ease(t));
   if(t>=1){const f=tween.fn;tween=null;f()}
 }
 if(held&&step<limit&&!free){
  const path=guide[step],target=step<outer?Math.max(180,path.length*.39):Math.max(95,Math.min(565,path.length*.69));
  offset+=dt*target*.001;advance(pos+Math.floor(offset));offset%=1
 }
 if(!reduced&&craftName==='kite'&&phase==='scene'&&!drag&&!document.hidden){
   wind+=dt*.00155;dirty()
 }
 c.clearRect(0,0,w,h);
 if(phase==='cut'){cutView(now);loupe()}else if(phase==='scene')sceneView();else foldView(now);
 if(tween||held||tiny.length||scraps.length||(!reduced&&(phase==='fold'||(phase==='cut'&&!free&&step<limit&&!hand))))dirty()
}
function xy(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function local(p){return {x:clamp((p.x-px)/scale,-16,W+16),y:clamp((p.y-py)/scale,-16,H+16)}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function span(){const a=Array.from(fingers.values());return a.length>1?dist(a[0],a[1]):0}
function down(e){
 if(!visible||tween||(!blank&&!art)||held||e.button>0)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 const p=xy(e);fingers.set(e.pointerId,p);
 if(phase==='scene'){drag={p,x:viewer.x,y:viewer.y,z:viewer.size,g:span()};return}
 if(phase==='fold'||phase==='open'&&done)return void (drag={p});
 if(phase!=='cut'||hand)return;
 if(!free&&step===limit){drag={p,g:span()};return}
 const a=local(p);moved=0;
 if(free){
  
  if(p.x<px-26||p.x>px+W*scale+26||p.y<py-26||p.y>py+H*scale+26)return;
  if(a.x<3)a.x=-2;if(a.x>W-3)a.x=W+2;if(a.y<3)a.y=-2;if(a.y>H-3)a.y=H+2;
  hand=e.pointerId;sheet=clone(base);cutHover=a;points=[a];angTarget=-1;dirty()
 }else{
  const next=guide[step][pos];
  if(dist(next,a)*scale>50){ui.toast(tr('從亮點起剪，沿虛線慢慢走','从亮点起剪，沿虚线慢慢走','Start at the dot and follow the line.'));return}
  hand=e.pointerId;drag={p:next};painted=17;dirty()
 }
}
function move(e){
 if(!fingers.has(e.pointerId)||tween)return;
 const p=xy(e);fingers.set(e.pointerId,p);
 if(phase==='scene'&&drag){
   const r=bounds();
   viewer.size=clamp(drag.z*(drag.g?span()/drag.g:1),.36,.98);
   const m=viewer.size*.5,margin=m*(art?(craftName==='kite' ? .69:.8):design ? .48:.29);
   viewer.x=clamp(drag.x+(p.x-drag.p.x)/r.width,m,1-m);
   viewer.y=clamp(drag.y+(p.y-drag.p.y)/r.height,margin,1-margin);dirty();return
 }
 if(phase==='fold'&&drag){
   const prev=hinge;
   hinge=clamp((design?Math.abs(drag.p.x-p.x):drag.p.x-p.x)/(w*.64),0,1);
   if(Math.floor(prev*6)!==Math.floor(hinge*6))S.play('rub',.65);
   dirty();return
 }
 if(phase==='cut'&&step===limit&&!free&&drag&&(span()-drag.g>w*.16||p.x-drag.p.x>w*.21)){unfold();drag=null;return}
 if(phase!=='cut'||hand!==e.pointerId)return;
 const a=local(p);
 if(free){
   const last=points[points.length-1],d=dist(a,last);if(d<.7)return;
   moved+=d;angTarget=Math.atan2(a.y-last.y,a.x-last.x);cutHover=a;
   stroke(sheet,[last,a],1.8);points.push(a);snip(a,d);dirty()
 }else{
   const path=guide[step];let best=pos,nearest=33/scale;
   for(let i=pos;i<Math.min(pos+64,path.length);i++){const d=dist(a,path[i]);if(d<nearest){best=i;nearest=d}}
   if(best>pos){moved+=best-pos;advance(best,a)}
   if(hand!==null&&step>=outer&&step<limit&&guide[step][pos]&&guide[step][pos].remove&&pos+1<guide[step].length)advance(pos+1)
   if(hand!==null&&pos>0&&path.length-pos<9)advance(path.length-1)
 }
}
function up(e){
 if(!fingers.has(e.pointerId))return;
 if(free&&phase==="cut"&&e.type==="pointerup"&&hand===e.pointerId)move(e);
 fingers.delete(e.pointerId);
 if(tween)return;
 if(phase==='fold'&&drag){if(hinge>.24)fold();else shift(0,290,dirty)}
 else if(phase==='open'&&done&&drag&&xy(e).x-drag.p.x>65)scene();
 else if(phase==='cut'&&hand===e.pointerId){
   if(free){
    if(moved<4||e.type==='pointercancel'){sheet=clone(base);points=[];cutHover=null}
    else{
     const p=points[points.length-1],first=points[0];
     if(dist(first,p)<8&&moved>16)stroke(sheet,[p,first],1.8);
     else if(p.x<3||p.y<3||p.x>W-3||p.y>H-3)stroke(sheet,[p,{x:p.x<3?-2:p.x>W-3?W+2:p.x,y:p.y<3?-2:p.y>H-3?H+2:p.y}],1.8);
     finish()
    }
   }else if(!moved&&e.type==='pointerup')advance(pos+18);
   hand=null;dirty();notify()
 }
 drag=null;
 if(phase==='scene')dirty();
 if(phase==='scene'&&fingers.size===1)drag={p:Array.from(fingers.values())[0],x:viewer.x,y:viewer.y,z:viewer.size,g:0}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dirty()});
canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
return {start,resize,stop,state,drawPlan,thumbnail,frameArt,chooseLevel,toggleModel,modelCard,fold,hold,switchMode,unfold,undo,scene,returnToCut,photo,tracePhoto,print,exportPic}
}
window.PaperWorkshop=PaperWorkshop;
})();
