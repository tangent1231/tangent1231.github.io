/* The weave, cutting guide and finished artwork share the same coordinates. */
(function () {
  'use strict';
  window.Crafts = window.Crafts || {};
  const items = [
    {id:'mat', name:['竹影茶墊','竹影茶垫','Tea mat'], stars:1,
      desc:['八根直篾挑一壓一，編出方墊。','八根直篾挑一压一，编出方垫。','Weave eight strips into a square mat.']},
    {id:'moon', name:['月輪竹墊','月轮竹垫','Moon mat'], stars:2,
      desc:['兩根一組交錯挑編，裁成滿月。','两根一组交错挑编，裁成满月。','Weave in pairs and cut out a full moon.']},
    {id:'blossom', name:['海棠花墊','海棠花垫','Blossom mat'], stars:3,
      desc:['逐行錯開一根，剪出斜紋花瓣。','逐行错开一根，剪出斜纹花瓣。','Shift one strip per row for diagonal petals.']},
    {id:'chevron', name:['山紋菱墊','山纹菱垫','Mountain mat'], stars:4,
      desc:['折返挑編山形紋，沿菱形收邊。','折返挑编山形纹，沿菱形收边。','Reverse the twill and trim a diamond.']}
  ];
  window.Crafts.bamboo = function (ui) {
    const t = window.Lang.t, variant = items[ui.variant] ? +ui.variant : 0;
    const N = 8 + variant * 2, pitch = 304 / N, at = i => (i+.5) * pitch - 152;
    const bit = i => 1 << i, all = bit(N) - 1;
    const count = n => n.toString(2).split('1').length - 1;
    const min = Math.min, max = Math.max, abs = Math.abs, PI = Math.PI;
    const TAU = PI * 2, segments = 24, trimmed = bit(segments) - 1;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let savedMask = null;
    const pattern = () => (ui.pattern && ui.pattern()) || savedMask;
    const contours = [];
    const shapeNames = () => t(['方形','圓形','花形','菱形'], ['方形','圆形','花形','菱形'],
      ['Square','Round','Flower','Diamond']);
    const methods = [
      ['挑一壓一','挑一压一','Plain weave'], ['雙篾方格','双篾方格','Basket weave'],
      ['斜紋','斜纹','Twill'], ['折返斜紋','折返斜纹','Chevron twill']
    ];
    const methodsHelp = [
      ['一根挑起，一根壓下，下一行對調。','一根挑起，一根压下，下一行对调。','Lift alternate strips. Switch on each row.'],
      ['把相鄰兩根當成一組。每編兩行，挑起和壓下的組別對調。','把相邻两根当成一组。每编两行，挑起和压下的组别对调。','Lift pairs of strips. Weave two rows before switching pairs.'],
      ['挑兩根、壓兩根，下一行往右移一根，讓紋路斜著走。','挑两根、压两根，下一行往右移一根，让纹路斜着走。','Lift two, leave two down. Shift one place right on each row for a diagonal line.'],
      ['挑兩根、壓兩根，每行移一根。移三次就換方向，編出連綿山紋。','挑两根、压两根，每行移一根。移三次就换方向，编出连绵山纹。','Lift two and leave two down. Shift one place each row. Reverse every three shifts for a zigzag.']
    ];
    const rows = [], digits = [];
    let pickCount = 0;
    for (let r=0; r<N; r++) {
      const shift = variant === 3 ? 3 - abs(r % 6 - 3) : r;
      let mask = 0;
      const labels = [];
      for (let i=0; i<N; i++) {
        const lift = !variant ? (i+r)%2 === 0 :
          variant === 1 ? ((i>>1)+(r>>1))%2 === 0 : (i-shift+N*4)%4 < 2;
        if (lift) { mask |= bit(i); labels.push(i+1); pickCount++; }
      }
      rows.push(mask); digits.push(labels.join(' '));
    }
    const wanted = r => rows[r] || 0;
    let state = {step:0, laid:0, row:0, up:0, bound:0, shape:variant, cut:0,
      placed:0, picked:0, passed:0, traced:0, tied:0, missed:0};
    let gesture = null, motion = null, scraps = null, history = [];
    let woven = null, clipped = null, ring = null, lastMask = null;
    const snapshot = () => Object.assign({}, state);
    const ready = () => state.up === wanted(state.row);
    const auto = () => state.row >= 2 && !state.up;
    const isCut = () => !!pattern() || state.cut === trimmed;
    const bound = () => isCut() && state.bound === 15;
    function marks() {
      const s=state;
      // Each automated operation earns one quarter of that operation's credit.
      const work = (complete, hand, total) => (.25 * complete + .75 * hand) / total;
      let lifted = count(s.up);
      for (let i=0; i<s.row; i++) lifted += count(rows[i]);
      const accuracy = 1 - min(.3, s.missed / pickCount);
      const weaving = (.7 * work(lifted,s.picked,pickCount) + .3 * work(s.row,s.passed,N)) * accuracy;
      const cut = pattern() ? 1 : work(count(s.cut),s.traced,segments);
      return [work(count(s.laid),s.placed,N), weaving,
        s.step === 2 ? .6 * cut + .4 * work(count(s.bound),s.tied,4) : 0];
    }
    function view() {
      const s=state, setup=!s.step, end=s.step===2, laid=s.laid===all;
      const name=t.apply(null,items[variant].name);
      const cut=end && isCut(), done=end && bound();
      const shape=pattern() ? t('手繪','手绘','Custom') : shapeNames()[s.shape];
      return {
        title:t('竹編坊','竹编坊','Bamboo Weaving'),
        subtitle:t.apply(null,methods[variant])+' · '+name,
        steps:t(['排篾','挑編','裁邊','入景'],['排篾','挑编','裁边','入景'],['Lay','Weave','Trim','Frame']),
        step:s.step,
        badge:setup ? count(s.laid)+' / '+N : end ? (cut ? count(s.bound)+' / 4' :
          shape+' · '+Math.floor(count(s.cut)*100/segments)+'%') :
          t('第 '+(s.row+1)+' 行','第 '+(s.row+1)+' 行','Row '+(s.row+1)+' / '+N),
        headline:setup ? (laid ? t('直篾排好了','直篾排好了','The warp is ready') :
          t('排齊 '+N+' 根直篾','排齐 '+N+' 根直篾','Lay '+N+' warp strips')) :
          end ? (done ? t('收邊完成','收边完成','Your mat is ready') :
          cut ? t('用藤條包邊','用藤条包边','Bind the rim') :
          t('選形，沿線剪裁','选形，沿线剪裁','Choose a shape and trim')) :
          ready() ? t('穿入一根橫篾','穿入一根横篾','Slide in the weft') :
          t('挑起 ','挑起 ','Lift ')+digits[s.row],
        tip:setup ? (laid ? t('直的是經篾，橫的是緯篾。','直的是经篾，横的是纬篾。','The warp runs down. The weft runs across.') :
          t('沿圓點橫掃，讓直篾並排。','沿圆点横扫，让直篾并排。','Swipe across the dots to lay the strips.')) :
          end ? (done ? t('找一片斑駁的竹影，拍下作品。','找一片斑驳的竹影，拍下作品。','Frame your mat in dappled sunlight.') :
            cut ? t('沿外圈滑動，依次繫緊四處紅點。','沿外圈滑动，依次系紧四处红点。','Trace the rim or tap the four dots to bind it.') :
            t('點選形狀，沿虛線繞一圈，可分段剪。','点选形状，沿虚线绕一圈，可分段剪。','Choose a shape and trace the dashes in sections.')) :
          ready() ? t('沿亮線向右滑，從挑起的直篾下穿過。','沿亮线向右滑，从挑起的直篾下穿过。','Swipe right to pass under the lifted strips.') :
          t('從左數，點亮要挑起的直篾。','从左数，点亮要挑起的直篾。','Count from the left. Tap the numbered strips.'),
        help:t('找一張竹椅，沿一根篾看看它怎樣上下穿梭。','找一张竹椅，沿一根篾看看它怎样上下穿梭。','Follow a strip on a bamboo chair. Where does it go over and under? ')+
          t.apply(null,methodsHelp[variant])+t('編兩行後可按鈕續編。裁邊時先選形，沿線剪掉餘料，再點四處紅點包邊。親手製作得分更高。',
            '编两行后可按钮续编。裁边时先选形，沿线剪掉余料，再点四处红点包边。亲手制作得分更高。',
            ' After two rows, you can fill the rest. Pick a shape, trace the outline and bind at the four dots. Manual work earns more points.'),
        button:setup ? (laid ? t('開始挑編','开始挑编','Start weaving') : t('排好直篾','排好直篾','Lay all strips')) :
          end ? (done ? t('帶去入景','带去入景','Frame my mat') : cut ?
            t('幫我包邊','帮我包边','Bind for me') : t('幫我剪裁','帮我剪裁','Trim for me')) :
          ready() ? t('穿入橫篾','穿入横篾','Slide in weft') :
          auto() ? t('編完餘下各行','编完余下各行','Fill remaining rows') :
          t('幫我挑篾','帮我挑篾','Lift for me'),
        enabled:true, canUndo:history.length>0
      };
    }

    function thread(bulk,start) {
      const row=state.row;
      state.row=bulk ? N : row+1;
      state.up=0;
      if (state.row===N) state.step=2;
      motion = reduced ? null : {row,from:start||0,time:null,duration:bulk?(N-row)*105:285};
    }
    function changed(prev) {
      history.push(prev);
      if (history.length>256) history.shift();
      if (prev.cut!==trimmed && state.cut===trimmed) scraps=reduced ? null : {time:null};
      ui.sound((prev.bound!==15 && state.bound===15) || (state.row===N && prev.row<N) ?
        'chime' : state.step===2 ? 'fold' : 'rub');
      ui.pulse();
      ui.change();
    }
    function next() {
      if (gesture) return;
      const prev=snapshot();
      motion=scraps=null;
      if (state.step===0) {
        if (state.laid===all) state.step=1;
        else state.laid=all;
      } else if (state.step===1) {
        if (ready()||auto()) thread(auto(),0);
        else state.up=wanted(state.row);
      } else if (!isCut()) state.cut=trimmed;
      else if (state.bound<15) state.bound=15;
      else return ui.finish();
      changed(prev);
    }
    function undo() {
      if (gesture || !history.length) return;
      motion=scraps=null;
      state=history.pop();
      if ('restoreMask' in state) {
        if (ui.clearPattern) ui.clearPattern();
        savedMask=state.restoreMask;
        if (ui.restorePattern && state.restoreDrawing) ui.restorePattern(state.restoreDrawing);
        delete state.restoreMask;
        delete state.restoreDrawing;
        ring=clipped=lastMask=null;
      }
      ui.sound('tap'); ui.change();
    }
    function stop() {
      if (gesture) state=gesture.prev;
      gesture=motion=scraps=null;
    }

    // Keep the four shape choices outside the paper, including on short screens.
    function layout(w,h,tools) {
      if (!tools) return {x:w/2,y:h/2,k:min(w/410,h/386)};
      const side=w>h*1.25, along=side?h:w, extent=min(352,along-8), cell=extent/4;
      const band=side?min(74,w*.21):min(54,h*.19);
      return {side,cell,band,first:(along-extent)/2,x:side?(w-band)/2:w/2,
        y:side?h/2:(h-band)/2,k:min((w-(side?band:0))/358,(h-(side?0:band))/358)};
    }
    function overButton(x,y,w,h,l) {
      if (!l.cell || (l.side ? x<w-l.band : y<h-l.band)) return -1;
      const i=Math.floor(((l.side ? y : x)-l.first)/l.cell);
      return i>=0&&i<4 ? i : -1;
    }

    function pick(x,y,initial) {
      const g=gesture,s=state;
      if (g.slide) {
        g.progress=max(0,min(1,(x-g.x)/290));
        return;
      }
      const i=max(0,min(N-1,Math.floor((x+152)/pitch)));
      if (!s.step) {
        if (abs(y)>181 || abs(x)>177 || s.laid&bit(i)) return;
        s.laid|=bit(i); s.placed++;
      } else if (s.step===1) {
        if (abs(x)>174 || abs(y)>185) return;
        if (!(wanted(s.row)&bit(i))) {
          if (initial) {
            s.missed++; g.dirty=true;
            ui.toast(t('這根壓下，試試有標號的直篾','这根压下，试试有标号的直篾','Leave this one down. Try a numbered strip.'));
          }
          return;
        }
        if (s.up&bit(i)) return;
        s.up|=bit(i);
        // A broad sweep catches every highlighted strip, but skips the counting exercise.
        s.picked+=initial||abs(g.x-x)<pitch ? 1 : .8;
      } else {
        const p=boundary();
        if (g.bind) {
          for (let j=0;j<4;j++) {
            const a=p[j*48];
            if (!(s.bound&bit(j)) && Math.hypot(x-a.x,y-a.y)<39) {
              s.bound|=bit(j); s.tied++; g.dirty=true;
            }
          }
          return;
        }
        if (s.cut===trimmed) return;
        let best=1e5,index=0;
        for (let j=0;j<p.length;j++) {
          const dx=p[j].x-x,dy=p[j].y-y,d=dx*dx+dy*dy;
          if (d<best) {best=d;index=j;}
        }
        if (best>32*32) return;
        g.cursor=index;
        const portion=bit(index>>3);
        if (s.cut&portion) return;
        s.cut|=portion;
        s.traced+=min(1,1.3-Math.sqrt(best)/50);
      }
      if (!g.dirty) ui.sound('tap');
      g.dirty=true;
    }
    function pointer(type,x,y,w,h) {
      const l=layout(w,h,state.step===2);
      const choice=overButton(x,y,w,h,l);
      x=(x-l.x)/l.k; y=(y-l.y)/l.k;
      if (type==='down') {
        motion=scraps=null;
        gesture={prev:snapshot(),x,last:x,ly:y,dirty:false,slide:state.step===1&&ready(),
          progress:0,choice,bind:state.step===2&&isCut()};
        if (choice<0) pick(x,y,true);
        ui.redraw(); return;
      }
      const g=gesture;
      if (!g) return;
      if (type==='cancel') {stop();ui.redraw();return;}
      if (g.choice>=0) {
        if (type!=='up') return;
        gesture=null;
        if (choice===g.choice && (choice!==state.shape || pattern())) {
          if (pattern()) {
            g.prev.restoreMask=pattern();
            if (ui.clearPattern) g.prev.restoreDrawing=ui.clearPattern();
            savedMask=null;
          }
          state.shape=choice;
          state.cut=state.bound=state.traced=state.tied=0;
          changed(g.prev);
        }
        return;
      }
      const span=Math.ceil(max(abs(x-g.last),abs(y-g.ly))/8);
      for (let i=1;i<=span;i++) pick(g.last+(x-g.last)*i/span,g.ly+(y-g.ly)*i/span,false);
      g.last=x; g.ly=y;
      ui.redraw();
      if (type!=='up') return;
      gesture=null;
      if (g.slide && g.progress>.26) {
        state.passed+=min(1,g.progress*1.4);
        thread(false,g.progress); g.dirty=true;
      }
      if (g.dirty) changed(g.prev);
    }
    // Each split has pale fibres on the face and a bevel on both cut edges.
    const bamboo = [
      ['#75411f','#e0a95d','#ffda88','#d59947','#935524'],
      ['#8a552c','#efc589','#ffe5a9','#e7b869','#995f2c'],
      ['#293e2f','#64815a','#9faf72','#628059','#334831'],
      ['#492411','#914425','#d77b3e','#974229','#5a2a19']
    ];
    function stripe(c, index, shade, across) {
      c.save();
      if (across) c.rotate(-PI / 2);
      c.translate(across ? -at(index) : at(index), 0);
      c.scale(pitch/38,1);
      const palette = bamboo[shade], gr = c.createLinearGradient(-18, 0, 18, 0);
      [0, .055, .21, .9, 1].forEach((v, j) => gr.addColorStop(v, palette[j]));
      c.fillStyle = gr;
      c.fillRect(-18, -166, 36, 332);
      let seed = 59 + index * 941 + (across ? 303 : 0);
      function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
      for (let j = 0; j < 33; j++) {
        c.fillStyle = j % 2 ? 'rgba(255,250,204,.27)' : 'rgba(58,25,8,.15)';
        const start = random() * 332 - 166;
        c.fillRect(random() * 33 - 16.5, start, .28 + random() * .86, min(166 - start, 20 + random() * 184));
      }
      c.restore();
    }
    function guide(c, x, y, label, hit, small) {
      c.save();
      c.translate(x, y);
      c.fillStyle = hit ? '#294733' : '#a2341b';
      c.strokeStyle = '#ffebbb';
      c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, small ? 10 : 15.7, 0, 2 * PI); c.fill(); c.stroke();
      c.fillStyle = '#fff8d8';
      if (hit) {
        c.lineWidth = 3; c.beginPath(); c.moveTo(-7, 0); c.lineTo(-2, 5); c.lineTo(7, -6); c.stroke();
      } else if (label) {
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 20px sans-serif'; c.fillText(label, 0, 1);
      } else { c.beginPath(); c.arc(0, 0, 3.5, 0, 2 * PI); c.fill(); }
      c.restore();
    }
    function paint(c, s, progress, final) {
      const half = pitch/2;
      const shade = (i, across) => {
        if (variant===1) return ((i>>1)%2) ? (across?2:0) : (across?1:2);
        if (variant===2) return across ? (i%4===2 ? 0 : 3) : 1;
        if (variant===3) return across ? (i%6===3 ? 3 : 2) : (i%5===0 ? 1 : 0);
        return i === 0 || i === N-1 ? 2 : i === 1 || i === N-2 ? 0 : across ? 0 : 1;
      };
      const sliding = !final && gesture && gesture.slide;
      if (!final) {
        c.save();
        c.shadowColor = 'rgba(37,14,1,.55)'; c.shadowBlur = 13; c.shadowOffsetY = 6;
        c.fillStyle = 'rgba(40,16,4,.24)';
        c.fillRect(-151, -161, 302, 322);
        c.restore();
      }
      for (let i = 0; i < N; i++) {
        if (s.laid & bit(i)) {
          c.fillStyle = 'rgba(61,25,6,.34)';
          c.fillRect(at(i) - half + 2, -163, pitch - 1, 332);
          stripe(c, i, shade(i, false), false);
        } else {
          c.fillStyle = 'rgba(252,214,147,.15)';
          c.fillRect(at(i)-half+1.5, -166, pitch-3, 332);
          c.setLineDash([8, 7]); c.strokeStyle = '#ffdc94'; c.lineWidth = 1.5;
          c.strokeRect(at(i)-half+1.5, -166, pitch-3, 332); c.setLineDash([]);
        }
      }
      // A strip floating across two neighbours only bends at the ends.
      function fades(across) {
        return [0,1,2,3].map(ends=>{
          const g=across ? c.createLinearGradient(-half-1,0,half+1,0) :
            c.createLinearGradient(0,-half-1,0,half+1);
          g.addColorStop(0,ends&1?'rgba(44,14,1,.45)':'rgba(255,248,177,.12)');
          if (ends&1) g.addColorStop(.28,'rgba(60,32,8,.04)');
          g.addColorStop(.5,'rgba(255,248,177,.12)');
          if (ends&2) g.addColorStop(.78,'rgba(68,34,0,.03)');
          g.addColorStop(1,ends&2?'rgba(56,20,2,.41)':'rgba(255,248,177,.12)');
          return g;
        });
      }
      const xFade=fades(true), yFade=fades(false);
      for (let j = 0; j < progress; j++) {
        const y = at(j);
        c.save();
        c.beginPath(); c.rect(-166, y - half - 1, 332 * min(1, progress - j), pitch + 2); c.clip();
        c.save(); c.beginPath();
        c.rect(-166,y-half-1,15,pitch+2); c.rect(151,y-half-1,15,pitch+2);
        for (let i = 0; i < N; i++) {
          if (!(wanted(j) & bit(i))) c.rect(at(i) - half-1, y - half-1, pitch+2, pitch+2);
        }
        c.clip();
        c.fillStyle = 'rgba(36,20,5,.42)'; c.fillRect(-166, y-half+1, 332, pitch);
        stripe(c, j, shade(j, true), true);
        c.restore();
        for (let i = 0; i < N; i++) {
          const above = wanted(j) & bit(i);
          c.save(); c.translate(at(i), y);
          const before=above ? !(wanted(j-1)&bit(i)) : !i || !!(wanted(j)&bit(i-1));
          const after=above ? !(wanted(j+1)&bit(i)) : i===N-1 || !!(wanted(j)&bit(i+1));
          c.fillStyle = (above ? yFade : xFade)[+before + 2*after];
          if (above) c.fillRect(1-half, -half-1, pitch-2, pitch+2);
          else c.fillRect(-half-1, 1-half, pitch+2, pitch-2);
          c.restore();
        }
        c.restore();
      }
      if (s.step === 0 && s.laid !== all) {
        for (let i = 0; i < N; i++) if (!(s.laid & bit(i))) guide(c, at(i), 0, '', false, true);
      }
      if (s.step === 1 && !motion) {
        const y = at(s.row);
        if (!ready()) {
          c.fillStyle = 'rgba(75,25,0,.21)'; c.fillRect(-154, y - 18, 308, 36);
          for (let i = 0; i < N; i++) {
            if (!(wanted(s.row) & bit(i))) continue;
            const up = s.up & bit(i);
            if (up) {
              c.fillStyle = 'rgba(255,249,188,.45)'; c.fillRect(at(i)-half+2, y-half, pitch-4, pitch+9);
              c.fillStyle = 'rgba(72,27,11,.44)'; c.fillRect(at(i)-half+2, y+half+9, pitch-4, 6);
            }
            const offset=N>8?(i%2?12:-12):0;
            c.save(); c.translate(at(i),y+offset);
            const z=min(1,Math.hypot(pitch,offset*2)/34);
            c.scale(z,z); guide(c,0,0,String(i+1),up,false); c.restore();
          }
        } else {
          const start = -166 + (sliding ? gesture.progress * 332 : 0);
          if (start < 135) {
            c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
            c.strokeStyle = '#76341d'; c.lineWidth = 7;
            c.beginPath(); c.moveTo(start, y); c.lineTo(169,y); c.lineTo(154,y-13);
            c.moveTo(169,y); c.lineTo(154,y+13); c.stroke();
            c.strokeStyle = '#fff3c5'; c.lineWidth = 3; c.stroke();
            guide(c, start, y, '', false, false); c.restore();
          }
        }
      }
    }

    function surface(side) {
      const a=document.createElement('canvas');
      a.width=a.height=side;
      return a;
    }
    function blankMat(c,w,h) {
      c.save();
      c.translate(w/2,h/2);
      c.scale(w/304,h/304);
      c.beginPath(); c.rect(-152,-152,304,304); c.clip();
      c.fillStyle='#674225'; c.fillRect(-152,-152,304,304);
      paint(c,{laid:all,step:2},N,true);
      c.restore();
    }
    function cloth() {
      if (!woven) {
        woven=surface(1080);
        blankMat(woven.getContext('2d'),1080,1080);
      }
      return woven;
    }
    function preset(shape) {
      if (contours[shape]) return contours[shape];
      const p=[];
      for (let i=0;i<576;i++) {
        const a=i*TAU/576, x=Math.sin(a), y=-Math.cos(a);
        const radius=shape===0 ? 144/Math.pow(Math.pow(x,24)+Math.pow(y,24),1/24) :
          shape===1 ? 148 : shape===2 ? 128+21*Math.cos(5*a) : 149/(abs(x)+abs(y));
        p.push({x:x*radius,y:y*radius});
      }
      contours[shape]=p;
      return p;
    }
    // Extract a coarse outer boundary only to guide the binding. The original
    // alpha layer itself, at full resolution, is used to cut the final image.
    function customOutline(mask) {
      const n=180, stride=n+1, c=surface(n).getContext('2d');
      c.drawImage(mask,0,0,n,n);
      const pixels=c.getImageData(0,0,n,n).data;
      const inside=(x,y)=>x>=0 && y>=0 && x<n && y<n && pixels[(x+y*n)*4+3]>=100;
      const edges=new Map();
      for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
        if (!inside(x,y)) continue;
        const k=x+y*stride;
        if (!inside(x,y-1)) edges.set(k,k+1);
        if (!inside(x+1,y)) edges.set(k+1,k+1+stride);
        if (!inside(x,y+1)) edges.set(k+1+stride,k+stride);
        if (!inside(x-1,y)) edges.set(k+stride,k);
      }
      let best=[];
      while (edges.size) {
        const pts=[];
        let i=edges.keys().next().value;
        while (edges.has(i)) {
          pts.push({x:(i%stride)*304/n-152,y:Math.floor(i/stride)*304/n-152});
          const next=edges.get(i); edges.delete(i); i=next;
        }
        if (pts.length>best.length) best=pts;
      }
      if (best.length<6) return preset(0);
      return best.map((p,i)=>{
        const a=best[(i+best.length-2)%best.length], b=best[(i+2)%best.length];
        return {x:(a.x+2*p.x+b.x)/4,y:(a.y+2*p.y+b.y)/4};
      });
    }
    // Equal arc lengths keep the four binding points evenly spaced.
    function boundary() {
      const mask=pattern();
      if (ring && lastMask===mask && ring.shape===state.shape) return ring.points;
      const p=mask ? customOutline(mask) : preset(state.shape);
      const length=[0], points=[];
      for (let j=0;j<p.length;j++) {
        const a=p[j],b=p[(j+1)%p.length];
        length.push(length[j]+Math.hypot(a.x-b.x,a.y-b.y));
      }
      let j=0;
      for(let i=0;i<192;i++) {
        const target=length[p.length]*i/192;
        while(length[j+1]<target) j++;
        const a=p[j],b=p[(j+1)%p.length],v=(target-length[j])/max(.0001,length[j+1]-length[j]);
        points.push({x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v});
      }
      lastMask=mask; clipped=null; ring={points,shape:state.shape};
      return points;
    }
    function path(c,p,start,amount) {
      for (let j=0;j<=amount;j++) {
        const a=p[(start+j+p.length)%p.length];
        if (!j) c.moveTo(a.x,a.y);
        else c.lineTo(a.x,a.y);
      }
    }
    function edge(c,p,boundMask) {
      c.save(); c.lineJoin='round'; c.lineCap='round';
      for (let q=0;q<4;q++) if (boundMask&bit(q)) {
        const first=q*48-24;
        c.beginPath(); path(c,p,first,48);
        const widths=[33,29,26,23,18,10,6,3];
        const tones=['#512c15','#f4ce7b','#804620','#b97836','#eeb965','#9f5e27','#573016','#efc275'];
        widths.forEach((n,j)=>{c.lineWidth=n;c.strokeStyle=tones[j];c.stroke();});
        // Diagonal rattan stitches wrap across the rim, secured with red thread.
        for (let j=0;j<48;j++) {
          const k=(first+j+192)%192;
          const a=p[k],b=p[(k+1)%192],d=p[(k+191)%192];
          const dx=b.x-d.x,dy=b.y-d.y,m=max(.001,Math.hypot(dx,dy));
          const tie=j>2&&j<7;
          c.beginPath(); c.moveTo(a.x,a.y);
          c.lineTo(a.x+(-dy*14+dx*3)/m,a.y+(dx*14+dy*3)/m);
          c.lineWidth=tie?4.8:1.65; c.strokeStyle=tie?'#7c2317':'#93602c'; c.stroke();
          c.lineWidth=tie?2:.7; c.strokeStyle=tie?'#ec7240':'#ffe6a0'; c.stroke();
        }
      }
      c.restore();
    }
    function result(boundMask) {
      const p=boundary();
      if (clipped && clipped.bound===boundMask) return clipped.image;
      const image=surface(1080), c=image.getContext('2d');
      c.save(); c.translate(540,540); c.scale(1080/304,1080/304);
      if (!lastMask) {c.beginPath();path(c,p,0,192);c.closePath();c.clip();}
      c.drawImage(cloth(),-152,-152,304,304);
      edge(c,p,boundMask); c.restore();
      if (lastMask) {
        c.globalCompositeOperation='destination-in';
        c.drawImage(lastMask,0,0,1080,1080);
      }
      clipped={bound:boundMask,image};
      return image;
    }
    function patternChanged(previous) {
      const before=snapshot();
      before.restoreMask=savedMask;before.restoreDrawing=previous;
      history.push(before);
      savedMask=ui.pattern && ui.pattern();
      ring=clipped=lastMask=scraps=null;
      // Recutting changes the perimeter. Preserve any binding already completed.
      state.cut=state.traced=0;
    }
    function tools(c,w,h,l) {
      const names=shapeNames();
      for (let i=0;i<4;i++) {
        const active=!pattern() && i===state.shape;
        const box=l.first+(i+.5)*l.cell, x=l.side ? w-l.band/2 : box, y=l.side ? box : h-l.band/2;
        const a=(l.side?l.band:l.cell)/2-3,b=(l.side?l.cell:l.band)/2-3;
        const r=min(9,b*.45);
        c.save(); c.translate(x,y);
        c.beginPath();
        c.moveTo(r-a,-b); c.arcTo(a,-b,a,b,r); c.arcTo(a,b,-a,b,r);
        c.arcTo(-a,b,-a,-b,r); c.arcTo(-a,-b,a,-b,r); c.closePath();
        c.fillStyle=active?'#fff0c9':'rgba(52,26,15,.91)'; c.fill();
        c.strokeStyle=active?'#a24a1d':'#c59863'; c.lineWidth=1.2; c.stroke();
        c.fillStyle=active?'#852812':'#fff3d7';
        c.save(); c.translate(0,-b*.34);
        const k=min(10,b*.48)/153;
        c.scale(k,k); c.beginPath();
        const outline=preset(i);
        for (let j=0;j<outline.length;j+=6) c.lineTo(outline[j].x,outline[j].y);
        c.closePath(); c.fill(); c.restore();
        c.font='600 '+min(13,b*.64)+'px sans-serif';
        c.textAlign='center'; c.textBaseline='middle'; c.fillText(names[i],0,b*.51,2*a-5);
        c.restore();
      }
    }
    function trimBoard(c,ms) {
      const p=boundary(), cut=isCut();
      if (cut && scraps && !lastMask) {
        if (scraps.time===null) scraps.time=ms;
        const f=min(1,(ms-scraps.time)/580);
        for (let i=0;i<4;i++) {
          c.save();
          c.globalAlpha=1-f;
          const dx=i%2?1:-1,dy=i>1?1:-1;
          c.translate(f*dx*54,f*dy*36+f*f*100); c.rotate(dx*f*.14);
          c.beginPath(); c.rect(dx<0?-152:0,dy<0?-152:0,152,152); c.clip();
          c.beginPath(); c.rect(-152,-152,304,304); path(c,p,0,192); c.closePath(); c.clip('evenodd');
          c.drawImage(cloth(),-152,-152,304,304);
          c.restore();
        }
        if (f>=1) scraps=null;
      }
      c.save();
      c.shadowColor='rgba(41,15,0,.56)'; c.shadowOffsetY=5;c.shadowBlur=9;
      c.drawImage(cut?result(state.bound):cloth(),-152,-152,304,304);
      c.restore();
      if (cut) {
        for(let i=0;i<4;i++) if (!(state.bound&bit(i))) {
          const a=p[i*48]; guide(c,a.x,a.y,'',false,false);
        }
        return;
      }
      c.beginPath(); c.rect(-152,-152,304,304); path(c,p,0,192); c.closePath();
      c.fillStyle='rgba(42,14,0,.5)'; c.fill('evenodd');
      c.strokeStyle='#5d2612';c.lineWidth=5;c.beginPath();path(c,p,0,192);c.stroke();
      c.setLineDash([7,5]);c.strokeStyle='#fff5cf';c.lineWidth=2.8;c.stroke();c.setLineDash([]);
      let remaining=-1;
      for(let i=0;i<segments;i++) {
        if (state.cut&bit(i)) {
          c.beginPath();path(c,p,i*8,8);
          c.strokeStyle='#711d0c'; c.lineWidth=6;c.stroke();
          c.strokeStyle='#fb9e61'; c.lineWidth=2;c.stroke();
        } else if (remaining<0) remaining=i;
      }
      const cursor=gesture && gesture.cursor!==undefined ? gesture.cursor : remaining*8;
      const a=p[cursor],b=p[(cursor+1)%192];
      if (gesture && gesture.cursor!==undefined && window.drawShears) {
        window.drawShears(c,a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x),90,(1+Math.sin(cursor*1.7))/2);
      } else guide(c,a.x,a.y,'',false,true);
    }
    function draw(c,w,h,ms) {
      const l=layout(w,h,state.step===2);
      let n=state.row;
      if (motion) {
        if (motion.time===null) motion.time=ms;
        const p=min(1,max(0,(ms-motion.time)/motion.duration));
        const from=motion.row+motion.from;
        n=from+(state.row-from)*p;
        if (p>=1) motion=null;
      } else if (gesture && gesture.slide) n+=gesture.progress;
      c.save(); c.translate(l.x,l.y); c.scale(l.k,l.k);
      if (state.step===2 && !motion) trimBoard(c,ms);
      else paint(c,state,n,false);
      c.restore();
      if (state.step===2) tools(c,w,h,l);
      return !!(motion || scraps);
    }
    function art(c,w,h) {
      c.drawImage(result(15),0,0,w,h);
    }
    return {view,draw,pointer,next,undo,stop,art,marks,blankMat,patternChanged};
  };
  window.Crafts.bamboo.items=items;
})();

