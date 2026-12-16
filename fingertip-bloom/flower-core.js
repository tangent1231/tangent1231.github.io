// One indexed mesh and one material per flower. All dimensions are relative to
// the radius of a fully open bloom. Each seed fixes the arrangement for its life.
export function createCore(THREE, id, seed=1) {
  const group = new THREE.Group();
  const cherry = id==='sakura', peony = id==='peony', lotus = !cherry && !peony;
  const white = id==='lotus';
  const tau = Math.PI*2;
  const vec = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const up = vec(0,1,0), right = vec(1,0,0);
  const color = hex => new THREE.Color(hex);
  const positions=[], colors=[], indices=[];
  const rand = () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const between = (lo,hi) => lo+(hi-lo)*rand();
  const radial = a => vec(Math.cos(a),0,-Math.sin(a));
  const point = (r,a,y) => radial(a).multiplyScalar(r).setY(y);
  const blend = (a,b,t) => a.clone().lerp(b,t);

  // Join successive loops without a seam, including on tapering, curved stems.
  function loft(steps,sides,section) {
    for(let i=0;i<=steps;i++) {
      const row = positions.length/3, sample = section(i/steps,i);
      for(let j=0;j<sides;j++) {
        const [p,c,shade=1] = sample(tau*j/sides);
        positions.push(p.x,p.y,p.z);
        colors.push(c.r*shade,c.g*shade,c.b*shade);
        if(i) {
          const a=row+j,b=row+(j+1)%sides;
          indices.push(a-sides,b-sides,a, a,b-sides,b);
        }
      }
    }
  }

  function basis(axis) {
    const u = vec().crossVectors(Math.abs(axis.y)>.9?right:up,axis).normalize();
    return [u,vec().crossVectors(axis,u)];
  }
  function section(center,u,v,r,s,tint,shade=1) {
    return a => [center.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,s*Math.sin(a)),tint,shade];
  }
  function oval(center,axis,radius,length,tint,detail=6) {
    const [u,v]=basis(axis);
    loft(detail-1,detail,t=>{
      const r=radius*Math.max(.001,Math.sin(t*Math.PI));
      const p=center.clone().addScaledVector(axis,-length*Math.cos(t*Math.PI));
      return section(p,u,v,r,r,tint,.76+.24*t);
    });
  }
  function filament(start,control,end,radius,base,tip,terminal) {
    const path = terminal ? new THREE.CubicBezierCurve3(start,control,terminal,end)
      : new THREE.QuadraticBezierCurve3(start,control,end);
    // Transport the first radial vector along the curve to prevent tube twists.
    const u = basis(path.getTangent(0))[0];
    loft(peony ? 10 : 7,lotus ? 5 : 6,t=>{
      const tangent=path.getTangent(t);
      const v=vec().crossVectors(tangent,u).normalize();
      u.crossVectors(v,tangent).normalize();
      const r=radius*(1.23-.44*t+.07*Math.sin(t*Math.PI*2));
      return section(path.getPoint(t),u,v,r,.90*r,blend(base,tip,t**.86),.70+.30*t);
    });
    return path.getTangent(1);
  }

  function receptacle() {
    // Young lotus receptacle: fluted conical wall, rolled rim and a gently
    // convex field of embedded carpels with individual depressed sockets.
    const sockets=[];
    const arrangement=white ? [[3,.034],[9,.089]] : [[1,0],[6,.049],[12,.098]];
    for (const [n,r] of arrangement) {
      const phase=between(0,tau);
      for (let i=0;i<n;i++)
        sockets.push(point(r+between(-.004,.004),phase+tau*i/n+between(-.042,.042),0));
    }
    const contour=[
      [.0001,.008],[.059,.011],[.073,.089],[.092,.153],[.111,.222],
      [.132,.280],[.141,.311],[.143,.324],[.141,.331],[.135,.335]
    ];
    const base=color(white?0xb77718:0xad540c), wall=color(white?0xf9be25:0xf3a217);
    const rim=color(white?0xffe575:0xffd553), top=color(white?0xffdc54:0xffc92a);
    const sides=96, rings=34;
    loft(contour.length-1+rings,sides,(_,i)=>{
      const face=i>=contour.length;
      const r=face ? Math.max(.00005,.135*(1-(i-contour.length+1)/rings)) : contour[i][0];
      return a=>{
        const groove = Math.sin(31*a+.68*Math.sin(7*a)+.23*Math.sin(21*a));
        const wave = .0014*Math.sin(5*a)+.001*Math.sin(11*a);
        const p=point(r*(1+.007*groove+.008*Math.sin(6*a)),a,0);
        if (!face) {
          p.y=contour[i][1]+wave;
          const tint=i<6?blend(base,wall,i/6):blend(wall,rim,(i-6)/3);
          return [p,tint,.96+.04*groove];
        }
        let d2=Infinity;
        for(const s of sockets) d2=Math.min(d2,p.distanceToSquared(s));
        const depth=Math.exp(-d2/.000105);
        const collar=Math.exp(-(((Math.sqrt(d2)-.015)/.005)**2));
        p.y=.34-.005*(r/.135)**2+wave*r/.135-(white ? .012 : .006)*depth+
          (white ? .0038 : .0018)*collar+between(-.0003,.0003);
        return [p,blend(top,rim,(r/.135)**3),(.99-.48*depth+.16*collar)*between(.91,1.07)];
      };
    });
    for(const s of sockets) {
      const h=.34-.005*(s.length()/.135)**2;
      // Pale lotus has inset gold centres. The pink cultivar has projecting
      // russet stigmas with a brighter ring around each recessed tip.
      const scale=between(.84,1.09);
      const tissue=color(white?0xe39c1a:0xbf5f0e);
      const profile=white ? [[.010,-.009],[.008,-.004],[.005,-.003],[.003,-.006],[.0001,-.007]]
        : [[.010,-.004],[.007,.003],[.005,.005],[.003,.003],[.0001,.001]];
      loft(4,10,(_,i)=>a=>{
        const p=point(profile[i][0]*scale,a,h+profile[i][1]);
        return [p.add(s),tissue,[.76,.94,1.22,.67,.26][i]];
      });
    }
  }

  function pistils() {
    if (cherry) {
      const tip=vec(.016,.325,-.028);
      filament(vec(0,.002,0),vec(-.02,.16,.012),tip,.007,color(0xac334f),color(0xffdda3));
      oval(tip,up,.012,.006,color(0xe3aa45),10);
    } else {
      for(let i=0;i<3;i++) {
        const a=tau*i/3;
        const axis=point(.13,a,1).normalize();
        oval(point(.024,a,.284),axis,.026,.067,color(0xb78a53),10);
        oval(point(.035,a,.349),axis,.018,.009,color(0xb13c48),10);
      }
    }
  }

  // Each anther has an asymmetric waist between the two pollen sacs. The
  // connective rolls back as it ripens, exposing patches of granular pollen.
  function anther(tip,axis,length,width,age) {
    const [u,v]=basis(axis);
    const ochre=color(peony?0xaf561a:cherry?0xe78d0c:white?0xe69a0a:0xe98c0c);
    const pollen=color(peony?0xffca69:cherry?0xffc440:white?0xfff8d9:0xfff2c0);
    const tint=blend(ochre,pollen,age*.62+.06);
    const curl=length*between(.12,.42);
    const split=between(.18,.48);
    const skew=between(-.19,.19);
    const sides=lotus?8:12;
    loft(lotus?5:7,sides,t=>{
      const q=t*2-1;
      const r=width*(.001+Math.sin(Math.PI*t)**.52)*(1+skew*q);
      const center=tip.clone().addScaledVector(axis,q*length)
        .addScaledVector(v,curl*q*q).addScaledVector(u,skew*width*q);
      return a=>{
        const groove=Math.abs(Math.cos(a));
        const surface=(1-split*(1-groove)**2)*between(.89,1.10);
        const p=center.clone().addScaledVector(u,surface*r*Math.cos(a))
          .addScaledVector(v,surface*r*.77*Math.sin(a));
        const c=lotus&&q>.38 ? blend(tint,pollen,.76) : tint;
        return [p,c,(.62+.49*groove)*between(.82,1.20)];
      };
    });
    // Clusters of small, uneven pollen grains along the split edges.
    for(const side of [-1,1]) {
      const q=between(-.64,.62), grain=width*between(.22,.40);
      const p=tip.clone().addScaledVector(axis,q*length)
        .addScaledVector(u,side*width*between(.41,.78))
        .addScaledVector(v,width*.46+curl*q*q);
      oval(p,axis,grain,grain*1.16,pollen,4);
    }
    if(lotus) {
      // Cream-white appendage tapering irregularly into the yellow sac.
      const end=tip.clone().addScaledVector(axis,length*.91).addScaledVector(v,curl*.79);
      oval(end,axis,width*between(.72,.96),width*.91,pollen,5);
    }
  }

  if(lotus) {
    receptacle();
    // The filament bases join the receptacle below the seed head.
    loft(8,64,t=>a=>{
      const radius=.07+.102*Math.sin(t*Math.PI);
      const flute=Math.sin(29*a+t)+.33*Math.sin(47*a);
      const p=point(radius+.004*flute,a,.015+.115*t);
      return [p,blend(color(0xb15b09),color(0xfbab17),t),.93+.13*flute];
    });
  } else pistils();

  const rows=lotus?[32,42,51,60]:cherry?[6,10,14]:[12,17,21,25];
  const base=color(cherry?0x9e1949:peony?0x8e331d:white?0xce7f13:0xb8520a);
  const pale=color(cherry?0xffc3ce:peony?0xffdd9f:white?0xffd550:0xffd457);
  const deep=color(cherry?0xdc5d81:peony?0xde751a:white?0xffbd36:0xf5a01b);
  const drift = between(0,tau);
  rows.forEach((count,row)=>{
    const phase=between(0,tau);
    for(let i=0;i<count;i++) {
      const a=phase+tau*(i+between(-.4,.4))/count;
      const age=rand();
      const sway=Math.sin(5*a+drift)*.56+Math.cos(3*a-drift)*.44;
      const r=lotus ? .176+row*.037+between(-.011,.009)+sway*.007
        : cherry ? .104+row*.104+between(-.027,.023) : .060+row*.039+between(-.02,.019);
      const h=lotus ? .328-row*.009+between(-.021,.018)+sway*.012
        : cherry ? .286+row*.039+between(-.035,.035)+sway*.026
        : .381-row*.014+between(-.034,.011)+sway*.021;
      const start=point(lotus ? .080+row*.009 : r*.29,a,lotus ? .103 : .01);
      const tip=point(r,a,h);
      const lateral=radial(a+Math.PI*.5);
      const bend=peony ? .048 : lotus ? .03 : .038;
      const offset=bend*(.68*sway+between(-.96,.96));
      const control=point(r*between(.26,.64),a,h*between(.36,.58))
        .addScaledVector(lateral,offset);
      const terminal=point(r*between(peony ? .54 : .69,peony ? 1.13 : .95),a,h*between(.77,.94))
        .addScaledVector(lateral,-offset*.68);
      if(peony && age>.69) terminal.y=h+.011;
      const width=between(.82,1.12);
      const tangent=filament(start,control,tip,(cherry ? .0073 : lotus ? .0053 : .0051)*width,
        base,blend(pale,deep,rand()*.77),terminal);
      // Cherry anthers sit across their filaments, lotus anthers continue
      // along them. Peony anthers can droop or twist back over the filament.
      const axis=cherry ? point(1,a+between(.7,2.4),between(-.49,.49)).normalize()
        : tangent.addScaledVector(lateral,between(-.40,.40)).normalize();
      if(peony) axis.applyAxisAngle(lateral,between(-.63,.88));
      anther(tip,axis,(cherry ? .017 : lotus ? .018 : .021)*width*between(.78,1.23),
        (cherry ? .017 : lotus ? .0083 : .0095)*width, age);
    }
  });

  // Grain is anchored to the specimen so the pollen never slides during orbit.
  // Shared luminance and relief cost one texture and no additional draw calls.
  const side=128;
  const data=new Uint8Array(side*side*4);
  for(let i=0;i<data.length;i+=4) {
    const value=rand()>.88?255:between(153,232);
    data[i]=data[i+1]=data[i+2]=value;
    data[i+3]=255;
  }
  const grain=new THREE.DataTexture(data,side,side);
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.minFilter=THREE.LinearMipmapLinearFilter;
  grain.magFilter=THREE.LinearFilter;
  grain.generateMipmaps=true;
  grain.needsUpdate=true;
  const uv=[];
  for(let i=0;i<positions.length;i+=3) {
    const x=positions[i],y=positions[i+1],z=positions[i+2];
    uv.push((x+.41*y)*3.3,(z-.76*y)*3.3);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
    vertexColors:true, roughness:.84, metalness:0,
    map:grain, bumpMap:grain, bumpScale:.00079, color:color(0xffffff).multiplyScalar(cherry?1.62:peony?1.45:1.375),
    emissive:cherry?0x4b200d:peony?0x4b220c:0x945107
  }));
  mesh.name=id+'-stamens';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);

  // The head rises first, then the stamens fan out as the petals loosen.
  function update(open) {
    const ease=x=>{x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x)};
    const spread=.24+.76*ease((open-.27)/.72);
    const height=.43+.57*ease((open-.13)/.74);
    group.scale.set(spread,height,spread);
    group.rotation.y=.07*(1-spread);
  }
  update(0);
  return {group,update};
}
