(function () {
  'use strict';
  // A single fold down the centre of an eight-point lotus. Local x runs
  // across a petal, r outwards. The exported paths are absolute and flat.
  const pitch = Math.PI / 4;
  function at(a, x, r) {
    const round = n => Math.round(n * 10) / 10;
    return round(r * Math.sin(a) + x * Math.cos(a)) + ' ' +
      round(150 - r * Math.cos(a) + x * Math.sin(a));
  }
  function place(angle, str) {
    return str.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, r) => at(angle, +x, +r));
  }
  let outline = 'M-2 22 L0 22';
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * pitch / 2;
    outline += place(a,' C-20,128 -21,138 -10,135 Q-4,136 0,141 Q4,136 10,135 C21,138 20,128 ') +
      at((i + 1) * pitch / 2, 0, 128);
  }
  outline += ' L-2 278';
  const cuts = [[],[],[],[],[],[]];
  cuts[0].push('M-2 145 L0 145 C6.7 145 6.7 155 0 155 L-2 155 Z');
  for (let i = 0; i < 4; i++) {
    const axis = i * pitch, a = axis + pitch / 2;
    // The half blossoms on each side of the fold open into whole blossoms.
    const add = (group, path) => cuts[group].push(place(a, path));
    const between = (group, path) => cuts[group].push(place(axis, path));
    add(0, 'M0,8 C-4,13 -12,27 0,37 C12,27 4,13 0,8 Z');
    // Double scroll on the head of a ruyi sceptre.
    add(1, 'M0,40 C-7,52 -22,56 -22,68 C-22,82 -3,82 -5,69 C-6,61 -15,63 -14,69 C-14,72 -9,71 -10,68 C-5,73 -16,79 -18,70 C-21,56 -1,53 0,66 C1,53 21,56 18,70 C16,79 5,73 10,68 C9,71 14,72 14,69 C15,63 6,61 5,69 C3,82 22,82 22,68 C22,56 7,52 0,40 Z');
    add(2,'M-10,83 Q0,80 0,76 Q0,80 10,83 L0,90 Z');
    if(i) {
      between(2,'M0,111 L-3,120 L0,125 L3,120 L0,111 Z');
      between(0,'M0,23 Q-1,31 -8,42 Q0,34 8,42 Q1,31 0,23 Z');
      between(2,'M0,42 C-11,51 -1,60 0,72 C1,60 11,51 0,42 Z');
    }
    // Blossom and paired tendrils.
    add(3,'M0,99 C-9,89 -17,101 -10,107 C-23,112 -13,124 -5,117 C-4,130 10,124 6,116 C19,123 22,107 10,107 C18,96 5,91 0,99 Z');
    for (let s=-1;s<=1;s+=2) {
      const half=(group,path)=>add(group,path.replace(/(-?[\d.]+),/g,(_,x)=>s*x+','));
      half(4,'M15,83 Q23,84 28,74 Q31,92 15,91 Q22,89 24,85 Q19,88 15,83 Z');
      half(3,'M17,97 C29,95 29,109 39,115 C29,113 22,111 21,102 Z');
      half(4,'M21,115 Q25,117 29,119 Q21,124 14,122 Z');
      half(5,'M12,129 Q19,124 27,125 Q34,118 39,122 Q35,128 29,128 Q26,129 25,133 Q22,127 12,129 Z');
      half(5,'M28,95 Q32,89 32,84 Q38,102 40,110 Q36,107 28,95 Z');
    }
  }
  cuts[0].push('M-2 127 L0 127 Q1 119 8 108 Q4 112 0 112 L-2 112 Z M-2 173 L0 173 Q1 181 8 192 Q4 188 0 188 L-2 188 Z');
  cuts[2].push('M-2 108 L0 108 C11 99 1 90 0 78 L-2 78 Z M-2 192 L0 192 C11 201 1 210 0 222 L-2 222 Z');
  cuts[2].push('M-2 39 L0 39 L3 30 L0 25 L-2 25 Z M-2 261 L0 261 L3 270 L0 275 L-2 275 Z');
  window.LatticeDesign = {
    outline: outline, holes: cuts.map(group => group.join(' ')),
    labels: [
      ['剪出花邊','剪出花边','Shape the border'],
      ['開八瓣蓮','开八瓣莲','Cut the lotus'],
      ['鏤如意卷雲','镂如意卷云','Carve cloud scrolls'],
      ['刻出蓮尖','刻出莲尖','Shape the petals'],
      ['點綴梅花','点缀梅花','Cut plum blossoms'],
      ['剪出纏枝','剪出缠枝','Shape the vines'],
      ['細鏤花邊','细镂花边','Finish the lace']
    ]
  };
})();
