import * as T from './vendor/three.module.min.js';
import { createPetals } from './flower-petals.js?v=2';
import { createCore } from './flower-core.js?v=2';
import { createCalyx, createTwig } from './flower-calyx.js?v=2';

function build(id,passes){
  const root=new T.Group(), parts=[], bases=[];
  const cluster=id==='sakura';
  const layouts=cluster?[
    // Scale, attachment and independent orientation of each blossom.
    [.677,-.099,.315,-.286,.223,-.745,-.109],
    [.494,-.458,-.144,.206,.322,.402,.43],
    [.513,.47,-.042,.066,.318,1.17,-.477]
  ]:[[1,0,0,0,0,0,0]];
  layouts.forEach(([s,x,y,z,rx,ry,rz],i)=>{
    const seed=1493+4377*i+id.length*11;
    const petals=createPetals(T,id,seed,passes);
    const core=createCore(T,id,seed);
    const calyx=createCalyx(T,id,seed);
    const head=new T.Group();
    head.add(petals.mesh,core.group,calyx.group);
    head.position.set(x,y,z);
    head.rotation.set(rx,ry,rz,'ZXY');
    head.scale.setScalar(s);
    root.add(head);
    if(cluster)bases.push(head.localToWorld(new T.Vector3(0,-.22,0)));
    parts.push((t,recoil)=>{
      const stage=cluster?Math.max(0, Math.min(1,(t-.067*i)/(.87+.064*i))):t;
      petals.update(stage,recoil);
      calyx.update(stage);
      core.update(stage);
    });
  });
  if(cluster)root.add(createTwig(T,bases));
  return {root,update:(t,recoil)=>parts.forEach(f=>f(t,recoil))};
}

function release(root){
  const used=new Set();
  root.traverse(obj=>{
    if(!obj.isMesh)return;
    for(const asset of [obj.geometry,obj.material,obj.material.map,obj.material.bumpMap]){
      if(asset && !used.has(asset)){asset.dispose();used.add(asset);}
    }
  });
}

export function createFlowerView(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(24,1,.1,18);
  const mask=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
  const front=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)});
  const back=new T.WebGLRenderTarget(1,1);
  const passes={peeling:{value:false},faceDepth:{value:null},
    nextLayer:{value:null},screenSize:{value:new T.Vector2()}};
  const key=new T.DirectionalLight(0xfff2de,2.1);
  key.position.set(-3.2,4.1,2.45);
  key.castShadow=true;
  const shadow=key.shadow;
  shadow.mapSize.set(1024,1024);
  Object.assign(shadow.camera,{left:-1.21,right:1.21,top:1.21,bottom:-1.21,near:3.5,far:8.5});
  shadow.camera.updateProjectionMatrix();
  shadow.bias=-.00043;
  shadow.normalBias=.003;
  shadow.radius=5;
  scene.add(key,new T.HemisphereLight(0xfffbf4,0xffd5cd,1.7));
  let model, species, previous, lastRecoil;
  function draw(id,open,azimuth=0,elevation=.82,zoom=1,recoil=0){
    const size=Math.max(2,Math.min(1650,Math.round(canvas.clientWidth*Math.max(1.5,Math.min(2.5,devicePixelRatio||1)))));
    if(canvas.width!==size || canvas.height!==size)renderer.setSize(size,size,false);
    if(id!==species){
      if(model){scene.remove(model.root);release(model.root);}
      model=build(id,passes);
      species=id;
      previous=undefined;
      scene.add(model.root);
    }
    const changed=previous!==open || lastRecoil!==recoil;
    if(changed){
      model.update(open,recoil);
      lastRecoil=recoil;
      previous=open;
    }
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=changed;
    const focusY=id==='sakura'?.13:(.402-(id==='peony'?.064:.147)*open);
    // Follow the head as it opens, from the rounded flank to the flower's centre.
    const lift=open*open*(3-2*open);
    const aim=id==='peony'?-.61+.735*lift:id==='sakura'?0:-.30+lift*(id==='lotus'?.378:.201);
    // Preserve the full orbit at both poles and keep dragging monotonic.
    const limit=1.54, weight=aim*elevation<0 ? 1-(elevation/limit)**6 : 1;
    elevation=Math.max(-limit,Math.min(limit,elevation+aim*weight));
    const distance=(id==='sakura'?5.23:id==='peony'?5.225:5.16)/zoom;
    const r=distance*Math.cos(elevation);
    camera.position.set(r*Math.sin(azimuth),focusY+distance*Math.sin(elevation),r*Math.cos(azimuth));
    camera.lookAt(0,focusY,0);
    // Isolate the nearest surface before rendering what lies beneath it.
    // The scattering pass is softer and can use a smaller render target.
    const grid=Math.min(size,768);
    front.setSize(grid,grid);
    back.setSize(grid,grid);
    scene.overrideMaterial=mask;
    renderer.setRenderTarget(front);
    renderer.render(scene,camera);
    scene.overrideMaterial=null;
    passes.screenSize.value.set(grid,grid);
    passes.peeling.value=true;
    passes.faceDepth.value=front.depthTexture;
    passes.nextLayer.value=null;
    renderer.setRenderTarget(back);
    renderer.render(scene,camera);
    passes.peeling.value=false;
    passes.nextLayer.value=back.texture;
    passes.screenSize.value.set(size,size);
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
  }
  function dispose(){
    if(model)release(model.root);
    mask.dispose();front.dispose();back.dispose();
    shadow.dispose();
    renderer.dispose();
  }
  return {draw,dispose};
}
