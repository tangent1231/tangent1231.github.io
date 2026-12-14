// Camera, sun, light probes and material IDs match render.c. Rasterize straight
// to the compositor during motion, without a CPU colour buffer or a readback.
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec4 colour;
uniform vec3 eye,look,right,up;
uniform vec4 lens;
uniform float clipNear;
out vec3 world;
flat out vec3 albedo;
flat out int kind;
void main(){
 vec3 delta=position-eye;
 float z=dot(delta,look);
 gl_Position=vec4(lens.xy*vec2(dot(delta,right),dot(delta,up))+lens.zw*z,
                  z-2.*clipNear,z);
 world=position;
 albedo=colour.bgr;
 kind=int(colour.a*255.+.5);
}`
const skyVert=`#version 300 es
uniform vec3 look,right,up;
uniform vec4 lens;
out vec3 dir;
void main(){
 vec2 a=gl_VertexID==0?vec2(-1.,-1.):gl_VertexID==1?vec2(3.,-1.):vec2(-1.,3.);
 vec2 q=(a-lens.zw)/lens.xy;
 dir=look+right*q.x+up*q.y;
 gl_Position=vec4(a,1.,1.);
}`
const sharedCode=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D pattern;
out vec4 pixel;
const vec3 sun=vec3(-.394,.879,-.268);
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float randomTile(ivec2 t){
 int index=(t.x*431+t.y*19391)&65535;
 return texelFetch(pattern,ivec2(index&255,index>>8),0).r;
}
float grain(vec2 uv){return texture(pattern,(uv+.5)/256.).r;}
vec3 sky(vec3 v){
 float h=max(v.y,0.);
 vec2 p=v.xz/max(.12,h+.08);
 float cloud=.6*grain(p*vec2(1.23,1.62)+vec2(3,0))+.25*grain(p*vec2(3.78,4.34))+.15*grain(p*vec2(7.2,8.24));
 vec3 rgb=mix(vec3(.918,.945,.96),vec3(.267,.545,.804),sat(1.12*sqrt(h)));
 float n=1.-dot(v,sun);
 return mix(rgb,vec3(.989,.98,.957),.77*smoothstep(.496,.723,cloud))+vec3(.34,.279,.192)*(.07/(n+.08)+.004/(n+.002));
}
`
const skyFrag=sharedCode+`
in vec3 dir;
void main(){
 pixel=vec4(sky(normalize(dir))*(1.-.118*sat((dot(dir,dir)-1.)*.879)),1.);
}`
const fragment=sharedCode+`
uniform vec3 eye,look;
uniform sampler2D shadowField;
uniform highp usampler2DArray ambientField;
uniform highp sampler3D bounced;
uniform highp sampler2DArray probes;
in vec3 world;
flat in vec3 albedo;
flat in int kind;
float lightTap(vec2 uv,float y){return step(y,texture(shadowField,uv).r);}
float shade(vec3 p){
 vec2 uv=((p.xz+p.y*vec2(.448,.305))*11.8+vec2(920.,1030.))/2048.;
 if(min(uv.x,uv.y)<.003||max(uv.x,uv.y)>.997)return 0.;
 float b=p.y+.38;
 vec2 d=vec2(.00041,.00019);
 return .25*(lightTap(uv+d,b)+lightTap(uv-d,b)+lightTap(uv+vec2(d.y,-d.x),b)+lightTap(uv+vec2(-d.y,d.x),b));
}
float accessAt(vec3 p,vec2 axis,int layer){
 vec2 xy=(p.xz-axis*p.y)*5.95+vec2(452,508);
 if(min(xy.x,xy.y)<1.||max(xy.x,xy.y)>1022.)return 0.;
 float y=float(texelFetch(ambientField,ivec3(ivec2(xy),layer),0).r)/16.-2.;
 return smoothstep(.32,.58,y-p.y);
}
vec3 reflectAt(vec3 p,vec3 r,bool hall){
 bool street=p.z< -38.7&&r.z<0.;
 int i=street?2:hall?1:0;
 vec3 origin=street?vec3(-10,3,-45):hall?vec3(-15,1.68,-31):vec3(-7,8,1);
 vec3 lo=street?vec3(-40,0,-66):hall?vec3(-23,0,-40):vec3(-27,.1,-20);
 vec3 hi=street?vec3(20,38,-39):hall?vec3(-4,4.92,-20):vec3(13,47,29);
 vec3 plane=mix(p-lo,hi-p,greaterThan(r,vec3(0)))/max(abs(r),vec3(.0001));
 float t=min(plane.x,min(plane.y,plane.z));
 vec3 d=t>.05?p+t*r-origin:r;
 vec3 a=abs(d);
 vec2 uv;
 int face;
 if(a.x>=a.y&&a.x>=a.z){face=d.x>0.?3:1;uv=vec2(d.x>0.?d.z:-d.z,-d.y);}
 else if(a.y>=a.z){face=d.y>0.?4:5;uv=vec2(d.x,d.y>0.?-d.z:d.z);}
 else {face=d.z>0.?2:0;uv=vec2(d.z>0.?-d.x:d.x,-d.y);}
 return texture(probes,vec3(.5+.5*uv/max(max(a.x,a.y),max(a.z,.0001)),float(6*i+face))).bgr;
}
float seam(vec2 p,float width){
 vec2 t=abs(fract(p+.5)-.5);
 vec2 span=max(fwidth(p),vec2(.00001));
 vec2 line=clamp((min(t+.5*span,vec2(width))-max(t-.5*span,vec2(-width)))/span,0.,1.);
 return max(line.x,line.y);
}
void main(){
 vec3 p=world;
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 vec3 ray=p-eye,v=normalize(ray);
 if(dot(n,v)>0.)n=-n;
 float dist=dot(ray,look);
 float sh=(kind==2||kind==13||kind>=128)?0.:shade(p);
 float ndl=dot(n,sun),nv=sat(-dot(n,v)),graze=sq(1.-nv);
 float rad=length(p.xz-vec2(5,0)),haze=sat((rad-64.)*.011);
 vec3 rgb=albedo;
 float alpha=1.;
 if(kind<4||kind>=128){
  if(kind==2)haze=.278+.662*sat((rad-56.)*.0079);
  if(kind==3)haze=.164+.82*sat((rad-61.)*.0091);
  if(kind==1)haze=min(.98,haze*.62+.027);
  rgb*=kind==2?.925+.113*ndl:1.046-.298*sh;
 }else if(kind==13){pixel=vec4(1.);return;}
 else{
  haze=.064*sat((dist-18.)*.012);
  bool hall=p.z< -19.71&&p.z> -40.18&&p.x> -23.35&&p.x< -3.77&&p.y<5.45;
  vec2 uv=abs(n.y)>.69?p.xz:(abs(n.x)>abs(n.z)?p.zy:p.xy);
  float variation=grain(uv*vec2(.83,.75))-.5;
  float m=grain(uv*vec2(6.2,5.8))-.5;
  float refl=0.;
  if(kind==20){
   vec2 a=(p.xz+vec2(15.1,40.))*7.;
   ivec2 t=ivec2(floor(a));
   float hue=randomTile(t);
   bool blue=(((t.x+t.y)&7)==0)||(((t.x-t.y)&7)==0);
   vec3 tile=blue?mix(vec3(115,130,141),vec3(158,168,169),hue):mix(vec3(212,177,119),vec3(239,218,180),hue);
   vec2 fw=fwidth(a);
   float k=smoothstep(0.,1.,(1.96-.76*max(fw.x,fw.y))*.604);
   rgb=mix(mix(vec3(190,171,139),tile,k),vec3(55,51,50),seam(a,.02)*.91*k)/255.;
   refl=.18*(.29+.86*graze);
  }else if(kind==8||kind==15){
   vec2 q=uv*(kind==15?vec2(1.46,2.12):vec2(2.,abs(n.y)>.69?2.:3.));
   rgb*=1.-.153*seam(q,.009)+.05*(randomTile(ivec2(floor(q)))-.5);
   if(kind==8&&hall&&n.y>.7)refl=.14*(.29+.86*graze);
  }else if(kind==6){rgb*=.824;refl=.59+graze*.212;}
  else if(kind==5||kind==11){alpha=kind==5?.36+.28*graze:.69;refl=kind==5?(p.z< -39.?.67:.48):.1;}
  else if(kind==12||kind==17||kind==19)refl=kind==12?.62:kind==17?.34:.275;
  else if(kind==14)rgb*=1.+variation*.23+m*.21-.11*seam(vec2(p.y*5.57,.5),.024);
  else if(kind==9)rgb*=1.+variation*.28+.4*m;
  else if(kind==16||kind==10)rgb*=1.+.2*(grain(uv*vec2(21.,1.5))-.5);
  else if(kind==4)rgb*=1.-.103*sat((.88-p.y+.3*variation)*1.27);
  rgb*=1.+variation*.058+.05*m;
  vec3 q=p+.16*n;
  float block=.25*(accessAt(q,vec2(.72,.72),0)+accessAt(q,vec2(-.72,.72),1)+accessAt(q,vec2(.72,-.72),2)+accessAt(q,vec2(-.72,-.72),3));
  float direct=(1.-sh)*(.24+.76*sat(ndl+.138));
  float fill=(.717+.047*n.y)*(1.-.35*max(0.,block-.18));
  float glow=0.;
  if(hall){
   float inside=sat(min(-19.71-p.z,p.z+40.18)*.336);
   vec2 dl=(fract((p.xz+vec2(15.1,30.))/vec2(3.75,3.24))-.5)*vec2(3.75,3.24);
   float pools=1./(1.+.14*dl.x*dl.x+.16*dl.y*dl.y);
   float lateral=abs(p.x+15.1),edge=sat(1.-abs(lateral-4.)*1.27),joint=sat(1.-abs(4.64-p.y)*2.);
   float bg=abs(3.24*fract(p.z/3.24+.5)-1.62);
   fill+=inside*(.104+pools*.158)-.085*edge*sat((.54-p.y)*2.)-.217*inside*sat((lateral-3.78)*.52);
   fill+=.123*sat((p.z+25.)*.215)-joint*.098*(edge+sat(1.-bg*2.3));
   glow=.053/(1.+.88*dot(dl,dl))+.11*joint/(1.+2.57*dot(dl,dl));
   direct+=.08*pools*inside;
  }
  if(kind==5||kind==11){fill=.81;direct=.14;}
  vec3 light=vec3(.964,1.,1.084)*fill+vec3(.514,.451,.326)*direct;
  if(hall)light=light*vec3(1.051,1.,.909)+glow*vec3(1.,.77,.56);
  vec3 b=(p.xzy+n.xzy*1.1+vec3(48.5,44.5,1.5))/vec3(128,104,56);
  light+=texture(bounced,b).bgr*.2958;
  rgb*=light;
  if(kind==9){
   float t=(.22+.78*sat(-ndl+.2))*(1.-.69*sh)*(.32+1.82*sq(sat(dot(v,sun))));
   rgb+=vec3(.278,.333,.059)*t+vec3(.173,.219,.059)*graze*(1.-.71*sh);
  }
  if(refl>0.){
   vec3 dir=reflect(v,n),env=reflectAt(p,dir,hall);
   if(kind==6){
    if(!hall&&dir.y>.226)env=mix(env,sky(dir),smoothstep(.226,.638,dir.y));
    env*=vec3(.77,.931,1.033);
   }
   rgb=mix(rgb,env,sat(refl));
  }
 }
 float mist=sat((rad-81.)*.006);
 rgb=mix(rgb,vec3(.8,.87,.917)+mist*vec3(.071,.059,.055),haze);
 float vignette=1.-.118*sat((dot(ray,ray)/sq(dist)-1.)*.879);
 rgb=mix(vec3(dot(rgb,vec3(.23,.65,.12))),rgb,1.054)*vignette;
 rgb=rgb*vec3(1.068,1.062,1.046)-vec3(.0235,.0196,.0118);
 vec3 h=max(vec3(0.),rgb-.816);
 pixel=vec4(min(rgb,vec3(.816))+.184*h/(.184+h),alpha);
}`

