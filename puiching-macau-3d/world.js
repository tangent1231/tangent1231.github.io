// Local coordinates follow the high-street frontage, rotated 43.4° from east.
// Base positions and levels adapted from © OpenStreetMap contributors, ODbL.
export const boundary=[[-34.4,-40.3],[9,-39.9],[8.2,-30.5],[17.3,-30.4],[17.5,-27.2],[26.5,-27.1],[29.1,-22.4],[65.7,-25.1],[65.8,-21.7],[75.1,-22.2],[77.6,.5],[42.8,6.6],[44.2,14.5],[38.2,20.3],[41.8,30.7],[16,42.3],[14.5,46.4],[4.1,50.9],[4.8,55.9],[-44.4,55.2]]
export const walls=[]
const pi=Math.PI,cos=Math.cos,sin=Math.sin
let seed=1879
function ran(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
const choose=a=>a[Math.floor(ran()*a.length)]
const ivory=0xfff9e9,cream=0xffdd91,white=0xfffef4,teal=0x529aab,slate=0x47748b,concrete=0xced6ce
const glass=[0x538399,0x74a8ba,0x55839a,0x729eac,0x466b81,0x84b8c8,0x52768d]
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
 face(point(l,y,z),point(r,y,z),point(r,y+h,z),point(l,y+h,z),lit?tone(col,.895-.135*S+.09*C):col)
}
function tile(x,y,z,w,d,col){
 const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2
 face(point(l,y,t),point(r,y,t),point(r,y,b),point(l,y,b),col)
}
function box(x,y,z,w,h,d,col){
 const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2,h1=y+h
 const v0=point(l,y,b),v1=point(r,y,b),v2=point(r,y,t),v3=point(l,y,t),u0=point(l,h1,b),u1=point(r,h1,b),u2=point(r,h1,t),u3=point(l,h1,t)
 face(u0,u1,u2,u3,col)
 face(v3,v2,u2,u3,tone(col,.895-.135*S+.09*C))
 face(v0,v1,u1,u0,tone(col,.895+.135*S-.09*C))
 face(v0,v3,u3,u0,tone(col,.895-.135*C-.09*S))
 face(v1,v2,u2,u1,tone(col,.895+.135*C+.09*S))
 if(y>.35)face(v0,v1,v2,v3,tone(col,.65))
}
function cyl(x,y,z,r,h,col,n=9,rt=r){
 const b=point(x,y+h,z);let p=point(x+r,y,z),q=point(x+rt,y+h,z)
 for(let i=1;i<=n;i++){
  let t=i*2*pi/n,u=cos(t),v=sin(t),a=point(x+u*r,y,z+v*r),d=point(x+u*rt,y+h,z+v*rt)
  face(p,q,d,a,tone(col,.88+.17*cos(t-.48+Math.atan2(S,C))))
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
 front(x,y,z+.055,w,h,choose(glass))
 front(x,y+h*.69,z+.075,w,.06,frame)
 front(x,y+h*.78,z+.08,w,.18,0x96c6d3)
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
function blockH(){
 // Main entrance is recessed at the street level.
 at(-7.3,-30,0,()=>{
  let w=32,d=19.7,h=51.2
  box(0,6,0,w,h-6,d,cream)
  for(const [x,width] of [[-13.9,4.2],[6.1,19.8]]){
   wall(x,0,width,d);box(x,0,0,width,6,d,0xf2d995)
  }
  for(let j=0;j<5;j++){
   box(-7.8,5.92,-8+j*4,2,.1,.43,0xffffec)
   for(let s of [-1,1]){
    at(-7.8+s*3.81,-8+j*4,pi*.5*s,()=>{
     front(0,.21,0,3.65,3.73,0xfdfaf0)
     pane(0,.44,.023,3.4,3.25,3)
    })
   }
  }
  for(let x of [-11.7,-4])for(let z of [-8,-4,0,4,8])cyl(x,0,z,.35,6,white)
  tile(-7.8,.038,0,8,20,0xe9e1d2)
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
     box(x,0,.28,.67,20.9,.75,ivory);box(x,30,.25,.72,20.4,.7,ivory)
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
     box(7.8,5.35,.7,13,1.61,2,0x294968)
     box(7.8,6.97,.76,13.22,.16,2.18,ivory)
     for(let s of [-1,1]){
      box(7.8+s*4.34,0,.22,.64,5.46,.85,ivory)
      for(let i=0;i<5;i++){
       front(7.8+s*(4.89+i*.73),.18,.13,.68,4.55,0x52798a)
       front(7.8+s*(4.89+i*.73),3.68,.15,.7,.09,white)
      }
     }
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
function blockB(){
 at(-.93,39.25,-.413,()=>{
  let w=43,d=17.15
  wall(0,0,w,d)
  box(0,0,0,w,26.3,d,0xffedb4)
  for(let y of [0,4.35,8.7,13.05,25.7])box(0,y,0,w+.38,.48,d+.36,ivory)
  sides(w,d,(span,side)=>{
   let n=side%2?3:7,step=(span-.8)/n
   for(let i=0;i<n;i++){
    let x=(i+.5-n/2)*step
    for(let j=0;j<3;j++){
     pane(x,1.33+4.35*j,.04,step*.78,2,5)
     box(x,3.31+j*4.35,.12,step*.87,.14,.54,ivory)
    }
    front(x,14,.01,step-.32,11.2,0x7bcfcb)
    pane(x,14.62,.055,step*.79,8.3,4)
    arch(x,22.88,.2,step*.445,2.3,.29,ivory)
    for(let j=1;j<4;j++)front(x,14.65+j*1.92,.16,step*.81,.1,ivory)
   }
   for(let i=0;i<=n;i++)box((i-n/2)*step,0,.15,.45,26.3,.46,ivory)
   if(side===2){
    for(let i=0;i<=n;i++){
     let x=(i-n/2)*step
     cyl(x,0,2.2,.43,11.88,0xc9e8e0,12)
     for(let j=0;j<3;j++)cyl(x,10.64+j*.45,2.2,.54+j*.13,.47,ivory,12)
     if(i<n){arch(x+step/2,10.8,2.75,step/2+.06,2.64,.63,ivory);arch(x+step/2,10.9,2.77,step/2+.06,2.2,.18,teal)}
    }
    box(0,13,1.35,span+.3,.6,3.3,ivory)
    for(let y of [4.4,8.7]){box(0,y,.69,span,1.23,1.6,ivory);box(0,y+1.2,1.19,span,.46,.67,0x629652)}
   }
  })
  roof(w,d,26.3,true,0xcdd6d6)
 })
}
function hip(w,d,y,rise,base){
 let a=point(-w/2,y,-d/2),b=point(w/2,y,-d/2),c=point(w/2,y,d/2),e=point(-w/2,y,d/2),p=point(0,y+rise,-(d-w)/2),q=point(0,y+rise,(d-w)/2)
 face(a,e,q,p,tone(base,.85));face(b,c,q,p,base);put(a,b,p,tone(base,.87));put(e,c,q,tone(base,1.12))
 box(0,y+rise,0,.28,.2,d-w+.3,0xffb284)
 for(let s of [-1,1])for(let j=1;j<24;j++){
  let t=j/24,x=s*w*.5*(1-t)
  box(x,y+rise*t+.007,0,.067,.095,d-w*t,0xb35c3a)
 }
}
function blockA(){
 const green=0x85d7bb,trim=0xfffbe5,red=0x7e3d2b
 at(23.12,6.54,-.464,()=>{
  let w=20.85,d=26.65
  wall(0,0,w,d)
  box(0,0,0,w,11.55,d,green)
  for(let y of [.18,1,5.62,5.94,10.95,11.32])box(0,y,0,w+.54,y===.18?.66:.23,d+.54,y===.18?0xc6b296:trim)
  sides(w,d,(span,side)=>{
   let n=side%2?7:5,step=(span-1)/n
   for(let i=0;i<n;i++){
    let x=(i+.5-n/2)*step
    for(let y of [1.45,6.62]){
     front(x,y-.13,.06,2.12,3.48,trim)
     front(x,y,.11,1.88,3.15,red)
     front(x,y+.15,.14,1.14,2.76,0x3c5150)
     for(let j of [-1,0,1])front(x+.52*j,y,.16,.1,3.1,red)
     for(let j of [1.2,2.25])front(x,y+j,.16,1.8,.13,red)
     arch(x,y+3.22,.21,1.13,.61,.18,trim)
     box(x,y-.19,.19,2.32,.2,.51,trim)
    }
   }
   for(let i=0;i<=n;i++){
    const x=(i-.5*n)*step
    box(x,.25,.12,.35,11.3,.37,0xbfedd0)
    for(let y of [5.23,10.66])box(x,y,.23,.65,.32,.55,trim)
    box(x,11.6,.07,.64,1.07,.62,trim);cyl(x,12.6,.07,.24,.26,0xac8b5d,8,.13)
    oval(x,12.97,.07,.21,.26,.21,0x9d7447,7,3,0)
    if(i<n)arch(x+step/2,11.82,.36,step/2,.63,.18,trim)
   }
  })
  rim(w,d,11.56,.48,green,.45);rim(w+.22,d+.22,12,.15,trim,.29)
  hip(19.9,25.9,11.7,3.41,0xd76641)
  at(-w*.5,.28,pi/2,()=>{
   wall(0,1,5,2.5)
   box(0,.53,.8,5.2,10.87,1.8,green)
   for(let j=0;j<5;j++)box(0,j*.18,2.65-j*.29,5.5-j*.13,.18,1.17,0xe7d6b1)
   for(let y of [.88,6.36]){
    front(0,y,1.725,2.8,3.68,red)
    front(0,y,1.74,.12,3.68,trim)
    for(let j of [-1,1]){cyl(j*2.22,y-.1,1.82,.21,4.7,trim,10);front(j*.69,y+1.75,1.78,.99,1.51,0x344948)}
    arch(0,y+3.72,1.82,1.74,.99,.21,trim)
   }
   for(let y of [5.6,11.32])box(0,y,1.16,5.85,.41,2.5,trim)
   for(let i=-6;i<=6;i++)box(i*.37,6,2.39,.12,.93,.12,red)
   box(0,6.92,2.39,4.86,.11,.15,red)
  })
  cyl(10.15,.05,0,2.79,11.5,green,12)
  for(let y of [.42,5.67,11.38])cyl(10.15,y,0,2.95,.31,trim,16)
 })
}
function buildings(){
 blockH();blockB();blockA()
 at(-33.2,7.95,.081,()=>at(0,0,-pi/2,()=>wing(37.3,9.44,24.4,6,0xffda88,ivory,true)))
 at(-34.43,40.8,.081,()=>at(0,0,-pi/2,()=>wing(27.76,12,24.4,6,0xffdf95,ivory,true)))
 at(50,-17.2,-.097,()=>{
  wing(30.6,10.1,24.2,6,0xfdd77d,ivory,true,false)
  tile(0,24.37,0,29.9,9.45,0x7bc8d5)
  for(let k=-14;k<15;k++)tile(k,24.388,0,.056,9.5,0xd2f3ef)
  at(17.6,-.13,0,()=>wing(5,5.6,21,6,cream,ivory,false,false))
  at(21.86,6.9,0,()=>wing(7.22,20.85,24,6,cream,ivory,false,false))
  at(16.77,13.45,0,()=>wing(3.25,8,24,6,cream,ivory,false,false))
 })
 at(35.2,-5.8,-1,()=>{
  box(0,5.23,0,14.54,.48,2.44,ivory)
  for(let k of [-1,1]){
   box(0,6.6,k*1.15,14.42,.14,.13,teal)
   for(let i=-20;i<=20;i++)box(i*.35,5.67,k*1.15,.06,.96,.06,teal)
  }
 })
}
function hoop(s){
 at(0,s*12.67,s>0?pi:0,()=>{
  box(0,.04,-.36,1.06,.6,1.44,0x215a87)
  cyl(0,.06,0,.1,3.7,0x30658d,8)
  box(0,3.34,.71,.14,.18,1.54,0x374c60)
  box(0,2.96,1.33,1.87,1.18,.09,white)
  front(0,3.03,1.39,1.69,1.02,0x76bacc);front(0,3.03,1.41,.73,.53,white);front(0,3.1,1.43,.59,.39,0x76bacc)
  band(0,3.05,1.77,.315,.06,0xef542d,0,pi*2,16)
  for(let i=0;i<7;i++){let a=i*pi*2/7;box(.225*cos(a),2.66,1.77+.225*sin(a),.022,.41,.022,ivory)}
 })
}
function court(x,z){
 at(x,z,.043,()=>{
  let c=0xfffce6,r=0xe98659
  tile(0,.071,0,14.79,27.85,0x52ae86)
  for(let s of [-1,1]){
   tile(0,.09,s*9.89,4.66,5.16,r)
   for(let e of [-1,1]){
    tile(e*2.33,.12,s*9.89,.093,5.16,c);tile(e*6.7,.12,0,.103,25,c)
   }
   tile(0,.12,s*7.32,4.72,.085,c)
   band(0,.125,s*7.32,1.6,.09,c)
   band(0,.122,s*11.18,5.94,.091,c,s===1?pi:0,s===1?pi*2:pi)
   tile(0,.12,s*12.5,13.5,.12,c)
   hoop(s)
  }
  band(0,.1,0,1.87,1.87,r);band(0,.125,0,1.95,.105,c)
  tile(0,.123,0,13.5,.096,c)
 })
}
function plant(x,z,h=6,r=2.9,flower=false,lite=false){
 let brown=0x856043
 cyl(x,0,z,.056*h,h*.82,brown,7,.028*h)
 let gr=flower?[0xf08277,0xf79586,0xea665f,0xf89982]:choose([[0x539957,0x72ae54,0x77bb60,0x98cf63],[0x469c73,0x5aac70,0x478f63,0x76ba75],[0x83ad42,0x85b94b,0xa2ca59,0x63a054],[0x509466,0x3f8453,0x78ae5c,0x68a75c]])
 let n=lite?6:8
 oval(x,h*.73,z,r,r*.93,r,gr[0],n,4,.23)
 if(lite)return
 for(let j=0;j<5;j++){
  let a=j*pi*.4,r2=r*(.48+ran()*.25)
  oval(x+cos(a)*r*.56,h*.76+r*(ran()*.62-.18),z+sin(a)*r*.56,r2,r2*1.14,r2,choose(gr),7,4,.19)
 }
 oval(x,h*.78+r*.59,z,r*.7,r*.62,r*.7,choose(gr),8,4,.17)
}
function palm(x,z,h=10){
 cyl(x,0,z,.28,h,0xa78f6c,8,.15)
 for(let j=0;j<12;j++)at(x,z,j*pi/6+.2*ran(),()=>{
  let l=2.5+ran()*1.7,up=(j%3)*.66
  for(let k=0;k<5;k++){
   let p=k/5,q=p+.2,hy=t=>h+up*t+Math.sin(pi*t)*1.34-t*t*1.68,w=t=>.48*Math.sin(t*pi)
   for(let u of [-1,1])face(point(p*l,hy(p),0),point(q*l,hy(q),0),point(q*l,hy(q)-.16,w(q)*u),point(p*l,hy(p)-.16,w(p)*u),choose([0x368352,0x579543,0x6fac4b,0x358758,0x77ae45]))
  }
 })
}
function bed(x,z,w,d,n=2){
 wall(x,z,w,d);box(x,.02,z,w,.61,d,0xead9bc);tile(x,.65,z,w-.31,d-.31,0x487439)
 for(let j=0;j<n;j++){
  let a=x+(ran()-.5)*w*.9,b=z+(ran()-.5)*d*.89
  oval(a,.83,b,.7,.53,.8,choose([0x8fb851,0x679e45,0x438365,0x85b940]),6,4)
  for(let k=0;k<3;k++)oval(a+.56*ran(),1.23,b+.6*ran(),.18,.15,.17,choose([0xe6484b,0xffb048,0xf27474]),5,3)
 }
}
function bench(x,z,a){
 at(x,z,a,()=>{
  wall(0,0,2.6,.66)
  for(let i of [-1,1])box(i,.03,0,.15,.55,.58,0x315156)
  for(let i of [-1,0,1])box(0,.57,i*.19,2.65,.09,.17,0xbf7847)
  for(let i of [0,1])box(0,.75+.19*i,-.26,2.65,.14,.08,0xd59456)
 })
}
function flag(x,z,h,col){
 cyl(x,.1,z,.08,h,0xdbe3d8);cyl(x,.03,z,.39,.36,ivory)
 let end=[0,0]
 for(let j=0;j<12;j++){
  let x1=j*.235,x2=x1+.235,u=Math.sin(j*.71)*.29,v=Math.sin((j+1)*.71)*.29
  face(point(x+x1,h-.45+x1*.06,z+u),point(x+x2,h-.45+x2*.06,z+v),point(x+x2,h-2.21+x2*.06,z+v),point(x+x1,h-2.21+x1*.06,z+u),tone(col,.93+.22*u))
 }
}
function courtyard(){
 tile(-7.5,.01,1,40.94,39.65,0x519d78)
 tile(-8.1,.042,2.5,31.6,29,0x4fa984)
 court(-1.45,2.05);court(-16.3,2.05)
 at(-26.25,8,.08,()=>tile(0,.06,0,2.23,37.7,0xe6d5b7))
 for(let k=0;k<5;k++){
  let x=-24.3+k*5.7
  bench(x,-16.47,0)
 }
 bed(6.98,6.7,1.84,11.1,15);palm(7.2,5.2,13);palm(6.91,10,10)
 flag(6.83,1.7,11.8,0xe83438);flag(6.9,3,10.16,0x14946d)
 bed(-24.55,18.45,3.2,3.2,7);plant(-24.55,18.45,8,3.15);bench(-21,18.7,0)
 bed(-21,28.9,4.1,2,6);plant(-21,28.8,7.4,3.4,true)
 bed(2.5,19,2.9,2.5,6);palm(2.3,18.8,9.5)
 bed(22.8,-14.65,7,2.55,8);plant(21,-14.6,8,2.74,true);plant(24,-14.75,6.41,2.31)
 bed(29.3,-10.9,2.2,2.4,5);plant(29,-11,7.25,2.65)
 at(49.86,-4.3,-.105,()=>{
  tile(0,.042,0,27,11.5,0x68b694)
  for(let i of [-1,1]){
   tile(i*9,.059,0,.084,8,ivory);tile(0,.06,i*4,18,.084,ivory)
  }
  tile(0,.059,0,.08,8,ivory)
 })
 for(let i=0;i<4;i++)plant(44+i*5.7,4-i*.79,6+ran()*2,2.2,i===0)
 for(let i=0;i<4;i++)plant(37-4*i,29.7+i*1.49,5.3+2*ran(),2.5,i===1)
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
  let x=-17.5+i*3.9,z=19.6+j*3.15
  tile(x,.03,z,3.67,2.95,0xe5dbc5)
 }
 for(let i=0;i<6;i++)tile(-15.1,.065,-41-i*.68,5.5,.37,0xede0c9)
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
function street(){
 tile(0,-.32,0,1400,1400,0xa1c689)
 // High street and the side street, with paving and pedestrian crossings.
 tile(0,-.22,-53,700,24.6,0x869ca6)
 tile(0,-.21,-53,700,1.6,0xd9e5c9)
 tile(0,-.17,-42.8,700,4.3,0xe0dbcc)
 for(let s of [-1,1])for(let x=-141;x<154;x+=5.45)tile(x,-.14,-53+s*5.37,3.35,.15,ivory)
 for(let x=-32;x<-26;x+=1.1)tile(x,-.11,-53,.65,16.1,ivory)
 for(let x=-32;x<10;x+=.8)tile(x,-.019,-42,.043,4.39,0xccc6bb)
 car(16,-56,0,true);car(41,-48,pi);car(-54,-51,0);car(-35,-59,0);car(27,-49,pi)
 at(-44,12,.098,()=>{
  tile(0,-.19,70,13.02,242,0x859aa4)
  for(let s of [-1,1])tile(s*5.48,-.1,70,2.4,242,0xdedacc)
  for(let z=-49;z<110;z+=5.4)tile(0,-.12,z,.12,2.7,ivory)
  for(let z=33;z<39;z++)tile(0,-.045,z,8.51,.55,ivory)
  car(-2,-21,pi/2);car(2,6,-pi/2);car(2,27,-pi/2,true);car(-2,54,pi/2)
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
  if(z<10||x<42&&z<34)continue
  plant(x,z,4+ran()*8,2.35+ran()*2.23,i%13===0,i%4!==0)
 }
 for(let i=0;i<26;i++){
  let x=ran()*46-35,z=58.7+ran()*9.39
  plant(x,z,4+ran()*6,2.4+ran()*2.24,i%13===0,i%3!==0)
 }
 for(let j=0;j<12;j++){
  plant(-48-j*.8,-40+j*8.56,5+ran()*4,2.26+ran()*1.2,j===6,true)
  plant(j===2?-23.7:j===3?-6:-35+j*8.64,-43,4+ran()*4,2.26+ran()*1.26,false,true)
 }
 for(let i=0;i<8;i++){plant(13+i*6.6,-35,4+ran()*5,2.92,false,true)}
 for(let i=0;i<70;i++){
  let t=ran(),x=6+ran()*87,z=22+ran()*62
  if(x<47 && z<53-x*.4||Math.hypot((x-66)*.78,z-36)<18)continue
  if(x>36||z>51){plant(x,z,4+t*7,2+t*3,i%10===2,true)}
 }
 for(let i=0;i<23;i++){
  let x=9+i*1.9,z=50-i*.92
  line(x-.25,z+.13,x+2.2,z-1.08,.042,2.7,0xf2dfb1)
  if(i%2===0)plant(x,z-3,3+3*ran(),2.8,i%6===2,true)
 }
 for(let i=0;i<17;i++)plant(-57-i*.58,-43+i*7,4.5+ran()*6,2.6+ran()*1.64,i%9===0,true)
 for(let i=0;i<19;i++)plant(i*7-53,-68,6.5+ran()*7,3.53+ran()*1.77,i%12===0,true)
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
function lettering(label,x,y,z,width,a,isFlat=false,color=0x344b64){
 let canvas=document.createElement('canvas');canvas.width=label.length*48;canvas.height=52
 const ctx=canvas.getContext('2d');ctx.font='bold 42px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 for(let i=0;i<label.length;i++)ctx.fillText(label[i],24+48*i,26)
 const bits=ctx.getImageData(0,0,canvas.width,52).data,step=width/canvas.width
 at(x,z,a,()=>{
  for(let j=0;j<52;j++){
   let start=-1
   for(let i=0;i<=canvas.width;i++){
    if(i<canvas.width&&bits[(j*canvas.width+i)*4+3]>115){if(start<0)start=i}
    else if(start>=0){let u=(start+i)*step/2-width/2,w=(i-start)*step
     if(isFlat)tile(u,y,(j-26)*step,w,step*1.01,color)
     else front(u,y+(25-j)*step,0,w,step*1.05,color,false)
     start=-1
    }
   }
  }
 })
}
export function build(engine){
 walls.length=0;seed=1879;off=0
 out=new Float32Array(engine.memory.buffer,engine.data(),3800000)
 uout=new Uint32Array(engine.memory.buffer,engine.data(),3800000)
 street();parks();type=4;buildings();courtyard()
 lettering('培正中學',-15.1,6.165,-41.74,6.05,pi,false,ivory)
 box(-7.3,39.53,-19.68,26.2,2.42,.96,0xffe8a8)
 lettering('至善至正',-7.3,40.74,-19.17,10.25,0,false,0x435061)
 lettering('高士德大馬路',-3,-.094,-55.44,16,0,true,ivory)
 lettering('賈伯樂提督街',-43,0,16,18,-1.475,true,ivory)
 if(off>3800000)throw Error('模型過大')
 engine.bake(off/10)
}
export function clearPath(x,z){
 let inside=false
 for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
  let [a,b]=boundary[i],[c,d]=boundary[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
 }
 if(!inside&&!(x>-22&&x<-8&&z>=-44.5&&z<-39))return false
 for(let [a,b,c,s,w,d] of walls)if(Math.abs((x-a)*c+(z-b)*s)<w+.62&&Math.abs((z-b)*c-(x-a)*s)<d+.62)return false
 return true
}
