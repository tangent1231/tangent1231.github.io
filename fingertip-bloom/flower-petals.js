import { createVeins } from './flower-veins.js';

const pigments = {
  peony: ['#9e0535','#e56990','#f9b8c9','#ffe1df'],
  lotus: ['#edb32e','#fff4ba','#fffef5','#f8f6f1'],
  hehua: ['#fabb2e','#fff4cc','#ffabc8','#ca0047'],
  sakura:['#da3c68','#ffc3d5','#ffe6f4','#fff4f6']
};
// Thin pigmented tissue has a luminous backlit edge and much softer shadows
// than a solid surface. Shade both sides, keeping the light fixed while orbiting.
function tissue(T,id,passes) {
  const mat=new T.MeshPhongMaterial({side:T.DoubleSide,premultipliedAlpha:true});
  const opening={value:1};
  mat.customProgramCacheKey=()=>id;
  mat.onBeforeCompile=shader=>{
    const [base,throat,petal,tip]=pigments[id].map(c=>new T.Color(c));
    Object.assign(shader.uniforms,passes,{veinMap:{value:createVeins(T)},base:{value:base},throat:{value:throat},petal:{value:petal},tip:{value:tip},opening});
    const vars='varying vec4 vPetal;\n';
    shader.vertexShader=vars+'attribute vec2 variation;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n vPetal=vec4(uv,variation);');
    shader.fragmentShader=vars+`
      uniform vec3 base,throat,petal,tip;
      uniform float opening;
      const float projectionScale=2.352315; // .5 / tan(vertical FOV / 2)
      uniform sampler2D faceDepth, nextLayer, veinMap;
      uniform bool peeling;
      uniform vec2 screenSize;
      float hash21(vec2 p) {
        vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float grain(vec2 p) {
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
                   mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',
      '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <clipping_planes_fragment>',`
        vec2 screenUV=gl_FragCoord.xy/screenSize;
        if(peeling && gl_FragCoord.z<=texture2D(faceDepth,screenUV).r+.000036)discard;
      `)
      .replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,coverage);')
      .replace(/#include <lights_phong_fragment>[\s\S]*?#include <envmap_fragment>/,`
        float u=vPetal.x, v=vPetal.y, seed=vPetal.z, layer=vPetal.w;
        // The veins, fine ridges and pigment travel with the growing tissue.
        // Offset the branching pattern independently on each petal.
        float drift=grain(vec2(2.*u+seed*23.,3.*v));
        float fibre=u*(.81+.16*v)+.074*(drift-.5)+.032*sin(4.*u+v*5.+seed*6.);
        float pleat=grain(vec2(fibre*19.+seed*31.,v*4.));
        float wisp=grain(vec2(fibre*107.+pleat*1.3,v*11.+seed*17.));
        vec2 coord=vec2(.5+.48*u+.044*(seed-.5)+.036*(drift-.5),v);
        vec2 vascular=texture2D(veinMap,coord).rg;
        float vein=pow(vascular.${id==='hehua'||id==='lotus'?'g':'r'},.70);
        float fuzz=grain(vec2(u,v)*vec2(222.,157.)+seed*16.);
        float cells=grain(vec2(u,v)*vec2(87.,61.)+pleat*.77);
        float lip=smoothstep(.82,1.,v);
        float mottling=grain(vec2(29.*u+seed,36.*v)+drift*4.);
        float edge=max(smoothstep(.91,1.,abs(u)),smoothstep(.955,1.,v));
        float colour=clamp(v+.118*(seed-.5)+.067*(pleat-.5)+.044*(drift-.5)+.031*(wisp-.5),0.,1.);
        vec3 dye=mix(base,throat,smoothstep(.03,.38,colour));
        dye=mix(dye,petal,smoothstep(.24,.84,colour));
        dye=mix(dye,tip,smoothstep(.74,1.04,colour));
        ${id==='hehua'?`
          float blush=colour+.153*abs(u)+.08*(layer-.5)+.12*vein;
          dye=mix(base,throat,smoothstep(.12,.44,colour));
          dye=mix(dye,petal,smoothstep(.34,.79,blush));
          dye=mix(dye,tip,smoothstep(.60,1.,blush));
          dye=mix(dye,vec3(.78,.006,.139),vein*.45*colour);
        `:id==='lotus'?`
          dye=mix(dye,vec3(.59,.62,.42),(.081+.063*(1.-layer))*abs(u)*(1.-lip));
          dye=mix(dye,vec3(.60,.44,.19),vein*(.19-.13*colour));
          dye=mix(dye,vec3(1.,.67,.12),.42*(1.-smoothstep(.18,.65,colour)));
        `:id==='sakura'?`
          dye=mix(dye,base,(1.-smoothstep(.09,.91,colour))*(.079+vein*.47)+.076*vein);
          dye=mix(dye,throat,.24*lip*(1.-seed));
        `:`
          dye=mix(dye,throat,layer*.217*(1.-lip)+vein*.44);
          dye=mix(dye,base,layer*(.101+.18*(1.-opening))+(1.-opening)*.376);
          float collar=(1.-smoothstep(.105,.454,colour+.06*(mottling-.5)))*(1.-opening);
          dye=mix(dye,vec3(.49,.31,.11),.71*collar*(1.-layer));
          dye=mix(dye,tip,.155*(1.-layer)*opening*smoothstep(.38,.91,colour));
        `}
        dye*=1.+(pleat-.5)*.081+(fuzz-.5)*.124+(cells-.5)*.136+(wisp-.5)*.084-.142*vein+.114*(mottling-.5);
        vec3 L=directionalLights[0].direction, V=normalize(vViewPosition);
        // Use the local surface derivatives to raise the veins slightly above
        // the surrounding cells, preserving the relief as the camera orbits.
        float relief=.00091*vein+.00079*pleat+.00031*wisp+.00024*fuzz+.00139*mottling+.00051*cells;
        vec3 dx=-dFdx(vViewPosition), dy=-dFdy(vViewPosition);
        vec3 sx=cross(dy,normal), sy=cross(normal,dx);
        vec3 bump=(sx*dFdx(relief)+sy*dFdy(relief))/max(1.e-9,abs(dot(dx,sx)));
        vec3 N=normalize(normal-clamp(bump,vec3(-.17),vec3(.17)));
        float nl=dot(N,L), nv=clamp(dot(N,V),0.,1.);
        float sun=getShadowMask();
        float light=.098+.742*max(nl,0.)+.45*max(-nl,0.);
        float inner=smoothstep(.025,.895,v);
        float ao=mix(.63,1.,inner)*(.976-.043*layer+.06*seed);
        float sheen=pow(1.-nv,3.);
        vec3 shade=${id==='lotus'?'vec3(.56,.58,.617)':id==='peony'?'vec3(.66,.372,.432)':'vec3(.67,.537,.59)'};
        vec3 lit=shade*(.66+.17*inner)+vec3(1.,.967,.943)*light*(.29+.71*sun);
        vec3 bounce=dye*vec3(.18,.075,.056)*inner;
        vec3 outgoingLight=dye*lit*ao+bounce*(1.-sun);
        outgoingLight+=vec3(1.,.94,.88)*(.073*sun*pow(max(0.,dot(N,normalize(L+V))),12.)+
          (.041+.132*sun)*sheen+.091*edge*(.61+.71*sun)*inner);
        // Petal folds bounce warm light back into the throat of the flower.
        outgoingLight+=dye*${id==='lotus'||id==='hehua'?'vec3(.33,.216,.048)':'vec3(.14,.06,.04)'}*
          (1.-smoothstep(.25,.86,v))*(1.-.63*sun)*opening;
        float coverage=1.;
        if(!peeling) {
          // A small spiral in the nearest depth layer locates neighbouring
          // petals and softens the recessed side of each fold.
          float contact=0.;
          for(int k=0;k<12;k++) {
            float a=2.4*float(k), radius=.014+float(k)*.009;
            vec2 shift=vec2(cos(a),sin(a))*radius*projectionScale/vViewPosition.z;
            float d=texture2D(faceDepth,screenUV+shift).r;
            float dz=vViewPosition.z-.1/(1.-.99444444*d);
            contact+=smoothstep(.18*radius,1.45*radius,dz)*(1.-smoothstep(.14,.53,dz));
          }
          outgoingLight*=1.-vec3(.48,.66,.58)*contact/12.;
          // Scatter the light transmitted from the petal immediately behind.
          vec2 off=(vec2(.6)+vec2(1.2*inner))/screenSize;
          vec4 under=.36*texture2D(nextLayer,screenUV);
          under+=.16*(texture2D(nextLayer,screenUV+off)+texture2D(nextLayer,screenUV-off)+
                      texture2D(nextLayer,screenUV+vec2(-off.x,off.y))+texture2D(nextLayer,screenUV+vec2(off.x,-off.y)));
          float thin=clamp((.037+.073*inner+.111*edge-.068*vein)*(.56+.44*nv),.021,.23);
          vec3 through=mix(vec3(.99,.86,.80)*(.56+.44*dye),under.rgb*(.51+.49*dye),under.a);
          outgoingLight=mix(outgoingLight,through,thin);
          coverage=1.-thin*(1.-under.a)*.81;
          // Roll off the bright end instead of clipping the white and pink
          // petals to the same featureless highlight in sunlight.
          vec3 excess=max(vec3(0.),outgoingLight-.705);
          outgoingLight+=excess/(1.+excess*2.72)-excess;
        }
      `);
  };
  return {mat,opening};
}

// Sweep an asymmetric transverse arc along each curved midrib. Expressing
// rolls in its local frame keeps the petal smooth even at a reflexed tip.
const {sin,cos,PI,pow}=Math;
const mix=(x,y,k)=>x+(y-x)*k;
const clamp=n=>Math.min(1,Math.max(0,n));
const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
const slope=(a,b,c,d,t)=>(b-a)*(1-t)**2+2*(c-b)*t*(1-t)+(d-c)*t*t;

// Outside in: count, two Bézier control points and tip (radius, height),
// half width (radians for wrapping petals), curl across the petal.
const whorls={
  peony:[
    [6, .513,-.064, .735,.309, .981,.404, .642,1.10],
    [6, .501,.021, .693,.447, .705,.577, .716,1.06],
    [6, .417,.041, .594,.523, .434,.655, .741,.96],
    [7, .344,.075, .371,.481, .156,.568, .767,.644]
  ],
  lotus:[
    [6, .326,.008, .771,.092, .987,.271, .705,.82],
    [5, .359,.032, .662,.228, .793,.54, .820,1.05],
    [4, .392,.039, .611,.463, .532,.751, .868,1.06]
  ],
  hehua:[
    [5, .34,.033, .707,.195, .988,.139, .77,.83],
    [5, .341,.018, .632,.293, .857,.476, .792,1.04],
    [3, .399,.028, .535,.488, .586,.678, 1.019,1.21]
  ],
  sakura:[[5, .27,.025, .694,.096, .991,.228, .536,.47]]
};

export function createPetals(T,id,seed,passes) {
  let n=seed;
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const jitter=()=>rand()*2-1;
  const peony=id==='peony', sakura=id==='sakura', lotus=!peony&&!sakura;
  const rings=whorls[id], across=peony?88:sakura?58:44, rows=peony?35:32;
  const count=rings.reduce((sum,row)=>sum+row[0],0)*(across+1)*(rows+1);
  const positions=new Float32Array(count*3),uv=new Float32Array(count*2),variation=new Float32Array(count*2);
  const shut=new Float32Array(count*3),arch=new Float32Array(count*3),open=new Float32Array(count*3);
  const indices=[],blades=[];
  let ix=0, angle=rand()*.83;
  for(let k=0;k<rings.length;k++){
    const [number,x1,y1,x2,y2,reach,rise,halfWidth,bend]=rings[k];
    const layer=k/Math.max(1,rings.length-1), heart=peony?layer**3:0;
    // Stagger the lanceolate petals so the next ring fills the gaps.
    angle+=id==='lotus'?[2.39,.99,.925][k]:id==='hehua'?[2.118,.729,1.45][k]:2.39996;
    for(let i=0;i<number;i++){
      const start=ix, a=angle+2*PI*i/number+jitter()*(peony?.074:.059);
      const ca=cos(a),sa=sin(a),bias=jitter(),phase=rand()*2*PI;
      const length=(lotus?.99:peony?.855:.752)*(1-.105*layer)+jitter()*.012;
      const attachment=(sakura?.038:.132)-.073*layer;
      const bulge=(peony?.433:sakura?.282:.348)*(1-.52*layer);
      const height=rise+jitter()*(peony?.088-.047*layer:lotus?.062:.042);
      const radius=reach*(1+jitter()*(peony?.043:.037));
      const width=halfWidth*(1+.102*jitter()),lean=jitter()*(peony?.080:.066);
      const roll=jitter(), wave=jitter(), turn=jitter(), rim=rand()*2*PI;
      const onset=layer*.307+.103*rand()-.018,finish=.70+layer*.193+rand()*.103;
      const flex=.8+.36*rand();
      const f1=peony?.023*jitter():.032*jitter();
      const f2=peony?.029*jitter():.04*jitter();
      const fold=bend*(.92+.19*rand());
      const phi0=-Math.acos(attachment/bulge);
      const gap=(peony?.174:lotus?.067:.072)*(1-layer)+.008+.008*bias;
      for(let j=0;j<=rows;j++){
        const v=.5-.5*cos(PI*j/rows), bell=Math.max(.0005,sin(PI*v));
        const shape=lotus ? (.001+pow(bell,.814)*(.806+.366*v)) :
          .025+.651*pow(v,.79)+.48*bell;
        for(let l=0;l<=across;l++,ix++){
          // Cluster samples around the rounded shoulders of broad petals.
          const h=(l/across-.5)*PI;
          const u=lotus ? 2*l/across-1 : sin(h*.935)/sin(PI*.4675);
          const lip=(1-cos(h))*v*v;
          const foldPhase=u*(4.4+1.35*bias)+phase+1.7*v;
          const lobe=sin(foldPhase)+.37*sin(2.6*foldPhase+rim);
          const pleat=sin(9.4*u+phase+2.6*v)+.46*sin(22.7*u+v*3+rim);
          const ripple=sin(43*u+rim+pleat)+.48*sin(86*u+phase-pleat)+.22*sin(144*u+rim);
          const end=pow(v,5);
          const cleft=sakura?.095*Math.exp(-((u+.05*roll)**2+(1-v)**2)*68):0;
          const lobes=peony?((.014-.009*heart)*pleat+.0031*ripple+(.021-.007*heart)*lobe)*v**3:
            sakura?(.007*sin(14.2*u+rim)+.0014*ripple)*v**3:
            .008*shape*(pleat+.23*ripple)*v*v;
          const t=v-(peony?.299-.127*heart:sakura?.305:0)*lip+lobes-cleft;
          // An overlapping bud: broad rounded shoulders fold over the top.
          // Its margins follow the same ellipsoid instead of meeting in a spike.
          const q=ix*3;
          const arc=PI/number;
          const phi=mix(phi0,PI/2-gap,v-(peony?.135:sakura?.146:.061)*lip+.23*lobes);
          const hood=(.025+.004*roll)*u+.0051*lobe+.0021*pleat+.02*v*v*(u*u-.4);
          const bR=bulge*cos(phi)*(1-hood*2.13)+.004;
          const yaw=a+u*arc*(1.32+.23*bell)+(.47+.096*roll)*v;
          const bY=.018+(sin(phi)-sin(phi0))*length/(1-sin(phi0))+hood*v*sin(phi)*(.93-.65*v**6);
          shut[q]=sin(yaw)*bR;shut[q+1]=bY;shut[q+2]=cos(yaw)*bR;

          const d=curve(attachment,x1,x2+f1,radius,t);
          const y=curve(.018,y1,y2+f2,height,t);
          const dr=slope(attachment,x1,x2+f1,radius,t);
          const dy=slope(.018,y1,y2+f2,height,t);
          const tangent=Math.atan2(dy,dr);
          const ridges=peony?
            (.018-.004*heart)*lobe*t+.005*pleat*t*t+.0018*ripple*end:
            shape*(.008*lobe+.0021*pleat+.0007*ripple*v)*v;
          // Keep a shared handedness in a whorl. Each petal tucks one wing
          // under its neighbour while the other wing catches the light.
          let dir=a;
          if(sakura){
            const b=fold*(.67+.55*bell+.12*sin(phase+v*5));
            const chord=width*shape*sin(b*u)/b;
            const twist=.21*roll*v+wave*.12*bell;
            const cup=width*shape*(1-cos(b*u))/b+ridges+.017*lobe*end;
            const side=chord*cos(twist)-cup*sin(twist)+lean*v*v+.029*turn*bell;
            const lift=cup*cos(twist)+chord*sin(twist);
            const D=d-lift*sin(tangent);
            open[q]=sa*D+ca*side;open[q+1]=y+lift*cos(tangent);open[q+2]=ca*D-sa*side;
          }else{
            const shoulder=sin(PI*clamp(t));
            const span=peony ? width*(.63+.49*sin(t*(2.58-.538*heart))):
              width*(.002+pow(Math.max(.00001,sin(PI*(.267+.733*t))),.959));
            dir=a+u*span+(.185+lean)*t+.059*wave*shoulder;
            const wrap=(.068+.013*roll-.029*heart)*u*(shoulder*.68+.65*t)*(peony?1:1-end);
            const wing=fold*(peony?.067:.070)*u*u*(peony?t:shape);
            const curl=peony?pow(clamp(t),5)*(.045*bias+.026*lobe+.008*pleat+.002*ripple-.037*t*t)*(1-.67*heart):
               (.085*turn-.033+.057*layer)*v**6;
            // Roll the very edge over on itself, with less fluting on the
            // smaller petals closest to the stamens.
            const ruffle=peony?(.79-.68*layer)*(.021*pleat+.089*wave-.022)*v**9:0;
            const rollOver=peony?.027*u**6*(.36+.64*wave)*v**3:0;
            const lift=wrap+wing+ridges+curl+ruffle-rollOver;
            const D=d-lift*sin(tangent);
            open[q]=sin(dir)*D;open[q+1]=y+lift*cos(tangent);open[q+2]=cos(dir)*D;
          }
          const bow=bell*.055+v*(.137-.034*layer);
          arch[q]=sin(dir)*bow;arch[q+1]=v*(.074+.067*radius)+bell*.032;arch[q+2]=cos(dir)*bow;
          uv[2*ix]=u;uv[2*ix+1]=v;
          variation[2*ix]=.5+.5*bias;variation[2*ix+1]=layer;
          if(l<across && j<rows){
            const next=ix+across+1;
            indices.push(ix,next,ix+1,next,next+1,ix+1);
          }
        }
      }
      blades.push({start:start*3,onset,finish,flex,ca,sa,phase});
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  const pos=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('variation',new T.BufferAttribute(variation,2));
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,.35,0),1.35);
  const {mat,opening}=tissue(T,id,passes);
  const mesh=new T.Mesh(geo,mat);
  mesh.castShadow=mesh.receiveShadow=true;
  function update(amount,recoil=0){
    opening.value=amount;
    for(const blade of blades){
      // Unfurl from the base. The soft tip trails the midrib, then relaxes
      // after its short overshoot. Using growth as a clock also works in reverse.
      let q=blade.start;
      for(let j=0;j<=rows;j++){
        const v=uv[q/3*2+1];
        const t=clamp((amount-blade.onset-.094*v)/(blade.finish-blade.onset-.094*v));
        const f=t*t*(3-2*t), lift=4*f*(1-f);
        const bend=lift*v*v*blade.flex;
        const rebound=.061*bend*sin(t*9.1-v*1.6+blade.phase*.25);
        const sway=.048*bend*sin(t*5.7+blade.phase);
        const ripple=recoil*v*v*f*blade.flex;
        for(let l=0;l<=across;l++,q+=3){
          const wave=uv[q/3*2]*.039*bend*sin(t*8.4+blade.phase)+
            ripple*(.18+.16*sin(blade.phase+4*v+uv[q/3*2]*2));
          positions[q]=mix(shut[q],open[q],f)+arch[q]*lift+blade.ca*sway;
          positions[q+1]=mix(shut[q+1],open[q+1],f)+arch[q+1]*lift+rebound+wave;
          positions[q+2]=mix(shut[q+2],open[q+2],f)+arch[q+2]*lift-blade.sa*sway;
        }
      }
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  }
  return {mesh,update};
}
