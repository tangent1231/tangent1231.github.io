// Each row describes a whorl: count, outer radius, tip height, half-width.
// Units are relative to the radius of a mature blossom. Local Y is the axis.
const whorls = {
  peony: [[6,.956,.062,.51],[6,.806,.262,.459],[6,.563,.422,.351],[7,.347,.476,.19]],
  lotus: [[6,.973,.13,.396],[5,.834,.398,.374],[4,.552,.624,.29]],
  hehua: [[5,.967,.07,.421],[5,.786,.293,.386],[3,.527,.481,.296]],
  sakura: [[5,.98,.253,.5]]
};
const pigments = {
  peony: ['#9d0731','#ec7497','#f6b9c9','#ffdedc'],
  lotus: ['#edb32e','#fff4ba','#fffef5','#f8f6f1'],
  hehua: ['#ffa627','#fff7ec','#ff98bf','#c9004a'],
  sakura:['#da3c68','#ffc3d5','#ffe6f4','#fff4f6']
};
const {sin,cos,PI,pow}=Math;
const mix=(x,y,k)=>x+(y-x)*k;
const clamp=n=>Math.min(1,Math.max(0,n));

// Thin pigmented tissue has a luminous backlit edge and much softer shadows
// than a solid surface. Shade both sides, keeping the light fixed while orbiting.
function tissue(T,id,passes) {
  const mat=new T.MeshPhongMaterial({side:T.DoubleSide,premultipliedAlpha:true});
  const opening={value:1};
  mat.customProgramCacheKey=()=>id;
  mat.onBeforeCompile=shader=>{
    const [base,throat,petal,tip]=pigments[id].map(c=>new T.Color(c));
    Object.assign(shader.uniforms,passes,{base:{value:base},throat:{value:throat},petal:{value:petal},tip:{value:tip},opening});
    const vars='varying vec4 vPetal;\n';
    shader.vertexShader=vars+'attribute vec2 variation;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n vPetal=vec4(uv,variation);');
    shader.fragmentShader=vars+`
      uniform vec3 base,throat,petal,tip;
      uniform float opening;
      uniform sampler2D faceDepth, nextLayer;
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
        u+=.02*(grain(vec2(u*5.,v*9.))-.5);
        vec2 uv=vec2(u,v);
        float fibre=u*(.56+.44*v)+.018*sin(10.*u+v*4.+seed*6.)+.009*sin(v*6.+seed*40.);
        fibre+=.033*sin(u*3.1)*sin(4.5*v+seed);
        float pleat=grain(vec2(fibre*26.+seed*31.,v*5.));
        float wisp=grain(vec2(fibre*120.+pleat*3.,v*9.+seed*17.));
        float vein=pow(1.-abs(sin(41.*fibre+pleat*.72+seed*17.)),3.)*.72+
                   pow(1.-abs(sin(169.*fibre+wisp*2.)),4.)*.31;
        float fleck=grain(uv*vec2(247.,172.)+seed);
        float fleck2=grain(uv*vec2(99.,67.)+pleat*.68);
        float stem=exp(-abs(fibre)*115.)*(1.-smoothstep(.28,.85,v));
        float branches=abs(sin(29.*fibre+sign(u)*v*13.+1.2*pleat));
        vein+=.65*stem+.39*pow(1.-branches,5.)*smoothstep(.1,.45,abs(u));
        float satin=grain(vec2(fibre*46.+v*3.,v*3.));
        float edge=smoothstep(.77,1.,abs(u))*.67+.67*smoothstep(.87,1.,v);
        float colour=clamp(v+.06*(seed-.5)+.058*(pleat-.5)+.026*(wisp-.5),0.,1.);
        vec3 dye=mix(base,throat,smoothstep(.05,.4,colour));
        dye=mix(dye,petal,smoothstep(.27,.85,colour));
        dye=mix(dye,tip,smoothstep(.66,1.,colour));
        ${id==='hehua'?`
          float pink=clamp(pow(v,4.)*.55+.21*layer+.24*abs(u)+.21*vein,0.,1.);
          dye=mix(dye,tip,pink*smoothstep(.28,1.,v));
          dye=mix(dye,vec3(.83,.02,.22),vein*.65*colour);
        `:id==='lotus'?`
          dye=mix(dye,vec3(.62,.67,.40),.15*(1.-layer)*abs(u));
        `:id==='sakura'?`
          dye=mix(dye,base,(1.-smoothstep(.15,.83,colour))*(.11+vein*.40));
        `:`
          dye=mix(dye,throat,layer*.23);
          dye=mix(dye,base,layer*(.125+.18*(1.-opening))+(1.-opening)*.448);
        `}
        dye=mix(dye,throat,(1.-v*.55)*vein*.28);
        dye*=1.+(pleat-.5)*.075+(fleck-.5)*.153+(fleck2-.5)*.092+(wisp-.5)*.092-.096*vein+.092*(satin-.5);
        vec3 L=directionalLights[0].direction, V=normalize(vViewPosition);
        vec3 N=normalize(normal+vec3(wisp-.5,pleat-.5,fleck-.5)*.055);
        float nl=dot(N,L), nv=clamp(dot(N,V),0.,1.);
        float sun=getShadowMask();
        float light=.13+.63*max(nl,0.)+.43*max(-nl,0.);
        float inner=smoothstep(.04,.97,v);
        float ao=mix(.65,1.,inner)*(.99-.08*layer+.075*seed);
        float sheen=pow(1.-nv,3.);
        vec3 shade=${id==='lotus'?'vec3(.52,.56,.58)':id==='peony'?'vec3(.56,.39,.39)':'vec3(.7,.47,.56)'};
        vec3 lit=shade*(.69+.17*inner)+vec3(1.,.959,.92)*light*(.15+.85*sun);
        vec3 bounce=dye*vec3(.26,.084,.057)*inner;
        vec3 outgoingLight=dye*lit*ao+bounce*(1.-sun);
        outgoingLight+=vec3(1.,.94,.88)*(.033*sun*pow(max(0.,dot(N,normalize(L+V))),9.)+
          (.018+.055*sun)*sheen+.049*edge*(.5+.5*sun)*inner);
        // Depth peeling resolves the actual surface behind this petal. Blur a
        // small footprint to scatter light through the translucent membrane.
        float coverage=1.;
        if(!peeling) {
          vec2 off=(vec2(.6)+vec2(.9*inner))/screenSize;
          vec4 under=.36*texture2D(nextLayer,screenUV);
          under+=.16*(texture2D(nextLayer,screenUV+off)+texture2D(nextLayer,screenUV-off)+
                      texture2D(nextLayer,screenUV+vec2(-off.x,off.y))+texture2D(nextLayer,screenUV+vec2(off.x,-off.y)));
          float thin=clamp((.061+.15*inner+.105*edge-.056*vein)*(.55+.45*nv),.035,.34);
          vec3 through=mix(vec3(.99,.88,.81),under.rgb*(.54+.46*dye),under.a);
          outgoingLight=mix(outgoingLight,through,thin);
          coverage=1.-thin*(1.-under.a)*.68;
        }
      `);
  };
  return {mat,opening};
}

