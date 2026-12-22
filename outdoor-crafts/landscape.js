/* Canvas-only fallback for file viewers that isolate each local image.
   Never draw an unexportable bitmap onto an artwork canvas. */
(function(win){
'use strict';
win.CraftLandscape=function(){
 const width=1200,height=1600;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 let seed=452257;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const sin=Math.sin,cos=Math.cos;
 const sky=c.createLinearGradient(0,0,0,height);
 ['#7caaaa','#e4cfac','#ffeac4','#afcabe','#60898a','#214c50'].forEach((a,i)=>sky.addColorStop([0,.19,.33,.46,.73,1][i],a));
 c.fillStyle=sky;c.fillRect(0,0,width,height);
 const halo=c.createRadialGradient(856,274,45,856,274,326);halo.addColorStop(0,'#fff5cc');halo.addColorStop(1,'#ffe7a900');c.fillStyle=halo;c.fillRect(0,0,width,700);
 c.fillStyle='#de7242';c.beginPath();c.arc(856,274,67,0,7);c.fill();
 function range(y,depth,color,offset,phase){
  const g=c.createLinearGradient(0,y-depth,0,y+depth*.75);
  g.addColorStop(0,color);g.addColorStop(1,'#fbe9c8bb');
  c.fillStyle=g;c.beginPath();c.moveTo(0,670);
  let v=0;
  for(let i=0;i<width+6;i+=3){
   v=v*.85+rand()*9-4.5;
   const a=i*.006+phase;
   c.lineTo(i,y-depth*(Math.pow((1+sin(a))*.5,2)+.18*cos(a*4)+.04*cos(a*11)+.03*sin(a*24))+v-offset*(i/width-.5))
  }
  c.lineTo(width,670);c.closePath();c.fill()
 }
 range(436,155,'#93a49b',90,1.1);range(524,180,'#74908b',-90,-.7);range(590,180,'#587a77',60,2.2);
 const fog=c.createLinearGradient(0,480,0,670);fog.addColorStop(0,'#f7f0d600');fog.addColorStop(1,'#fbefd6');
 c.fillStyle=fog;c.fillRect(0,480,width,190);
 function pine(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#193f39';c.fillRect(-1,-35,2,36);
  for(let i=0;i<22;i++){
   const z=rand()*36,k=(i%2?1:-1)*(1+z*.25)*(.4+rand()*.75);
   c.beginPath();c.moveTo(0,z-41);c.lineTo(k,z-32);c.lineTo(-k*.33,z-34);c.fill()
  }
  c.restore()
 }
 function shore(flip,span,depth){
  c.save();if(flip){c.translate(width,0);c.scale(-1,1)}
  c.fillStyle='#244846';c.beginPath();c.moveTo(0,670);
  for(let x=0;x<span;x+=3){
   const a=x/span;const y=667-depth*(1-a)*(.78+.16*cos(a*9)+.06*sin(a*24))-rand()*4;
   c.lineTo(x,y);
  }
  c.lineTo(span,670);c.closePath();c.fill();
  for(let i=0;i<160;i++){const a=rand();pine(a*span,669-depth*(1-a)*(.78+.16*cos(a*9)+.06*sin(a*24)),.22+rand()*(1-a)*1.8)}
  c.restore()
 }
 shore(true,383,145);shore(false,550,212);
 for(let i=0;i<6;i++){
   const x=415+rand()*265,y=130+rand()*155,k=8+rand()*17;
   c.lineWidth=3;c.strokeStyle='#313931';c.beginPath();c.moveTo(x-k,y);c.quadraticCurveTo(x-4,y+1,x,y+9);c.quadraticCurveTo(x+9,y-6,x+k,y-7);c.stroke()
 }
 // Reflections break into thin horizontal washes.
 for(let y=671;y<1310;y+=2){
   const v=(y-670)/640;
   c.globalAlpha=.62*(1-v);c.drawImage(canvas,0,Math.round(664-v*545),width,3,(rand()-.5)*v*175, y,width,2)
 }
 for(let i=0;i<5500;i++){
   const v=rand(),y=672+v*930,x=rand()*width;
   c.fillStyle=i%2?'#1e5053':'#fff4d1';c.globalAlpha=rand()*.17;
   c.fillRect(x,y,rand()*135*(.2+v),.6+v*2);
   if(i%10===0){c.globalAlpha=rand()*.42;c.fillStyle='#ffe5ad';c.fillRect(856+(rand()-.5)*(100+v*300),y,rand()*48,1+v)}
 }
 c.globalAlpha=1;
 function leaf(x,y,a,length,tint){
   c.save();c.translate(x,y);c.rotate(a);c.fillStyle=tint;
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.42,-length*.17,length,length*.15);
   c.quadraticCurveTo(length*.3,length*.09,0,0);c.fill();c.restore()
 }
 function branch(x,y,a,len,n){
   const xx=x+cos(a)*len,yy=y+sin(a)*len;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.37,y+sin(a)*len*.3,xx,yy);c.lineWidth=n*n*.95+.8;c.strokeStyle='#273625';c.stroke();
   if(n){branch(xx,yy,a+(rand()-.7)*.8,len*.7,n-1);branch(xx,yy,a+.72-rand()*.4,len*.63,n-1)}
   else for(let i=0;i<7;i++)leaf(xx,yy,rand()*2.8-.8,35+rand()*122,['#223629eb','#3f552bee','#846426e3','#bb551bdb'][Math.floor(rand()*4)])
 }
 branch(-85,62,-.18,288,4);branch(-50,115,.49,152,3);
 const data=c.getImageData(0,0,width,height),d=data.data;
 for(let i=0;i<d.length;i+=4){const v=rand()*11-5.5;d[i]+=v;d[i+1]+=v;d[i+2]+=v}
 c.putImageData(data,0,0);
 return canvas
};
})(window);
