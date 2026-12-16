// The same painters work in CSS pixels on screen and in print pixels on the postcard.
const tau = 2 * Math.PI;
const wrap = x => x - Math.floor(x);
function random(seed) {
  return () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
}
const rand = random(125);
const motes = Array.from({length:420}, () => ({
  x:rand(), y:rand(), z:rand(), phase:rand()*tau, speed:rand(), tilt:rand()
}));
const clamp = x => Math.min(1, Math.max(0, x));
function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;
  c.fillRect(x-r,y-r,r*2,r*2);
}

// Generate one tile of translucent, layered clouds. The two edges meet so that
// advection can loop without the clouds jumping when the direction changes.
function cloudTile() {
  const tile=document.createElement('canvas');
  tile.width=768; tile.height=320;
  const c=tile.getContext('2d'), rng=random(553);
  for (let step=0;step<7;step++) {
    const layer=document.createElement('canvas');
    layer.width=6*2**step; layer.height=3*2**step;
    const b=layer.getContext('2d');
    for(let y=0;y<layer.height;y++) for(let x=0;x<layer.width;x++) {
      const v=Math.floor(255*rng());
      b.fillStyle='rgb('+v+','+v+','+v+')';
      b.fillRect(x,y,1,1);
    }
    c.globalAlpha=step===0 ? 1 : .45*.67**(step-1);
    c.drawImage(layer,0,0,768,320);
  }
  const pixels=c.getImageData(0,0,768,320);
  const a=pixels.data;
  for(let i=0;i<a.length;i+=4){
    const x=(i/4)%768, y=Math.floor(i/3072)/320;
    const f=clamp((a[i]-54)/147);
    const alpha=clamp((f+.49-1.32*y)*2.4)*clamp(Math.min(x,768-x)/45);
    a[i]=Math.round(34+149*f);
    a[i+1]=Math.round(52+144*f);
    a[i+2]=Math.round(75+137*f);
    a[i+3]=Math.round(255*alpha);
  }
  c.putImageData(pixels,0,0);
  return tile;
}

function sun(c,w,h,t,x,y) {
  const r=Math.min(w,h)*.094;
  glow(c,x,y,r*6,'#ffb43ba6');
  glow(c,x,y,r*3,'#ffe789ed');
  c.save();
  c.translate(x,y);
  c.rotate(.033*t);
  const rays=c.createRadialGradient(0,0,r*.9,0,0,r*6);
  rays.addColorStop(0,'#fff8bb68');
  rays.addColorStop(1,'#fff8bb00');
  c.fillStyle=rays;
  for(const p of motes.slice(0,36)){
    c.beginPath(); c.moveTo(0,0);
    c.arc(0,0,(3+p.y*3)*r,p.phase,p.phase+.082*p.x);
    c.fill();
  }
  c.restore();
  const disc=c.createLinearGradient(x,y-r,x,y+r);
  disc.addColorStop(0,'#ffffed');disc.addColorStop(1,'#ffd378');
  c.fillStyle=disc;
  c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  c.save();
  c.translate(x,h*.918);c.scale(1,.28);
  glow(c,0,0,2.9*r,'#ffe37eb8');
  c.restore();
  c.fillStyle='#fff8cf';
  for(const p of motes.slice(0,108)){
    const xx=x+(p.x-.5)*r*3+Math.sin(p.phase+2*t)*4;
    c.globalAlpha=.26+.6*Math.sin(p.phase+t*1.44)**2;
    c.fillRect(xx,h*(.82+p.y*.18),p.z*r*.35,1.6*p.speed);
  }
  for(const p of motes.slice(0,84)){
    c.globalAlpha=.25+.7*Math.sin(p.phase+t*1.6)**2;
    c.beginPath();c.arc(p.x*w+15*Math.cos(t+p.phase),h*wrap(p.y-t*.02*p.speed),.6+p.z*1.9,0,tau);c.fill();
  }
  c.globalAlpha=1;
}