function link(gl,vs,fs){
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source)
  gl.compileShader(shader)
  gl.attachShader(program,shader)
  gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 return program
}
function uniforms(gl,program){
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const u={program}
 for(let key of ['eye','look','right','up','lens','clipNear'])u[key]=gl.getUniformLocation(program,key)
 for(const [i,key] of ['pattern','shadowField','ambientField','bounced','probes'].entries()){
  gl.uniform1i(gl.getUniformLocation(program,key),i)
 }
 return u
}
export function prepareMotion(canvas,onLoss){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 canvas.addEventListener('webglcontextlost',onLoss,{once:true})
 const solid=link(gl,vertex,fragment),sky=link(gl,skyVert,skyFrag)
 return assets=>{
  const {bounds,opaque}=assets
  const programs=[uniforms(gl,sky),uniforms(gl,solid)]
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,assets.vertices,gl.STATIC_DRAW)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0)
  gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,16,12)
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1)
  function texture(i,data,fmt,channels,type,w,h,d=0,filter=gl.LINEAR){
   const target=!d?gl.TEXTURE_2D:i===3?gl.TEXTURE_3D:gl.TEXTURE_2D_ARRAY
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(target,gl.createTexture())
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter)
   gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter)
   if(i)for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(target,mode,gl.CLAMP_TO_EDGE)
   if(d)gl.texImage3D(target,0,fmt,w,h,d,0,channels,type,data)
   else gl.texImage2D(target,0,fmt,w,h,0,channels,type,data)
  }
  texture(0,assets.noise,gl.R8,gl.RED,gl.UNSIGNED_BYTE,256,256)
  texture(1,assets.shadow,gl.R32F,gl.RED,gl.FLOAT,2048,2048,0,gl.NEAREST)
  texture(2,assets.ambient,gl.R16UI,gl.RED_INTEGER,gl.UNSIGNED_SHORT,1024,1024,4,gl.NEAREST)
  texture(3,assets.bounce,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,128,104,56)
  texture(4,assets.probes,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,256,256,18)
  if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('GPU upload failed')
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  assets=null
  let fence=null
  return (p,width,height,w,h)=>{
   // Keep at most one GPU frame queued. The next tick always uses the newest camera.
   if(fence){
    if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
    gl.deleteSync(fence)
   }
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   gl.viewport(0,0,width,height)
   gl.clear(gl.DEPTH_BUFFER_BIT)
   const {x,y,z,s,c,t,r,f,cx,cy}=p
   const near=Math.max(.14,Math.min(10,(y-55)*.17))
   for(const u of programs){
    gl.useProgram(u.program)
    gl.uniform3f(u.eye,x,y,z)
    gl.uniform3f(u.look,-s*r,-t,-c*r)
    gl.uniform3f(u.right,c,0,-s)
    gl.uniform3f(u.up,-s*t,r,-c*t)
    gl.uniform4f(u.lens,2*f/w,2*f/h,2*cx/w-1,1-2*cy/h)
    gl.uniform1f(u.clipNear,near)
    if(u.program===sky){
     gl.disable(gl.DEPTH_TEST)
     gl.drawArrays(gl.TRIANGLES,0,3)
     gl.enable(gl.DEPTH_TEST)
    }
   }
   let start=-1,end=0,glass=false
   // Merge successive visible batches to keep driver calls bounded.
   for(let i=0;i<bounds.length;i++){
    const [first,size,X,Y,Z,dx,dy,dz]=bounds[i]
    const dx0=X-x,dy0=Y-y,dz0=Z-z
    const lateral=c*dx0-s*dz0,along=s*dx0+c*dz0
    const a=t*along-r*dy0
    const ext=Math.abs(s)*dx+Math.abs(c)*dz
    const D=-r*along-t*dy0+Math.abs(r)*ext+Math.abs(t)*dy
    const ex=Math.abs(c)*dx+Math.abs(s)*dz,ey=Math.abs(t)*ext+Math.abs(r)*dy
    const outside=D<near||lateral+ex< -cx*D/f||lateral-ex>(w-cx)*D/f||a+ey< -cy*D/f||a-ey>(h-cy)*D/f
    if(outside||first===opaque){
     if(start>=0)gl.drawArrays(gl.TRIANGLES,start,end-start)
     start=-1
     if(first===opaque){gl.enable(gl.BLEND);glass=true}
     if(outside)continue
    }
    if(start<0)start=first
    end=first+size
   }
   if(start>=0)gl.drawArrays(gl.TRIANGLES,start,end-start)
   if(glass)gl.disable(gl.BLEND)
   fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   return true
  }
 }
}
