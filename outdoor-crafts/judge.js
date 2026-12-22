/* A paper mask has three distinct features: the perimeter after filling
   apertures, the actual punched decoration, and the uncut fold contacts.
   Only a finished cut is read back. The reference sheet is immutable. */
(function () {
  'use strict';
  const clamp = x => Math.max(0, Math.min(1, x));
  let reference, model;

  function inspect(canvas) {
    const w = canvas.width, h = canvas.height, n = w * h;
    const rgba = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const mask = new Uint8Array(n), queue = new Int32Array(n);
    let ink = 0;
    for (let p = 0; p < n; ++p) {
      if (rgba[p * 4 + 3] >= 105) { mask[p] = 1; ++ink; }
    }

    // Match the cutting engine's four-neighbour rule. Clear areas reaching
    // the margin are exterior (2), not decorative holes (3).
    let openings = 0, area = 0;
    const zones = new Float32Array(20);
    for (let p = 0; p < n; ++p) {
      if (mask[p]) continue;
      let end = 1, outside = false, sx = 0, sy = 0;
      mask[p] = 3;
      queue[0] = p;
      for (let j = 0; j < end; ++j) {
        const i = queue[j], x = i % w;
        sx += x;
        sy += (i / w) | 0;
        if (!x || x === w - 1 || i < w || i >= n - w) outside = true;
        if (x && !mask[i-1]) { mask[i-1] = 3; queue[end++] = i-1; }
        if (x < w-1 && !mask[i+1]) { mask[i+1] = 3; queue[end++] = i+1; }
        if (i >= w && !mask[i-w]) { mask[i-w] = 3; queue[end++] = i-w; }
        if (i < n-w && !mask[i+w]) { mask[i+w] = 3; queue[end++] = i+w; }
      }
      if (outside) {
        for (let j = 0; j < end; ++j) mask[queue[j]] = 2;
      } else if (end >= 20) {
        // Tiny nicks get proportionally little credit; one enormous cut
        // cannot fill every zone. Zones deliberately allow original motifs.
        const amount = Math.min(1, end / 105);
        const zone = Math.floor(sx * 4 / (w * end)) + 4 * Math.floor(sy * 5 / (h * end));
        zones[zone] += amount;
        openings += amount;
        area += Math.min(end, 1300);
      }
    }

    // Chamfer distances on four-pixel cells, in thirds of a cell. A one-cell
    // border stays infinite, so the sweeps do not wrap around the mask.
    const stride = Math.ceil(w / 4) + 2, height = Math.ceil(h / 4) + 2;
    const distance = new Uint16Array(stride * height);
    distance.fill(9999);
    const edge = [];
    let solid = 0;
    for (let i = 0; i < n; ++i) {
      if (mask[i] === 2) continue;
      ++solid;
      const x = i % w;
      if (x && x !== w-1 && i >= w && i < n-w &&
          mask[i-1] !== 2 && mask[i+1] !== 2 && mask[i-w] !== 2 && mask[i+w] !== 2) continue;
      const k = ((i / w >> 2) + 1) * stride + (x >> 2) + 1;
      if (distance[k]) { distance[k] = 0; edge.push(k); }
    }
    const d = distance, s = stride;
    for (let y = 1; y < height-1; ++y) {
      for (let i = y*s + 1; i < y*s + s-1; ++i) {
        d[i] = Math.min(d[i], d[i-1]+3, d[i-s]+3, d[i-s-1]+4, d[i-s+1]+4);
      }
    }
    for (let y = height-2; y > 0; --y) {
      for (let i = y*s + s-2; i > y*s; --i) {
        d[i] = Math.min(d[i], d[i+1]+3, d[i+s]+3, d[i+s-1]+4, d[i+s+1]+4);
      }
    }
    return { mask, ink, solid, area, openings, zones, edge, distance };
  }

  function proximity(from, to) {
    let sum = 0;
    for (let i = 0; i < from.edge.length; ++i) {
      // Up to four mask pixels of hand wobble is harmless. A displacement
      // of about twenty mask pixels (10 paper units) loses half credit.
      const error = Math.max(0, to.distance[from.edge[i]] - 3) / 12;
      sum += 1 / (1 + error * error);
    }
    return sum / Math.max(1, from.edge.length);
  }

  function contact(a, t, w, h, x) {
    let run = 0, longest = 0, total = 0, hand = 0, target = 0;
    let finger = 0, span = 0;
    for (let y = 0; y < h; ++y) {
      const i = y * w + x;
      if (t.mask[i] === 1) ++target;
      if (a.mask[i] !== 1) { run = finger = 0; continue; }
      ++total;
      longest = Math.max(longest, ++run);
      if (t.mask[i] === 1) {
        ++hand;
        span = Math.max(span, ++finger);
      } else finger = 0;
    }
    const connected = longest >= 2;
    // A physical join anywhere keeps the figures attached. Only a narrow
    // strip across the palm counts towards the technique score.
    const thickness = clamp(span / Math.max(2, target * .55));
    const isolated = clamp(1 - (total - hand - target * .28) / Math.max(1, target * 1.45));
    return { connected, credit: span >= 2 ? thickness * isolated : 0 };
  }

  window.judgePaper = function (b, ideal, half) {
    const w = b.width, h = b.height, n = w * h;
    if (reference !== ideal) { model = inspect(ideal); reference = ideal; }
    const t = model, a = inspect(b);
    const l = contact(a, t, w, h, 0), r = contact(a, t, w, h, w-1);
    const links = (l.connected ? 1 : 0) + (r.connected ? 2 : 0);
    const removed = 1 - a.ink / n;
    let overlap = 0;
    for (let i = 0; i < n; ++i) {
      if (a.mask[i] !== 2 && t.mask[i] !== 2) ++overlap;
    }
    const union = a.solid + t.solid - overlap;
    const baseline = t.solid / n;
    const iou = overlap / Math.max(1, union);
    const shape = clamp((iou - baseline) / Math.max(.01, 1 - baseline));
    const contour = (proximity(a, t) + proximity(t, a)) * .5;
    const progress = clamp((n - a.solid) / Math.max(1, (n - t.solid) * .65));
    const fit = progress * (.55 * shape + .45 * contour);
    const outline = Math.round(450 * fit);
    // Check folded contact at the edge and inside the palm so shaving just
    // the first column of an otherwise untouched sheet earns no points.
    const depth = Math.round(w / 24);
    const leftCredit = Math.min(l.credit, contact(a, t, w, h, depth).credit);
    const rightCredit = Math.min(r.credit, contact(a, t, w, h, w-1-depth).credit);
    // For a mirrored design the left crease is the only join. A large
    // uncut rectangle must not earn credit simply by touching it.
    let connection = Math.round(100 * (leftCredit + 2 * rightCredit));
    if (half) {
      let retained=0, modelEdge=0, playerEdge=0;
      for (let y=0; y<h; y++){
        const i=y*w, real=a.mask[i]===1, expected=t.mask[i]===1;
        if(expected)modelEdge++;
        if(real)playerEdge++;
        if(real&&expected)retained++;
      }
      connection=l.connected?Math.round(300*clamp(fit*1.55)*2*retained/Math.max(1,modelEdge+playerEdge)):0;
    }

    // Credit both the effort and placement of openings. Avoid counting
    // a field of pinholes on a whole sheet or a mostly hollow silhouette.
    let matched = 0;
    for (let i = 0; i < t.zones.length; ++i) matched += Math.min(a.zones[i], t.zones[i]);
    const expected = Math.max(1, t.openings);
    const area = a.area / Math.max(1, t.area);
    const balance = Math.min(1, area, 1.6 / Math.max(.01, area));
    const density = clamp(a.ink / Math.max(1, t.ink * .62));
    const detail = Math.round(250 * density * clamp(fit * 2) *
      (.36 * clamp(a.openings / expected) + .28 * balance + .36 * clamp(matched / expected)));
    return {
      links, left: l.connected, right: r.connected, fit, removed,
      score: outline + connection + detail, outline, detail, connection
    };
  };
})();