function shower(c,w,h,t,x,power,storm) {
  const unit=Math.max(.64, Math.min(w,h)/630);
  const count=Math.round((88+power*310)*(w<h?.66:1));
  const slope=(storm?.295:.105)+.026*Math.sin(t);
  c.lineCap='round';
  for(let i=0;i<count;i++){
    const p=motes[i];
    const y=wrap(p.y+t*(.55+p.z*.8))*h;
    const xx=wrap(p.x-slope*y/w)*w;
    const len=unit*(7+26*p.z)*(storm?1.4:1);
    // Finger position controls the location of the heaviest rain.
    const envelope=Math.exp(-(((xx-x+slope*(y-h*.42))/(.21*w))**2));
    c.globalAlpha=(.23+.62*p.z)*(.29+.71*envelope);
    c.lineWidth=unit*(.64+1.04*p.z);
    c.strokeStyle=p.tilt>.27?'#f1fbff':'#4880aa';
    c.beginPath();c.moveTo(xx,y);c.lineTo(xx+slope*len,y-len);c.stroke();
  }
  c.strokeStyle='#ffffff';
  for (const p of motes.slice(0,Math.floor(15+power*50))) {
    const imageW=Math.max(w,h*1.7778);
    const u=(p.x*w-(w-imageW)*.51)/imageW;
    if(u<.22 || u>.89 || (u>.54 && u<.63 && p.y<.42))continue;
    const age=wrap(p.phase+t*(.84+p.speed*.42));
    c.globalAlpha=Math.sin(age*Math.PI)*.51;
    c.lineWidth=unit;
    c.beginPath();c.ellipse(w*p.x,h*(.82+.18*p.y),20*unit*age,3.4*unit*age,0,0,tau);c.stroke();
  }
  c.globalAlpha=1;
}

function lightning(c,w,h,x,y,age,seed,still) {
  const alpha=still?.85:clamp((1.35-age)*1.6)*Math.exp(-age*1.45);
  if (alpha<=0) return;
  const r=random(seed),unit=Math.max(.74,Math.min(w,h)/690);
  c.save();
  c.globalAlpha=alpha;
  const end=h*(.48+.28*y);
  const start=x+.1*w*(x>w*.5?-1:1);
  glow(c,start,.18*h,Math.min(w,h)*.42,'#dce6fbdc');
  function bolt(x1,y1,x2,y2,branch){
    const steps=branch?18:46;
    const path=new Path2D();
    path.moveTo(x1,y1);
    for(let i=1;i<=steps;i++){
      const a=i/steps;
      const xx=x1+(x2-x1)*a+(y2-y1)*(.034*Math.sin(17*a)+.086*(r()-.5))*Math.sin(Math.PI*a);
      const yy=y1+(y2-y1)*a;
      path.lineTo(xx,yy);
      if(!branch && [8,15,22,27,34].includes(i)) {
        bolt(xx,yy,xx+(i%2?-1:1)*(.12+.18*r())*end,yy+(.11+.2*r())*end,true);
      }
    }
    c.lineWidth=(branch?.95:2.5)*unit;
    c.strokeStyle=branch?'#e5f5ffcd':'#fff';
    c.shadowBlur=13*unit;
    c.shadowColor='#c6ddff';c.stroke(path);
    if(!branch)c.stroke(path);
  }
  bolt(start,-3,x,end,false);
  c.restore();
}

// Sample the ink above each point once. Snow collects on the upper edges of
// ridges, branches and roof tiles, leaving the undersides and lake in shadow.
function snowCover(art){
  const layer=document.createElement('canvas');
  const w=layer.width=art.naturalWidth, h=layer.height=art.naturalHeight;
  const c=layer.getContext('2d');
  c.drawImage(art,0,0);
  const pixels=c.getImageData(0,0,w,h), a=pixels.data;
  const ink=new Uint8Array(w*h);
  for(let i=0;i<ink.length;i++) ink[i]=(a[4*i]+2*a[4*i+1]+a[4*i+2])/4;
  for(let i=0;i<ink.length;i++){
    const light=ink[i], y=i/ink.length;
    const water=y>.8 && i%w>w*.29 && i%w<w*.78;
    const edge=y<.5 || water ? 0 :
      clamp((ink[i-w]*.55+ink[i-3*w]*.3+ink[i-9*w]*.15-light)/60);
    const wash=light+(.09+.81*edge)*(255-light);
    a[4*i]=wash*.97-10;
    a[4*i+1]=wash;
    a[4*i+2]=wash*.95+21;
  }
  c.putImageData(pixels,0,0);
  return layer;
}

