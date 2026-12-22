/* A4 cutting pattern. All measurements below use a half-resolution page. */
(function () {
  'use strict';

  function canvas(width, height) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    return image;
  }

  // Use the cutting engine's alpha threshold. Ink only the actual cut edges,
  // never the edge of the original rectangle where the paper stays folded.
  function stencil(sheet, stats) {
    const w = sheet.width, h = sheet.height;
    const data = sheet.getContext('2d').getImageData(0, 0, w, h).data;
    const mask = canvas(w, h), ctx = mask.getContext('2d');
    const pixels = ctx.createImageData(w, h);
    const kept = i => data[4 * i + 3] >= 105;
    for (let i = 0; i < w * h; i++) {
      if (!kept(i)) continue;
      const x = i % w;
      const edge = (x && !kept(i - 1)) || (x < w - 1 && !kept(i + 1)) ||
        (i >= w && !kept(i - w)) || (i < w * (h - 1) && !kept(i + w));
      const k = i * 4;
      pixels.data[k] = pixels.data[k + 1] = pixels.data[k + 2] = edge ? 25 : 207;
      pixels.data[k + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);

    function joins(x, connected) {
      const spans = [];
      if (!connected) return spans;
      let start = 0;
      for (let y = 0; y <= h; y++) {
        if (y < h && kept(y * w + x)) continue;
        if (y - start >= 2) spans.push([start, y]);
        start = y + 1;
      }
      return spans;
    }
    return { mask, left: joins(0, stats.left), right: joins(w - 1, stats.right) };
  }

  window.paperPattern = function (sheet, stats, custom, motif) {
    const t = window.Lang.t;
    const code = window.Lang.code;
    const page = canvas(2100, 2970), c = page.getContext('2d');
    c.scale(2, 2);
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 1050, 1485);
    const ink = '#202020', red = '#a42e21', gray = '#505050';
    const fonts = code === 'zh-Hant' ? ['"PingFang TC"', '"Songti TC"'] :
      code === 'zh-Hans' ? ['"PingFang SC"', '"Songti SC"'] : ['Arial', 'Georgia'];
    const half = !!(motif && motif.design);
    const pattern = stencil(sheet, half ? { left: stats.left } : stats);
    const left = pattern.left.length > 0, right = pattern.right.length > 0;

    function text(str, x, y, size, max, weight, color, align, serif) {
      const face = serif ? fonts[1] + ', serif' : fonts[0] + ', sans-serif';
      c.textAlign = align || 'left';
      c.fillStyle = color || ink;
      c.font = (weight || 400) + ' ' + size + 'px ' + face;
      const width = c.measureText(str).width;
      if (width > max) c.font = (weight || 400) + ' ' + (size * max / width) + 'px ' + face;
      c.fillText(str, x, y);
    }
    function line(x, y, a, b, color, width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    }
    function step(number, label, y) {
      text(number, 65, y, 29, 51, 700, red);
      text(label, 132, y, 29, 800, 700);
    }
    function detail(str, y, max) {
      text(str, 132, y, 23, max || 848, 400, gray);
    }

    text(t('出門學非遺', '出门学非遗', 'Crafts in Nature'), 65, 78, 23, 445, 700, red);
    const craft = t('剪紙', '剪纸', 'Paper Cutting');
    const heading = half && motif.name && motif.name !== motif.title ? craft + ' · ' + motif.name : craft;
    text(heading, 985, 78, 23, 400, 600, gray, 'right');
    line(65, 99, 985, 99, ink, 1.5);
    const title = half ? (motif.title || motif.name || t('對摺紙樣', '对折纸样', 'Mirror pattern')) :
      custom ? t('我的連紋紙樣', '我的连纹纸样', 'My paper chain') :
      t('手牽手・連紋紙樣', '手牵手・连纹纸样', 'Hand in hand');
    text(title, 65, 171, 54, 900, 700, ink, 'left', true);

    if (half) {
      step('01', t('左右對摺成兩層', '左右对折成两层', 'Fold the sheet in half'), 234);
      detail(t('取一張和下方紙樣一樣高、兩倍寬的紙。', '取一张和下方纸样一样高、两倍宽的纸。',
        'Use a sheet as tall as the template below and twice as wide.'), 272);
      detail(t('沿中間虛線把左半邊向右摺，對齊四角。摺邊在左，開口在右。',
        '沿中间虚线把左半边向右折，对齐四角。折边在左，开口在右。',
        'Fold the left half over the right. Match the corners and keep the fold on the left.'), 305);

      // Each half has the same 4:5 aspect ratio as the full-size stencil.
      c.fillStyle = '#e4e4e4';
      c.fillRect(209, 336, 96, 120);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.strokeRect(209, 336, 192, 120);
      c.setLineDash([7, 6]);
      line(305, 336, 305, 456, gray, 1.5);
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(255, 406);
      c.quadraticCurveTo(305, 339, 355, 406);
      c.lineWidth = 3;
      c.strokeStyle = red;
      c.stroke();
      line(355, 406, 340, 401, red, 3);
      line(355, 406, 354, 390, red, 3);
      line(455, 396, 536, 396, gray, 2.5);
      line(521, 385, 536, 396, gray, 2.5);
      line(521, 407, 536, 396, gray, 2.5);

      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.strokeRect(725, 336, 96, 120);
      c.fillStyle = '#e4e4e4';
      c.fillRect(725, 332, 92, 120);
      c.strokeRect(725, 332, 92, 120);
      line(725, 332, 725, 456, red, 5);
      line(677, 396, 715, 396, red, 1.8);
      text(t('摺邊', '折边', 'Fold'), 665, 403, 22, 108, 600, red, 'right');
    } else {
      step('01', t('摺成四層', '折成四层', 'Fold the strip'), 234);
      detail(t('取一條和下方紙樣一樣高、四倍寬的紙。', '取一条和下方纸样一样高、四倍宽的纸。',
        'Use a strip as tall as the template below and four times as wide.'), 272);
      detail(t('把長邊分成四等份，沿虛線一前一後交替摺疊。', '把长边分成四等份，沿虚线一前一后交替折叠。',
        'Divide it into four equal panels. Fold back and forth along the dashes.'), 305);

      // Show the same four panels flat and partway through the accordion fold.
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.strokeRect(133, 341, 352, 110);
      c.setLineDash([7, 6]);
      for (let i = 1; i < 4; i++) line(133 + i * 88, 341, 133 + i * 88, 451, gray, 1.5);
      c.setLineDash([]);
      line(533, 396, 614, 396, red, 2.5);
      line(599, 385, 614, 396, red, 2.5);
      line(599, 407, 614, 396, red, 2.5);
      for (let i = 0; i < 4; i++) {
        const x = 662 + 60 * i, a = i % 2 ? 325 : 357, b = 682 - a;
        c.beginPath();
        c.moveTo(x, a);
        c.lineTo(x + 60, b);
        c.lineTo(x + 60, b + 110);
        c.lineTo(x, a + 110);
        c.closePath();
        c.fillStyle = i % 2 ? '#fff' : '#dedede';
        c.fill();
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.stroke();
      }
    }

    step('02', t('描好紙樣再剪', '描好纸样再剪', 'Trace and cut'), 527);
    if (half) {
      detail(t('把紙樣左邊的虛線貼齊摺邊，描下圖案。沿黑線剪去白色部分，留下灰色部分。',
        '把纸样左边的虚线贴齐折边，描下图案。沿黑线剪去白色部分，留下灰色部分。',
        'Trace with the left edge of the dashed box against the fold. Cut out the white areas.'), 565);
      detail(t('灰色部分碰到左側摺邊的地方要留紙，讓左右兩半相連。',
        '灰色部分碰到左侧折边的地方要留纸，让左右两半相连。',
        'Follow the black lines. Keep the gray areas intact where they touch the fold.'), 598);
    } else {
      detail(t('把虛線框對齊最上層，描下圖案。沿黑線剪去白色部分，留下灰色部分。',
        '把虚线框对齐最上层，描下图案。沿黑线剪去白色部分，留下灰色部分。',
        'Align the dashed box with the top panel and trace the design.'), 565);
      detail(t('摺邊碰到灰色的地方要留紙，才可以把相鄰的圖案連起來。',
        '折边碰到灰色的地方要留纸，才可以把相邻的图案连起来。',
        'Cut along the black lines. Keep the gray areas intact where they meet a fold.'), 598);
    }

    const x = 285, y = 638, w = 480, h = 600;
    c.drawImage(pattern.mask, x, y, w, h);
    c.strokeStyle = gray;
    c.lineWidth = 1.4;
    c.setLineDash([8, 6]);
    c.strokeRect(x, y, w, h);
    c.setLineDash([]);

    // Show every contact at its actual location. Label the largest one only.
    function mark(spans, edge, sign) {
      if (!spans.length) return;
      const scale = h / sheet.height;
      let main = spans[0];
      spans.forEach(span => {
        if (span[1] - span[0] > main[1] - main[0]) main = span;
        const a = edge + sign * 7;
        line(a, y + span[0] * scale, a, y + span[1] * scale, red, 5);
      });
      const mid = y + (main[0] + main[1]) * scale / 2;
      line(edge + sign * 16, mid, edge + sign * 62, mid, red, 1.8);
      text(t('留紙', '留纸', 'Keep'), edge + sign * 75, mid + 7, 22, 122, 600, red,
        sign < 0 ? 'right' : 'left');
    }
    mark(pattern.left, x, -1);
    if (!half) mark(pattern.right, x + w, 1);

    line(65, 1282, 985, 1282, '#aaa', 1.25);
    step('03', half ? t('輕輕展開', '轻轻展开', 'Unfold gently') :
      t('從兩端慢慢拉開', '从两端慢慢拉开', 'Gently pull the ends apart'), 1341);
    if (half && !left) {
      detail(t('左側沒有留紙，兩半會分開。', '左侧没有留纸，两半会分开。',
        'The two halves will come apart.'), 1384, 490);
      detail(t('先把圖案延伸到左側摺邊再剪。', '先把图案延伸到左侧折边再剪。',
        'Extend the design to the left fold before cutting.'), 1417, 490);
    } else if (half) {
      detail(t('從右側打開，沿中線把紙攤平。', '从右侧打开，沿中线把纸摊平。',
        'Open from the right and smooth the crease.'), 1384, 490);
      detail(t('看看左右兩邊的花紋如何呼應。', '看看左右两边的花纹如何呼应。',
        'Find the matching details on both sides.'), 1417, 490);
    } else if (left && right) {
      detail(t('把紙攤平，看看圖案在哪裡相連。', '把纸摊平，看看图案在哪里相连。',
        'Lay the paper flat and find each join.'), 1384, 490);
    } else {
      const side = left ? t('右', '右', 'right') : right ? t('左', '左', 'left') : t('左右', '左右', 'both');
      detail(t('這張紙樣的' + side + '側沒有連接處。', '这张纸样的' + side + '侧没有连接处。',
        left || right ? 'The ' + side + ' edge has no join.' : 'Neither edge has a join.'), 1384, 490);
      detail(t('想連起來，先把圖案延伸到兩側摺邊。', '想连起来，先把图案延伸到两侧折边。',
        'For a chain, extend the design to both folds.'), 1417, 490);
    }

    // Draw the actual cut, leaving a gap wherever a join is missing.
    const ctx = pattern.mask.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = gray;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    if (half) {
      // x = 0 is the fold. Both halves start at the centre of the preview.
      const gap = left ? 0 : 6;
      c.save();
      c.translate(816 - gap, 1299);
      c.scale(-1, 1);
      c.drawImage(pattern.mask, 0, 0, 116, 145);
      c.restore();
      c.drawImage(pattern.mask, 816 + gap, 1299, 116, 145);
    } else {
      let offset = 653;
      for (let i = 0; i < 4; i++) {
        if (i && !(i === 2 ? left : right)) offset += 9;
        c.save();
        c.translate(offset + (i % 2 ? 76 : 0), 1315);
        if (i % 2) c.scale(-1, 1);
        c.drawImage(pattern.mask, 0, 0, 76, 95);
        c.restore();
        offset += 76;
      }
    }

    return page.toDataURL('image/png');
  };
})();
