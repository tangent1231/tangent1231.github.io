/* Four symmetrical frames. Each painting, mask, overlay and print uses
   the same native coordinates, centred on a vertical bamboo spine. */
(function () {
  'use strict';
  const tau = Math.PI * 2;
  const gold = '#f9cb6a', milk = '#ffefce', ink = '#13222b';
  const palettes = [
    ['#d53017','#ff8540','#8a1718'],
    ['#127c78','#4ccab0','#064449'],
    ['#21478e','#6faee2','#162553'],
    ['#d38312','#ffdc59','#ab410d'],
    ['#a02854','#f98399','#601d45']
  ];
  const p = d => new Path2D(d);
  const swallow = p('M0 8 C30 8 51 29 48 59 Q119 55 193 20 Q194 95 169 145 Q126 146 57 133 Q72 197 141 255 Q99 256 66 282 L0 206 L-66 282 Q-99 256 -141 255 Q-72 197 -57 133 Q-126 146 -169 145 Q-194 95 -193 20 Q-119 55 -48 59 C-51 29 -30 8 0 8Z');
  const face = p('M-48 63 C-54 -11 54 -11 48 63 Q37 85 0 94 Q-37 85 -48 63Z');
  const chest = p('M0 64 Q41 67 58 108 C59 156 27 198 0 215 C-27 198 -59 156 -58 108 Q-41 67 0 64Z');
  const wing = p('M35 59 Q119 55 193 20 Q194 95 169 145 Q126 146 49 133 Q25 119 35 59Z');
  const tail = p('M0 159 Q42 138 52 112 Q72 197 141 255 Q99 256 66 282 L-4 203Z');
  const feather = p('M0 0 C-4 -13 -23 -22 -19 -48 Q-13 -64 0 -72 Q13 -64 19 -48 C23 -22 4 -13 0 0Z');
  const swirl = p('M0 0 C8 -14 18 -3 26 -13 C30 -20 23 -26 17 -21 Q9 -14 19 -14 M25 -10 Q31 -6 36 -12');
  const brows = p('M3 57 Q14 30 36 32 Q30 40 28 44 Q20 58 3 57Z');
  const swallowRibs = [
    [0,9,0,205,0,109],
    [-193,20,193,20,0,105],
    [-169,145,169,145,0,117],
    [-140,254,48,61,1,126],
    [140,254,-48,61,-1,126]
  ];
  const swallowSpots = [[0,41],[0,101],[0,172],[-56,88],[56,88],[-107,101],[107,101],[-160,75],[160,75],[-59,181],[59,181],[-85,242],[85,242]];
  const swallowTargets = [[0,46],[115,94],[0,138],[77,230]];
  
  const clamp = v => Math.max(0, Math.min(1, v));
  function fill(c, path, color, edge, width) {
    if (color) { c.fillStyle = color; c.fill(path); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width || 1; c.stroke(path); }
  }
  function dot(c,x,y,r,color,edge,width) {
    c.beginPath(); c.arc(x,y,r,0,tau);
    if (color) { c.fillStyle = color; c.fill(); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width || 1; c.stroke(); }
  }
  function strip(c,x,y,x1,y1,stops) {
    const g = c.createLinearGradient(x,y,x1,y1);
    stops.forEach((s,i) => g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function pair(c,fn) {
    c.save(); fn(); c.scale(-1,1); fn(); c.restore();
  }
  function shadow(c) {
    c.shadowBlur=11; c.shadowOffsetX=2; c.shadowOffsetY=6; c.shadowColor='rgba(34,12,0,.46)';
  }
  function plum(c,x,y,r,col) {
    c.save(); c.translate(x,y); c.scale(r,r);
    for(let i=0;i<5;i++){
      c.rotate(tau/5); dot(c,0,.59,.42,col,gold,.075);
    }
    dot(c,0,0,.31,ink,gold,.12);dot(c,0,0,.13,milk);
    c.restore();
  }
  function plume(c,x,y,rot,l,w,col,accent) {
    c.save(); c.translate(x,y); c.rotate(rot); c.scale(w/38,l/72);
    fill(c,feather,strip(c,0,-72,0,-4,[col[2],col[0],col[1],col[0]]),gold,1.9);
    c.scale(.72,.82);fill(c,feather,ink,gold,1.4);
    c.scale(.69,.88);fill(c,feather,accent[0],milk,1.3);
    c.scale(.62,.91);fill(c,feather,gold);
    dot(c,0,-43,6,ink);
    c.restore();
  }
  function drawWing(c,k) {
    if (k < 0) { fill(c,wing,null,'#ae875d',1.6);return; }
    const a=palettes[k],b=palettes[(k+3)%5];
    fill(c,wing,strip(c,80,55,132,154,[a[2],a[0],a[1],a[0]]),ink,4.5);
    fill(c,p('M38 63 Q116 60 188 25 Q178 60 147 70 Q94 85 40 77Z'),ink,gold,1.6);
    fill(c,p('M48 69 Q120 64 176 37 Q148 70 48 73Z'),b[0],gold,1.5);
    for(let j=0;j<11;j++){
      const s=j/10;
      dot(c,62+94*s,76-13*s-13*s*s,1.9,milk);
    }
    for(let i=0;i<4;i++)plume(c,75+i*30,76-i*i*2.3,2.85,53+7*i,32+i*1.5,a,b);
    fill(c,p('M48 71 Q106 84 92 102 Q83 113 106 129 Q69 127 48 119Z'),a[2],gold,1.8);
    plum(c,70,99,16,b[0]);plum(c,85,118,6,milk);
    fill(c,p('M49 124 Q111 140 174 136 L169 145 Q126 147 49 133Z'),ink,gold,1.6);
  }
  function drawTail(c,k) {
    if(k<0){fill(c,tail,null,'#ae875d',1.5);return;}
    const a=palettes[k],b=palettes[(k+1)%5];
    fill(c,tail,strip(c,24,178,106,270,[a[2],a[0],a[1]]),ink,4);
    fill(c,p('M7 180 Q41 129 53 143 Q66 189 132 251 Q82 219 7 180Z'),ink,gold,1.8);
    plume(c,29,173,2.73,106,32,a,b);
    plume(c,37,167,2.48,108,29,b,a);
    plume(c,49,164,2.40,106,22,a,b);
    fill(c,p('M59 268 Q82 249 130 249 L141 255 Q107 255 66 281 Z'),ink,gold,1.4);
    for(let i=0;i<6;i++)dot(c,68+9*i,271-6.2*i+.6*i*i,2,gold);
  }
  function drawBody(c,k) {
    if(k<0){fill(c,chest,'#f0dbb4','#ae875d',1.6);return;}
    const a=palettes[k],b=palettes[k===0?1:0];
    fill(c,chest,strip(c,0,68,0,216,[ink,a[2],a[0],ink]),gold,2);
    pair(c,()=>{
      fill(c,p('M1 206 Q27 178 39 145 Q33 188 1 206Z'),a[1],gold);
      c.save();c.translate(6,185);c.rotate(-.47);c.scale(.74,.72);fill(c,swirl,null,milk,2.5);c.restore();
    });
    dot(c,0,134,39,ink,gold,1.8);
    dot(c,0,134,34,a[2],milk,1.2);
    c.save();c.translate(0,134);
    for(let i=0;i<10;i++){
      c.rotate(tau/10);
      fill(c,p('M0 -31 Q16 -16 0 -5 Q-16 -16 0 -31Z'),a[0],gold,1.4);
      dot(c,0,-23,2.4,a[1]);dot(c,0,-36.5,1.5,milk);
    }
    plum(c,0,0,15,b[0]);c.restore();
  }
  function drawFace(c,k) {
    if(k<0){fill(c,face,'#f9e9ca','#ae875d',1.5);return;}
    const a=palettes[k];
    fill(c,face,strip(c,0,8,0,92,[a[2],a[0],a[2]]),ink,3);
    fill(c,p('M0 58 Q29 37 42 42 Q40 78 0 89 Q-40 78 -42 42 Q-29 37 0 58Z'),milk,ink,2);
    pair(c,()=>{
      fill(c,brows,ink,gold,1.5);
      fill(c,p('M6 45 Q16 22 34 28 Q23 12 6 45Z'),a[1],gold);
      dot(c,23,53,14,gold,ink,2.6);dot(c,22,53,10,milk,ink,1.6);
      dot(c,20,53,7,ink);dot(c,18,50,2.8,'#fff');
      fill(c,p('M4 77 Q21 69 36 65 Q24 79 4 81Z'),a[0],gold);
    });
    fill(c,p('M-9 63 L0 55 L9 63 L0 79Z'),gold,ink,2);
    fill(c,p('M-8 63 L8 63 L0 78Z'),'#de561a',ink);
    plum(c,0,25,10,'#f4b131');
  }
  function rib(c,v,t,sketch) {
    const x=v[0],y=v[1],a=v[4],b=v[5],q=1-t;
    const ex=q*q*x+2*q*t*a+t*t*v[2],ey=q*q*y+2*q*t*b+t*t*v[3];
    c.save();
    if(sketch)c.setLineDash([5,5]);
    const paint=(color,width)=>{
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      c.moveTo(x,y);c.quadraticCurveTo(x+(a-x)*t,y+(b-y)*t,ex,ey);c.stroke();
    };
    if(sketch)paint('#ffeec5af',1.6);
    else{
      paint('#59321a',8);paint('#bd7a36',6.5);
      paint('#e3a657',4.5);c.translate(0,-1);paint('#ffdd93',1.7);
    }
    c.restore();
    return [ex,ey];
  }
  function tie(c,x,y) {
    c.save();c.translate(x,y);
    for(let i=-1;i<=1;i++){
      c.rotate(i*Math.PI/2);
      const d=p('M-6 -7 Q0 -9 7 6 M-8 -4 Q-2 -6 5 8');
      fill(c,d,null,'#81210e',4);fill(c,d,null,'#ed5124',2);
    }
    dot(c,0,0,2.8,gold,'#8e381c');c.restore();
  }
  function light(c,x,y,now) {
    const a=(1+Math.sin(now*.005))*.5;
    dot(c,x,y,11+a*4,'#fff0a23d','#fff1bc',1.6);
    dot(c,x,y,8,'#b6371c','#fff2ce',2);
    dot(c,x,y,3,'#fff6dc');
  }
  function layout(w,h,step) {
    const bar=step===2?Math.max(40,Math.min(64,h*.16)):0;
    const s=Math.min((w-22)/400,(h-bar-14)/290);
    return {x:w/2,y:(h-bar)/2-s*145,s,bar,space:Math.min(w*.168,61)};
  }
  // Pigment templates leave a fine ochre guide until that area is painted.
  function wash(c,path,k,x,y,a,b) {
    if(k<0){fill(c,path,'#f7e6bf','#bb9763',1.4);return false;}
    const col=palettes[k];
    fill(c,path,strip(c,x,y,a,b,[col[2],col[0],col[1],col[0]]),ink,2.5);
    return true;
  }
  function cloud(c,x,y,s,col) {
    c.save();c.translate(x,y);c.scale(s,s);
    fill(c,p('M-35 6 Q-24 4 -21 -3 Q-20 -9 -8 -8 C-7 -26 18 -23 16 -7 Q27 -5 31 2 L43 5 L8 5 Q4 12 -10 7Z'),col,gold,1.6);
    fill(c,p('M-16 -2 Q-6 1 0 -8 C3 -16 13 -12 9 -6 Q8 -4 4 -6'),null,'#a96527',1.9);
    c.restore();
  }
  const diamond=p('M0 5 L158 112 L0 285 L-158 112 Z');
  function drawDiamond(c,a){
    const sky=p('M0 5 L165 115 Q0 146 -165 115Z');
    const sea=p('M-141 143 Q-102 135 -61 157 Q-35 171 -5 153 Q46 129 87 151 Q119 161 134 138 L0 289Z');
    if(wash(c,sky,a[0],0,7,0,146)) {
      dot(c,0,89,54,strip(c,0,35,0,137,['#ffe19a','#ffb737','#d64f0a']),gold,1.5);
      pair(c,()=>{
        cloud(c,52,68,.62, milk);
        cloud(c,101,100,.78,palettes[a[0]][2]);
        fill(c,p('M10 33 L10 24 M29 41 L34 31 M46 55 L52 47'),null,gold,2.8);
      });
    }
    if(wash(c,sea,a[2],0,135,0,262)){
      c.save();c.clip(sea);
      for(let j=0;j<6;j++){
        for(let i=-3;i<=3;i++){
          const x=i*54+(j%2)*27,y=174+21*j;
          dot(c,x,y,27,palettes[a[2]][j%2===0?0:2],gold,1.5);
          for(let q=8;q<=21;q+=6)dot(c,x,y,q,null,j%2?gold:milk,1.2);
        }
      }
      c.restore();
      cloud(c,0,217,.77,palettes[a[2]][2]);
    }
    const bird=p('M0 114 Q14 85 38 89 Q78 93 115 69 Q108 90 91 98 L111 97 Q102 110 85 113 L105 115 Q82 128 67 127 L82 132 Q53 148 29 137 L9 148 L22 172 L4 162 L0 175 L-4 162 L-22 172 L-9 148 L-29 137 Q-53 148 -82 132 L-67 127 Q-82 128 -105 115 L-85 113 Q-102 110 -111 97 L-91 98 Q-108 90 -115 69 Q-78 93 -38 89 Q-14 85 0 114Z');
    if(wash(c,bird,a[1],0,90,0,168)){
      pair(c,()=>{
        fill(c,p('M9 123 Q17 87 58 95 Q93 91 111 74 Q90 106 57 106 Q84 110 103 101 Q75 119 51 114 Q75 123 92 116 Q67 131 35 120 Q48 131 69 131 Q48 139 27 126 Q17 134 7 134Z'),milk,ink,1.4);
        fill(c,p('M23 106 Q47 93 70 99 M24 111 Q39 104 57 109 M23 116 Q33 114 48 119'),null,'#b58952',1.5);
      });
      fill(c,p('M-6 151 Q-16 131 0 107 Q6 93 -5 80 C-18 61 0 52 14 67 L32 73 L9 76 Q27 102 10 131 Q6 141 6 151Z'),milk,ink,2.5);
      fill(c,p('M9 67 L36 74 L10 75Z'),ink);dot(c,0,63,5,'#bf2c18');dot(c,6,69,2.5,ink);
      plum(c,0,144,8,palettes[a[1]][0]);
    }
    for(let i=0;i<2;i++){
      c.save();c.translate(0,130);c.scale(.965-i*.04,.965-i*.04);c.translate(0,-130);
      fill(c,diamond,null,i?gold:ink,i?2:3.5);c.restore();
    }
  }
  const moth=p('M0 57 Q17 23 64 9 Q61 20 32 37 L16 66 L18 91 Q99 20 171 10 C201 5 201 30 187 46 Q209 70 185 88 Q198 109 172 121 Q170 138 125 141 C190 159 166 208 146 214 Q150 235 120 238 C120 272 109 295 98 278 Q104 251 84 241 Q61 250 44 219 Q20 218 12 164 Q12 200 0 226 Q-12 200 -12 164 Q-20 218 -44 219 Q-61 250 -84 241 Q-104 251 -98 278 C-109 295 -120 272 -120 238 Q-150 235 -146 214 C-166 208 -190 159 -125 141 Q-170 138 -172 121 Q-198 109 -185 88 Q-209 70 -187 46 C-201 30 -201 5 -171 10 Q-99 20 -18 91 L-16 66 L-32 37 Q-61 20 -64 9 Q-17 23 0 57Z');
  function drawMoth(c,a){
    pair(c,()=>{
      const up=p('M0 99 L0 9 L205 0 L205 142 L126 141 Q65 132 0 152Z');
      if(wash(c,up,a[0],5,123,163,21)){
        const q=palettes[a[0]];
        fill(c,p('M6 127 Q55 75 160 31 Q121 70 90 75 Q110 92 119 118 Q61 116 6 142Z'),q[2],gold,2);
        fill(c,p('M18 98 Q78 48 144 32 Q53 73 22 111Z'),milk,gold);
        for(let i=0;i<4;i++){
          plume(c,114-i*i*2.5,68+i*19,.96+i*.27,83-i*6,28,q,palettes[(a[0]+3)%5]);
        }
        fill(c,p('M10 137 Q44 105 79 100 Q60 128 10 137Z'),q[1],gold);
        fill(c,p('M19 145 Q66 126 125 133'),null,gold,3);
      }
      const lo=p('M0 149 Q74 132 126 141 L172 147 L170 285 L22 284 L0 166Z');
      if(wash(c,lo,a[2],51,137,115,251)){
        const q=palettes[a[2]],b=palettes[(a[2]+1)%5];
        fill(c,p('M16 154 Q76 152 91 148 C162 138 179 197 132 214 C100 227 64 173 113 165 C143 162 148 195 127 197 C110 200 108 178 124 182 Q116 187 126 190 C142 182 109 164 105 188 C107 216 161 205 148 177 Q121 131 16 175Z'),q[2],gold,1.4);
        plume(c,22,161,2.69,69,24,q,b);
        plume(c,37,163,2.56,86,30,q,b);
        plume(c,60,165,2.6,85,25,q,b);
        plum(c,125,186,11,b[0]);plum(c,128,225,8,milk);
        fill(c,p('M97 216 Q116 235 107 271 Q106 244 97 216Z'),ink,gold,1.7);
      }
      if(a[1]<0){dot(c,84,94,28,'#ffebba','#b5844e',1.2);}
      else {
        const b=palettes[a[1]];
        c.save();c.translate(84,94);
        for(let j=0;j<8;j++){
          c.rotate(tau/8);
          fill(c,p('M0 -7 Q-23 -22 -10 -34 Q0 -42 10 -34 Q23 -22 0 -7Z'),b[0],gold,1.9);
          fill(c,p('M0 -12 Q-11 -23 0 -31 Q11 -23 0 -12Z'),b[1]);
        }
        plum(c,0,0,15,b[2]);c.restore();
      }
    });
    if(wash(c,p('M0 56 C19 52 27 81 12 93 Q25 131 11 173 Q12 201 0 227 Q-12 201 -11 173 Q-25 131 -12 93 C-27 81 -19 52 0 56Z'),a[3],-17,87,15,102)){
      pair(c,()=>{
        dot(c,9,73,7,ink,milk,2);dot(c,7,72,2,milk);
        fill(c,p('M7 65 Q25 21 65 9'),null,ink,4);
      });
      for(let i=0;i<6;i++)dot(c,0,101+i*18,7-i*.6,i%2?gold:ink,milk,1.2);
    }
  }
  const carp=p('M0 9 C26 9 63 21 71 44 C106 42 114 79 81 91 Q80 97 76 104 Q142 72 194 86 Q184 98 179 108 Q164 140 126 160 Q98 171 61 155 L34 183 Q84 178 113 206 Q167 249 180 238 C165 282 65 299 0 245 C-65 299 -165 282 -180 238 Q-167 249 -113 206 Q-84 178 -34 183 L-61 155 Q-98 171 -126 160 Q-164 140 -179 108 Q-184 98 -194 86 Q-142 72 -76 104 Q-80 97 -81 91 C-114 79 -106 42 -71 44 C-63 21 -26 9 0 9Z');
  function drawCarp(c,a){
    pair(c,()=>{
      if(wash(c,p('M0 177 L190 180 L190 286 L0 286Z'),a[4],40,175,87,273)){
        const q=palettes[a[4]];
        fill(c,p('M1 185 C51 174 104 241 164 248 Q106 291 0 241Z'),q[2],gold,2);
        for(let i=0;i<6;i++){
          const x=13+i*10;
          fill(c,p('M'+x+' 193 Q'+(x+30)+' '+(227+i*5)+' '+(111+i*8)+' '+(265-i*3)+' Q'+(63+i*13)+' 257 '+x+' 193Z'),i%2?milk:q[1],gold,1.1);
        }
        fill(c,p('M0 200 Q21 243 80 261 Q49 260 0 239Z'),milk,gold,1.4);
        c.save();c.translate(14,246);c.rotate(.8);fill(c,swirl,null,milk,2);c.restore();
      }
      if(wash(c,p('M54 114 L99 57 L205 76 L193 179 L58 160Z'),a[1],54,147,190,91)){
        const q=palettes[a[1]];
        for(let i=0;i<5;i++){
          const y=119+i*8;
          fill(c,p('M67 '+y+' Q114 '+(85+i*18)+' '+(184-i*13)+' '+(92+i*15)+' Q113 '+(103+i*17)+' 67 '+y+'Z'),i%2?q[1]:milk,gold,1.1);
        }
        plum(c,98,131,11,q[2]);
      }
    });
    const belly=p('M0 73 Q49 70 80 97 Q75 150 21 192 Q0 203 -21 192 Q-75 150 -80 97 Q-49 70 0 73Z');
    if(wash(c,belly,a[2],0,83,0,192)){
      const q=palettes[a[2]];
      c.save(); c.clip(belly);
      for(let i=5;i>=0;--i)for(let j=-3;j<=3;j++){
        const x=j*34+i%2*17,y=91+i*18;
        dot(c,x,y,20,q[i%2?0:2],milk,1.7);dot(c,x,y,15,q[0],gold,2);
        fill(c,p('M'+(x-11)+' '+(y+5)+' Q'+x+' '+(y+19)+' '+(x+11)+' '+(y+5)),null,q[1],4);
      }
      c.restore();
    }
    const head=p('M0 5 Q92 0 87 77 Q74 120 0 118 Q-74 120 -87 77 Q-92 0 0 5Z');
    if(wash(c,head,a[0],0,11,0,118)){
      pair(c,()=>{
        fill(c,p('M17 20 C74 27 33 66 63 84 Q41 96 35 79 C26 65 51 36 17 20Z'),milk,gold,2);
        c.save();c.translate(11,103);c.scale(.9,.9);fill(c,swirl,null,gold,2.9);c.restore();
      });
      dot(c,0,18,14,ink,gold,2);dot(c,0,16,8,'#da3419',milk,2);
      plum(c,0,64,24,palettes[a[0]][2]);
    }
    pair(c,()=>{
      if(a[3]<0)dot(c,77,68,23,milk,'#aa7443',2);
      else{
        dot(c,77,68,25,palettes[a[3]][0],gold,2.6);dot(c,77,68,19,milk,ink,2.5);
        dot(c,80,64,14,ink,gold,2);dot(c,86,58,5,'#fff');dot(c,73,67,2.5,milk);
      }
    });
  }
  function drawSwallow(c,a){
    pair(c,()=>{drawTail(c,a[3]);drawWing(c,a[1]);});
    drawBody(c,a[2]);drawFace(c,a[0]);
  }
  const designs = [
    {shape:diamond,sketch:drawDiamond,span:327,
      ribs:[[0,6,0,284,0,145],[-157,112,157,112,0,87]],
      knots:[[2,0,100]],
      spots:[[0,53],[0,104],[-99,108],[99,108],[-53,155],[53,155],[0,210]],
      targets:[[0,55],[0,123],[0,198]],colors:[0,3,2]},
    {shape:moth,sketch:drawMoth,span:405,
      ribs:[[0,58,0,225,0,135],[-182,13,182,13,0,176],[-116,234,116,234,0,45],[-128,140,128,140,0,146]],
      knots:[[2,0,95],[3,0,140],[4,0,142]],
      spots:[[0,82],[0,130],[0,181],[-159,58],[159,58],[-91,84],[91,84],[-55,154],[55,154],[-105,205],[105,205]],
      targets:[[153,65],[84,94],[99,189],[0,118]],colors:[1,4,2,3]},
    {shape:swallow,sketch:drawSwallow,span:402,
      ribs:swallowRibs,spots:swallowSpots,targets:swallowTargets,colors:[0,1,3,2],
      knots:[[2,0,62],[3,0,131],[4,-13,131],[5,13,131],[5,0,116]]},
    {shape:carp,sketch:drawCarp,span:402,
      ribs:[[0,9,0,244,0,132],[-93,54,93,54,0,25],[-191,87,191,87,0,159],[-163,132,163,132,0,191],[-170,248,21,112,-60,269],[170,248,-21,112,60,269],[-119,271,119,271,0,123]],
      knots:[[2,0,40],[3,0,123],[4,0,161],[5,-13,161],[6,13,161],[6,0,147],[7,0,197],[7,-84,234],[7,84,234]],
      spots:[[0,38],[0,94],[0,149],[0,213],[-74,65],[74,65],[-43,109],[43,109],[-91,137],[91,137],[-146,111],[146,111],[-52,215],[52,215],[-113,248],[113,248],[0,182]],
      targets:[[0,48],[132,121],[0,151],[77,68],[78,231]],colors:[0,3,0,1,0]}
  ];
  const items=[
    {id:'diamond',name:['雲鶴菱鳶','云鹤菱鸢','Crane & Clouds'],stars:1,desc:['兩篾相交，讓白鶴飛過金日與海浪','两篾相交，让白鹤飞过金日与海浪','Cross two spars under a crane and sun.']},
    {id:'butterfly',name:['花蝶紙鳶','花蝶纸鸢','Peony Butterfly'],stars:2,desc:['彎出雙翼，讓牡丹在蝶翅上綻放','弯出双翼，让牡丹在蝶翅上绽放','Curve the wings and paint twin blossoms.']},
    {id:'swallow',name:['沙燕紙鳶','沙燕纸鸢','Swallow Kite'],stars:3,desc:['斜扎燕尾，為沙燕點睛添上胸花','斜扎燕尾，为沙燕点睛添上胸花','Brace the forked tail and paint the eyes.']},
    {id:'carp',name:['錦鯉紙鳶','锦鲤纸鸢','Brocade Carp'],stars:4,desc:['撐起雙鰭與扇尾，繪出層層金鱗','撑起双鳍与扇尾，绘出层层金鳞','Tie seven spars and paint golden scales.']}
  ];
  window.Crafts=window.Crafts||{};
  window.Crafts.kite=function(ui){
    const t=window.Lang.t, idx=designs[ui.variant]?+ui.variant:2;
    const model=designs[idx], info=items[idx];
    const {shape,sketch,ribs,knots,spots,targets,colors}=model;
    const quotas=[ribs.length,spots.length,targets.length];
    let step=0,n=0,glued=spots.map(()=>false),paint=colors.map(()=>-1),color=colors[0];
    let drag=null,hist=[],preview=0;
    let points=quotas.map(v=>Array(v).fill(0));
    const custom=()=>ui.plan&&ui.plan()&&!ui.plan().decorated;
    const quota=3+idx;
    const covered=()=>Math.min(quota,ui.plan().painted);
    const marks=()=>points.map((group,i)=>i===2&&custom()?covered()/quota:clamp(group.reduce((a,v)=>a+v,0)/quotas[i]));
    const count=()=>step===0?n:step===1?glued.filter(Boolean).length:paint.filter(k=>k>=0).length;
    const total=()=>quotas[step];
    const complete=()=>step===2&&custom()||count()===total();
    function view(){
      const ok=complete(),own=step===2&&custom();
      const tip=[
        t('從亮點拖向圓環，把竹篾扎上。','从亮点拖向圆环，把竹篾扎上。','Drag the bright dot to the ring to place a spar.'),
        t('來回抹過亮點，將紙面貼緊竹架。','来回抹过亮点，将纸面贴紧竹架。','Rub across the dots to press the paper onto the frame.'),
        t('選一碟顏色，再點亮點印上彩紋。','选一碟颜色，再点亮点印上彩纹。','Pick a color, then tap a dot to print a motif.')
      ];
      const help=[
        t('看看遠處迎風的枝條。先立中脊，然後從紅點拖到白環，兩端越準越好。輕點紅點也能安放竹篾。','看看远处迎风的枝条。先立中脊，然后从红点拖到白环，两端越准越好。轻点红点也能安放竹篾。','Watch branches bend in the wind. Place the spine first. Drag from each dot to its ring for full credit. A tap also places the spar.'),
        t('先固定中央，再向兩邊抹平。沿著每個紅點的中心輕輕掃過，一筆就能抹平好幾處。','先固定中央，再向两边抹平。沿着每个红点的中心轻轻扫过，一笔就能抹平好几处。','Press the paper from the spine outwards. Sweep across several dots at once and aim for their centers.'),
        t('找一找身邊的花色。點下方色碟，再點紅色標記印上花紋。成對的紋樣會一起著色，再點可以換色。','找一找身边的花色。点下方色碟，再点红色标记印上花纹。成对的纹样会一起着色，再点可以换色。','Borrow colors from flowers nearby. Pick a pigment and tap each red dot. Paired motifs change together. Tap again to recolor.')
      ];
      return {
        title:t('紙鳶坊','纸鸢坊','Kite Workshop'),subtitle:t.apply(null,info.name),
        steps:t(['扎骨','糊面','彩繪','入景'],['扎骨','糊面','彩绘','入景'],['Frame','Paste','Paint','Fly']),
        step,badge:own?t('手繪','手绘','Freehand')+' · '+covered()+' / '+quota:[t('竹篾','竹篾','Spars'),t('糊紙','糊纸','Paper'),t('點彩','点彩','Colors')][step]+'  ·  '+count()+' / '+total(),
        headline:own?t('我的手繪紙鳶','我的手绘纸鸢','My painted kite'):[t('扎好竹骨','扎好竹骨','Shape the frame'),t('將紙面抹平','将纸面抹平','Smooth the paper'),t('為紙鳶點彩','为纸鸢点彩','Paint the kite')][step],
        tip:own?(covered()===quota?t('手繪完成，帶它去看風景吧。','手绘完成，带它去看风景吧。','The design is ready. Take it outside.'):t('再畫幾處花紋，或直接入景。','再画几处花纹，或直接入景。','Paint more areas or frame it now.')):ok?[t('骨架扎好了，接著糊上紙面。','骨架扎好了，接着糊上纸面。','The frame is ready for paper.'),t('紙面貼好了，選一抹喜歡的顏色吧。','纸面贴好了，选一抹喜欢的颜色吧。','The paper is smooth. Pick your colors.'),t('還可換色，或把紙鳶送上天空。','还可换色，或把纸鸢送上天空。','Recolor any part or send your kite into the sky.')][step]:tip[step],
        help:own?t('把圖案分佈在鳶面的不同位置。畫滿 '+quota+' 個區域，彩繪可得滿分。點「手繪」可修改，也能切換到「疊彩紋」。','把图案分布在鸢面的不同位置。画满 '+quota+' 个区域，彩绘可得满分。点「手绘」可修改，也能切换到「叠彩纹」。','Spread ink across '+quota+' areas for full paint credit. Tap Draw to edit or switch to Overprint.'):help[step]+(ui.ranked?t('按鈕代做只計四分之一。','按钮代做只计四分之一。',' Assisted actions earn 25%.'):''),
        button:ok?[t('糊上紙面','糊上纸面','Add paper'),t('開始彩繪','开始彩绘','Paint'),t('放進風景','放进风景','Frame it')][step]:[t('幫扎一根','帮扎一根','Help tie'),t('幫抹一處','帮抹一处','Help paste'),t('幫點一筆','帮点一笔','Help paint')][step],
        enabled:true,canUndo:hist.length>0
      };
    }
    // The editor's square is model.span units wide and centred at (0,145).
    // The extra pale border keeps freehand ink readable over saturated motifs.
    function finished(c,paints,flat,clean) {
      c.save();
      if(!flat)shadow(c);
      fill(c,shape,strip(c,-190,10,194,155,['#efd4a1','#ffedc9','#f4d4a3']),ink,3);
      c.restore();c.save();c.clip(shape);
      if(clean||!custom())sketch(c,paints);
      fill(c,shape,strip(c,-190,23,196,128,['#ffefb523','#63341412','#fff9dd32','#47270517','#ffffde20']));
      const pattern=!clean&&typeof ui.pattern==='function'&&ui.pattern();
      if(pattern&&pattern.width&&pattern.height){
        const d=model.span;
        c.save();c.shadowColor='#fff4cf';c.shadowBlur=2;
        for(const delta of [[-1.6,0],[1.6,0],[0,-1.6],[0,1.6]]){
          c.shadowOffsetX=delta[0];c.shadowOffsetY=delta[1];
          c.drawImage(pattern,-d/2,145-d/2,d,d);
        }
        c.restore();
      }
      fill(c,shape,null,ink,5);
      c.restore();fill(c,shape,null,'#f8cf7b',1.25);
    }
    function renderSquare(c,w,h,onlyMask,clean){
      c.save();c.translate(w/2,h/2);
      const s=Math.min(w,h)/model.span;
      c.scale(s,s);c.translate(0,-145);c.lineJoin=c.lineCap='round';
      if(onlyMask)fill(c,shape,'#fff1cd');
      else finished(c,paint.map((k,i)=>k<0?colors[i]:k),true,clean);
      c.restore();
    }
    function art(c,w,h){renderSquare(c,w,h,false);}
    function backdrop(c,w,h){renderSquare(c,w,h,false,true)}
    function mask(c,w,h){renderSquare(c,w,h,true);}
    function draw(c,w,h,ms){
      const m=layout(w,h,step);
      c.save(); c.translate(m.x,m.y); c.scale(m.s,m.s);
      c.lineJoin=c.lineCap='round';
      if(step===2) {
        finished(c,paint,false);
        if(custom()){c.restore();return false}
        targets.forEach((v,i)=>{
          if(paint[i]!==-1)return;
          light(c,v[0],v[1],ms);
          if(v[0])light(c,-v[0],v[1],ms);
        });
      }else{
        c.save();shadow(c);
        fill(c,shape,'#f8da9922');
        c.restore();
        c.save();c.setLineDash([5,5]);fill(c,shape,null,'#ffe3a5cb',2);c.restore();
        ribs.forEach((r,i)=>rib(c,r,1,i>=n));
        knots.forEach(v=>{if(n>=v[0])tie(c,v[1],v[2]);});
        if(!step&&n<ribs.length){
          const v=ribs[n];
          dot(c,v[2],v[3],11,'#32211688',milk,2.6);
          const e=preview>0?rib(c,v,preview,false):v;
          light(c,e[0],e[1],ms);
        }
        if(step===1){
          c.save();c.clip(shape);
          fill(c,shape,'#eed4a582');
          spots.forEach((v,i)=>{
            if(!glued[i])return;
            const g=c.createRadialGradient(v[0],v[1],1,v[0],v[1],80);
            g.addColorStop(0,'#ffefc9');g.addColorStop(.62,'#ffe9badf');g.addColorStop(1,'#fee7be00');
            dot(c,v[0],v[1],80,g);
          });
          if(complete())fill(c,shape,'#fce9c7cc');
          c.restore();fill(c,shape,null,'#ffecb4',2);
          spots.forEach((v,i)=>{if(!glued[i])light(c,v[0],v[1],ms);});
          if(drag)dot(c,drag.x,drag.y,31,'#ffe3a652',milk,1.5);
        }
      }
      c.restore();
      if(step===2){
        c.save();c.translate(w/2,h-m.bar*.5);
        const r=Math.min(m.bar*.34,m.space*.32);
        palettes.forEach((col,i)=>{
          const x=(i-2)*m.space;
          c.save();shadow(c);dot(c,x,0,r+2,'#fff0d7');c.restore();
          dot(c,x,0,r-1,strip(c,x-r,-r,x+r,r,[col[1],col[0],col[2]]),'#764415');
          dot(c,x-r*.35,-r*.38,r*.2,'#ffffff66');
          if(color===i)dot(c,x,0,r+5,null,'#ffda75',2.5);
        });
        c.restore();
      }
      return !complete();
    }
    function snapshot(){
      hist.push({step,n,color,glued:glued.slice(),paint:paint.slice(),points:points.map(group=>group.slice())});
      if(hist.length>80)hist.shift();
    }
    function patternChanged(prev){
      snapshot();hist[hist.length-1].plan=prev;
    }
    function undo(){
      stop();
      if(!hist.length)return;
      const v=hist.pop();if('plan' in v)ui.restorePattern(v.plan);step=v.step;n=v.n;color=v.color;glued=v.glued;paint=v.paint;points=v.points;
      ui.sound('tap');ui.change();
    }
    function changed(){
      ui.sound(complete()?'chime':['tap','rub','stamp'][step]);ui.pulse();ui.change();
    }
    function tint(i,quality){
      // A second color never turns a button-assisted imprint into a manual one.
      if(paint[i]<0)points[2][i]=quality;
      paint[i]=color;
      const free=paint.indexOf(-1);
      if(free>=0)color=colors[free];
    }
    function next(){
      if(drag)return;
      if(complete()){
        if(step===2){ui.finish();return;}
        snapshot();step++;ui.sound('fold');ui.change();return;
      }
      snapshot();
      if(!step)points[0][n++]=.25;
      else if(step===1){
        const i=glued.indexOf(false);
        glued[i]=true;points[1][i]=.25;
      }else tint(paint.indexOf(-1),.25);
      changed();
    }
    // Score each contact once, allowing a margin in screen pixels for thumbs.
    function accuracy(distance,radius){return 1-.48*clamp((distance-10)/(radius-10));}
    function rub(x,y){
      const dx=x-drag.x,dy=y-drag.y;
      let touched=false;
      spots.forEach((v,i)=>{
        if(drag.orig[i])return;
        const u=v[0]-drag.x,l=v[1]-drag.y;
        const f=clamp((u*dx+l*dy)/Math.max(.01,dx*dx+dy*dy));
        const d=Math.hypot(u-f*dx,l-f*dy);
        if(d>29)return;
        drag.credit[i]=Math.max(drag.credit[i],accuracy(d,29));
        if(!glued[i]){glued[i]=true;touched=true;}
      });
      drag.x=x;drag.y=y;
      if(touched)ui.sound('rub');
      ui.redraw();
    }
    function stop(){
      if(drag&&drag.orig)glued=drag.orig;
      drag=null;preview=0;
    }
    function pointer(type,px,py,w,h){
      if(step===2&&custom())return;
      const m=layout(w,h,step),x=(px-m.x)/m.s,y=(py-m.y)/m.s;
      if(type==='cancel'){stop();ui.redraw();return;}
      if(type==='down'){
        if(drag||complete()&&step!==2)return;
        if(step===0){
          const v=ribs[n],start=Math.hypot(x-v[0],y-v[1]);
          if(start>44&&Math.hypot(x-v[2],y-v[3])>35)return;
          drag={x,y,start};preview=.04;ui.redraw();
        }else if(step===1){drag={x,y,orig:glued.slice(),credit:points[1].slice()};rub(x,y);}
        else drag={x,y};
        return;
      }
      if(!drag)return;
      if(!step){
        const v=ribs[n],dx=v[2]-v[0],dy=v[3]-v[1];
        preview=clamp(((x-v[0])*dx+(y-v[1])*dy)/(dx*dx+dy*dy));
        if(type==='up'){
          const end=Math.hypot(x-v[2],y-v[3]);
          const tap=Math.hypot(x-drag.x,y-drag.y)<19;
          const q=drag.start<=44&&end<=50?(accuracy(drag.start,44)+accuracy(end,50))/2:tap ? .55 : 0;
          stop();
          if(q){snapshot();points[0][n++]=q;changed();return;}
        }
        ui.redraw();return;
      }
      if(step===1){
        rub(x,y);
        if(type==='up'){
          const before=drag.orig,after=glued,credit=drag.credit;drag=null;
          if(before.some((a,i)=>a!==after[i])){
            glued=before;snapshot();glued=after;points[1]=credit;changed();
          }else ui.redraw();
        }
        return;
      }
      if(type!=='up')return;
      drag=null;
      if(py>=h-m.bar){
        const idx=Math.round((px-w/2)/m.space)+2;
        if(idx>=0&&idx<5){color=idx;ui.sound('tap');ui.redraw();}
        return;
      }
      let chosen=-1,dist=62;
      targets.forEach((v,i)=>{
        const d=Math.hypot(Math.abs(x)-v[0],y-v[1]);
        if(d<dist){chosen=i;dist=d;}
      });
      if(chosen<0||paint[chosen]===color)return;
      snapshot();tint(chosen,accuracy(dist,62));changed();
    }
    return {view,draw,pointer,next,undo,stop,art,mask,marks,patternChanged,backdrop};
  };
  window.Crafts.kite.items=items;
})();
