// The camera orbits an actual flower. Only load the WebGL renderer on demand.
export function createStudio({getFlower,onReady,onTap,onFail}){
  const $=s=>document.querySelector(s);
  const canvas=$('#model'), spinner=$('#preparing'), turn=$('#turn');
  const pointers=new Map();
  let active=false, view, loading, frame=0, angle=0, tilt=.94, zoom=1, spinning=false;
  let previous=0, start, dragged=false, lastPinch=0, lastLevel, lastID;
  let recoil=0, velocity=0;
  const limit=(v,min,max)=>Math.max(min,Math.min(v,max));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function schedule(){
    if(!frame && active && view && !document.hidden)frame=requestAnimationFrame(render);
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=previous=0;
    pointers.clear();
    spin(false);
  }
  function render(now){
    frame=0;
    if(!active || !view || document.hidden)return;
    const {id,level,name}=getFlower();
    const dt=previous?Math.min(.045,(now-previous)/1000):0;
    previous=now;
    if(spinning)angle+=dt*.32;
    if(lastID!==id || reduced.matches){
      recoil=velocity=0;
    }else{
      // A damped ripple in the free margin when the midrib changes direction.
      velocity+=limit(level-lastLevel,-.16,.16)*10;
      velocity-=(132*recoil+10*velocity)*dt;
      recoil=limit(recoil+dt*velocity,-.15,.15);
      if(Math.abs(recoil)+Math.abs(velocity)<.001)recoil=velocity=0;
    }
    lastID=id;
    lastLevel=level;
    try{
      view.draw(id,level,angle,tilt,zoom,recoil);
    }catch(error){fail(error);return;}
    if(!spinner.hidden){
      spinner.hidden=true;
      onReady();
    }
    canvas.setAttribute('aria-label',name+' 3D 模型，開花程度 '+Math.round(level*100)+'%');
    if(spinning || recoil || velocity)schedule();
  }
  function fail(error){
    console.warn('3D flower unavailable',error);
    if(active)onFail();
  }
  async function show(enabled,split){
    active=enabled;
    for(const node of [$('#modelSpace'),$('#modelTools')])node.hidden=!enabled;
    $('.original-caption').hidden=!split;
    $('#specimen').hidden=enabled&&!split;
    $('#compare span').textContent=split?'只看 3D':'並排比較';
    if(!enabled){
      stop();
      lastID=null;
      return;
    }
    if(!view){
      spinner.hidden=false;
      try{
        loading ||= import('./flower-view.js?v=2');
        const {createFlowerView}=await loading;
        if(!active)return;
        view ||= createFlowerView(canvas);
      }catch(error){fail(error);return;}
    }
    schedule();
  }
  function spin(value){
    spinning=value;
    turn.setAttribute('aria-pressed',String(value));
    turn.title=value?'停止旋轉':'自動旋轉';
    if(value)schedule();
  }
  function setZoom(z){zoom=limit(z,.7,2.4);schedule();}
  function reset(){
    spin(false);
    angle=0;tilt=.94;setZoom(1);
  }
  function orbit(dx,dy){
    angle-=dx;
    tilt=limit(tilt+dy,-1.49,1.54);
    schedule();
  }
  function pinch(){
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    spin(false);
    canvas.setPointerCapture(e.pointerId);
    const pt={x:e.clientX,y:e.clientY};
    pointers.set(e.pointerId,pt);
    if(pointers.size===1){start=pt;dragged=false;}
    else{dragged=true;lastPinch=pinch();}
  };
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId);
    if(!old)return;
    const x=e.clientX,y=e.clientY;
    pointers.set(e.pointerId,{x,y});
    if(pointers.size>1){
      const d=pinch();
      setZoom(zoom*d/lastPinch);
      lastPinch=d;
      return;
    }
    if(Math.hypot(start.x-x,start.y-y)>4)dragged=true;
    if(dragged)orbit((x-old.x)*5/canvas.clientWidth,(y-old.y)*3/canvas.clientHeight);
  };
  canvas.onpointerup=e=>{
    if(pointers.delete(e.pointerId)&&!dragged)onTap();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onwheel=e=>{
    e.preventDefault();
    setZoom(zoom*Math.exp(-limit(e.deltaY,-100,100)*.0028));
  };
  canvas.onkeydown=e=>{
    const keys={ArrowUp:[0,.13],ArrowDown:[0,-.13],ArrowLeft:[-.2,0],ArrowRight:[.2,0]};
    if(keys[e.key])orbit(...keys[e.key]);
    else if(e.key==='Home')reset();
    else if(e.key==='+' || e.key==='-')setZoom(zoom*(e.key==='+'?1.15:1/1.15));
    else return;
    e.preventDefault();e.stopPropagation();
  };
  $('#far').onclick=()=>setZoom(zoom/1.16);
  $('#near').onclick=()=>setZoom(zoom*1.16);
  $('#resetView').onclick=reset;
  turn.onclick=()=>spin(!spinning);
  if(window.ResizeObserver)new ResizeObserver(schedule).observe(canvas);
  else window.addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;previous=0;}
    else schedule();
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    fail('WebGL context lost');
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    view?.dispose();
    view=null;
  });
  function capture(){
    if(!view||!active||!spinner.hidden)return null;
    const {id,level}=getFlower();
    view.draw(id,level,angle,tilt,zoom,recoil);
    return canvas;
  }
  return {show,schedule,capture};
}
