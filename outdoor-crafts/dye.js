/* Nantong indigo cloth. Artwork, stencil, paste and reveal share one mask. */
(function () {
  'use strict';
  window.Crafts=window.Crafts||{};
  const items=[
    {id:'scarf', name:['蓮紋方巾','莲纹方巾','Lotus Square'], stars:1,
      desc:['排好蓮花和四角紋，一刮到底','排好莲花和四角纹，一刮到底','Arrange the lotus and sweep down the cloth']},
    {id:'stole', name:['蝶舞流蘇長巾','蝶舞流苏长巾','Butterfly Stole'], stars:2,
      desc:['流蘇映著雙蝶，上下兩區橫刮','流苏映着双蝶，上下两区横刮','Sweep across two bands of trailing vines']},
    {id:'curtain', name:['山月雙幅門簾','山月双幅门帘','Moonlit Curtain'], stars:3,
      desc:['隔簾望山月，左右兩扇反向刮','隔帘望山月，左右两扇反向刮','Follow opposite strokes on the two panels']},
    {id:'tote', name:['花枝提袋','花枝提袋','Blossom Tote'], stars:4,
      desc:['提一袋春色，分三道來回刮染','提一袋春色，分三道来回刮染','Work three narrow strips back and forth']}
  ];
  let weave=null;
  window.Crafts.dye=function(ui){
    const t=window.Lang.t, min=Math.min, max=Math.max, sin=Math.sin, cos=Math.cos;
    const tau=Math.PI*2, clamp=x=>min(1,max(0,x));
    const v=items[ui.variant]?ui.variant:0, spec=items[v];
    const sample=[[0,1,2],[2,4,1],[3,2,0],[4,0,1]][v];
    const box=[[0,0,300,300],[79,22,142,256],[14,39,272,250],[32,91,236,198]][v];
    const count=[1,2,2,3][v], horizontal=v===1;
    const readPattern=()=>typeof ui.pattern==='function'?ui.pattern():null;
    let seen=readPattern(), drag=null, motion=null, cache={}, history=[];
    let state={step:0,motif:sample[0],corner:[1,0,4,2][v],selected:!!seen,accent:false,custom:seen,
      design:null,paste:0,reveal:0,amount:0};
    const copy=s=>Object.assign({},s);
    function remember(s) {history.push(copy(s));if(history.length>48)history.shift();}
    function sync(){
      const current=readPattern();
      if(current===seen)return;
      remember(state);
      seen=current;state.custom=current;state.selected=true;cache={};
    }
    function patternChanged(prev){
      if(seen===readPattern())return;
      sync();
      history[history.length-1].plan=prev;
    }
    function marks(){
      sync();
      const work=.55*Number(state.selected)+.45*Number(state.accent);
      return [state.design===null?work:state.design,clamp(state.paste),clamp(state.reveal)];
    }
    const flowerNames=()=>t(['蓮花','竹葉','蝴蝶','雙燕','梅花'],['莲花','竹叶','蝴蝶','双燕','梅花'],['Lotus','Bamboo','Butterfly','Swallows','Plum']);
    function lane(a) {
      const n=min(count-1,Math.floor(a)), rev=state.step===2;
      const order=rev?count-1-n:n;
      const dir=(order%2?-1:1)*(rev?-1:1);
      const x=box[0]+(horizontal?0:order*box[2]/count);
      const y=box[1]+(horizontal?order*box[3]/count:0);
      return {n,order,dir,x,y,w:horizontal?box[2]:box[2]/count,h:horizontal?box[3]/count:box[3],fraction:clamp(a-n)};
    }
    function instruction(){
      const l=lane(state.amount), pos=l.order;
      if(!v)return l.dir===1?t('往下拖木刮板，讓漿透過花版。','往下拖木刮板，让浆透过花版。','Swipe down to push paste through the stencil.'):
        t('從下往上刮去乾漿，露出底色。','从下往上刮去干浆，露出底色。','Swipe up to remove the dried paste.');
      const side=horizontal?t(['上半段','下半段'],['上半段','下半段'],['upper half','lower half'])[pos]:
        (v===2?t(['左幅','右幅'],['左幅','右幅'],['left panel','right panel']):t(['左道','中道','右道'],['左道','中道','右道'],['left strip','middle strip','right strip']))[pos];
      const dir=horizontal?(l.dir===1?t('右','右','right'):t('左','左','left')):(l.dir===1?t('下','下','down'):t('上','上','up'));
      return t('在'+side+'，沿箭頭往'+dir+'直刮。','在'+side+'，沿箭头往'+dir+'直刮。','Swipe '+dir+' along the '+side+'.');
    }
    function view(){
      sync();
      const i=state.step, done=state.amount>=count, names=flowerNames();
      const arrangement=t(['四角花','兩端小花','簾頂小花','袋口小花'],['四角花','两端小花','帘顶小花','袋口小花'],['corners','ends','top band','rim'])[v];
      const hint=state.selected&&state.accent?t('主花和邊飾都選好了，可以鋪版。','主花和边饰都选好了，可以铺版。','Both motifs are ready. Lay the stencil.') :
        state.selected?t('再點'+arrangement+'，換一款邊飾。','再点'+arrangement+'，换一款边饰。','Tap the '+arrangement+' to change the border.') :
        state.accent&&!state.selected?t('點下方圓版，選一朵主花。','点下方圆版，选一朵主花。','Pick a main motif from the circles below.') :
        t('點下方選主花，點'+arrangement+'換邊飾。','点下方选主花，点'+arrangement+'换边饰。','Pick a motif below. Tap the '+arrangement+' for trim.');
      return {
        title:t('藍染坊','蓝染坊','Indigo Dyeing'), subtitle:t.apply(null,spec.name),
        steps:t(['選紋','刮漿','刮白','入景'],['选纹','刮浆','刮白','入景'],['Design','Paste','Reveal','Frame']),step:i,
        badge:i?(count>1&&!done?(lane(state.amount).n+1)+' / '+count+'  ·  ':'')+Math.floor(100*state.amount/count)+'%':
          (state.custom?t('手繪','手绘','Custom'):names[state.motif])+' · '+names[state.corner],
        headline:!i?t('排一版花樣','排一版花样','Design your stencil'):
          i===1?(done?t('花版已上漿','花版已上浆','Resist applied'):t('刮上防染漿','刮上防染浆','Spread the resist')):
          (done?t('靛藍花開，染好了','靛蓝花开，染好了','Your indigo print is ready'):t('刮去乾漿，露出白花','刮去干浆，露出白花','Reveal the white pattern')),
        tip:!i?hint:!done?instruction():i===1?t('揭去花版，晾乾後把布浸入靛缸。','揭去花版，晾干后把布浸入靛缸。','Lift the stencil, dry the paste and dip the cloth.'):
          t('找一片樹蔭，把染好的作品放入風景。','找一片树荫，把染好的作品放入风景。','Frame your print against the shadows of leaves.'),
        help:t('看看路旁的花葉，試著把它畫成花版。選一款主花或手繪，再點主花外的布面換邊飾。南通藍印花布透過鏤空花版刮印防染漿，揭版晾乾、入靛染色、出缸氧化，再晾乾刮漿。漿遮住的地方就會留白。這裡縮短了浸染與晾曬。沿木刮板的箭頭直推，每刮完一區先鬆手。手動刮得越直，得分越高。按鈕代做的部分只得四分之一分數。',
          '看看路旁的花叶，试着把它画成花版。选一款主花或手绘，再点主花外的布面换边饰。南通蓝印花布透过镂空花版刮印防染浆，揭版晾干、入靛染色、出缸氧化，再晾干刮浆。浆遮住的地方就会留白。这里缩短了浸染与晾晒。沿木刮板的箭头直推，每刮完一区先松手。手动刮得越直，得分越高。按钮代做的部分只得四分之一分数。',
          'Pick a motif or draw a leaf from your walk. Tap outside the centre to choose the trim. In Nantong indigo printing, paste goes through a stencil. Once dry, it shields the white cotton during dyeing. Indigo turns blue in air. Scrape the dry paste away to reveal the print. Here, dipping and drying are sped up. Swipe straight along each arrow and lift between sections. Assisted parts earn only a quarter of the points.'),
        button:!i?t('鋪好花版','铺好花版','Lay stencil'):
          i===1?(done?t('入缸染藍','入缸染蓝','Dip in indigo'):t('補滿漿面','补满浆面','Fill rest')):
          (done?t('帶去入景','带去入景','Frame it'):t('刮淨餘漿','刮净余浆','Scrape rest')),
        enabled:true,canUndo:history.length>0
      };
    }
    function dot(c,x,y,r) {
      c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
    }
    function ring(c,r,d) {
      c.beginPath(); c.arc(0,0,r,0,tau); c.lineWidth = d; c.stroke();
    }
    function repeat(c,n,fn) {
      c.save();
      for(let i=0;i<n;i++) { fn(i); c.rotate(tau/n); }
      c.restore();
    }
    // Split leaf halves leave thin bridges in the stencil.
    function leaf(c,x,y,a,l,b) {
      c.save(); c.translate(x,y); c.rotate(a);
      for (let i=0;i<2;i++) {
        c.beginPath(); c.moveTo(.6,0);
        c.bezierCurveTo(b,-l*.22,b*.6,-l*.68,.3,-l);
        c.quadraticCurveTo(1,-l*.57,.6,0); c.fill();
        c.scale(-1,1);
      }
      c.restore();
    }
    function motif(c,type,x,y,k,colour) {
      c.save(); c.translate(x,y); c.scale(k,k); c.fillStyle=c.strokeStyle=colour;
      if (type===0) {
        repeat(c,8,() => {
          leaf(c,0,-10,0,27,10);
          c.save(); c.rotate(tau/16); dot(c,0,-32,2.2); dot(c,0,-26,1.3); c.restore();
        });
        dot(c,0,0,3); repeat(c,8,()=>dot(c,0,-7,1.45));
      } else if (type===1) {
        repeat(c,4,() => {
          leaf(c,0,-5,.24,32,6); leaf(c,-1,-7,-.52,26,7);
          c.beginPath(); c.moveTo(1,-6); c.quadraticCurveTo(19,-17,26,-29); c.lineWidth=1.15; c.stroke();
          dot(c,20,-29,1.9); dot(c,14,-31,1.4);
        });
        dot(c,0,0,3);
      } else if(type===2) {
        for(let i=0;i<2;i++) {
          c.scale(-1,1);
          c.beginPath(); c.moveTo(5,-5); c.bezierCurveTo(12,-26,42,-36,36,-25);
          c.quadraticCurveTo(16,-17,5,-5); c.fill();
          leaf(c,5,-1,1.05,34,9); leaf(c,5,3,1.5,27,8);
          leaf(c,4,6,2.28,27,11); leaf(c,4,7,2.83,21,5);
          c.beginPath(); c.moveTo(1,-14); c.quadraticCurveTo(3,-24,10,-28); c.lineWidth=1.2; c.stroke();
          dot(c,10,-28,2); dot(c,27,11,4); dot(c,19,9,2); dot(c,15,26,1.7);
        }
        dot(c,0,-10,2.8);
        c.beginPath(); c.ellipse(0,6,2.6,11,0,0,tau); c.fill();
      } else if(type===3) {
        for(let bird=0;bird<2;bird++){
          c.save(); c.translate(bird?9:-8,bird?-14:12);c.rotate(bird ? .19 : -.28);
          if(bird)c.scale(-.76,.76);
          c.beginPath();c.moveTo(-30,-14);c.quadraticCurveTo(-6,-17,2,-2);
          c.quadraticCurveTo(11,-13,25,-14);c.quadraticCurveTo(18,-12,14,-6);
          c.lineTo(17,-7);c.lineTo(9,1); c.lineTo(4,4);c.lineTo(11,19);c.lineTo(1,10);
          c.lineTo(-7,19);c.lineTo(-3,4);c.quadraticCurveTo(-9,1,-16,-7);c.lineTo(-12,-6);
          c.quadraticCurveTo(-18,-11,-30,-14);c.fill();
          dot(c,1,-5,2.5);c.restore();
        }
      } else {
        repeat(c,5,()=>{
          c.beginPath(); c.moveTo(0,-8);c.bezierCurveTo(-19,-12,-22,-36,-5,-35);
          c.quadraticCurveTo(0,-37,5,-35); c.bezierCurveTo(22,-36,19,-12,0,-8); c.fill();
        });
        repeat(c,10,()=>dot(c,0,-5,1.45));dot(c,0,0,1.8);
      }
      c.restore();
    }
    function centre(c,x,y,k,colour) {
      if(state.custom) {
        const d=k*76;
        c.drawImage(state.custom,x-d/2,y-d/2,d,d);
      } else motif(c,state.motif,x,y,k,colour);
    }
    function square(c,colour) {
      c.save(); c.translate(150,150); c.fillStyle=c.strokeStyle=colour;
      c.lineWidth=1.6; c.strokeRect(-140,-140,280,280); c.strokeRect(-123,-123,246,246);
      repeat(c,4,() => {
        for(let i=-8;i<=8;i++) {
          const x=i*15;
          c.beginPath(); c.moveTo(x-5,-132); c.lineTo(x,-136); c.lineTo(x+5,-132); c.lineTo(x,-128); c.fill();
          dot(c,x+7.5,-132,1.3);
        }
        dot(c,132,-132,3);
        motif(c,state.corner,84,-84,.84,colour);
        for(let side=-1;side<2;side+=2) {
          c.save(); c.scale(side,1);
          leaf(c,4,-92,1.43,47,10); leaf(c,5,-98,1,33,9);
          leaf(c,9,-89,1.9,31,7);
          for(let z=0;z<6;z++) dot(c,41+z*2,-117+z*3,1+z*.22);
          c.restore();
        }
        dot(c,0,-92,3.5);
        c.save(); c.translate(0,-107);
        repeat(c,6,()=>dot(c,0,-6,2.9)); dot(c,0,0,2); c.restore();
        dot(c,48,-48,3);
      });
      ring(c,62,1.6); ring(c,78,1.2);
      repeat(c,48,i=>{
        if(i%2) dot(c,0,-70,2.1);
        else { leaf(c,0,-64,.1,12,4); }
      });
      centre(c,0,0,state.custom?1.10:1.52,colour);
      if(!state.custom&&state.motif===2) { dot(c,0,39,3); dot(c,0,47,1.7); }
      c.restore();
    }

    function segment(c,x0,y0,x1,y1,lw) {
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=lw;c.stroke();
    }
    function vine(c,x,y,size) {
      c.save();c.translate(x,y);c.scale(size,size);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-22,34,20,50,1,76);c.lineWidth=1.3;c.stroke();
      leaf(c,-5,14,1,20,6);leaf(c,-6,23,-1.1,17,5);
      leaf(c,-3,36,.95,23,6);leaf(c,4,52,-.8,24,7);
      leaf(c,7,63,.66,19,5);dot(c,1,78,2);
      for(let i=0;i<5;i++)dot(c,11+2*i,51-2*i,2-i*.26);c.restore();
    }
    function stole(c,ink) {
      c.save();c.translate(150,150);
      repeat(c,2,()=>{
        for(let i=0;i<3;i++)segment(c,-68,-120+i*3,68,-120+i*3,i===1?2:1);
        for(let i=-4;i<=4;i++){
          const x=i*14;
          leaf(c,x,-99,0,12,4);dot(c,x,-96,1.4);dot(c,x+7,-108,1.3);
        }
        motif(c,state.corner,0,-78,.42,ink);
        for(let j=-1;j<=1;j+=2){
          c.save();c.scale(j,1);
          vine(c,33,-90,.90);
          leaf(c,0,-58,.94,23,6);leaf(c,1,-57,1.31,17,5);
          c.beginPath();c.moveTo(57,-129);c.quadraticCurveTo(52,-50,58,0);
          c.quadraticCurveTo(52,61,57,129);c.lineWidth=1.1;c.stroke();
          c.restore();
        }
        for(let j=0;j<11;j++)dot(c,48,-56+11*j,j%2?1:2.2);
      });
      centre(c,0,0,1.11,ink);
      c.restore();
    }
    function curtain(c,ink) {
      for(let j=0;j<12;j++){
        const x=29+j*22;
        motif(c,state.corner,x,55,.22,ink);
        for(let k=0;k<3;k++)dot(c,x,269+k*4,1.25);
      }
      segment(c,20,68,280,68,1.8);segment(c,19,71,281,71,.8);
      segment(c,18,279,282,279,1.6);
      // The mountain range continues across the centre slit.
      c.save();c.translate(150,141);ring(c,64,1.8);c.setLineDash([1.5,3.5]);ring(c,60,1.3);c.restore();
      centre(c,150,141,state.custom?1.05:1.36,ink);
      for(let side=0;side<2;side++){
        c.save(); if(side){c.translate(300,0);c.scale(-1,1);}
        for(let j=0;j<3;j++){
          c.save();c.translate(35+j*3,77+j*30);c.rotate(-.12-j*.2);
          leaf(c,0,3,1.47,33+j*4,7);leaf(c,-1,3,2.28,44-j*4,7);
          leaf(c,-2,2,3.28,22,6);c.restore();
        }
        c.beginPath();c.moveTo(22,64);c.quadraticCurveTo(60,131,26,205);c.lineWidth=2.5;c.stroke();
        c.restore();
      }
      const peaks=[[8,215],[43,169],[62,198],[72,184],[91,210],[102,201],[137,230],[176,212],[190,219],[215,185],[228,204],[260,168],[293,207]];
      for(let j=0;j<7;j++){
        c.beginPath();
        peaks.forEach((p,n)=>{
          const y=p[1]+j*4+j*sin(n*3)*1.6;
          if(n)c.lineTo(p[0]+j,y);else c.moveTo(p[0],y);
        });
        c.lineWidth=j===0?2.7:1.2;c.stroke();
      }
      for(let j=0;j<55;j++){
        const x=20+j*93%247,y=243+j*13%21;
        segment(c,x,y,x+6+(j*7)%19,y,1+j%3*.29);
      }
    }
    function tote(c,ink) {
      c.lineWidth=1.35;
      segment(c,34,125,266,125,1.8);
      for(let j=0;j<11;j++) {
        const x=53+j*19.4;
        motif(c,state.corner,x,112,.205,ink);
      }
      for(let i=0;i<2;i++) {
        c.save();if(i){c.translate(300,0);c.scale(-1,1);}
        c.beginPath();c.moveTo(32,260);c.bezierCurveTo(77,248,30,183,84,150);c.lineWidth=2.1;c.stroke();
        leaf(c,58,215,.61,42,9);leaf(c,57,207,-.28,38,9);
        leaf(c,62,175,1.11,26,5);leaf(c,68,244,-.15,29,6);
        motif(c,4,77,151,.39,ink);motif(c,4,54,234,.33,ink);
        c.beginPath();c.moveTo(37,244);c.bezierCurveTo(76,244,85,261,147,263);c.lineWidth=1.5;c.stroke();
        for(let j=0;j<4;j++)leaf(c,89+j*15,255+sin(j*.5)*7,-.8,15,4);
        c.restore();
      }
      c.save();c.translate(150,193);
      repeat(c,16,i=>{ if(i%2)leaf(c,0,-55,1.6,12,4);else dot(c,0,-55,2.3); });
      centre(c,0,0,state.custom ? .98 : 1.24,ink);
      c.restore();
      for(let i=0;i<12;i++){dot(c,69+15*i,271,2.1);dot(c,76+15*i,271,1.05);}
    }
    function canvas(size) {
      const b=document.createElement('canvas'); b.width=b.height=size; return b;
    }
    function texture() {
      if(weave) return weave;
      weave=canvas(750);
      const c=weave.getContext('2d');
      let seed=21;
      const rand=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
      for(let i=0;i<750;i+=2) {
        c.fillStyle='rgba(253,237,195,'+(.023+rand()*.077)+')'; c.fillRect(i,0,1,750);
        c.fillStyle='rgba(42,20,9,'+(.028+rand()*.112)+')'; c.fillRect(0,i,750,1);
      }
      for(let i=0;i<16000;i++) {
        c.fillStyle=i%2?'rgba(255,254,235,.12)':'rgba(13,24,24,.08)';
        c.fillRect(rand()*750,rand()*750,1+rand()*2,rand()*4);
      }
      return weave;
    }

    function shape(c) {
      c.beginPath();
      if(v===0)c.rect(0,0,300,300);
      else if(v===1) {
        c.moveTo(79,22); c.lineTo(221,22);
        c.bezierCurveTo(223,100,207,180,221,278);c.lineTo(79,278);c.bezierCurveTo(84,200,73,126,79,22);
      } else if(v===2) {
        c.moveTo(17,39);c.lineTo(149,39);c.lineTo(148,174);c.lineTo(143,287);
        c.bezierCurveTo(93,280,63,296,14,286);c.lineTo(17,39);
        c.moveTo(151,39);c.lineTo(283,39);c.lineTo(286,287);
        c.bezierCurveTo(241,296,193,280,157,287);c.lineTo(152,174);c.lineTo(151,39);
      } else {
        c.moveTo(32,91);c.quadraticCurveTo(150,98,268,91);
        c.lineTo(251,272);c.quadraticCurveTo(249,288,227,289);
        c.lineTo(73,289);c.quadraticCurveTo(51,288,49,272);
      }
      c.closePath();
    }
    function thread(c,colour) {
      c.strokeStyle=colour;c.lineWidth=.8;c.setLineDash([2.25,1.5]);c.save();
      if(!v)c.strokeRect(4,4,292,292);
      else if(v===1){segment(c,76,26,224,26,1);segment(c,76,274,224,274,1);}
      else if(v===2){c.strokeRect(21,44,119,238);c.strokeRect(160,44,119,238);}
      else {segment(c,39,92,58,290,1);segment(c,261,92,242,290,1);segment(c,31,101,269,101,1);segment(c,54,282,246,282,1);}
      c.restore();c.setLineDash([]);
    }
    function fittings(c,key) {
      const blue=key==='blue'||key==='wet', ink=blue?'#113a60':'#b79a71';
      if(v===1){
        for(let j=0;j<2;j++){
          c.save();if(j){c.translate(0,300);c.scale(1,-1);}
          for(let i=0;i<22;i++){
            const x=82+i*6.45;
            c.strokeStyle=ink;segment(c,x-2,23,x+1,17,1.6);segment(c,x+4,23,x+1,17,1.6);
            for(let n=0;n<4;n++) {
              c.strokeStyle=n===0?'#ceb791':ink;segment(c,x+1,17,x+n-2,3+sin(i*7+n)*2,.92);
            }
            c.fillStyle=blue?'#1d537c':'#cda877';dot(c,x+1,17,1.8);
          }
          c.restore();
        }
      } else if(v===2) {
        const g=c.createLinearGradient(0,12,0,22);
        g.addColorStop(0,'#572609');g.addColorStop(.29,'#e3b075');g.addColorStop(.6,'#9d5a29');g.addColorStop(1,'#48220e');
        c.fillStyle=g;c.fillRect(7,12,286,10);dot(c,8,17,7.3);dot(c,292,17,7.3);
        for(let j=0;j<8;j++){
          const x=24+33*j+(j>=4?5:0);
          const fold=c.createLinearGradient(x,9,x,42);fold.addColorStop(0,ink);fold.addColorStop(.13,blue?'#4273a2':'#ecce9e');fold.addColorStop(.38,ink);fold.addColorStop(1,blue?'#0d3154':'#917154');
          c.fillStyle=fold;c.fillRect(x,9,16,31);c.fillStyle='#ebd4aeb8';c.fillRect(x+2,9,.75,31);c.fillRect(x+13,9,.75,31);
        }
      } else if(v===3) {
        c.save();c.lineCap='round';
        for(let j=0;j<2;j++){
          const y=j?26:14;
          c.beginPath();c.moveTo(82,106);c.bezierCurveTo(82,-22+y,218,-22+y,218,106);
          c.strokeStyle='#402008';c.lineWidth=17;c.stroke();
          c.strokeStyle=j?'#bf8250':'#754322';c.lineWidth=15;c.stroke();
          c.strokeStyle=j?'#9a5a2d':'#41240e';c.lineWidth=11;c.stroke();
          c.setLineDash([2,2]);c.strokeStyle='#f4d9a6';c.lineWidth=.9;c.stroke();c.setLineDash([]);
        }
        c.restore();
      }
    }
    function leather(c) {
      for(let i=0;i<2;i++) {
        c.save();if(i){c.translate(300,0);c.scale(-1,1);}
        c.fillStyle='#7a421c';c.fillRect(72,89,20,27);dot(c,82,116,10);
        c.fillStyle='#b67036';c.fillRect(74,89,16,27);dot(c,82,116,8);
        c.fillStyle='#46230e';dot(c,82,116,4.6);
        c.fillStyle='#dbab5d';dot(c,82,115.5,3.6);
        c.fillStyle='#fff4bf';dot(c,81,114.5,1.5);
        c.restore();
      }
    }
    function layer(key) {
      if(cache[key])return cache[key];
      const b=canvas(750),c=b.getContext('2d'), blue=key==='wet'||key==='blue';
      const bg={wood:'#ad7347',paste:'#a4673d',wet:'#104267',blue:['#063662','#124867','#093452','#102c51'][v],design:'#f9efd6'};
      const fg={wood:'#522f1a',paste:'#fff0cc',wet:'#c8aa74',blue:'#fffbe3',design:'#134975'};
      c.scale(2.5,2.5);fittings(c,key);c.save();shape(c);c.clip();
      c.fillStyle=bg[key];c.fillRect(0,0,300,300);
      if(blue) {
        for(let i=0;i<25;i++){
          const x=150+145*sin(i*11), y=150+145*cos(i*17);
          const wash=c.createRadialGradient(x,y,0,x,y,30+25*(1+sin(i*5)));
          wash.addColorStop(0,i%2?'#02093459':'#4483a74d'); wash.addColorStop(1,'rgba(0,20,51,0)');
          c.fillStyle=wash;c.fillRect(0,0,300,300);
        }
      }
      // Tint only stencil alpha. Colour in a freehand source never stains the textile.
      const plate=canvas(750),p=plate.getContext('2d');
      p.scale(2.5,2.5);p.fillStyle=p.strokeStyle='#fff';
      [square,stole,curtain,tote][v](p,'#fff');
      p.globalCompositeOperation='source-in';
      if(key!=='design'&&key!=='blue'){
        p.fillStyle='#482610';p.fillRect(0,0,300,300);
        c.globalAlpha=.6;c.drawImage(plate,.68,.65,300,300);c.globalAlpha=1;
      }
      p.fillStyle=fg[key];p.fillRect(0,0,300,300);c.drawImage(plate,0,0,300,300);
      thread(c,'#fff6d4cc');c.drawImage(texture(),0,0,300,300);
      const shade=c.createLinearGradient(0,0,300,12);
      [[0,'#fff6d31f'],[.23,'#fcffe403'],[.48,'#080c1a14'],[.495,'#00061731'],[.51,'#fff7ef1c'],[.6,'#fff0'],[1,'#08122b2b']].forEach(p=>shade.addColorStop(p[0],p[1]));
      c.fillStyle=shade;c.fillRect(0,0,300,300);
      if(v) {
        const span=v===1?44:v===2?33:113;
        for(let j=0;j<8;j++){
          const x=box[0]+j*span,y=v===2?0:6;
          const band=c.createLinearGradient(x,0,x+span,y);
          band.addColorStop(0,'#02102142');band.addColorStop(.24,'#08172900');band.addColorStop(.55,'#fffcee1f');band.addColorStop(1,'#02102142');
          c.fillStyle=band;c.fillRect(x-6,0,span+7,300);
        }
      }
      c.restore();if(v===3)leather(c);
      cache[key]=b;return b;
    }
    function sheet(c,base) {
      c.save(); c.shadowColor='#210f0bad'; c.shadowBlur=13; c.shadowOffsetY=5;
      c.drawImage(layer(base),0,0,300,300); c.restore();
    }
    function tool(c,y,dir) {
      c.save(); c.translate(150,y); c.scale(1,dir);
      c.fillStyle='#2e140b44'; c.fillRect(-157,-13,316,34);
      const metal=c.createLinearGradient(0,-4,0,13);
      metal.addColorStop(0,'#4d4941');metal.addColorStop(.68,'#e1d4ac');metal.addColorStop(1,'#67553c');
      c.fillStyle=metal;c.fillRect(-150,-4,300,15);
      const wood=c.createLinearGradient(0,-21,0,5);
      [[0,'#652c0b'],[.12,'#d89d50'],[.28,'#a46025'],[.76,'#69300e'],[1,'#371807']].forEach(p=>wood.addColorStop(p[0],p[1]));
      c.fillStyle=wood; c.fillRect(-158,-21,316,26);
      for(let i=0;i<6;i++){c.fillStyle='#3e140f38'; c.fillRect(-158,-17+i*3,316,.7);}
      for(let i=-1;i<2;i+=2) {
        c.fillStyle=metal;c.fillRect(i*135-7,-21,14,26);
        c.fillStyle='#e7c072';dot(c,i*135,-9,3.4);c.fillStyle='#3f260e';dot(c,i*135,-9,1.5);
      }
      c.fillStyle='#ffedbf';c.strokeStyle='#ffedbf';c.lineWidth=2.5;
      for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(-8,-15+6*j);c.lineTo(0,-10+6*j);c.lineTo(8,-15+6*j);c.stroke();
      }
      c.restore();
    }
    function layout(w,h) {
      const setup=state.step===0;
      const band=setup?min(80,max(52,h*.19)):0;
      const d=min(w*.85,(h-band)*(setup ? .95 : .84));
      return {d,band,x:(w-d)/2,y:(h-band-d)/2,bar:h-band/2,span:min(w*.265,95)};
    }
    function track(c,l) {
      c.save();c.lineJoin='round';c.lineCap='round';
      if(count>1) {
        c.strokeStyle='#ffebacc9';c.setLineDash([5,4]);c.lineWidth=1.4;c.strokeRect(l.x,l.y,l.w,l.h);c.setLineDash([]);
      }
      const pos=l.dir===1?l.fraction:1-l.fraction;
      if(horizontal){c.translate(l.x+pos*l.w,l.y+l.h/2);c.rotate(-tau/4);}
      else c.translate(l.x+l.w/2,l.y+pos*l.h);
      const wide=horizontal?l.h:l.w;
      c.save();c.scale(wide/300,min(1,wide/112));c.translate(-150,0);tool(c,0,l.dir);c.restore();
      if(l.fraction<.78&&count>1) {
        c.scale(1,l.dir);c.fillStyle='#392110dc';dot(c,0,32,14);
        c.strokeStyle='#ffe7ae';segment(c,0,24,0,39,2.45);
        c.beginPath();c.moveTo(-6,33);c.lineTo(0,39);c.lineTo(6,33);c.stroke();
      }
      c.restore();
    }
    function draw(c,w,h,ms){
      sync();
      const L=layout(w,h), i=state.step;
      let dip=1,a=state.amount;
      if(motion) {
        if(motion.begin===null)motion.begin=ms;
        const p=clamp((ms-motion.begin)/motion.duration);
        if(motion.dip)dip=p;
        else a=motion.from+(count-motion.from)*p;
        if(p>=1)motion=null;
      }
      c.save();c.translate(L.x,L.y);c.scale(L.d/300,L.d/300);
      if(!i) {
        sheet(c,'design');
        c.restore();
        for(let j=0;j<3;j++) {
          const x=w/2+(j-1)*L.span,r=L.band*.408,selected=sample[j]===state.motif&&!state.custom;
          c.save();c.shadowColor='#30140ca8';c.shadowBlur=6;c.shadowOffsetY=3;
          c.fillStyle=selected?'#fcd37e':'#dbc395';dot(c,x,L.bar,r);c.restore();
          c.fillStyle=selected?'#124572':'#fff3d3';dot(c,x,L.bar,r-3);
          motif(c,sample[j],x,L.bar,(r-5)/38,selected?'#fff0d5':'#21496b');
        }
        return false;
      }
      const after=i===1?'paste':'blue';
      if(a>=count)sheet(c,after);
      else if(dip<1) {
        sheet(c,'paste');
        const top=318*(1-dip)-9;
        c.save();c.beginPath();c.moveTo(0,300);
        for(let x=0;x<=300;x+=3)c.lineTo(x,top+sin(x*.054+dip*12)*4+cos(x*.13)*1.4);
        c.lineTo(300,300);c.clip(); c.drawImage(layer('wet'),0,0,300,300);
        shape(c);c.clip();c.fillStyle='#0480a462';c.fillRect(0,top-6,300,14);c.restore();
      } else {
        sheet(c,i===1?'wood':'wet');
        c.save();c.beginPath();
        for(let j=0;j<a;j++){
          const l=lane(j),q=clamp(a-j),u=l.dir===1?0:1-q;
          if(horizontal)c.rect(l.x+u*l.w,l.y,q*l.w,l.h);
          else c.rect(l.x,l.y+u*l.h,l.w,q*l.h);
        }
        c.clip();c.drawImage(layer(after),0,0,300,300);c.restore();
        track(c,lane(a));
      }
      c.restore();
      return !!motion;
    }
    function art(c,w,h){
      sync();
      const d=min(w,h)*.97;
      c.drawImage(layer('blue'),(w-d)/2,(h-d)/2,d,d);
    }
    function choose(x,y,w,L) {
      const u=(x-L.x)*300/L.d,r=(y-L.y)*300/L.d;
      const inCloth=u>=box[0]&&u<=box[0]+box[2]&&r>=box[1]&&r<=box[1]+box[3];
      let which=-1;
      if(Math.abs(y-L.bar)<=max(L.band/2,24)&&Math.abs(x-w/2)<1.5*L.span)which=1+Math.round((x-w/2)/L.span);
      else if(inCloth&&Math.hypot(u-150,r-[150,150,141,193][v])<[72,51,61,60][v])which=(sample.indexOf(state.motif)+1)%3;
      else if(!inCloth)return;
      remember(state);
      if(which!==-1){
        if(state.custom&&typeof ui.clearPattern==='function')history[history.length-1].plan=ui.clearPattern();
        seen=readPattern();state.custom=null;state.motif=sample[which];state.selected=true;
      }else{
        state.corner=(state.corner+1)%5;state.accent=true;
      }
      cache={};ui.sound('stamp');ui.pulse();
    }
    function pointer(type,x,y,w,h){
      const L=layout(w,h);
      if(type==='down'){
        sync();motion=null;
        if(state.step&&state.amount>=count)return;
        const l=lane(state.amount);
        const across=horizontal?(y-L.y)*300/L.d-l.y:(x-L.x)*300/L.d-l.x;
        const breadth=horizontal?l.h:l.w;
        if(state.step&&count>1&&(across< -5||across>breadth+5)){
          ui.toast(instruction());return;
        }
        drag={start:copy(state),x,y,l,lastPulse:state.amount,path:0,px:x,py:y,
          offset:Math.abs(across/breadth-.5)};
        return;
      }
      if(!drag)return;
      if(type==='cancel'){state=drag.start;drag=null;ui.redraw();return;}
      if(state.step){
        const l=drag.l,length=L.d/300*(horizontal?l.w:l.h);
        const delta=(horizontal?x-drag.x:y-drag.y)*l.dir;
        drag.path+=Math.hypot(x-drag.px,y-drag.py);
        drag.px=x;drag.py=y;
        const q=l.fraction+max(0,delta)/(length*.94);
        state.amount=max(state.amount,l.n+(q>.97?1:q));
        if(state.amount>drag.lastPulse+.16){
          drag.lastPulse=state.amount;ui.sound('rub');
        }
        ui.redraw();
      }
      if(type!=='up')return;
      const before=drag.start;
      if(!state.step)choose(x,y,w,L);
      else {
        const tap=drag.path<6;
        if(tap)state.amount=min(drag.l.n+1,before.amount+.25);
        const add=state.amount-before.amount;
        if(add>0){
          const along=(horizontal?x-drag.x:y-drag.y)*drag.l.dir;
          const straight=clamp(along/max(drag.path,1));
          const centre=clamp(1-max(0,drag.offset-.24));
          const ratio=tap ? .25:clamp(.52+.36*min(1,straight*1.015)+.12*centre);
          remember(before);
          state[state.step===1?'paste':'reveal']+=ratio*add/count;
          if(state.amount%1===0){ui.pulse();ui.sound(state.amount===count?'chime':'tap');}
        } else ui.toast(instruction());
      }
      drag=null;ui.change();
    }
    function next(){
      sync();drag=null;motion=null;
      if(state.step===2&&state.amount===count){ui.finish();return;}
      remember(state);
      if(!state.step){
        const manual=marks()[0];
        state.design=manual+.25*(1-manual);
        state.step=1;ui.sound('fold');
      } else if(state.amount<count){
        motion={begin:null,from:state.amount,duration:450+130*count};
        state[state.step===1?'paste':'reveal']+=.25*(count-state.amount)/count;
        state.amount=count;ui.sound('rub');ui.pulse();
      } else {
        state.step=2;state.amount=0;motion={begin:null,dip:true,duration:1050};ui.sound('fold');
      }
      ui.change();
    }
    function undo(){
      sync();
      if(!history.length)return;
      const s=history.pop();if(s.corner!==state.corner||s.motif!==state.motif||s.custom!==state.custom)cache={};
      if('plan' in s&&ui.restorePattern){
        ui.restorePattern(s.plan);seen=readPattern();delete s.plan;
      }
      state=s;drag=motion=null;ui.sound('tap');ui.change();
    }
    function stop(){drag=motion=null;cache={};history=[];}
    return {view,draw,pointer,next,undo,stop,art,marks,patternChanged};
  };
  window.Crafts.dye.items=items;
})();

