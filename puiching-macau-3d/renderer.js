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
   self.postMessage({ready:true})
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