export function createPetals(T,id,seed,passes) {
  let n=seed;
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const jitter=()=>rand()*2-1;
  const peony=id==='peony', sakura=id==='sakura', lotus=!peony&&!sakura;
  const rings=whorls[id], across=peony?48:36, rows=peony?23:28;
  const count=rings.reduce((sum,row)=>sum+row[0],0)*(across+1)*(rows+1);
  const positions=new Float32Array(count*3),uv=new Float32Array(count*2),variation=new Float32Array(count*2);
  const shut=new Float32Array(count*3),arch=new Float32Array(count*3),open=new Float32Array(count*3);
  const indices=[],blades=[];
  let ix=0, angle=rand()*.83;
  for(let k=0;k<rings.length;k++){
    const [number,radius,height,span]=rings[k];
    const layer=k/Math.max(1,rings.length-1);
    angle+=2.39996;
    for(let i=0;i<number;i++){
      const start=ix, a=angle+2*PI*i/number+jitter()*(peony?.095:.057);
      const ca=cos(a),sa=sin(a),bias=jitter(),phase=rand()*2*PI;
      const reach=radius*(1+jitter()*(peony?.078:.058));
      const rise=height+jitter()*(peony?.084:.057);
      const width=span*(1+.11*jitter()),lean=jitter()*(peony?.112:.066),roll=jitter();
      const onset=layer*.32+.112*rand()-.032,finish=.71+layer*.19+rand()*.1;
      const flex=.8+.36*rand();
      const length=(lotus?.955:peony?.816:.79)*(1-.18*layer)+jitter()*.027;
      const attachment=(sakura?.042:.139)-.084*layer;
      const bulge=(peony?.32:.284)*(1-.66*layer);
      const fold=peony?.021+layer*.006:lotus?.009:.015;
      for(let j=0;j<=rows;j++){
        const v=.5-.5*cos(PI*j/rows), bell=Math.max(.0005,sin(PI*v));
        const shape=peony ? .05+.66*pow(v,.61)+.525*bell :
          lotus ? pow(bell,.779)*(.904+.219*v) : (.052+.78*pow(v,.67)+.43*bell);
        for(let l=0;l<=across;l++,ix++){
          const u=l/across*2-1,curvature=u*u;
          const flute=sin(7*u+phase+v*1.6)+.49*sin(16*u+phase*2+v*3)+.235*sin(36*u+phase*.6-v*2);
          const frill=fold*(flute+.23*sin(49*u+phase))*v*v*(lotus?shape:1);
          const ruffle=fold*(.43*sin(11*u+phase)+.19*sin(32*u+phase*3))*v*v*v*(lotus?shape:1);
          const cleft=sakura?.105*Math.exp(-((u+.016)**2+(1-v)**2)*51):0;
          const lip=(1-Math.sqrt(Math.max(0,1-curvature)))*v*v;
          const path=v-(sakura?.37:peony?.195:0)*lip;
          // Cross section folds into an overlapping sheath when closed.
          const arc=u*(.33+PI/number)*(.37+.63*pow(bell,.24));
          const R=attachment*(1-v)+bulge*pow(bell,.82)+v*(.02+.009*bias);
          const yaw=a+arc+.22*v*roll;
          const bR=R*(1+.07*u+.027*flute);
          const bY=.018+v*length+.33*frill-cleft*.32-.032*lip;
          const q=ix*3;
          shut[q]=sin(yaw)*bR;shut[q+1]=bY;shut[q+2]=cos(yaw)*bR;
          // A basal cup, rolled margins and longitudinal pleats. The midrib
          // travels along an arc before the tip turns back under its own weight.
          const side=width*shape*(peony?sin(u*1.42):u)+lean*v*v;
          const buckle=peony?.044*sin(4*u+phase+v)*v*v:0;
          const flick=lotus?pow(v,5)*(.067+.038*bias):0;
          const cup=(lotus?.084:sakura?.079:.131)*curvature*shape;
          const curl=peony?.023*layer*v**4:0;
          const D=mix(attachment,reach,path)+(peony?.075:.023)*bell-curl-cup*(.18+layer*.41)+ruffle-cleft+
            (lotus?.044*v**5:0)+buckle*layer+
            (peony?frill*layer:0);
          const Y=.018+(rise-.018)*path+bell*(peony?.065-.064*layer:lotus?-.04:-.048)+
            cup*(1-.61*layer)+roll*side*v*.36+frill*(1-.28*layer)+.02*shape*v*sin(5*u+phase)+
            buckle*(1-.42*layer)+flick+(peony?.036*v**3:0);
          open[q]=sa*D+ca*side;open[q+1]=Y;open[q+2]=ca*D-sa*side;
          const bow=bell*.096+v*(.102-.053*layer);
          arch[q]=sa*bow;arch[q+1]=v*(.129+.07*radius)+bell*.042;arch[q+2]=ca*bow;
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
          const wave=(l/across-.5)*.078*bend*sin(t*8.4+blade.phase)+
            ripple*(.18+.16*sin(blade.phase+4*v+l/across*4));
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
