// Local coordinates follow the high-street frontage, rotated 43.4° from east.
// Base positions and levels adapted from © OpenStreetMap contributors, ODbL.
export const boundary=[[-34.4,-40.3],[9,-39.9],[8.2,-30.5],[17.3,-30.4],[17.5,-27.2],[26.5,-27.1],[29.1,-22.4],[65.7,-25.1],[65.8,-21.7],[75.1,-22.2],[77.6,.5],[42.8,6.6],[44.2,14.5],[38.2,20.3],[41.8,30.7],[16,42.3],[14.5,46.4],[4.1,50.9],[4.8,55.9],[-44.4,55.2]]
export const walls=[]
const pi=Math.PI,cos=Math.cos,sin=Math.sin
let seed=1879
function ran(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
const choose=a=>a[Math.floor(ran()*a.length)]
const ivory=0xfff9e9,cream=0xffdd91,white=0xfffef4,teal=0x529aab,slate=0x47748b,concrete=0xced6ce
const glass=[0x66838a,0x839da5,0x507181,0x819d9f,0x486674,0x88aeb8,0x677d80]
let out,uout,off,type=0,C=1,S=0,X=0,Z=0
function at(x,z,a,fn){
 const save=[X,Z,C,S];X+=x*C-z*S;Z+=x*S+z*C;let c=C*cos(a)-S*sin(a);S=S*cos(a)+C*sin(a);C=c
 fn();[X,Z,C,S]=save
}
function point(x,y,z){return [X+x*C-z*S,y,Z+x*S+z*C]}
function wall(x,z,w,d){
 let p=point(x,0,z);walls.push([p[0],p[2],C,S,w/2,d/2])
}
function tone(c,l){
 return (Math.min(255,(c>>>16)*l)|0)<<16|(Math.min(255,(c>>>8&255)*l)|0)<<8|Math.min(255,(c&255)*l)|0
}
function put(a,b,c,col){
 out[off++]=a[0];out[off++]=a[1];out[off++]=a[2]
 out[off++]=b[0];out[off++]=b[1];out[off++]=b[2]
 out[off++]=c[0];out[off++]=c[1];out[off++]=c[2]
 uout[off++]=(type<<24)|col
}
function face(a,b,c,d,col){put(a,b,c,col);put(a,c,d,col)}
function front(x,y,z,w,h,col,lit=true){
 const l=x-w/2,r=x+w/2
 face(point(l,y,z),point(r,y,z),point(r,y+h,z),point(l,y+h,z),lit?tone(col,.91+.096*S-.055*C):col)
}
function tile(x,y,z,w,d,col){
 const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2
 face(point(l,y,t),point(r,y,t),point(r,y,b),point(l,y,b),col)
}
function box(x,y,z,w,h,d,col){
 const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2,h1=y+h
 const v0=point(l,y,b),v1=point(r,y,b),v2=point(r,y,t),v3=point(l,y,t),u0=point(l,h1,b),u1=point(r,h1,b),u2=point(r,h1,t),u3=point(l,h1,t)
 face(u0,u1,u2,u3,col)
 face(v3,v2,u2,u3,tone(col,.91+.096*S-.055*C))
 face(v0,v1,u1,u0,tone(col,.91-.096*S+.055*C))
 face(v0,v3,u3,u0,tone(col,.91+.096*C+.055*S))
 face(v1,v2,u2,u1,tone(col,.91-.096*C-.055*S))
 if(y>.35)face(v0,v1,v2,v3,tone(col,.65))
}
function cyl(x,y,z,r,h,col,n=9,rt=r){
 const b=point(x,y+h,z);let p=point(x+r,y,z),q=point(x+rt,y+h,z)
 for(let i=1;i<=n;i++){
  let t=i*2*pi/n,u=cos(t),v=sin(t),a=point(x+u*r,y,z+v*r),d=point(x+u*rt,y+h,z+v*rt)
  face(p,q,d,a,tone(col,.88+.17*cos(t+2.47+Math.atan2(S,C))))
  put(b,q,d,col);p=a;q=d
 }
}
function oval(x,y,z,rx,ry,rz,col,n=8,layers=5,rough=.09){
 let prev
 for(let j=0;j<=layers;j++){
  const ang=pi*(j/layers-.5),row=[]
  for(let i=0;i<n;i++){
   let t=(i+(j%2)*.46)*2*pi/n,r=(1+rough*(ran()*2-1))*cos(ang)
   row.push(point(x+rx*r*cos(t),y+ry*sin(ang),z+rz*r*sin(t)))
  }
  if(prev)for(let i=0;i<n;i++){
   let k=(i+1)%n,t=(i+.5)*2*pi/n+Math.atan2(S,C),lum=.91+.15*cos(t-.36)*cos(ang)+.23*sin(ang-.3)
   if(j>1)put(prev[i],prev[k],row[i],tone(col,lum-.06*ran()))
   if(j<layers)put(prev[k],row[k],row[i],tone(col,lum+.07*ran()))
  }
  prev=row
 }
}
function band(x,y,z,r,thick,col,from=0,to=2*pi,n=40){
 let p=point(x+r*cos(from),y,z+r*sin(from)),q=point(x+(r-thick)*cos(from),y,z+(r-thick)*sin(from))
 for(let i=1;i<=n;i++){
  let t=from+(to-from)*i/n,a=point(x+r*cos(t),y,z+r*sin(t)),b=point(x+(r-thick)*cos(t),y,z+(r-thick)*sin(t))
  face(p,q,b,a,col);p=a;q=b
 }
}
function arch(x,y,z,r,h,thick,col){
 let p=point(x+r,y,z),q=point(x+r-thick,y,z)
 for(let i=1;i<=18;i++){
  let t=pi*i/18,a=point(x+r*cos(t),y+sin(t)*h,z),b=point(x+(r-thick)*cos(t),y+sin(t)*(h-thick),z)
  face(p,q,b,a,col);p=a;q=b
 }
}
function line(x,z,u,v,y,w,col){
 at((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),()=>tile(0,y,0,Math.hypot(u-x,v-z),w,col))
}
function sides(w,d,fn){
 at(0,d/2,0,()=>fn(w,0));at(w/2,0,-pi/2,()=>fn(d,1));at(0,-d/2,pi,()=>fn(w,2));at(-w/2,0,pi/2,()=>fn(d,3))
}
function rim(w,d,y,h,c,th=.24){
 for(let k of [-1,1]){
  box(0,y,k*d/2,w+th,h,th,c);box(k*w/2,y,0,th,h,d,c)
 }
}
function pane(x,y,z,w,h,div=2,frame=ivory){
 front(x,y-.1,z,w+.32,h+.27,0x958e78)
 front(x,y-.03,z+.025,w+.18,h+.18,frame)
 mat(6,()=>front(x,y,z+.055,w,h,choose(glass)))
 front(x,y+h*.69,z+.075,w,.06,frame)
 box(x,y-.085,z+.064,w+.27,.073,.149,0xeee8d4)
 for(let i=1;i<div;i++)front(x-w/2+i*w/div,y,z+.08,.072,h,frame)
}
function roof(w,d,h,kit=true,c=0xdee3db){
 box(0,h-.25,0,w+.36,.38,d+.36,ivory)
 tile(0,h+.15,0,w-.25,d-.25,c);rim(w,d,h+.1,.83,0xe8dfcc,.28);rim(w,d,h+.91,.14,white,.39)
 if(!kit)return
 const flip=w<d
 at(0,0,flip?pi*.5:0,()=>{
  let a=Math.max(w,d),b=Math.min(w,d)
  for(let s of [-1,1]){
   let x=s*(a*.5-3.15)
   box(x,h+.1,0,4.8,2.35,b*.52,0xffebc1)
   box(x,h+2.45,0,5.1,.25,b*.52+.3,ivory)
   for(let k of [-1,1]){box(x+k,h+2.7,0,1.8,.72,1.85,0xb7c5c4);cyl(x+k,h+3.43,0,.62,.06,0x768e93,12)}
  }
  if(a<17)return
  for(let i=0;i<Math.min(7,Math.floor((a-11)/2.1));i++){
   let x=i*2.1-(Math.min(7,Math.floor((a-11)/2.1))-1)*1.05
   for(let z of [-1,1]){
    box(x,h+.23,z*b*.17,2,.2,b*.29,0x678ca0);tile(x,h+.44,z*b*.17,1.88,b*.29-.13,0x396781)
    tile(x,h+.45,z*b*.17,.038,b*.29,0x8cb2be)
   }
  }
 })
}
function wing(w,d,h,floors,color,accent=ivory,open=false,kit=true){
 wall(0,0,w,d)
 const fh=h/floors
 box(0,0,0,w,h,d,color)
 sides(w,d,(span,side)=>{
  let n=Math.max(2,Math.round(span/3.48)),step=(span-.7)/n
  for(let j=0;j<floors;j++){
   let y=j*fh,arcade=open&&side===0&&j===0
   if(arcade)front(0,.05,.014,span-.4,fh-.18,0x597074)
   for(let i=0;i<n;i++){
    let x=(i+.5-n*.5)*step
    if(!arcade){
     let high=j===floors-1&&open
     pane(x,y+fh*(high?.16:.27),.035,step*.78,fh*(high?.67:.48),3)
     if(high){arch(x,y+fh*.83,.122,step*.39,.5,.12,ivory)}
     if(side%2===0)box(x,y+fh*(high?.83:.76),.15,step*.88,.13,.5,accent)
    }
   }
   box(0,y+.08,.05,span+.18,.28,.28,accent)
   if(open&&side===0&&j>0&&j<4){
    box(0,y+.1,.46,span,.86,.86,color);box(0,y+1,.47,span+.08,.15,.96,ivory)
    for(let i=0;i<n;i++)box((i+.5-n*.5)*step,y+1.12,.67,step*.8,.23,.35,choose([0x72a654,0x559c56,0x428459]))
   }
  }
  for(let i=0;i<=n;i+=span>16?2:1)box((i-.5*n)*step,0,.16,.34,h,.43,accent)
  if(side===0||side===2)for(let k of [-1,1])box(k*(span*.5-.23),0,.19,.44,h,.57,accent)
 })
 roof(w,d,h,kit)
}
// Small structures and fixtures use metres. Material IDs are shared with render.c.
function mat(id,fn){let before=type;type=id;fn();type=before}
function beam(x,y,z,u,v,w,r,col,n=6){
 let dx=u-x,dy=v-y,dz=w-z,len=Math.hypot(dx,dy,dz),d=Math.hypot(dx,dz)
 if(len<.0001)return
 let a=d?dz/d:1,b=d?-dx/d:0,m=b*dy/len,o=-a*dy/len,k=d/len,prev,next
 for(let i=0;i<=n;i++){
  let t=i*2*pi/n,s=sin(t)*r,c=cos(t)*r,A=c*a+s*m,B=s*k,D=c*b+s*o
  let p=point(x+A,y+B,z+D),q=point(u+A,v+B,w+D)
  if(i)face(prev,next,q,p,tone(col,.86+.2*sin(t-.41)))
  prev=p;next=q
 }
}
function metalRails(x,y,z,u,v,w,n,col){
 for(let j=0;j<=n;j++){
  let t=j/n
  cyl(x+t*(u-x),y+t*(v-y),z+t*(w-z),.027,.88,col,6)
 }
 for(let h of [.15,.83,.93])beam(x,y+h,z,u,v+h,w,h===.93?.043:.023,col)
}
function canopy(x,z,u,v,w=3.2,h=3.76){
 let len=Math.hypot(u-x,v-z),n=Math.ceil(len/1.06),step=len/n,iron=0xab9d88,shade=0x8e8377
 at((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),()=>{
  const top=b=>h+.28-.18*(2*b/w)**2
  for(let j=-2;j<=2;j++){
   let b=j*w/4
   box(0,top(b)-.047,b,len,.076,.058,iron)
   if(j<2)mat(11,()=>{
    let a=b+w/4
    face(point(-len/2,top(b),b),point(len/2,top(b),b),point(len/2,top(a),a),point(-len/2,top(a),a),0xe1dfd1)
   })
  }
  for(let i=0;i<=n;i++){
   let a=i*step-len/2
   for(let j=-2;j<2;j++)beam(a,top(j*w/4)-.06,j*w/4,a,top((j+1)*w/4)-.06,(j+1)*w/4,.034,iron,4)
   if(i%4===2){
    box(a,h-.1,0,.64,.08,.35,shade)
    mat(13,()=>box(a,h-.14,0,.61,.04,.3,white))
   }
  }
  for(let s of [-1,1]){
   let b=s*(w/2-.115)
   box(0,h-.41,b,len,.072,.075,iron)
   box(0,h,b,len,.1,.09,iron)
   for(let i=0;i<n;i++){
    let a=i*step-len/2
    beam(a,h,b,a+step/2,h-.41,b,.033,shade,4)
    beam(a+step/2,h-.41,b,a+step,h,b,.033,shade,4)
   }
  }
 })
}
function wash(x,z,n,porcelain=true){
 at(x,z,0,()=>{
  let w=.76*n+.16,col=porcelain?0xe6e6dd:0xaab1ac
  wall(0,.38,w,.64)
  mat(8,()=>box(0,.12,.01,w+.18,1.16,.08,0xded7bd))
  box(0,.56,.38,w,.054,.64,tone(col,.89))
  box(0,.59,.666,w,.25,.063,tone(col,.89))
  for(let s of [-1,1])box(s*(w-.08)/2,.6,.41,.071,.24,.49,col)
  box(0,.806,.122,w,.087,.19,col)
  box(0,.806,.656,w,.087,.115,col)
  box(0,.82,.05,w,.22,.046,col)
  for(let i=0;i<n;i++){
   let a=(i-(n-1)/2)*.76
   box(a,.621,.41,.471,.014,.26,porcelain?0xbac7c6:0x657579)
   let A=point(a-.29,.89,.21),B=point(a+.29,.89,.21),C=point(a+.29,.89,.618),D=point(a-.29,.89,.618)
   let E=point(a-.223,.627,.282),F=point(a+.223,.627,.282),G=point(a+.223,.627,.539),H=point(a-.223,.627,.539)
   face(A,B,F,E,tone(col,.78));face(B,C,G,F,tone(col,.87));face(C,D,H,G,tone(col,.73));face(D,A,E,H,tone(col,.81))
   box(a-.344,.81,.411,.159,.08,.435,col)
   box(a+.344,.81,.411,.159,.08,.435,col)
   cyl(a,.628,.41,.047,.012,0x4c5559,14)
   mat(12,()=>{
    cyl(a,.87,.166,.04,.192,0x929c9d)
    beam(a,1.054,.166,a,1.091,.31,.024,0x929c9d)
    cyl(a,1.032,.31,.027,.061,0xdddddb)
    cyl(a,1.065,.166,.034,.076,0x828f92)
    box(a,1.132,.204,.05,.019,.119,0xb8beba)
    cyl(a,.27,.388,.041,.29,0xc2c6c3)
    beam(a,.27,.388,a,.27,.045,.04,0xbcc4c3)
   })
   beam(a-.29,.13,.06,a-.29,.55,.51,.025,0x646d69)
   if(porcelain){
    box(a,1.26,.08,.726,.94,.049,0xbac3bd)
    mat(6,()=>front(a,1.29,.11,.676,.887,0x9ab3b6))
    for(let b of [0,.073])face(point(a-.27+b,1.84,.118),point(a-.236+b,1.84,.118),point(a-.057+b,2.1,.118),point(a-.09+b,2.1,.118),0xbbd0d3)
   }
  }
  box(-w/2+.04,.806,.42,.09,.08,.43,col);box(w/2-.04,.806,.42,.09,.08,.43,col)
  tile(0,.083,.95,w,.125,0x646762)
  for(let i=-w/2;i<w/2;i+=.061)tile(i,.087,.95,.016,.117,0xadb1ac)
 })
}
// Hall coordinates: looking in from the pavement, +x is left, +z is the court.
// The glazed street entrance occupies a separate bay beside the open passage.
function badge(x,y,z,size,n=116){
 const img=document.querySelector?.('.brand img')
 if(!img?.naturalWidth)return
 const c=document.createElement('canvas')
 c.width=c.height=n
 const g=c.getContext('2d');g.drawImage(img,0,0,n,n)
 const data=g.getImageData(0,0,n,n).data,unit=size/n
 for(let j=0;j<n;j++){
  let start=0,last=-1
  for(let i=0;i<=n;i++){
   const q=4*(j*n+i),col=i===n||Math.hypot(i+.5-n/2,j+.5-n/2)>n/2? -1:
    data[q]<<16|data[q+1]<<8|data[q+2]
   if(last!==col){
    if(last>=0)front(x+(start+i-n)*unit/2,y+(n/2-j-1)*unit,z,(i-start)*unit*1.02,1.035*unit,last,false)
    last=col;start=i
   }
  }
 }
}
function schoolDoors(w,h,logo=false){
 const steel=0xbec1bc,door=2.22,top=2.65,jamb=w/2
 wall(0,0,w,.11)
 mat(17,()=>{
  for(let x of [-jamb,jamb,-door/2,door/2])box(x,.07,0,.077,Math.abs(x)>door/2?h:top,.125,steel)
  for(let y of [.08,h-.08])box(0,y,0,w,.085,.116,steel)
  box(0,top,0,door+.14,.084,.17,steel)
  if(logo)box(0,3.14,0,w,.085,.146,steel)
 })
 for(let x of [-1,1]){
  const span=jamb-door/2
  for(let j=0;j<2;j++){
   let a=x*(door/2+(j+.5)*span/2)
   mat(5,()=>front(a,.13,0,span/2-.014,h-.11,0x8eafb0))
   for(let y of [.17,2.61,3.03,h-.17])for(let b of [-1,1])
    mat(12,()=>beam(a+b*(span/4-.065),y,-.018,a+b*(span/4-.065),y,.05,.026,steel,8))
  }
  mat(5,()=>front(x*door/4,.085,0,door/2-.012,top-.09,0xb2c4c2))
  for(let y of [.093,top-.114])for(let s of [0,1])
   mat(12,()=>box(x*(door/2-.126-s*.819),y,.008,.19,.107,.065,steel))
  for(let s of [1,-1])mat(12,()=>{
   cyl(x*.113,.441,s*.101,.022,1.574,0xf3f4f4,12)
   for(let y of [.56,1.89])beam(x*.113,y,0,x*.113,y,s*.107,.021,steel)
  })
  front(x*.006,.084,.004,.009,top-.09,0x414944)
 }
 mat(5,()=>front(0,top+.036,0,door-.006,h-top-.036,0x96b8b5))
 for(let a of [-1,1])for(let [y,col] of [[1.13,0xe98043],[1.164,0x294e94]])
  front(0,y,a*.021,w-.057,.034,col,false)
 if(logo){
  // Traditional right-to-left lintel with raised dark lettering.
  box(0,3.18,-.13,w,1.18,.118,0x607575)
  mat(17,()=>{
   box(0,4.3,.02,w,.076,.162,steel)
   for(let x of [-2.91,-.72,.72,2.91])box(x,3.17,-.054,.049,1.12,.058,steel)
  })
  beam(0,3.74,.01,0,3.74,.103,.541,0xbcc4c4,52)
  badge(0,3.74,.107,1.05)
  for(let i=0;i<4;i++){
   let p=[-2.39,-1.31,1.31,2.39][i]
   for(let [d,color] of [[.045,0x151618],[.071,0x272629]])lettering('學中正培'[i],p,3.744,d,.89,0,false,color,2)
  }
 }
}
function indoorPlant(x,z){
 mat(19,()=>cyl(x,.08,z,.165,.48,0xeee8d9,16,.263))
 cyl(x,.557,z,.231,.014,0x3c2c22,16)
 mat(9,()=>{
  for(let i=0;i<24;i++){
   let a=2.399*i,y=.78+i*.045,r=.26+.18*cos(3*i)
   let u=x+r*cos(a),v=z+r*sin(a)
   beam(x,.53,z,u,y,v,.012,0x3d5932,4)
   let tip=point(u+.2*cos(a),y-.134,v+.2*sin(a))
   let base=point(u-.12*cos(a),y-.029,v-.12*sin(a))
   let peak=point(u,y+.042,v)
   for(let s of [-1,1]){
    let p=point(u+.11*sin(a)*s,y-.018,v-.11*cos(a)*s)
    let c=tone(i%3?0x396134:0x659041,1+.14*s)
    put(p,base,peak,c);put(tip,p,peak,c)
   }
  }
 })
}
function hallLamp(x,z){
 const silver=0x979892
 mat(17,()=>{
  cyl(x,4.61,z,.056,.037,0x979592,10)
  cyl(x,4.25,z,.009,.38,0x524e48,5)
  cyl(x,4.18,z,.063,.105,silver,10)
  cyl(x,4.04,z,.134,.145,0xbcbdb8,14,.082)
  cyl(x,4.02,z,.132,.023,0x696960,14)
 })
 mat(13,()=>cyl(x,4.001,z,.119,.02,white,14))
}
function poster(x,y,z,w,h,col){
 box(x,y,z,w,h,.05,col)
 for(let j=0;j<6;j++){
  let yy=y+h*(.82-.134*j)
  front(x-w*.36,yy,z+.03,w*.064,h*.061,j%2?0xc53e29:0x244059)
  front(x-.05*w,yy,z+.03,w*.41,h*.021,0x40454c)
  front(x+.285*w,yy,z+.03,w*.19,h*.026,0x725742)
 }
}
function lobby(){
 at(-7.8,0,0,()=>{
  const plaster=0xf8f6ee,porcelain=0xf3f0e6,stone=0x888783
  const partition=(x,z,w,d,col=porcelain)=>{
   wall(x,z,w,d)
   mat(8,()=>box(x,0,z,w,4.7,d,col))
   mat(18,()=>box(x,0,z,w+.024,.181,d+.024,stone))
  }
  mat(8,()=>tile(1.8,.061,0,20,19.86,0xb0aaa2))
  mat(20,()=>tile(0,.075,0,8.38,19.89,0xdabf90))
  box(1.83,4.64,0,20.1,1.38,19.89,plaster)
  tile(1.8,4.635,0,20,19.86,plaster)
  for(let x of [-4.13,4.04]){
   box(x,4.17,0,.454,.49,19.8,plaster)
   tile(x,4.166,0,.454,19.8,0xe3ddcf)
  }
  for(let i=-3;i<=3;i++){
   box(1.8,4.26,i*3.24,19.96,.39,.259,plaster)
   tile(1.8,4.256,i*3.24,19.96,.254,0xf2eee5)
   if(i===3)continue
   const z=i*3.24+1.62
   for(let x of [-5.625,-1.875,1.875,5.625,9.375])hallLamp(x,z)
  }
  // Open centre, with tiled structural piers only at the edges of the hall.
  partition(-8.09,0,.22,19.74)
  partition(-6.04,-9.74,4.08,.28,0x8a8882)
  partition(-4.04,-8.49,.49,2.66)
  partition(-4.05,1.53,.68,1.02)
  partition(-4.05,9.38,.62,.97,0xf5ddac)
  partition(4.07,9.48,.55,.94,0xf5ddac)
  partition(7.97,5.21,7.9,9.29)
  partition(9.86,-1.18,4.08,3.49)
  partition(4.04,-7.94,.33,3.87)
  partition(7.91,-3.04,7.83,.22)
  partition(4.13,-2.93,.39,.49)
  // Storefront on the left of the open gateway, in front of the separate foyer.
  at(8.02,-9.72,pi,()=>{
   schoolDoors(7.46,4.36,true)
   mat(17,()=>{
    for(let x of [-3.89,3.89])box(x,0,.017,.343,4.72,.674,0x85898d)
    box(0,4.38,.041,8.13,.39,.692,0x979ca4)
   })
  })
  mat(10,()=>{
   box(9.3,.062,-6.06,3.62,.953,.82,0xa26943)
   box(9.3,1.02,-6.06,3.78,.062,.906,0xe5ceab)
   box(10.74,.062,-6.97,.7,.965,1.16,0xb88053)
  })
  box(9.64,1.062,-6.26,.134,.25,.118,0x333531)
  box(9.64,1.25,-6.27,.73,.44,.097,0x252627)
  wall(9.3,-6.06,3.64,.87)
  at(8.05,-3.21,pi,()=>{
   box(0,1.12,0,4.12,1.2,.064,0x475f58)
   for(let j=-3;j<=3;j++)front(j*.541,1.31,.036,.418,.738,j%2?0xf1d8ab:white)
  })
  indoorPlant(5.78,-8.29);indoorPlant(11.25,-4.12)
  // Street canopy, square downlights and continuous threshold.
  box(7.81,4.66,-9.86,32.04,1.36,.57,0xc1c3c2)
  box(7.81,4.72,-11.3,32.21,.54,3,white)
  mat(8,()=>tile(7.8,4.711,-11.3,32.18,3,plaster))
  box(7.81,4.65,-12.73,32.3,.76,.38,0xf6f7f2)
  for(let j=-3;j<10;j++){
   const x=j*2.52
   box(x,4.675,-11.68,.221,.051,.221,0x272931)
   mat(13,()=>tile(x,4.67,-11.68,.111,.111,white))
  }
  mat(15,()=>tile(5.8,.058,-11.71,27.94,3.68,0xcdc9bf))
  // The sinks are just inside the open gate on the left.
  at(3.84,-7.96,pi/2,()=>mat(19,()=>wash(0,0,4)))
  at(4.036,-4.52,pi/2,()=>{
   schoolDoors(2.961,3.14)
   box(0,3.14,0,3.04,1.51,.155,plaster)
  })
  // Stair opening and noticeboard, set back from the circulation path.
  at(4.013,-1.14,pi/2,()=>{
   wall(0,-1.72,3.21,3.6)
   box(0,3.43,-1.975,3.4,1.205,4,0xe3dfd5)
   box(0,.11,-3.78,3.43,3.42,.097,0xbcb7ae)
   for(let i=0;i<11;i++){
    let z=-.31-i*.298
    mat(18,()=>box(0,.065,z,3.14,.153*(i+1),.298,0x908979))
    box(0,.21+.153*i,z+.143,3.14,.02,.042,0xdfd4ba)
   }
   for(let x of [-1.445,1.445])mat(12,()=>{
    for(let j=0;j<5;j++)beam(x,.189+j*.334,-.318-j*.65,x,1.11+j*.334,-.318-j*.65,.024,0xb9b9b3)
    beam(x,1.067,-.22,x,2.602,-3.2,.041,0xb9b9b3)
   })
   for(let x of [-.58,.58])cyl(x,2.624,-1.01,.009,.817,stone,4)
   box(0,2.42,-1.01,1.302,.237,.066,0xe4d7b2)
  })
  at(3.992,1.69,pi/2,()=>{
   box(0,1.12,.04,1.94,.945,.085,0x224365)
   for(let j=-2;j<=2;j++)front(j*.333,1.348,.09,.252,.41,j%2?0xf1e6d6:0xa9c6cf)
   lettering('通 告',0,1.906,.098,.569,0,false,ivory)
  })
  at(3.996,5.34,pi/2,()=>{
   box(0,1.42,.031,4.76,2.13,.082,0x536265)
   for(let j=-3;j<=3;j++)box(j*.668,1.47,.095,.039,2.04,.081,0xd9dbd2)
   for(let y of [1.47,2.74,3.51])box(0,y,.095,4.75,.069,.091,0xb5b5af)
   mat(5,()=>front(0,1.47,.148,4.66,2,0xb6cfcb))
   box(0,1.32,.096,4.84,.1,.3,0xc5c3b5)
  })
  // Glazed room and counter set back on the right, opening onto the side bay.
  at(-4.16,-4.62,-pi/2,()=>{
   const w=5.12
   schoolDoors(w,3.54)
   box(0,3.54,0,w,1.115,.177,porcelain)
   box(0,.072,.005,w,.13,.132,stone)
   mat(10,()=>box(.75,.08,-1.59,2.64,.904,.68,0xae7958))
   box(.75,.98,-1.59,2.78,.08,.82,0xddd2b8)
   box(.38,1.04,-1.55,.143,.254,.061,0x353735)
   box(.38,1.278,-1.55,.61,.347,.082,0x2d3a39)
   box(0,.11,-3.685,3.61,2.35,.16,0xdfd3b6)
   for(let j=-2;j<=2;j++)front(j*.667,1.17,-3.59,.46,.598,j%2?white:0x9ab4b5)
  })
  partition(-6.05,-1.994,3.94,.185)
  partition(-4.048,-1.339,.537,1.212)
  at(-3.765,-1.34,-pi/2,()=>poster(0,1.22,.031,.91,1.1,0xfbe17b))
  at(-3.689,1.48,-pi/2,()=>{
   box(0,1.42,0,.945,.675,.113,0x2f302f)
   front(0,1.46,.063,.884,.581,0x8ad2e9)
   for(let j=-2;j<3;j++)front(j*.139,1.56,.065,.106,.29,0xdcece9)
  })
  mat(8,()=>box(-4.4,.07,-.011,.831,.954,1.51,0xd8d5cc))
  mat(18,()=>box(-4.384,1.026,-.011,.948,.067,1.62,0x777c77))
  wall(-4.4,-.011,.831,1.51)
  at(-7.88,5.76,-pi/2,()=>{
   box(0,.151,0,5.8,3.47,.077,0x829eb7)
   for(let a of [-1,1]){
    arch(a*1.315,1.845,.116,1.13,1.18,.18,ivory)
    for(let b of [-1,1])box(a*1.315+b*1.043,.18,.11,.166,1.67,.086,0xe7e6dc)
   }
  })
  indoorPlant(-7.16,2.11)
  mat(8,()=>tile(-6.05,.081,3.97,3.87,11.98,0x93918c))
 })
}

function blockH(){
 // Main entrance is recessed at the street level.
 at(-7.3,-30,0,()=>{
  let w=32,d=19.7,h=51.2
  box(0,6,0,w,h-6,d,cream)
  wall(10,0,12,d);box(10,0,0,12,6,d,0xf2d995)
  lobby()
  sides(w,d,(span,side)=>{
   if(side===0){
    front(0,6,.035,26,44,0xfff1c5)
    for(let j=0;j<9;j++){
     let y=6+j*4.9
     if(j===3||j===4)continue
     for(let i=0;i<8;i++){
      let x=(i-3.5)*3.24
      pane(x,y+.86+(j===7?.98:0),.075,2.78,j===8?3.32:j===7?2.1:2.52,3)
      if(j===2)arch(x,y+3.47,.19,1.55,1.1,.24,white)
     }
     box(0,y,.14,26.1,.25,.52,ivory)
    }
    for(let i=-2;i<=2;i++){
     let x=i*6.53
     box(x,i===-1?5:0,.28,.67,i===-1?15.9:20.9,.75,ivory);box(x,30,.25,.72,20.4,.7,ivory)
     if(i<2)arch(x+3.26,17.65,.72,3.27,2.75,.32,white)
    }
    box(0,20.36,.5,28.3,10.1,1.4,0x577881)
    for(let i=0;i<14;i++)for(let j=0;j<2;j++)pane((i-6.5)*1.985,20.8+j*4.78,1.23,1.85,4.54,1,0xaccacb)
    for(let y of [20.32,25.22,30.25,48.9,50.36])box(0,y,.68,28.8,.32,1.9,white)
   }else{
    front(0,6,.02,span,h-6,side===2?0xebeae6:0xffe3a9)
    for(let j=0;j<9;j++){
     let n=side===2?9:5
     for(let i=0;i<n;i++)pane((i+.5-n*.5)*(span-1)/n,7+j*4.89,.08,(span-1)/n*.77,2.64,3)
     box(0,6+j*4.89,.12,span,.32,.4,white)
    }
    if(side===2){
     box(0,20,.3,span+.6,10,1,slate)
     for(let j=0;j<2;j++)for(let i=-7;i<=7;i++)pane(i*2.1,20.35+j*4.86,.89,2,4.4,1)
     for(let j=0;j<5;j++)pane(-5.3-j*2.35,.88,.12,1.82,2.72,2)
    }
   }
  })
  roof(w,d,h,false,0x72b9ac)
  for(let i=-1;i<=1;i++){box(i*9,51.4,-6,7,.3,4.5,0xb7d1ce);for(let j=-1;j<=1;j++)box(i*9+j*2.22,51.72,-6,2,.2,4.4,0x567c98)}
  for(let x of [-13.8,13.8]){box(x,51.3,1.7,3.8,2.4,6,cream);box(x,53.7,1.7,4,.28,6.4,ivory)}
  box(0,51.4,3,17,.035,.09,ivory);band(0,51.43,3,2,.1,ivory)
 })
 at(-29.32,-24.1,.088,()=>{wing(10.95,27.9,34,8,0xffe5a2,ivory,false,false);box(0,33,0,10.3,8.4,24,cream);roof(10.5,24,41.4,true)})
 at(13,-25.4,0,()=>wing(8.65,10.4,37.3,9,0xffe1a0,ivory,false,false))
 at(21.95,-23.68,0,()=>wing(9.3,6.66,25.2,6,0xffedb3,ivory,false,false))
}
function column(x,z,h,r=.39){
 cyl(x,0,z,r*1.65,.42,0x938e80,4)
 box(x,.39,z,2.38*r,.88,2.38*r,0xffe6ac)
 for(let [y,w,t] of [[1.25,1.52,.16],[1.4,1.3,.17],[1.56,1.15,.15],[h-.78,1.13,.29],[h-.5,1.35,.26],[h-.24,1.65,.24]])cyl(x,y,z,w*r,t,ivory,16)
 cyl(x,1.63,z,r,h-2.31,0xfbf4df,24,r*.91)
 for(let i=0;i<18;i++){
  let a=i*pi/9,dx=r*cos(a),dz=r*sin(a)
  beam(x+dx,1.68,z+dz,x+dx*.91,h-.77,z+dz*.91,.019,0xe3dbca,4)
 }
}
function flowerBox(x,y,z,w){
 box(x,y,z,w,.26,.45,0xaa7353)
 for(let j=0;j<w/.37;j++){
  let a=x+j*.37-w/2+.2
  oval(a,y+.33,z,.28,.2+ran()*.22,.32,choose([0x347044,0x647c32,0x567a34,0x436d37]),5,3,.26)
  if(ran()<.74)oval(a,y+.49,z+.21,.15,.115,.12,choose([0xe38076,0xed6185,0xc03751,0xffb692]),5,3,.2)
 }
}
function blockE(){
 // The glazed arcade is at right angles to H, alongside the sideline.
 at(-33.2,7.95,.081-pi/2,()=>{
  const mint=0x93ddda
  const w=37.3,step=6.52
  wall(0,0,w,9.44)
  box(0,0,-1.35,w,26.2,6.74,0xeee0bc)
  at(0,4.72,0,()=>{
   box(-13.38,0,-1.39,10.54,26.2,2.8,0xefdb9d)
   for(let j=0;j<6;j++){
    let y=4.23*j
    box(-13.4,y,.13,10.58,.3,.46,ivory)
    front(-13.37,y+.31,.035,9.8,3.6,0x6b6151)
    if(j>0)box(-13.36,y+.28,.08,10.5,.98,.22,0xf1d698)
    for(let x of [-18.35,-15.64,-10.9,-8.35])box(x,y,.22,.53,4.23,.6,ivory)
    if(j>0)beam(-15.46,y+1.14,.24,-11.04,y+3.65,.24,.34,ivory,4)
   }
   box(5.02,13.23,-1.31,27.1,12.86,2.96,mint)
   box(5.02,13,-.98,27.1,.41,3.33,mint)
   for(let j=0;j<3;j++){
    let y=4.36*j
    for(let i=0;i<8;i++)pane(-6.45+i*3.27,y+.91,-2.65,2.86,2.58,4)
    if(j>0){
     box(5.02,y-.16,-.95,27,.32,3.5,ivory)
     box(5.02,y,.39,27,.81,.45,0xe6d3b9)
     flowerBox(5.02,y+.78,.52,26.4)
    }
   }
   for(let i=0;i<=4;i++){
    let x=-8+i*step,a=x+step/2
    column(x,.7,10.33,.356)
    box(x,13.12,.45,.69,12.63,.53,0xb0e2d9)
    for(let dx of [-.2,-.1,0,.1,.2])box(x+dx,13.27,.74,.032,12.24,.046,ivory)
    box(x,25.29,.58,1.25,.43,.68,white)
    if(i===4)break
    for(let j=0;j<24;j++){
     let l=j/24*pi,r=(j+1)/24*pi
     face(point(a+step/2*cos(l),10.2+2.94*sin(l),1.04),point(a+step/2*cos(r),10.2+2.94*sin(r),1.04),point(a+step/2*cos(r),13.32,1.04),point(a+step/2*cos(l),13.32,1.04),mint)
    }
    arch(a,10.2,1.06,step/2,2.93,.23,ivory)
    arch(a,10.2,1.07,step/2-.25,2.66,.073,0x748c8a)
    for(let s of [-1,1]){
     pane(a+s*1.52,13.55,.24,2.77,10.41,2,0xf5f2df)
     for(let j=1;j<6;j++)front(a+s*1.52,13.55+1.72*j,.34,2.78,.076,white)
    }
    front(a,13.46,.37,.54,11.51,0xc2c5b8)
    for(let j=0;j<39;j++)front(a,13.52+.286*j,.38,.54,.034,ivory)
    arch(a,24,.38,2.99,1.26,.14,ivory)
    for(let j=0;j<16;j++){
     let p=t=>point(a+2.88*cos(t),24+1.1*sin(t),.32)
     mat(6,()=>put(point(a,23.98,.32),p(j*pi/16),p((j+1)*pi/16),0x7dabb7))
    }
   }
   wall(5.05,1.24,26.55,.56)
   flowerBox(5,.34,1.24,26.46);box(5,.01,1.24,26.55,.42,.62,0xaf6a4c)
  })
  at(0,-4.73,pi,()=>{for(let j=0;j<6;j++)for(let i=-5;i<=5;i++)pane(i*3.31,1.28+4.22*j,.05,2.86,2.12,3)})
  roof(w,9.44,26.2,false)
 })
}
function blockB(){
 at(-.93,39.25,-.413,()=>{
  const w=43,d=17.15,yellow=0xf6d993
  wall(0,0,w,d)
  box(0,4.21,0,w,21.42,d,yellow)
  box(0,0,1.53,w,4.21,d-3.06,yellow)
  box(16.08,0,-7.02,10.84,4.21,3.12,yellow)
  box(-17.93,0,-7.02,7.14,4.21,3.12,yellow)
  at(-1.77,-5.55,pi,()=>{
   tile(0,.065,1.61,24.51,3.68,0xd2c7ac)
   for(let i=-4;i<=4;i++){
    let a=2.64*i
    pane(a,.28,.052,2.32,2.97,3,0xcbcebc)
    box(a,3.47,1.5,1.6,.12,.37,0xeae3cf)
   }
   for(let x of [-8,-2,3.6,9.8]){
    box(x,.45,1.97,2.35,.13,.48,0xa57c50)
    for(let t of [-1,1])box(x+t,.12,1.97,.15,.37,.45,0x6f6355)
   }
  })
  sides(w,d,(span,side)=>{
   let n=side%2?5:12,step=(span-.44)/n
   for(let j=0;j<4;j++){
    let y=j*4.24
    for(let i=0;i<n;i++){
     let x=(i+.5-n/2)*step
     if(side===2&&j===0&&i>2&&i<10)continue
     else{
      pane(x,y+1.35,.068,step*.77,1.88,4)
      box(x,y+3.4,.151,step*.86,.16,.51,ivory)
     }
    }
    if(j<2)box(0,y,.12,span,.32,.23,ivory)
   }
   box(0,16.92,.11,span,.47,.56,ivory)
   let k=side%2?4:9,l=(span-1)/k
   for(let j=0;j<k;j++){
    let x=(j+.5-k/2)*l
    pane(x,18.56,.084,l*.71,5.06,4,ivory)
    if(j>1&&j<k-2)arch(x,23.7,.21,l*.393,1.42,.28,ivory)
   }
   for(let j=0;j<=k;j++){
    let x=(j-k/2)*l
    box(x,0,.16,.39,25.67,.47,0xf8eed4)
    if(side===2&&(j===2||j===7))column(x,.54,17.35)
   }
   if(side===2)for(let s of [-1,1]){
    box(s*15.93,16.88,.72,10.35,.63,1.33,ivory)
    for(let i=-13;i<=13;i++)cyl(s*15.93+i*.375,17.5,1.32,.079,.83,ivory,6)
    box(s*15.93,18.33,1.32,10.36,.16,.24,ivory)
   }
  })
  roof(w,d,25.63,false)
  for(let j=-55;j<=55;j++)box(j*.383,26.21,-8.64,.147,.86,.18,ivory)
  box(0,27.06,-8.64,42.8,.16,.22,ivory)
 })
}
function buildingDetails(){
 at(-7.3,-19.09,0,()=>{
  for(let i=-2;i<=2;i++)if(i!==-1){column(i*6.53,0,20.33,.395);wall(i*6.53,0,.94,.94)}
  box(-6.53,4.69,-.67,13.1,.59,1.73,0xffeed6)
  box(-6.53,5.28,-.67,13.1,.76,1.73,0xf7dfa9)
  for(let x of [-1.28,2.46,6.17,9.91,13.48])pane(x,4.09,-.99,2.63,1.1,4)
  for(let x of [2.32,7.92]){front(x,.12,-.966,1.67,3.1,0x554d40);front(x,.19,-.94,1.54,2.96,0x987258)}
  for(let j=0;j<3;j++){
   let x=17.61+j*3.92
   face(point(x-1.89,4.39,-.94),point(x+1.89,4.39,-.94),point(x+1.89,3.7,.66),point(x-1.89,3.7,.66),0xe68a32)
   box(x,3.52,.66,3.79,.18,.08,0xb65c29)
   for(let s of [-1,1])beam(x+s*1.87,3.01,-.95,x+s*1.87,3.7,.66,.035,0x5c584e)
  }
  for(let x of [14.31,24.14,32.44])column(x,-.33,19.75)
 })
 at(-34.43,40.8,.081-pi/2,primarySchool)
 at(21.95,-20.28,0,()=>{box(1,9.31,0,2,1.02,.22,0xf3dd9f);lettering('C座',1,9.82,.133,1.33,0)})
}
function tileRoof(x,z,angle,w,d,base,rise){
 at(x,z,angle,()=>{
  const a=w/2,b=d/2,r=(w-d)/2
  const pitch=(x,z)=>base+rise*Math.min(1,(a-Math.abs(x))/b,1-Math.abs(z)/b)
  for(let s of [-1,1]){
   let p=point(-a,base,b*s),q=point(a,base,b*s),u=point(-r,base+rise,0),v=point(r,base+rise,0)
   face(p,q,v,u,s===1?0x99513a:0xa66442)
   put(point(a*s,base,-b),point(a*s,base,b),point(r*s,base+rise,0),0x9c573c)
   for(let t of [-1,1])beam(s*r,base+rise+.044,0,s*a,base+.044,t*b,.112,0xb86842)
   for(let j=-a+.052;j<a;j+=.175){
    let k=s*Math.max(0,Math.abs(j)-r)
    beam(j,base,s*b,j,pitch(j,k),k,.061,choose([0xc37c4d,0x95573e,0xbc6c44,0xc78454,0x994f35]),5)
   }
   for(let j=-b+.051;j<b;j+=.175){
    let k=s*(r+Math.abs(j))
    beam(s*a,base,j,k,pitch(k,j),j,.061,choose([0xa46349,0xbf7848,0xc58459,0xa55d40]),5)
   }
  }
  beam(-r,base+rise+.033,0,r,base+rise+.033,0,.119,0xcc8258,8)
 })
}
function mansionRoof(){
 tile(0,11.592,0,20.66,26.56,0x84523b)
 mat(14,()=>{
 tileRoof(0,7.97,0,17.36,7.81,11.71,2.64)
 tileRoof(0,-7.97,0,17.36,7.81,11.71,2.64)
 tileRoof(4.78,0,pi/2,23.72,7.81,11.713,2.64)
 tileRoof(-4.69,0,pi/2,17.04,8,11.733,2.57)
 })
 box(7.18,5.72,7.08,.97,9.23,.96,0xc6dfce)
 for(let y of [13.16,14.79,14.99])box(7.18,y,7.08,1.18,.14,1.21,ivory)
 for(let x of [6.94,7.42]){arch(x,15.14,7.64,.25,.32,.14,0x967358);box(x,15.14,7.06,.456,.17,1.04,0x997760)}
}
function mansionDecor(){
 const chalk=0xfff5dc,mint=0xb1ddca,stone=0xe5d9be,wood=0x663126
 function crown(x,y,z,r){
  let Y=y
  for(let [t,b,u] of [[.25,1.18,1.18],[.23,.92,.73],[.43,.68,1.04],[.21,1.07,1.11],[.13,1.41,1.37],[.13,1.17,1.17],[.24,.84,.42],[.31,.41,.61],[.22,.63,.1]]){
   cyl(x,Y,z,b*r,t*r,0xcdbea3,9,u*r);Y+=r*t
  }
 }
 function cap(x,y,z){
  box(x,y-.26,z,.63,.116,.62,stone);box(x,y-.04,z,.84,.126,.73,chalk)
  for(let i=-2;i<=2;i++){
   let a=x+i*.13
   oval(a,y-.175,z+.31,.074,.12,.101,0xf8eed6,6,4,.01)
  }
 }
 function pier(x,y,z,H,thick){
  let r=thick?.42:.232
  box(x,y,z,2*r+.084,.84,.58,mint)
  for(let t of [0,.212,.79])box(x,y+t,z,2*r+.16,.137,.72,chalk)
  box(x,y+.94,z,2*r-.03,H-.94,.48,mint)
  for(let s of [-1,1]){
   cyl(x+s*(r-.066),y+.91,z+.212,.085,H-1.23,0xc8e4cd,8)
   cyl(x+s*(r-.066),y+H-.51,z+.212,.126,.19,chalk)
  }
  cap(x,y+H,z)
 }
 function lace(x,y,z,len,h,windows=true){
  const r=len/2
  for(let i=0;i<20;i++){
   let a=pi*i/20,b=a+pi/20
   face(point(x+r*cos(a),y+h*sin(a),z),point(x+r*cos(b),y+h*sin(b),z),point(x+r*cos(b),y+h+.13,z),point(x+r*cos(a),y+h+.13,z),mint)
  }
  arch(x,y,z+.054,r,h,.095,chalk);arch(x,y,z+.056,r-.12,h-.135,.041,stone)
  box(x,y+h-.12,z+.049,.227,.267,.123,chalk)
  for(let s of [-1,1]){
   for(let i=0;i<4;i++)oval(x+s*(.75*r+.049*i),y+h+.021-i*.051,z+.044,.08,.044,.082,chalk,5,3,.01)
  }
  if(windows){
   mat(6,()=>front(x,y-2.9,z-.266,len-.21,2.95+h,0xb4b7ac))
   front(x,y-2.91,z-.203,.036,3.06+h,0x473d34)
  }
 }
 function rail(x,y,z,len){
  for(let j=0;j<Math.floor(len/.147);j++){
   let a=x-len/2+j*.147
   cyl(a,y+.05,z,.048,.29,wood,5,.025)
   cyl(a,y+.34,z,.029,.28,wood,5,.057)
  }
  for(let t of [0,.56])box(x,y+t,z,len,.121,.15,wood)
 }
 function cornice(w,n){
  for(let y of [5.51,10.83]){
   for(let [t,h,d,c] of [[0,.07,.31,stone],[.09,.24,.186,mint],[.34,.11,.358,chalk],[.5,.068,.278,stone]])box(0,y+t,.136,w,h,d,c)
   for(let i=1;i<w/.278;i++)box(i*.278-w/2,y+.174,.26,.109,.096,.082,chalk)
  }
  let step=w/n
  for(let i=0;i<n;i++){
   let x=(i+.5-n/2)*step
   for(let j=0;j<10;j++){
    let a=j/10,b=a+.1,v=t=>12.51-.296*sin(pi*t),u=t=>x+(t-.5)*step
    face(point(u(a),11.43,.19),point(u(b),11.43,.19),point(u(b),v(b),.19),point(u(a),v(a),.19),mint)
    for(let y of [0,-.174,-.77])beam(u(a),v(a)+y,.234,u(b),v(b)+y,.234,y===0?.056:.027,chalk,4)
   }
   for(let s of [-1,1])for(let t of [-1,1])beam(x+.234*s,11.894,.237,x,11.894+.136*t,.237,.038,chalk,4)
   let a=x-step/2
   box(a,11.42,0,.34,1.11,.482,mint)
   box(a,12.455,0,.475,.145,.598,chalk)
   crown(a,12.58,0,.306)
  }
 }
 function grille(x,y,w,z,glazed=true){
  box(x,y-.09,z,w+.34,3.51,.18,stone)
  mat(6,()=>front(x,y,z+.1,w,3.28,glazed?0x455960:0x60413a))
  for(let i=0;i<=4;i++)front(x+(i-2)*w/4,y,z+.146,.06,3.28,wood)
  for(let i=0;i<=7;i++)front(x,y+i*.46,z+.162,w,.038,wood)
  box(x,y-.15,z+.12,w+.42,.14,.3,chalk)
  front(x,y+2.17,z+.18,w,.11,wood)
 }
 // The elevation facing Lou Lim Ioc Garden has different rhythms on each floor.
 at(0,13.34,0,()=>{
  box(0,.03,-.97,20.83,11.43,1.97,mint)
  mat(7,()=>tile(0,.039,3.4,20.86,6.9,0x428674))
  for(let y of [1.02,6.17]){
   let piers=y===1.02?[-10,-6.77,-5.04,-2.84,-1.43,1.43,2.84,5.04,6.77,10]:[-10,-6.77,-4.066,-1.35,1.35,4.066,6.77,10]
   for(let [j,x] of piers.entries()){
    pier(x,y,.452,3.39,Math.abs(x)>6||Math.abs(x)<2)
    if(j){
     let u=piers[j-1],a=(x+u)/2
     lace(a,y+3.36,.531,x-u-.21,x-u<2?.52:.93)
     if(y>2||Math.abs(a)>1.42)rail(a,y+.04,.553,x-u-.34)
    }
   }
   box(0,y-.224,.344,21.26,.21,.95,stone)
   box(0,y-.33,.338,21.04,.093,.8,chalk)
  }
  for(let i=0;i<6;i++)box(0,.026+i*.166,3.03-i*.429,6.34,.166,.563,0xc7ac8b)
  wall(0,1.96,6.38,2.83)
  cornice(20.85,8)
  box(0,11.33,.239,3.49,1.58,.49,mint)
  for(let s of [-1,1]){
   for(let j=0;j<6;j++){
    let a=s*(1.62+.151*j)
    box(a,11.93,.312,.195,.853-j*.107,.31,mint)
    oval(a,12.8-j*.11,.486,.139,.13,.093,stone,6,4,0)
   }
   for(let j=0;j<5;j++)oval(s*(.29+j*.194),14.91-.038*j,.31,.16,.105,.111,stone,7,4,.03)
   for(let y of [1.42,6.55])for(let x of [2.52,5.29,8.25])front(x*s,y,.32,.05,2.89,0x4f4439)
  }
  for(let s of [-1,1]){
   mat(6,()=>front(s*.573,1.08,.36,1.11,3.14,0x67716e))
   box(s*.566,1.13,.405,1.14,.07,.066,0x453932)
   box(s*.075,2.12,.439,.038,.61,.044,0xf3d48a)
  }
  box(0,11.34,.504,2.03,.49,.07,wood)
  for(let i=0;i<16;i++){
   let p=t=>point(cos(t),11.8+.84*sin(t),.528)
   put(point(0,11.8,.528),p(i*pi/16),p((i+1)*pi/16),0x463127)
   beam(0,11.8,.56,cos(i*pi/16),11.8+.84*sin(i*pi/16),.56,.016,stone,4)
  }
  arch(0,11.81,.576,1.14,.966,.114,chalk)
  for(let y of [12.86,13.06,14.52])box(0,y,.176,y<14?3.74:2.82,.151,.84,chalk)
  for(let i=-1;i<=1;i++){
   let x=i*1.033
   box(x,13.1,.109,.307,1.47,.467,mint)
   cap(x,14.41,.08)
   if(i<1)arch(x+.51,13.88,.35,.51,.489,.115,stone)
   crown(x,i===0?15.37:14.67,.117,.227)
  }
  for(let y of [14.67,14.82])arch(0,y,.224,1.26,.624,.18,chalk)
  for(let i of [-1,1])for(let j=0;j<3;j++){
   let a=i*(4.4+j*1.83)
   cyl(a,.05,1.15,.32,.61,0xa3704f,10,.49)
   mat(9,()=>{
    oval(a,1.02,1.15,.682,.64,.65,0x4e692c,9,6,.32)
    for(let j=0;j<18;j++){
     let t=j*2.4,u=a+.49*cos(t),v=1.15+.49*sin(t),y=1.07+.39*sin(j*4.2)
     oval(u,y,v,.316,.271,.286,choose([0x536d24,0x6b772b,0x3e6127]),6,4,.27)
     if(j%3===0)oval(u,y+.17,v+.18,.073,.072,.082,0xde5b4d,6,3,.2)
    }
   })
  }
 })
 at(0,-13.34,pi,()=>cornice(20.83,7))
 at(10.443,0,-pi/2,()=>{
  cornice(26.65,8)
  for(let s of [-1,1])for(let i=0;i<3;i++){
   let x=s*(4.53+i*3.32)
   for(let y of [1.33,6.67]){
    grille(x,y,2.51,.09)
    let a=x+s*1.56
    cyl(a,y-.21,.21,.153,4.24,0xe1e6ce,10)
    cap(a,y+3.91,.216)
   }
  }
  box(0,.22,1.28,4.04,11.26,3.24,mint)
  for(let s of [-1,1])at(s*2.66,1.53,-s*1.09,()=>{
   box(0,.22,-.48,3.16,11.33,.96,mint)
   for(let y of [1.44,6.67])grille(0,y,2.12,.038,y>2)
   cornice(3.16,1)
  })
  at(0,2.91,0,()=>{cornice(4.07,1);for(let y of [1.46,6.69])grille(0,y,3.14,.045,y>2)})
  box(4.37,.23,.195,2.41,3.91,.41,wood)
  front(4.37,.325,.412,2.11,3.411,0x24211e)
  for(let s of [-1,1]){
   box(4.37+1.19*s,.15,.433,.14,4.06,.18,0x633324)
   box(4.37+1.01*s,.26,.666,.082,3.51,.711,0x532921)
  }
  box(4.37,3.81,.441,2.74,.292,.37,stone)
  for(let j=0;j<4;j++){
   let x=2.94+j*.91
   box(x,4.52,.465,.88,.63,.66,0xe3d9c4)
   oval(x-.11,4.837,.806,.239,.232,.022,0x737069,10,5,0)
  }
  wall(0,1.27,6.1,3.32)
 })
 at(-10.46,0,pi/2,()=>{
  cornice(26.56,8)
  box(8.04,.045,-.926,10.4,11.24,1.8,mint)
  for(let i=0;i<4;i++){
   let x=4.46+i*2.44
   for(let y of [1.36,6.54]){
    grille(x,y,1.65,.046)
    if(y>2){
     mat(6,()=>{for(let j=0;j<16;j++){let p=t=>point(x+.99*cos(t),9.78+.869*sin(t),.31);put(point(x,9.78,.31),p(j*pi/16),p((j+1)*pi/16),0x327072)}})
     lace(x,9.76,.424,2.26,.98,false)
     pier(x-1.22,6.13,.31,3.64,false)
    }
   }
  }
 })
}
function blockA(){
 const green=0xb1dec3,trim=0xfff6d9,red=0x743e30,light=0xcfe6c7,w=20.85,d=26.65
 at(23.12,6.54,-.464,()=>{
  wall(1.05,0,w-2.1,d)
  box(1.05,0,0,w-2.1,11.56,d,green)
  function shutter(x,y,z,size,open){
   at(x,z,0,()=>{
    box(0,y-.14,0,size+.29,3.42,.14,trim)
    mat(10,()=>{
    box(0,y,.095,size,3.19,.092,0x492f22)
    if(!open){
     front(0,y+.06,.156,size-.12,3.07,red)
     for(let i=0;i<26;i++)front(0,y+.14+i*.113,.165,size-.16,.024,0x572f24)
    }else{
     mat(6,()=>front(0,y+.065,.15,size-.16,3.03,0x46534e))
     for(let i of [1.18,2.38])front(0,y+i,.173,size,.105,red)
    }
    for(let s of [-1,0,1])box(s*(size/2-.063),y,.172,.094,3.2,.072,red)
    arch(0,y+3.19,.21,size/2,.37,.35,red)
    })
    arch(0,y+3.21,.235,size/2+.19,.52,.155,trim)
    box(0,y-.16,.14,size+.42,.14,.48,trim)
   })
  }
  function side(span,n){
   let step=(span-.4)/n
   for(let i=0;i<n;i++){
    let x=(i+.5-n*.5)*step
    for(let y of [1.43,6.6])shutter(x,y,.032,Math.min(1.83,step*.59),i===n-1&&n>4)
    arch(x,11.56,.24,step/2,.51,.26,trim)
   }
   for(let i=0;i<=n;i++){
    let x=(i-n*.5)*step
    box(x,.12,.07,.238,11.56,.24,light)
    for(let y of [5.38,10.65]){
     box(x,y,.17,.44,.27,.41,trim);box(x,y+.28,.163,.52,.11,.53,trim)
    }
    box(x,11.42,.037,.41,.74,.39,trim)
    cyl(x,12.17,.037,.168,.27,0x9e8a6d,10,.063)
    oval(x,12.54,.037,.124,.18,.124,0x816b52,8,4,0)
    cyl(x,12.67,.037,.08,.21,0xa4947d,8,.01)
   }
  }
  for(let y of [.09,.87,5.66,5.94,10.98,11.32])box(1,y,0,w-1.41,y<.2?.77:.19,d+.4,y<.2?0xac9581:trim)
  at(0,-d/2,pi,()=>side(w,7))


  for(let s of [-1,1]){
   let z=s*11.56
   wall(-9.29,z,2.26,3.52)
   box(-9.29,0,z,2.26,11.6,3.52,green)
   at(-w/2,z,pi/2,()=>side(3.52,1))
   at(-9.31,s*9.8,s===1?pi:0,()=>{for(let y of [1.43,6.6])shutter(0,y,.04,1.37,false)})
   for(let y of [.13,.87,5.66,5.94,10.98,11.32])box(-9.36,y,z,2.64,y<.2?.73:.19,3.66,y<.2?0x978574:trim)
  }
  rim(w,d,11.56,.38,green,.37);rim(w+.12,d+.12,11.94,.144,trim,.28)
  mansionRoof();mansionDecor()
  at(-8.31,-3.63,pi/2,()=>{
   box(0,11.37,1.02,12.57,.31,2.16,green)
   box(0,5.53,1.15,12.57,.32,2.55,trim)
   box(0,.12,1.09,12.57,.8,2.35,0xbd9b78)
   wall(0,1.05,12.57,2.12)
   box(0,.25,1.3,4.44,11.26,2.84,green)
   for(let y of [1.44,6.62]){
    for(let i of [-1,1])shutter(i*.98,y,2.73,1.37,true)
    if(y<2)for(let j=0;j<3;j++)lettering('行政樓'[j],5.78,4.07-j*.412,.172,.366,0,false,0x392e22)
   }
   for(let sign of [-1,1])at(sign*2.224,1.95,-sign*pi/2,()=>{
    for(let y of [1.41,6.53])shutter(0,y,.04,1.11,true)
   })
   for(let y of [.84,5.68,5.95,11.32])box(0,y,1.41,4.72,.21,3.12,trim)
   for(let s of [-1,1]){
    let x=s*4.21
    for(let y of [.93,5.92]){
     box(x,y,.09,2.6,3.61,.14,red)
     for(let j of [-1,1])mat(6,()=>front(x+j*.57,y+.88,.166,1.03,2.42,0x413c31))
     arch(x,y+3.6,.18,1.49,.79,.23,trim)
     for(let j of [-1,1]){
      cyl(x+j*1.86,y,2.03,.198,4.62,trim,12)
      cyl(x+j*1.86,y+4.13,2.03,.221,.42,trim,10,.41)
     }
    }
    for(let j=-8;j<=8;j++)box(x+j*.225,5.9,2.27,.094,.93,.12,red)
    box(x,6.85,2.27,3.97,.104,.15,red)
    for(let j=0;j<5;j++)box(x,.083+j*.17,3.53-j*.225,3.56-s*.29,.17,.55,s<0?0xb06543:0xc6b598)
    wall(x,2.95,3.86,1.74)
    if(s>0)for(let j of [-1,1]){
     for(let i=0;i<=8;i++)cyl(x+j*1.62,.19+i*.092,3.8-i*.204,.081,.83,trim,7)
     beam(x+j*1.62,1.01,3.8,x+j*1.62,1.75,2.16,.127,0xd7c6a1)
    }
   }
  })
  at(0,-13.38,pi,()=>{
   tile(0,.055,1.54,20.85,3.02,0x285577)
   for(let i=0;i<=7;i++){
    let x=-8.36+2.36*i,h=2.14+i*.065
    cyl(x,.05,1.65,.071,h,0x285476)
    cyl(x,h,1.65,.101,.14,0xa82827)
    if(i<7)beam(x,h+.08,1.65,x+2.36,h+.08,1.65,.041,0xd2982f)
    wall(x,1.65,.13,.13)
   }
   for(let z of [1.28,2.06]){
    for(let x of [-9.91,-8.77])cyl(x,.03,z,.053,1.35,0x30627a)
    beam(-10.34,1.35,z,-8.43,1.35,z,.055,0x336577)
   }
   for(let j=0;j<3;j++){
    box(-8.88+1.25*j,5.96,.43,1.12,.77,.53,0xe7d9b5)
    oval(-9.02+1.25*j,6.34,.705,.321,.315,.035,0x6d6a60,12,5,0)
   }
  })
  at(-11.66,8.19,pi/2,()=>{
   wall(0,0,8.22,1.27);box(0,0,0,8.22,.39,1.27,0xa77b62)
   for(let i=-2;i<=2;i++)conifer(i*1.82,0,7.2+ran()*1.85)
   for(let i=-16;i<17;i++)cyl(i*.245,.34,.67,.039,.5,i%2?white:0xbf443a,6)
   box(0,.81,.67,8.11,.05,.054,0xb53929)
  })
 })
}
function smallCourt(){
 // The span between A and C is a translucent rain cover above a ground-level path.
 canopy(30.95,-.48,38.31,-11.91,3.51,3.73)
 canopy(24.35,-15.7,38.55,-11.78,2.59,3.66)
 canopy(24.32,-15.68,24.32,-20.3,2.56,3.67)
 for(let x of [23.26,25.44]){
  cyl(x,.04,-15.74,.071,3.69,0x978f7b,8)
  wall(x,-15.74,.15,.15)
  beam(x,2.73,-15.74,x,3.55,-16.66,.044,0x958471)
 }
 for(let x of [31,36.62])for(let s of [-1,1]){
  let z=-13.82+(x-31)*.275+s*1.14
  cyl(x,.04,z,.06,3.64,0x847963,8);wall(x,z,.13,.13)
 }
 at(32.16,-3.33,-.464,()=>{
  for(let s of [-1,1]){
   metalRails(s*1.44,.14,0,s*1.44,.14,-3.15,10,0xa33932)
   metalRails(s*1.21,.65,1,s*1.21,.12,-2.36,13,0x867d69)
  }
  face(point(-1.25,.76,1),point(1.25,.76,1),point(1.25,.11,-2.4),point(-1.25,.11,-2.4),0xb0947e)
  wall(0,-.45,2.48,2.94)
 })
 at(50,-17.2,-.097,()=>{
  tile(.6,.022,10.74,27.8,11.12,0xccbca6)
  tile(0,.027,14.45,30,1.54,0xb26958)
  box(0,0,5.46,30.64,3.62,1.18,0xf2dfaf)
  for(let i=0;i<6;i++)pane(-12.36+4.86*i,1.3,6.09,4,1.93,5,0xe7e6db)
  wash(-10.97,6.23,4,false)
  for(let x of [2.35,7.37]){
   box(x,0,6.23,2.6,3.3,.22,0xe9deca)
   front(x,.04,6.364,2.35,3.07,0x4f463b)
   front(x,.15,6.38,2.03,2.61,0x675d4c)
  }
  for(let [x,z,h,r] of [[-5.8,10.18,9.22,3.86],[5.78,10.8,5.53,1.53],[13.84,12.12,8.57,2.95]]){
   wall(x,z,1.62,1.62)
   cyl(x,.04,z,.78,.32,0xc9b49f,22)
   band(x,.4,z,1.18,.42,0xf2ddc4)
   plant(x,z,h,r)
  }
  at(18,11.94,pi/2,()=>wash(0,0,8,false))
 })
}
function buildings(){
 blockH();blockB();blockE();buildingDetails();blockA()
 at(50,-17.2,-.097,()=>{
  wing(30.6,10.1,24.2,6,0xfdd77d,ivory,true,false)
  tile(0,24.37,0,29.9,9.45,0x7bc8d5)
  for(let k=-14;k<15;k++)tile(k,24.388,0,.056,9.5,0xd2f3ef)
  at(17.6,-.13,0,()=>wing(5,5.6,21,6,cream,ivory,false,false))
  at(21.86,6.9,0,()=>wing(7.22,20.85,24,6,cream,ivory,false,false))
  at(16.77,13.45,0,()=>wing(3.25,8,24,6,cream,ivory,false,false))
 })
}
function hoop(s,steel){
 at(0,s*13.55,s>0?pi:0,()=>{
  let c=steel?0x359a72:0x23272b
  wall(0,-.4,.98,1.92)
  box(0,.055,-.39,1.08,.21,1.98,c)
  for(let a of [-1,1]){
   beam(a*.416,.2,-1.19,a*.416,2.15,.25,.064,c)
   beam(a*.416,.2,.44,a*.416,2.48,.39,.074,c)
   beam(a*.416,2.48,.39,a*.22,3.32,1.37,.079,c)
   beam(a*.22,3.32,1.37,a*.22,3.34,2.15,.077,c)
   beam(a*.22,3.32,1.37,a*.63,3.92,2.14,.034,c)
   box(a*.906,2.97,2.21,.052,1.12,.075,c)
   box(a*.307,3.14,2.265,.035,.48,.035,white)
  }
  for(let y of [3,4.09])box(0,y,2.21,1.85,.05,.08,c)
  for(let y of [3.14,3.62])box(0,y,2.265,.64,.035,.035,white)
  mat(5,()=>front(0,3,2.22,1.78,1.09,0xb9d2cf))
  box(0,3.08,2.33,.18,.081,.31,0xd85a27)
  cyl(0,3.07,2.7,.226,.047,0xcf552b,18)
  band(0,3.122,2.7,.257,.049,0xe7582e,0,pi*2,20)
  for(let i=0;i<12;i++)for(let j of [-1,1]){
   let a=i*pi/6,b=a+j*.8
   beam(.226*cos(a),3.061,2.7+.226*sin(a),.14*cos(b),2.661,2.7+.14*sin(b),.006,ivory,4)
  }
 })
}
function court(x,z,steel){
 at(x,z,.043,()=>{
  let c=0xfaf7df,r=0xd87854
  mat(7,()=>{
   tile(0,.047,0,14.79,27.85,steel?0x749562:0x779968)
   for(let s of [-1,1]){
    tile(0,.056,s*9.89,4.66,5.16,r)
    band(0,.058,s*7.32,1.71,1.68,0x488a6b,s>0?pi:0,s>0?2*pi:pi)
   }
   band(0,.066,0,1.84,1.84,r)
  })
  for(let s of [-1,1]){
   for(let e of [-1,1]){
    tile(e*2.33,.079,s*9.89,.069,5.16,c);tile(e*6.7,.077,0,.064,25,c)
   }
   tile(0,.077,s*7.32,4.72,.066,c)
   band(0,.078,s*7.32,1.67,.059,c)
   band(0,.076,s*11.18,5.94,.063,c,s===1?pi:0,s===1?pi*2:pi)
   tile(0,.07,s*12.5,13.5,.067,c)
   hoop(s,steel)
  }
  band(0,.077,0,1.9,.065,c)
  tile(0,.075,0,13.5,.055,c)
  for(let s of [-1,1])tile(s*5.43,.069,0,.039,28,0xb75342)
 })
}
function plant(x,z,h=6,r=2.9,flower=false,lite=false){
 if(lite||type<4){
  if(z===-68&&x>=-29&&x<=1)return
  cyl(x,0,z,.048*h,h*.78,0x82674b,7,.019*h)
  let c=flower?0xe18a7f:choose([0x688852,0x607c44,0x557354,0x829e51,0x577b43])
  if((z===-43&&x>-14&&x<11)||(z>58&&z<68&&x>-32&&x<11)){
   let swap=seed
   mat(9,()=>{for(let i=0;i<21;i++){
    let a=i*2.397,b=i/21,t=Math.sqrt(1-(b*2-1)**2)*r*.76
    oval(x+cos(a)*t,h*.77+(b-.5)*1.46*r,z+sin(a)*t,r*.419,r*.426,r*.414,tone(c,.7+.47*b+.2*ran()),6,3,.44)
   }})
   seed=swap
  }
  oval(x,h*.74,z,r,r*.91,r,c,8,5,.28)
  if(z>24&&x>25&&z<46&&x<61){
   mat(9,()=>{for(let i=0;i<20;i++){
    let a=i*2.397
    oval(x+r*.72*cos(a),h*.79+r*.48*sin(i),z+r*.72*sin(a),r*.46,r*.44,r*.44,tone(c,1+.21*sin(a)),7,5,.29)
   }})
  }
  if(!lite)for(let i=0;i<6;i++)oval(x+r*.57*cos(i),h*.82+r*ran()*.29,z+r*.57*sin(i),r*.63,r*.74,r*.65,tone(c,1+ran()*.23),6,4,.25)
  return
 }
 mat(16,()=>cyl(x,0,z,h*.034,h*.53,0x765b45,12,h*.016))
 for(let j=0;j<13;j++){
  let a=j*2.39,L=r*(.65+ran()*.33),Y=h*(.61+ran()*.32),u=x+cos(a)*L,v=z+sin(a)*L
  beam(x,h*(.33+ran()*.17),z,u,Y,v,.052+r*.014,0x594733)
  beam(u,Y,v,u+cos(a+1)*r*.39,Y+.73,v+sin(a+1)*r*.39,.047,0x60513d)
  mat(9,()=>{
   for(let k=0;k<11;k++){
    let l=r*(ran()*.22+.122),b=ran()*6.28
    oval(u+.34*r*cos(b),Y+.28*r*sin(k*2.1),v+.34*r*sin(b),l,l*.88,l,choose([0x50632a,0x72873b,0x3e5e2e,0x5c7629,0x93a748,0x526d2f]),6,4,.38)
   }
  })
 }
}
function conifer(x,z,h){
 mat(16,()=>cyl(x,0,z,.134,h,0x63523f,9,.05))
 mat(9,()=>{
  for(let i=0;i<84;i++){
   let t=i/84,a=2.397*i,r=(1-.8*t)*(.57+ran()*.58),y=h*(.24+.75*t)
   beam(x,y-.22,z,x+r*cos(a),y+.11,z+r*sin(a),.032,0x5a5338,4)
   oval(x+r*.86*cos(a),y,z+r*.86*sin(a),.35+r*.23,.3+r*.27,.36+r*.25,choose([0x1d3d27,0x425932,0x274633,0x3e512b]),6,4,.37)
  }
 })
}
function palm(x,z,h){
 cyl(x,0,z,.178,h,0x837756,12,.083)
 cyl(x,h-1.41,z,.117,1.47,0x6e7c32,10,.177)
 for(let j=0;j<14;j++)at(x,z,j*2.4,()=>{
  let l=1.72+ran()*1.68,up=(j%4)*.63,c=choose([0x365324,0x526725,0x78832b,0x446631,0x738447])
  let hy=t=>h+up*t+sin(pi*t)*.88-t*t*1.53
  for(let k=0;k<16;k++){
   let p=k/16,q=p+.0625,w=.348*sin(q*pi)+.07
   beam(p*l,hy(p),0,q*l,hy(q),0,.017,0x7a843a,4)
   for(let u of [-1,1])mat(9,()=>{
    let a=point(p*l,hy(p),0),b=point(q*l,hy(q),0),d=point(q*l+.09,hy(q)-.47*ran()-.2,w*u)
    put(a,b,d,tone(c,.87+.38*ran()))
    put(a,d,point(p*l+.13,hy(p)-.23,w*u),c)
   })
  }
 })
}
function island(x,z,w){
 let r=1.15,a=w*.5-r
 wall(x,z,w,2.25)
 box(x,.06,z,2*a,.34,2*r,0xa98868);box(x,.39,z,2*a,.12,2*r+.44,0xebe4cd)
 for(let s of [-1,1]){
  cyl(x+s*a,.06,z,r,.34,0xa88668,24)
  cyl(x+s*a,.395,z,r+.22,.115,0xf2e7d6,24)
 }
 tile(x,.514,z,w-1.71,1.48,0x4d5023)
 mat(9,()=>{
  for(let j=0;j<w*11;j++){
   let y=.61+ran()*.24
   oval(x+(ran()-.5)*(w-.98),y,z+(ran()-.5)*1.27,.27,y-.41,.36,choose([0x475d29,0x697f31,0x2e4c25,0x566c27]),6,4,.32)
  }
 })
}
function flag(x,z,h,china){
 mat(12,()=>{cyl(x,.07,z,.076,h,0xd7d5c8,16,.045);oval(x,h+.11,z,.098,.098,.098,0xc7a765,9,5,0)})
 const col=china?0xdf2023:0x008863,gold=0xffdc42
 const cloth=(u,v,j=0)=>point(x+.079+u*.085,h-.165-v*.086-.0013*u*u,z+.158*sin(u*.29)+.0035*v*cos(u*.23)+j)
 for(let i=0;i<30;i++)face(cloth(i,0),cloth(i+1,0),cloth(i+1,20),cloth(i,20),tone(col,.97+.12*cos((i+.5)*.29)))
 function star(u,v,r,a=0){
  for(let s of [-.025,.025])for(let k=0;k<10;k++){
   let p=i=>cloth(u+sin(a+i*pi/5)*r*(i%2?.385:1),v-cos(a+i*pi/5)*r*(i%2?.385:1),s)
   put(cloth(u,v,s),p(k),p(k+1),gold)
  }
 }
 if(china){
  star(5,5,3)
  for(let [u,v] of [[10,2],[12,4],[12,7],[10,9]])star(u,v,1,Math.atan2(5-u,v-5))
 }else{
  for(let i=-2;i<=2;i++){
   let a=i*.59
   star(15+7.19*sin(a),10.45-7.19*cos(a),i===0?1.56:.99,a)
   for(let s of [-.032,.032])for(let j=0;j<16;j++){
    let p=k=>{let r=2.83*(1+cos(k*pi/8)),b=sin(k*pi/8)*1.05;return cloth(15+sin(a)*r+cos(a)*b,13.23-cos(a)*r+sin(a)*b,s)}
    put(cloth(15+2*sin(a),13.23-2*cos(a),s),p(j),p(j+1),white)
   }
  }
  for(let j=0;j<4;j++)for(let s of [-.036,.036]){
   let r=5.57-j*.78,v=13.8+.87*j
   for(let i=-5;i<5;i++){let a=15+i*r/5,b=a+r/5;face(cloth(a,v,s),cloth(b,v,s),cloth(b,v+.41,s),cloth(a,v+.41,s),white)}
  }
 }
}
function courtyard(){
 mat(7,()=>{
  tile(10.5,.013,11.48,12.6,19.81,0x789369)
  tile(-9.11,.027,1.74,37.9,41.94,0x7a9669)
  tile(-14,.028,23.34,29.8,10.54,0x839e72)
  at(-1.41,25.83,-.413,()=>{
   tile(0,.038,0,38.84,9.76,0x829977)
   tile(7,.046,0,14,7.1,0xc16e52)
   for(let s of [-1,1]){tile(7+s*6.7,.059,0,.063,6.14,ivory);tile(7,.059,s*3.04,13.4,.066,ivory)}
   tile(7,.061,0,.052,6.1,ivory)
   for(let s of [-1,1])cyl(7,.047,s*3.08,.047,1.58,0x536060)
  })
 })
 court(-1.45,2.05,false);court(-16.3,2.05,true)
 island(-5.34,17.93,7.8)
 island(-13.13,18.37,6.96)
 flag(-3.05,17.79,15.39,true);flag(-5.48,17.79,14.9,false)
 conifer(-6.77,18.31,6.56)
 palm(-10.58,18.39,26.41);plant(-12.52,18.39,8.01,2.26);palm(-15.24,18.43,5.47)
 palm(-20.35,20.17,24.83);plant(-20.25,20.09,9.84,3.32)
 wall(-20.25,20.09,3.15,3.15)
 cyl(-20.25,.04,20.09,2.07,.52,0xa7694b,28);band(-20.25,.578,20.09,2.19,.34,ivory)
 at(-15,-15.87,0,()=>{
  wall(-4,0,3.82,.72);wall(4,0,3.82,.72)
  for(let x of [-4,4])box(x,.06,0,3.82,.47,.68,0xa3674e)
  mat(9,()=>{for(let i=-24;i<=24;i++)if(Math.abs(i)>8)oval(i*.243,.62,0,.33,.26,.32,0x697635,6,4,.28)})
 })
 for(let x of [-20.7,-17,-13.3,-9.6]){
  tile(x,.036,-18.4,3.59,2.81,0xd7cfbd)
 }
 mat(15,()=>tile(-9.4,.051,-44.2,28,1.33,0xc5c0b8))
 smallCourt()
}
function car(x,z,a,bus=false){
 at(x,z,a,()=>{
  const c=bus?0xe85e45:choose([0xfaf5df,0xf1ba45,0xe96b4a,0x537e8e,0xef9654,0xd8edf3])
  let w=bus?10.7:4.28,d=bus?2.65:1.91
  box(0,.23,0,w,bus?1.21:.7,d,c)
  box(0,bus?1.44:.96,0,w-(bus?.12:1.25),bus?1.25:.63,d-.17,0x386178)
  box(0,bus?2.69:1.59,0,w-(bus?.25:1.54),.13,d-.13,bus?ivory:c)
  for(let s of [-1,1]){
   for(let i of [-1,1])oval(i*w*.32,.43,s*d*.48,.42,.43,.18,0x374452,8,4,0)
   if(bus){
    box(0,1,s*1.32,w,.42,.06,ivory)
    for(let i=-3;i<=3;i++)box(i*1.42,1.4,s*1.25,.083,1.3,.09,0xceebeb)
    box(0,2.84,0,4.4,.18,1.66,concrete)
   }
   box(-w/2,.57,s*.7,.09,.24,.49,ivory)
  }
 })
}
function shopsAcrossStreet(){
 // Simplified urban backdrop reflected in the entrance.
 at(-14,-66.8,0,()=>{
  mat(4,()=>{
   box(0,-.22,-4.4,29,23,8.34,0xe8d9c9)
   for(let j=-3;j<=3;j++){
    let x=j*4.07
    box(x,3.9,-.18,3.02,18.87,.18,j%2?0xc78e86:0xd4c4b3)
    for(let k=0;k<6;k++){
     let y=4.45+3.04*k
     mat(6,()=>front(x,y,.081,2.42,1.877,0x445760))
     for(let s of [-1,0,1])box(x+s*.977,y,.14,.049,1.88,.062,0xabb8b4)
     box(x,y+1.18,.14,2.57,.066,.06,0x9dacae)
     if(j%2===0){
      box(x,y-.46,.33,3.27,.31,1.47,0xd9c3a2)
      for(let f=-6;f<=6;f++)box(x+f*.23,y-.17,.978,.042,1.08,.057,0x727c7a)
      box(x,y+.91,.97,3.16,.075,.077,0x717775)
      for(let f of [-1,1])box(x+f*1.56,y-.202,.51,.086,2.79,.088,0xc2b09e)
     }else box(x+.73,y-.51,.161,.816,.441,.509,0x98a199)
    }
    box(x,.02,.034,3.89,3.9,.328,0xada287)
    for(let i=0;i<16;i++)front(x,.12+i*.154,.203,3.74,.048,0x595954)
    box(x,2.68,.264,3.95,.993,.66,[0xa44e3c,0x38706b,0xc59c49,0x88382c][(j+4)%4])
   }
  })
  box(0,.017,1.852,30,.36,.842,0x927959)
  mat(9,()=>{for(let j=-33;j<=33;j++)oval(j*.44,.646,1.84,.43,.438,.461,0x567036,6,4,.29)})
 })
}
function street(){
 tile(0,-.32,0,1400,1400,0xa1c689)
 // High street and the side street, with paving and pedestrian crossings.
 tile(0,-.22,-53,700,24.6,0x869ca6)
 tile(0,-.21,-53,700,1.6,0xd9e5c9)
 mat(15,()=>tile(0,-.17,-42.8,700,4.3,0xe0dbcc))
 for(let s of [-1,1])for(let x=-141;x<154;x+=5.45)tile(x,-.14,-53+s*5.37,3.35,.15,ivory)
 for(let x=-32;x<-26;x+=1.1)tile(x,-.11,-53,.65,16.1,ivory)
 for(let x=-32;x<10;x+=.8)tile(x,-.019,-42,.043,4.39,0xccc6bb)
 car(16,-56,0,true);car(41,-48,pi);car(-54,-51,0);car(-35,-59,0);car(27,-49,pi)
 at(-44,12,.098,()=>{
  tile(0,-.19,70,13.02,242,0x859aa4)
  for(let s of [-1,1])tile(s*5.48,-.1,70,2.4,242,0xdedacc)
  for(let z=-49;z<110;z+=5.4)tile(0,-.12,z,.12,2.7,ivory)
  for(let z=33;z<39;z++)tile(0,-.045,z,8.51,.55,ivory)
  car(-2,-21,pi/2);car(2,6,-pi/2);car(2,47,-pi/2,true);car(-2,54,pi/2)
 })
 // Triangular fan of individual paving sections inside the irregular boundary.
 let origin=point(-3,0,-9)
 for(let i=0;i<boundary.length;i++){
  let [x,z]=boundary[i],[u,v]=boundary[(i+1)%boundary.length]
  put(origin,point(x,0,z),point(u,0,v),0xf1dfbf)
  if(i>=7&&i<=17)at((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),()=>{
   let w=Math.hypot(u-x,v-z);box(0,0,0,w,1.13,.31,ivory);box(0,1.14,0,w,.14,.4,0x679796)
   for(let j=-w/2;j<w/2;j+=3.57)box(j,.03,0,.45,1.55,.46,0xf3e9d0)
  })
 }
}
function parks(){
 type=1
 // The water and footbridge form a simplified setting for the neighbouring Lou Lim Ioc Garden.
 at(66,37,-.53,()=>{
  for(let i=0;i<72;i++){
   const spot=t=>point(33*Math.cos(t)*(1+.06*Math.sin(5*t)),.045,17*Math.sin(t))
   put(point(0,.045,0),spot(i*pi/36),spot((i+1)*pi/36),0x5ec0c7)
   const a=spot(i*pi/36),b=spot((i+1)*pi/36)
   face(a,b,point(36*cos((i+1)*pi/36),.05,17.83*sin((i+1)*pi/36)),point(36*cos(i*pi/36),.05,17.83*sin(i*pi/36)),0x8acfc0)
  }
  for(let i=-7;i<=7;i++){
   let z=i*1.66,x=Math.abs(i)*.94,h=.87+(7-Math.abs(i))*.16
   box(x,h,z,3.12,.23,2.2,0xf6e9ce)
   for(let s of [-1,1]){box(x+s*1.36,h+.19,z,.14,1.07,.14,0xf9f3e6);box(x+s*1.36,h+1.19,z,.16,.13,2.14,0x9b5842)}
  }
  for(let i=0;i<22;i++)tile((ran()-.5)*32,.368,(ran()-.5)*11,1+ran()*2,.1,0xa1dfdc)
 })
 for(let i=0;i<62;i++){
  let a=i*2.4,d=1+ran()*.4
  let x=65+Math.cos(a)*29*d,z=38+Math.sin(a)*21*d
  if(z<10||x<45&&z<40)continue
  plant(x,z,4+ran()*8,2.35+ran()*2.23,i%13===0,i%4!==0)
 }
 for(let i=0;i<26;i++){
  let x=ran()*46-35,z=58.7+ran()*9.39
  plant(x,z,4+ran()*6,2.4+ran()*2.24,i%13===0,i%3!==0)
 }
 for(let j=0;j<12;j++){
  plant(-48-j*.8,-40+j*8.56,5+ran()*4,2.26+ran()*1.2,j===6,true)
  if(j<2||j>3)plant(-35+j*8.64,-43,4+ran()*4,2.26+ran()*1.26,false,true)
 }
 for(let i=0;i<8;i++){plant(13+i*6.6,-35,4+ran()*5,2.92,false,true)}
 for(let i=0;i<70;i++){
  let t=ran(),x=6+ran()*87,z=22+ran()*62
  if(x<47 && z<44||Math.hypot((x-66)*.78,z-36)<18)continue
  if(x>36||z>51){plant(x,z,4+t*7,2+t*3,i%10===2,true)}
 }
 for(let i=0;i<23;i++){
  let x=9+i*1.9,z=50-i*.92
  line(x-.25,z+.13,x+2.2,z-1.08,.042,2.7,0xf2dfb1)
  if(i%2===0&&i<12)plant(x,z-3,3+3*ran(),2.8,i%6===2,true)
 }
 for(let i=0;i<17;i++)plant(-57-i*.58,-43+i*7,4.5+ran()*6,2.6+ran()*1.64,i%9===0,true)
 for(let i=0;i<19;i++)if(i!==5&&i!==6)plant(i*7-53,-68,6.5+ran()*7,3.53+ran()*1.77,i%12===0,true)
 for(let i=0;i<23;i++)plant(80+i%4*3,-18+i*1.78,4+ran()*7,3+ran()*1.79,i%11===7,true)
 for(let i=0;i<14;i++){
  let x=-36+i*3.16
  plant(x,68+ran()*6,6+ran()*7,3.5+ran()*2,i===6,true)
 }
 type=3
 for(let j=0;j<128;j++){
  let x=ran()*250-125,z=ran()*206-109
  if(x<-53||x>81||z>64||z<-68)plant(x,z,5+ran()*6,2.9+ran()*2,false,true)
 }
 type=2
 for(let x=-235;x<235;x+=21)for(let z=-231;z<225;z+=18){
  let l=x+ran()*4,q=z+ran()*3
  if(l>-63&&l<96&&q>-73&&q<83)continue
  let w=13+ran()*6,d=12+ran()*4,h=5+ran()*23+Math.max(Math.hypot(l,q)-92,0)*.28
  if(l>-100&&l<110&&q>-70&&q<100)h*=.49
  let c=choose([0xeef3f1,0xe4eae7,0xeeede4,0xf4f4ed,0xc7d9df])
  box(l,-.3,q,w,h,d,c);box(l+1,h-.33,q,w*.56,2.5,d*.58,c)
  if(Math.hypot(l,q)<144){
   for(let k=3;k<h-2;k+=3.8)box(l,k,q,w+.1,1.22,d+.1,0x99b8c2)
   for(let i=-2;i<=2;i++)box(l+i*w*.185,0,q,.75,h,d+.17,c)
   for(let i=-2;i<=2;i++)box(l,0,q+i*d*.185,w+.17,h,.8,c)
   box(l-3,h+2,q+1,3,1.73,3.1,0xc8d6d4)
   box(l+2,h+2,q+1,3,.9,3.1,0xc8d6d4)
  }
 }
 type=0
}
function lettering(label,x,y,z,width,a,isFlat=false,color=0x344b64,res=1){
 let canvas=document.createElement('canvas');canvas.width=label.length*48*res;canvas.height=52*res
 const ctx=canvas.getContext('2d');ctx.font=(res===1?'bold 42px sans-serif':'700 80px "STKaiti","KaiTi","Noto Serif CJK TC",serif');ctx.textAlign='center';ctx.textBaseline='middle'
 for(let i=0;i<label.length;i++)ctx.fillText(label[i],(24+48*i)*res,26*res)
 const bits=ctx.getImageData(0,0,canvas.width,canvas.height).data,step=width/canvas.width
 at(x,z,a,()=>{
  for(let j=0;j<canvas.height;j++){
   let start=-1
   for(let i=0;i<=canvas.width;i++){
    if(i<canvas.width&&bits[(j*canvas.width+i)*4+3]>115){if(start<0)start=i}
    else if(start>=0){let u=(start+i)*step/2-width/2,w=(i-start)*step
     if(isFlat)tile(u,y,(j-26)*step,w,step*1.01,color)
     else front(u,y+(26*res-1-j)*step,0,w,step*1.05,color,false)
     start=-1
    }
   }
  }
 })
}
export function build(engine){
 walls.length=0;seed=1879;off=0
 out=new Float32Array(engine.memory.buffer,engine.data(),4150000)
 uout=new Uint32Array(engine.memory.buffer,engine.data(),4150000)
 street();parks();type=4;buildings();courtyard();shopsAcrossStreet()
 box(-7.3,39.53,-19.68,26.2,2.42,.96,0xffe8a8)
 lettering('至善至正',-7.3,40.74,-19.17,10.25,0,false,0x435061)
 lettering('高士德大馬路',-3,-.094,-55.44,16,0,true,ivory)
 lettering('賈伯樂提督街',-43,0,16,18,-1.475,true,ivory)
 bougainvilleas()
 if(off>4150000)throw Error('模型過大')
 engine.bake(off/10)
}
export function clearPath(x,z){
 let inside=false
 for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
  let [a,b]=boundary[i],[c,d]=boundary[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
 }
 const dx=x+34.43,dz=z-40.8,across=.08091*dx-.99672*dz,along=.99672*dx+.08091*dz
 if(!inside&&!(across> -11&&across<12.8&&along>=-11.3&&along< -3)&&!(x>-22&&x<-3.7&&z>=-44.5&&z<-39))return false
 for(let [a,b,c,s,w,d] of walls)if(Math.abs((x-a)*c+(z-b)*s)<w+.62&&Math.abs((z-b)*c-(x-a)*s)<d+.62)return false
 return true
}
// D block: positive z faces the court. The ground floor has a through passage.
function primarySchool(){
 const previous=seed
 const w=27.76,depth=12,gate=4.83,storey=24.4/6,sea=0x8bd5ca,
   stone=0xfffbed,porcelain=0xf7eedf,iron=0x493f3b,top=4.06,inside=0x74d4c4
 box(0,top,0,w,24.4-top,depth,0xb6e2da)
 // The school-side elevation is ochre and rose, distinct from the street facade.
 at(0,6,0,()=>{
  box(0,top,.052,27.68,20.27,.123,0xe6c29d)
  for(let i=1;i<6;i++){
   let y=storey*i
   for(let j=0;j<8;j++)pane((j-3.5)*3.32,y+1.04,.156,2.71,2.17,4,0xe7e8dc)
   box(0,y,.3,w,.294,.64,0xf9e5d0)
   for(let j=-2;j<=2;j++)box(j*6.72,y,.38,.49,4.1,.49,0xc69a8c)
   if(i<4){
    box(0,y+.25,.53,w,.74,.32,0xe3bd9f)
    box(0,y+.95,.55,w,.134,.49,stone)
    for(let x of [-11.52,-8.24,-4.94,-1.69,1.69,4.94,8.24,11.52])
     box(x,y+1.09,.58,2.44,.159,.35,choose([0x72a654,0x559c56,0x428459]))
   }
  }
  box(0,3.76,.42,27.69,.53,.62,porcelain)
  box(0,3.78,.86,3.2,1.03,.15,0xefe6c8)
  lettering('D座',0,4.32,.965,1.54,0,false,0x27393d,2)
  for(let s of [-1,1])at(13.88*s,-6,-s*pi/2,()=>{
   for(let j=0;j<6;j++){
    for(let k=-1;k<2;k++)pane(k*3.72,j*storey+1.09,.05,3.02,1.99,3)
    box(0,storey*j,.13,12,.22,.34,stone)
   }
  })
 })
 roof(w,depth,24.4,true,0xe6e2cc)
 // Keep the rest of the campus planting stable when changing this wing.
 seed=previous;for(let i=0;i<160;i++)ran()
 // Walls and columns flank the open gateway, leaving a navigable lane.
 for(let s of [-1,1]){
  let r=gate+s*5.81,b=s*w/2
  if(Math.abs(r)<Math.abs(b)){
   let span=Math.abs(r-b)
   box((r+b)/2,0,0,span,top,11.95,porcelain)
   wall((r+b)/2,0,span,depth)
   at((r+b)/2,6,0,()=>pane(0,1.15,.05,span*.72,1.95,3))
  }
  let wallEnd=gate+s*3.06
  box((wallEnd+b)/2,0,-5.82,Math.abs(wallEnd-b),4.15,.37,porcelain)
  wall((wallEnd+b)/2,-5.82,Math.abs(wallEnd-b),.37)
  for(let z of [-3.54,.23,3.95]){
   cyl(gate+s*3.33,.02,z,.3,3.87,0xf4d68c,18)
   cyl(gate+s*3.33,.02,z,.32,.22,0x8f8c79,18)
   wall(gate+s*3.33,z,.61,.61)
  }
 }
 mat(8,()=>tile(gate,.028,.04,11.6,12.06,0xe0dfcf))
 for(let j=0;j<5;j++){
  let z=-5.25+2.61*j
  box(gate,3.58,z,11.74,.46,.29,inside)
  box(gate,3.97,z,11.78,.12,2.56,0xb9e9df)
  for(let a of [-2.01,2.01]){
   box(gate+a,3.91,z+1.22,1.22,.09,.24,0x9b9f95)
   mat(13,()=>box(gate+a,3.87,z+1.22,1.12,.05,.21,white))
  }
 }
 for(let s of [-1,1]){
  box(gate+s*3.32,3.64,0,.49,.38,11.56,inside)
  for(let z of [-2.25,-.04,2.17]){
   mat(12,()=>{cyl(gate+s*2.19,.067,z,.037,.84,0xe2dfd3,8);cyl(gate+s*2.19,.044,z,.175,.062,0xbcbab1,12)})
   if(z<2)box(gate+s*2.19,.851,z+1.105,.029,.069,2.21,0xb12d30)
  }
 }
 tile(gate+.97,.036,-4.72,1.72,.8,0xaf3631)
 // Street face. Recessed infill, patterned rails and banks of bronze sun louvres.
 at(0,-6,pi,()=>{
  const W=27.76,step=5.44,alum=0xc0bfaf,lattice=0x99784d
  box(0,4.061,.059,W,20.33,.123,sea)
  box(0,4.014,.188,W+.16,.21,.65,stone)
  for(let j=-2;j<=2;j++){
   let x=j*step
   for(let l=0;l<2;l++){
    const y=4.95+l*4.04
    box(x,y,.407,5.01,.129,.6,0x54473f)
    front(x,y+.05,.141,5,1.05,0x669993)
    for(let dy of [.15,1.05])box(x,y+dy,.713,5.06,.061,.074,iron)
    for(let n=-4;n<=4;n++){
     let a=x+n*.55
     front(a-.278,y+.14,.734,.036,.924,iron)
     for(let m=0;m<10;m++){
      let p=m*pi/5,k=(m+1)*pi/5
      const pt=(t,s)=>point(a+.208*cos(t)*s,y+.6+.373*sin(t)*s,.757)
      face(pt(p,1),pt(k,1),pt(k,.82),pt(p,.82),0x554238)
     }
     front(a,y+.35,.76,.042,.5,0x84684d)
     front(a,y+.529,.767,.21,.151,0x684838)
    }
   }
   box(x,10.23,.354,5.04,13.93,.42,0x5e5149)
   for(let k=0;k<88;k++){
    let y=10.27+.157*k
    front(x,y,.588,5.02,.084,k%4?0x9d8872:0x8e7a68)
   }
   for(let a of [-2.48,-.83,.83,2.48])box(x+a,10.2,.588,.066,13.93,.06,0x756559)
   for(let y of [14.14,18.22,22.26])box(x,y,.594,4.99,.111,.067,0xc7b492)
  }
  for(let j=0;j<=5;j++){
   let x=(j-2.5)*step
   box(x,4.04,.374,.49,20.36,.73,0xa0dad2)
   box(x,4.14,.761,.276,20.3,.132,0xf0f2e5)
   box(x,4,.48,.83,.238,.91,white)
   box(x,10,.601,.6,.29,.75,stone)
   box(x,10.22,.792,.397,14,.419,stone)
   for(let b of [-1,1])front(x+b*.101,4.44,.84,.022,5.68,0xd6d8c8)
  }
  for(let s of [-1,1]){
   let a=-gate+s*3.05,b=s*13.83,width=Math.abs(b-a)
   front((a+b)*.5,2.56,.046,width,.662,0xead8ad)
   for(let i=0;i<Math.floor(width/.215);i++)for(let j=0;j<3;j++){
    let x=a+s*(i+.5)*.215,y=2.681+j*.21
    for(let k=0;k<4;k++){
     let u=pi*(k*.5+.25),c=cos(u),v=sin(u)
     put(point(x+c*.023,y+v*.023,.061),point(x+c*.09-v*.035,y+v*.09+c*.035,.061),point(x+c*.09+v*.035,y+v*.09-c*.035,.061),lattice)
    }
   }
   box((a+b)*.5,.01,.062,width,.102,.114,0xb0a58f)
  }
  for(let j=0;j<4;j++){
   let x=7.25+(j%2)*1.29,y=4.37+Math.floor(j/2)*.912
   box(x,y,.56,1.19,.815,.641,0xe4dcce)
   mat(17,()=>beam(x,y+.405,.886,x,y+.405,.93,.324,0x535952,18))
   for(let k=0;k<7;k++)front(x,y+.17+k*.077,.949,.5,.023,0x878c80)
  }
  // Folded stainless-steel leaves and the right-to-left lintel.
  at(-gate,0,0,()=>{
   mat(17,()=>{
    box(0,3.207,.17,6.32,.862,.48,0xb4a790)
    for(let y of [3.18,4.012])box(0,y,.39,6.44,.064,.182,0xe3d6b9)
    for(let s of [-1,1]){
     let x=s*2.685
     for(let dx of [-.357,.357])box(x+dx,.015,.103,.085,3.19,.19,alum)
     for(let n=0;n<6;n++)box(x+(n-2.5)*.114,.021,.133,.021,3.14,.041,alum)
     for(let n=0;n<6;n++)box(x,.14+n*.569,.167,.731,.045,.056,alum)
     box(x,.8,.178,.687,1.02,.057,0xbfc0b8)
     for(let n=0;n<5;n++)beam(x+s*.32,2.18+n*.135,.203,x-s*.32,2.54+n*.135,.203,.017,alum,5)
     box(s*3.097,.011,0,.092,3.36,.325,alum)
    }
   })
   for(let [j,x] of [-2.06,-1.017,1.017,2.06].entries())lettering('學中正培'[j],x,3.606,.44,.563,0,false,0x27221d,2)
   beam(0,3.621,.414,0,3.621,.463,.315,0xe2d3ab,32)
   badge(0,3.621,.469,.574,66)
   box(0,.007,.067,4.6,.035,.15,0x9c9b8a)
  })
  mat(15,()=>tile(0,-.041,1.32,28,2.57,0xbb9a82))
  box(0,-.21,2.726,27.88,.175,.21,0xe1d1b5)
 })
}
// Bracts and leaflets in local 3D space, on gracefully arching branches.
function bougainvilleas(){
 const colours=[0xf6297b,0xd0115a,0xff4b86,0xf6358d,0xfa5787,0xcd1362,0xe6185e,0xf83c65,0xff7795];
 const foliage=[0x5f932e,0x6da039,0x87a939,0x49772b,0x3d772b,0x558c33,0x3b6630]
 function tuft(x,y,z,scale,pink=true){
  let size=scale, r=.11*size
  mat(9,()=>{
   oval(x,y,z,.195*size,.154*size,.192*size,choose(foliage),5,2,.31)
   for(let j=0;j<3;j++){
    let a=ran()*pi*2,k=.145*size,u=cos(a),v=sin(a),
     h=y+(ran()-.46)*.264*size,s=x+u*k,t=z+v*k,m=(ran()-.44)*r,f=choose(foliage)
    let b=point(s-.51*r*u,h,t-.51*r*v),c=point(s+r*u,h+m,t+r*v)
    put(b,point(s+v*r*.49,h+.33*r,t-u*r*.49),c,f)
    put(c,point(s-v*r*.49,h+.19*r,t+u*r*.49),b,tone(f,.81))
   }
  })
  if(!pink)return
  mat(4,()=>{
   let col=choose(colours),phi=ran()*6.28
   for(let k=0;k<3;k++){
    let a=phi+k*2.4,h=y+size*(.09+ran()*.17),r0=k?size*(.102+.118*ran()):0,
       ox=x+cos(a)*r0,oz=z+sin(a)*r0,A=point(ox,h,oz),c0=ran()<.5?col:choose(colours),s=size*(.082+ran()*.044)
    for(let j=0;j<3;j++){
     let angle=a+j*2.094+ran()*.4,u=cos(angle),v=sin(angle),m=(ran()-.32)*1.3*s
     let top=point(ox+s*u,h+m+s*.41,oz+s*v)
     let B=point(ox+s*(.48*u+.5*v),h+m*.63+s*.52,oz+s*(.48*v-.5*u))
     let C=point(ox+s*(.5*u-.5*v),h+m*.6+s*.32,oz+s*(.5*v+.5*u))
     put(A,B,top,tone(c0,.9+ran()*.32));put(A,top,C,tone(c0,.78+ran()*.26))
    }
    if(k==0)put(point(ox-.018*size,h+.025*size,oz),point(ox+.018*size,h+.037*size,oz),point(ox,h+.054*size,oz+.027*size),0xffebbd)
   }
  })
 }
 function pot(x,z,s,dir=1){
  let clay=choose([0xac5941,0xc97d54,0x9d5141,0xc87150])
  mat(18,()=>{
    cyl(x,-.003,z,.216*s,.043+.41*s,clay,13,.334*s)
    cyl(x,.04+.38*s,z,.36*s,.083*s,clay,14,.362*s)
    cyl(x,.04+.463*s,z,.305*s,.008,0x49342a,13)
  })
  let h=.04+.44*s
  for(let j=0;j<4;j++){
   let a=j*2.4+ran()*.43,u=cos(a)*s,v=sin(a)*s,
       b=x+u*.22+dir*.12*s,q=z+v*.22,y=h+(.27+.63*ran())*s,
       e=b+u*(.29+.26*ran()),f=q+v*.42,t=y+(ran()-.44)*s*.51
   mat(16,()=>{beam(x,h,z,b,y,q,.026*s,0x6f4731,5);beam(b,y,q,e,t,f,.013*s,0x76402e,4)})
   for(let k=0;k<3;k++){
    let m=k/2
    tuft(b*(1-m)+e*m,y*(1-m)+t*m+s*.16*sin(pi*m),q*(1-m)+f*m,s*(.72+ran()*.44),k>0||ran()<.32)
   }
  }
 }
 function cascade(x,y,z,width,s=1){
   let N=Math.round(width/(.363*s))
   for(let j=0;j<N;j++){
    let u=x+width*((j+.5)/N-.5),q=ran()*.125*s
    let k=1+Math.floor((.32+.34*sin(u*3.1)+ran()*.47)*2.45)
    let len=s*k*.172
    let yy=y+ran()*.19
    mat(16,()=>beam(u,yy,z,u+.12,yy-len,z+.12,.019,0x785133,3))
    for(let l=0;l<=k;l++)tuft(u+.089*sin(l+j),yy-.171*l*s,z+q+l*.042,s*(.89+ran()*.38),ran()<.79)
   }
 }
 at(23.12,6.54,-.464,()=>{
  // Garden elevation and flanking planters, set clear of the central steps.
  for(let d of [-1,1]){
   for(let [x,z,s] of [[3.95,14.83,1.02],[5.44,14.75,.81],[7.03,14.95,1.31],[8.84,14.54,1.13],[10.14,14.88,1.55]])pot(x*d,z,s,d)
   pot(11.46,d*12.64,1.28)
  }
  for(let [x,z,s] of [[-11.78,-12.72,.82],[-11.69,-11.22,1.08],[-12.04,-4.71,.87],[-12.12,-3.22,.94],[-11.64,2.94,.94],[-11.79,12.96,1.22]])pot(x,z,s,-1)
  at(10.46,0,-pi/2,()=>{
   for(let [x,s] of [[7.07,1.14],[8.56,1.22],[10.18,1.41],[11.7,1.03],[-9.55,1.1],[-7.66,1.05]])pot(x,1.37,s,1)
  })
 })
 at(50,-17.2,-.097,()=>{
  // C block: baskets trail over the ledges along the small court.
  for(let [a,b] of [[-12,5],[-6.35,4.7],[0,4.5],[6.47,5.11],[12.55,4.01]]){
   box(a,4.97,5.93,b,.32,.47,0x9f5640)
   cascade(a,5.41,6.16,b,.94)
  }
  for(let a of [-10,0,9.76])cascade(a,9.35,6,3.97,.74)
  for(let [x,s] of [[-7.01,.87],[-5.88,1.02],[-4.43,.92],[-3.15,1.15],[-1.82,1.04],[11.27,1.14],[13.34,1.29]])pot(x,6.95,s)
  mat(4,()=>{box(-2.36,3.03,6.163,1.64,.71,.186,0xf6e7bb);lettering('C座',-2.36,3.39,6.275,1.07,0,false,0x233f5c,2)})
 })
}
