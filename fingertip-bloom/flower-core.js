// One indexed mesh and one material per flower. All dimensions are relative to
// the radius of a fully open bloom. Each seed fixes the arrangement for its life.
export function createCore(THREE, id, seed=1) {
  const group = new THREE.Group();
  const cherry = id==='sakura', peony = id==='peony', lotus = !cherry && !peony;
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
  function filament(start,control,end,radius,base,tip) {
    const path = new THREE.QuadraticBezierCurve3(start,control,end);
    // Transport the first radial vector along the curve to prevent tube twists.
    const u = basis(path.getTangent(0))[0];
    loft(7,6,t=>{
      const tangent=path.getTangent(t);
      const v=vec().crossVectors(tangent,u).normalize();
      u.crossVectors(v,tangent).normalize();
      const r=radius*(1.15-.46*t+.09*Math.sin(t*Math.PI));
      return section(path.getPoint(t),u,v,r,r,blend(base,tip,t),.67+.33*t);
    });
    return path.getTangent(1);
  }

  function receptacle() {
    // Young lotus receptacle: fluted conical wall, rolled rim and a gently
    // convex field of embedded carpels with individual depressed sockets.
    const sockets=[];
    for (let i=0;i<20;i++) {
      const a=i*2.39996323+between(-.06,.06);
      sockets.push(point(.116*Math.sqrt(i/19),a,0));
    }
    const contour=[
      [.0001,.008],[.059,.011],[.073,.089],[.092,.153],[.111,.222],
      [.132,.280],[.141,.311],[.143,.324],[.141,.331],[.135,.335]
    ];
    const base=color(0xbd6713), wall=color(0xf7a718), rim=color(0xffdf52);
    const top=color(0xffcf27);
    const sides=96, rings=34;
    loft(contour.length-1+rings,sides,(_,i)=>{
      const face=i>=contour.length;
      const r=face ? Math.max(.00005,.135*(1-(i-contour.length+1)/rings)) : contour[i][0];
      return a=>{
        const groove = Math.sin(31*a+.4*Math.sin(7*a));
        const wave = .0016*Math.sin(5*a)+.001*Math.sin(11*a);
        const p=point(r*(1+.007*groove+.008*Math.sin(6*a)),a,0);
        if (!face) {
          p.y=contour[i][1]+wave;
          const tint=i<6?blend(base,wall,i/6):blend(wall,rim,(i-6)/3);
          return [p,tint,.96+.04*groove];
        }
        let d2=Infinity;
        for(const s of sockets) d2=Math.min(d2,p.distanceToSquared(s));
        const depth=Math.exp(-d2/.000094);
        p.y=.34-.005*(r/.135)**2+wave*r/.135-.009*depth;
        return [p,blend(top,rim,(r/.135)**3),(.99-.57*depth)*between(.94,1.04)];
      };
    });
    for(const s of sockets) {
      const h=.34-.005*(s.length()/.135)**2;
      s.y=h-.004;
      const scale=between(.86,1.07);
      oval(s,up,.0095*scale,.005,color(0xb8750f),9);
      s.y+=.0032;
      oval(s,up,.0067*scale,.0038,color(rand()>.4?0xecaa19:0xe9b521),9);
      s.y+=.002;
      oval(s,up,.003*scale,.0028,color(0x86531a),7);
    }
  }

  function pistils() {
    if (cherry) {
      const tip=vec(.016,.365,-.028);
      filament(vec(0,.002,0),vec(-.02,.16,.012),tip,.006,color(0xac334f),color(0xc9d862));
      oval(tip,up,.014,.009,color(0xd7cf56),10);
    } else {
      for(let i=0;i<3;i++) {
        const a=tau*i/3;
        const axis=point(.13,a,1).normalize();
        oval(point(.027,a,.348),axis,.027,.098,color(0xabb352),10);
        oval(point(.042,a,.444),axis,.022,.012,color(0xac2938),10);
      }
    }
  }

  function anther(tip,axis,halfLength,width) {
    // Two pollen sacs with a darker central furrow and lighter irregular grains.
    const [u,v]=basis(axis);
    const gold=color(cherry?0xf69918:0xffae0d);
    const yellow=color(cherry?0xffdb52:0xffdc37);
    const tint=blend(gold,yellow,rand()*.84);
    for(const side of [-1,1]) {
      const center=tip.clone().addScaledVector(u,side*width*.85);
      const length=halfLength*between(.89,1.03);
      loft(5,6,t=>{
        const r=width*(.001+Math.pow(Math.sin(Math.PI*t),.61));
        const p=center.clone().addScaledVector(axis,(2*t-1)*length)
          .addScaledVector(v,-.17*length*(2*t-1)**2);
        return section(p,u,v,r,r*1.12,tint,between(.83,1.07));
      });
      const grain=center.clone().addScaledVector(axis,between(-.68,.68)*length)
        .addScaledVector(u,side*width*.75).addScaledVector(v,width*.46);
      oval(grain,axis,width*.39,width*.44,yellow,4);
    }
    // Nelumbo stamens have a pale, sterile appendage above the fertile sacs.
    if(lotus) {
      oval(tip.clone().addScaledVector(axis,halfLength*1.12),axis,
        width*.98,width*1.32,color(0xffedb5),5);
    }
  }

  if(lotus) receptacle();
  else pistils();

  const rows=lotus?[32,42,49]:cherry?[7,11,15]:[12,19,24];
  const base=color(cherry?0xb92856:0xd98615);
  const pale=color(cherry?0xffe6d9:lotus?0xffed90:0xffca38);
  const deep=color(cherry?0xf2778f:0xffbc21);
  rows.forEach((count,row)=>{
    const phase=between(0,tau);
    for(let i=0;i<count;i++) {
      const a=phase+tau*(i+between(-.28,.28))/count;
      const r=lotus ? .161+row*.039+between(-.007,.008)
        : cherry ? .102+row*.080+between(-.020,.019) : .061+row*.029+between(-.007,.005);
      const h=lotus ? .301-row*.021+between(-.011,.008)
        : cherry ? .340-row*.047+between(-.026,.025) : between(.453,.481);
      const start=point(lotus ? .065+row*.016 : r*.27,a,lotus ? .092 : .008);
      const tip=point(r,a,h);
      const control=point(r*between(.42,.85),a+between(-.21,.21),h*between(.56,.78));
      const width=between(.88,1.13);
      const tangent=filament(start,control,tip,(cherry ? .0035 : lotus ? .0027 : .0025)*width,
        base,blend(pale,deep,rand()*.76));
      const axis=cherry ? point(1,a+between(.7,2.4),between(-.4,.4)).normalize()
        : tangent.addScaledVector(radial(a+1.57),between(-.39,.39)).normalize();
      anther(tip,axis,(cherry ? .013 : lotus ? .012 : .015)*width,
        (cherry ? .0056 : lotus ? .0039 : .0044)*width);
    }
  });

  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
    vertexColors:true, roughness:.74, metalness:0, emissive:cherry?0x210814:0x281604
  }));
  mesh.name=id+'-stamens';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);

  // Filaments rise inside the bud before the anthers fan out.
  function update(open) {
    const ease=x=>{x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x)};
    const spread=.30+.70*ease((open-.27)/.7);
    const height=.46+.54*ease((open-.13)/.72);
    const radius=peony?spread*1.16:spread;
    group.scale.set(radius,peony?height*.865:height,radius);
  }
  update(0);
  return {group,update};
}