function crystalPath(){
  const path=new Path2D();
  for(let i=0;i<6;i++){
    const a=i*tau/6, x=Math.cos(a), y=Math.sin(a);
    path.moveTo(0,0);path.lineTo(10*x,10*y);
    for(const side of [-1,1]){
      path.moveTo(5*x,5*y);
      path.lineTo(7.5*x+side*2.3*y,7.5*y-side*2.3*x);
    }
  }
  return path;
}

function snowfall(c,w,h,t,snow,crystal){
  const unit=Math.max(.73,Math.min(w,h)/600);
  const density=(82+335*snow.power)*Math.min(1,Math.sqrt(w/h)*.85);
  c.save();
  c.fillStyle='#fff';
  c.strokeStyle='#fff';
  c.lineCap='round';
  for(let i=0;i<density;i++){
    const p=motes[i], depth=.24+.76*p.z;
    const fall=wrap(p.y+snow.fall*depth*(.076+.086*p.speed));
    const sway=Math.sin(p.phase+t*(.54+.46*p.speed))*.041+.018*Math.sin(2*fall*tau+p.phase);
    const x=wrap(p.x+depth*(snow.drift+sway))*w;
    const y=(fall*1.06-.03)*h;
    const radius=unit*(.66+2.4*p.z**2);
    c.globalAlpha=(.36+.62*depth)*clamp((density-i)/9)*clamp((1-fall)*15);
    if(p.z>.90 && p.tilt>.38){
      const scale=unit*(.52+.69*p.speed);
      c.save();
      c.translate(x,y);
      c.rotate(p.phase+t*(p.tilt-.65)*2.2);
      c.scale(scale,scale*(.58+.42*Math.abs(Math.sin(p.phase+t))));
      c.lineWidth=1.55;
      c.stroke(crystal);
      c.restore();
    } else {
      c.beginPath();c.arc(x,y,radius,0,tau);c.fill();
    }
  }
  c.restore();
}

function wind(c,w,h,t,y,power){
  const unit=Math.max(.72,Math.min(w,h)/700);
  for(const [i,p] of motes.slice(0,52).entries()){
    const a=1.7*t+p.phase;
    const x=wrap(p.x+t*(.062+.155*p.speed));
    const yy=h*(.1+.76*p.y+.105*Math.sin(a*.55+x*6)+.3*(y-.5));
    const size=unit*(.38+p.z*1.25);
    c.save();
    c.translate((1.12*x-.06)*w,yy);
    c.rotate(a*.72+.62*Math.sin(a));
    c.scale(size,size*(.15+.85*Math.abs(Math.cos(a*.84))));
    c.globalAlpha=(.31+.65*p.z)*(.67+.33*power);
    const g=c.createLinearGradient(-11,0,9,5);
    const colors=i%4 ? ['#e2e6ae','#84a976','#33585a'] : ['#fff2ec','#f4b8b3','#c26564'];
    colors.forEach((color,j)=>g.addColorStop(j/2,color));
    c.fillStyle=g;c.beginPath();c.moveTo(-13,0);
    c.quadraticCurveTo(0,-12,15,-3);c.quadraticCurveTo(-2,11,-13,0);c.fill();
    c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-3,3,10,-2);
    c.lineWidth=.72;c.strokeStyle='#fffdf9bb';c.stroke();c.restore();
  }
}

