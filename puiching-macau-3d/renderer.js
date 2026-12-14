// Background rendering. Only the last camera request matters. If another input
// arrives mid-refinement, stop sampling light at the next band of scanlines.
let scene,cancelled
const wake=new MessageChannel()
const yieldToInput=()=>new Promise(res=>{
 wake.port1.onmessage=()=>res()
 wake.port2.postMessage(0)
})
self.onmessage=async({data})=>{
 try{
  if(data.module){
   scene=(await WebAssembly.instantiate(data.module)).exports
   new Uint8Array(scene.memory.buffer,scene.data(),data.mesh.byteLength).set(data.mesh)
   scene.bake(data.mesh.byteLength/40)
   if(data.gpu){
    try{
     const assets=gpuAssets(scene,data.mesh.byteLength/40)
     self.postMessage({ready:true,assets},Object.values(assets).filter(ArrayBuffer.isView).map(v=>v.buffer))
    }catch{self.postMessage({ready:true})}
   }else self.postMessage({ready:true})
   return
  }
  if(data.cancel){cancelled=true;return}
  cancelled=false
  const {args,recycle}=data,[w,h]=args
  const rgba=recycle?.length===w*h*4?recycle:new Uint8ClampedArray(w*h*4)
  if(args[12]){
   scene.beginFrame(...args)
   const rows=Math.max(12,Math.floor(96000/w))
   for(let j=0;j<h;j+=rows){
    await yieldToInput()
    if(cancelled){self.postMessage({cancelled,rgba},[rgba.buffer]);return}
    scene.shadeRows(1,j,Math.min(h,j+rows))
   }
  }else scene.draw(...args)
  rgba.set(new Uint8ClampedArray(scene.memory.buffer,scene.image(),w*h*4))
  self.postMessage({rgba},[rgba.buffer])
 }catch(err){self.postMessage({error:String(err)})}
}

// Keep the same geometry, lighting, material indices and camera convention in
// both renderers. Transfer these buffers just once. Wasm retains the originals.
function gpuAssets(m,n){
 const memory=m.memory.buffer
 const data=new Uint32Array(memory,m.data(),n*10)
 const vertices=new Uint32Array(n*12)
 const pos=new Float32Array(memory,m.data(),n*10)
 const opaque=m.solidCount(),bounds=[]
 // Batch neighbouring faces. Bounds are conservative even for folded roofs,
 // mixed winding orders and triangles crossing the near plane.
 for(let first=0;first<n;){
  const end=Math.min(first<opaque?opaque:n,first+1024)
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let k=first;k<end;k++){
   const j=k*10,col=data[j+9]
   for(let l=0;l<3;l++){
    const a=j+l*3,b=k*12+l*4
    vertices[b]=data[a];vertices[b+1]=data[a+1];vertices[b+2]=data[a+2];vertices[b+3]=col
    x=Math.min(x,pos[a]);y=Math.min(y,pos[a+1]);z=Math.min(z,pos[a+2])
    X=Math.max(X,pos[a]);Y=Math.max(Y,pos[a+1]);Z=Math.max(Z,pos[a+2])
   }
  }
  bounds.push([first*3,(end-first)*3,(x+X)/2,(y+Y)/2,(z+Z)/2,(X-x)/2,(Y-y)/2,(Z-z)/2])
  first=end
 }
 const floats=(ptr,size)=>new Float32Array(memory,ptr,size)
 const bytes=(ptr,size)=>new Uint8Array(memory,ptr,size)
 // Quantise the four ambient depth fields to 6.25 cm, far below the AO bias.
 const heights=floats(m.skyLayers(),4*1024*1024)
 const ambient=new Uint16Array(heights.length)
 for(let i=0;i<ambient.length;i++)ambient[i]=Math.max(0,Math.min(65535,Math.round((heights[i]+2)*16)))
 const noise=Uint8Array.from(floats(m.noiseTable(),65536),v=>v*255)
 return {vertices,opaque:opaque*3,bounds,
  shadow:floats(m.sunDepth(),2048*2048).slice(),ambient,noise,
  bounce:bytes(m.indirect(),4*128*104*56).slice(),
  probes:bytes(m.reflections(),4*18*256*256).slice()}
}