export function createWeather(canvas) {
  const c=canvas.getContext('2d'), art=new Image();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let tile,active=false,raf=0,previous=0,t=0,travel=0,dir=1,seed=1;
  let w,h,x=.61,y=.34,age=0;
  let state={type:'sun',x,y,power:.75};
  const bolt={x,y};
  const snow={fall:0,drift:0,cover:0,power:0};
  let winter,crystal;
  function render() {
    const {type,power}=state;
    const storm=type==='storm', wet=storm||type==='rain';
    const imageW=Math.max(w,h*1.7778);
    c.fillStyle='#f6f2e9';c.fillRect(0,0,w,h);
    if(art.naturalWidth)c.drawImage(art,(w-imageW)*.51,0,imageW,h);
    // An image header exposes dimensions before all pixels have arrived.
    // Never cache the winter layer from a partially loaded landscape.
    if(type==='snow' && art.complete && art.naturalWidth && location.protocol!=='file:'){
      if(!winter)winter=snowCover(art);
      c.globalAlpha=.57+.43*snow.cover;
      c.drawImage(winter,(w-imageW)*.51,0,imageW,h);
      c.globalAlpha=1;
    }
    if(type!=='clear'){
      const tint=c.createLinearGradient(0,0,0,h);
      tint.addColorStop(0,({sun:'#fadc8d86',storm:'#243856fa',rain:'#789ab4fc',wind:'#9ad4e4ad',snow:'#7794b5ed'})[type]);
      tint.addColorStop(.6,({sun:'#fff2c425',storm:'#1a3356ad',rain:'#5c81a464',wind:'#e1f3e622',snow:'#8aafce56'})[type]);
      tint.addColorStop(1,({sun:'#ffeeb122',storm:'#122845a6',rain:'#31587c51',wind:'#accdab20',snow:'#4276a528'})[type]);
      c.fillStyle=tint;c.fillRect(0,0,w,h);
    }
    const center=w*(.08+.84*x);
    if(type==='sun')sun(c,w,h,t,center,h*(.12+.383*y));
    if(wet || type==='wind' || type==='snow'){
      c.globalAlpha=storm?.87:wet?.55:type==='snow'?.24:.1;
      const drift=wrap(.5+travel*.025)*w;
      for(let dx of [-w,0,w])c.drawImage(tile,drift+dx,0,w,h*.65);
      c.globalAlpha=1;
    }
    if(storm)lightning(c,w,h,w*(.08+.84*bolt.x),bolt.y,age,seed,reduced.matches);
    if(wet)shower(c,w,h,t,center,power,storm);
    if(type==='snow'){
      if(!crystal)crystal=crystalPath();
      snowfall(c,w,h,t,snow,crystal);
    }
    if(type==='wind')wind(c,w,h,travel,y,power);
  }
  function fit(){
    if(!active)return;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    render();
  }
  function animate(now) {
    raf=0;
    if(!active||document.hidden)return;
    if(now-previous>=30){
      const dt=Math.min(.08,(now-previous)/1000);
      previous=now;t+=dt;age+=dt;
      travel+=dt*(state.type==='wind'?dir*(.45+state.power*2):.45);
      x+=(state.x-x)*(1-Math.exp(-dt*15));
      y+=(state.y-y)*(1-Math.exp(-dt*15));
      if(state.type==='snow'){
        // Integrate speed so moving a hand changes course without jumps.
        snow.power+=(state.power-snow.power)*(1-Math.exp(-dt*7));
        snow.drift+=dt*(x-.5)*.32;
        snow.fall+=dt*(.68+snow.power*.56);
        snow.cover=clamp(snow.cover+dt*(.05+.14*snow.power));
      }
      render();
    }
    raf=requestAnimationFrame(animate);
  }
  function resume(){
    cancelAnimationFrame(raf);
    if(!active||document.hidden)return;
    fit();
    if(!reduced.matches)raf=requestAnimationFrame(animate);
  }
  function show(value){
    active=value;
    if(value){
      if(!tile)tile=cloudTile();
      if(!art.src){art.onload=fit;art.src='./assets/landscape.webp';}
      window.addEventListener('resize',fit);
      document.addEventListener('visibilitychange',resume);
      reduced.addEventListener('change',resume);
    }else{
      window.removeEventListener('resize',fit);
      document.removeEventListener('visibilitychange',resume);
      reduced.removeEventListener('change',resume);
    }
    resume();
  }
  function apply(next){
    if(next.type==='snow'){
      if(state.type!=='snow')snow.cover=0;
      if(state.type!=='snow'||reduced.matches)snow.power=next.power;
      if(reduced.matches){snow.drift=(next.x-.5)*.32;snow.cover=next.power;}
    }
    if(next.type==='wind' && Math.abs(next.x-state.x)>.012)dir=Math.sign(next.x-state.x);
    if(next.strike){age=0;seed++;bolt.x=next.x;bolt.y=next.y;}
    state=next;
    if(reduced.matches){x=state.x;y=state.y;render();}
  }
  return {show,apply};
}
