// One linear mask shared by all petals. Red is a branching network, green
// follows the longitudinal ribs of lotus petals. The first row is the base.
const cache = new WeakMap();

export function createVeins(T) {
  if (cache.has(T)) return cache.get(T);
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'lighter';

  // Fixed seed so that switching species or reloading never changes the map.
  let seed = 0x7dc5c6e1;
  function range(a, b) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * (seed / 4294967296);
  }
  const sin = Math.sin;
  const mix = (a, b, t) => a + (b - a) * t;
  const tint = (red, amount) => red ? `rgba(255,0,0,${amount})` : `rgba(0,255,0,${amount})`;

  // Draw tapered ribbons following an organic centreline. A much fainter
  // skirt around the core avoids stark, wiry edges at macro magnification.
  function ribbon(red, xAt, y0, y1, width, endWidth, strength, endStrength) {
    const n = Math.ceil((y1 - y0) / 5);
    const path = new Path2D();
    const right = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = mix(y0, y1, t), x = xAt(t);
      const half = mix(width, endWidth, t) * (.5 + .042 * sin(y * .074 + x * .037));
      if (!i) path.moveTo(x - half, y);
      else path.lineTo(x - half, y);
      right.push(x + half);
    }
    for (let i = n; i >= 0; i--) path.lineTo(right[i], mix(y0, y1, i / n));
    path.closePath();
    const gradient = ctx.createLinearGradient(0, y0, 0, y1);
    gradient.addColorStop(0, tint(red, strength));
    gradient.addColorStop(.59, tint(red, mix(strength, endStrength, .34)));
    gradient.addColorStop(1, tint(red, endStrength));
    ctx.fillStyle = ctx.strokeStyle = gradient;
    ctx.lineJoin = 'round';
    ctx.lineWidth = width * 1.6;
    ctx.globalAlpha = .14;
    ctx.stroke(path);
    ctx.globalAlpha = .84;
    ctx.fill(path);
  }

  // A shared undulation keeps neighbouring strands moving together. Each
  // division inherits part of the parent's direction before fanning outward.
  function fan(x, y) {
    const spread = Math.max(0, Math.min(1, (y + 60) / 605));
    const broadening = .68 + .32 * spread * spread * (3 - 2 * spread);
    return 512 + (x - 512) * broadening + 7 * sin(y * .012 + x * .018) + 2.4 * sin(y * .036 - x * .029)
      + .68 * sin(x * .046 + y * .11);
  }
  function fork(x, y, slope, left, right, width, strength, depth) {
    const span = right - left;
    const terminal = depth > 4 || span < 13 || y > 790 || (depth > 2 && range(0, 1) < .11);
    const tip = terminal ? Math.max(y + 59, range(842, 1068)) : y + range(111, 223);
    const height = tip - y;
    const end = mix(left, right, range(.31, .69));
    const bend = range(-1, 1) * Math.min(span * .16, 15);
    const nextSlope = (end - x) / height;
    const startSlope = mix(slope, nextSlope, .61);
    const xAt = t => {
      const drift = (startSlope - nextSlope) * height * t * (1 - t) ** 2;
      return fan(mix(x, end, t) + drift + bend * sin(Math.PI * t), y + height * t);
    };
    const w = width * range(.83, .98);
    const power = strength * range(.88, .99);
    ribbon(true, xAt, y, tip, width, terminal ? .16 : w, strength, terminal ? .02 : power);
    if (terminal) return;
    const divide = mix(left, right, range(.28, .71));
    const heading = nextSlope - bend * Math.PI / height;
    const sizes = [divide - left, right - divide];
    const main = sizes[0] > sizes[1] ? 0 : 1;
    for (let side = 0; side < 2; side++) {
      const fraction = sizes[side] / span;
      fork(end, tip, heading, side ? divide : left, side ? right : divide,
        Math.max(.8, w * (side === main ? .88 : Math.sqrt(fraction))),
        Math.max(.34, power * (side === main ? .96 : .76)), depth + 1);
    }
  }

  // Belt of primary veins instead of a single starburst at the base.
  const borders = [-21, 105, 276, 432, 552, 731, 897, 1054];
  for (let i = 1; i < borders.length; i++) {
    const left = borders[i - 1], right = borders[i];
    const x = mix(left, right, range(.34, .68));
    fork(x, -2, (x - 512) * .0003, left, right,
      range(3.2, 5.2), range(.76, 1), 0);
  }

  // Lotus veins run much farther before dividing. Their distribution,
  // wavelength, offset and termination vary independently.
  for (let x = -6; x < size + 8; x += range(9, 23)) {
    const phase = range(0, Math.PI * 2);
    const major = range(0, 1) < .34;
    const width = major ? range(1.9, 3.2) : range(.82, 1.95);
    const strength = major ? range(.68, .99) : range(.34, .72);
    const tilt = range(-7, 7);
    const point = y => x + (x - 512) * .048 * (y / size - .55) + tilt * (y / size)
      + 4.7 * sin(y * .009 + x * .016) + 2.1 * sin(y * .018 + phase)
      + .65 * sin(y * .059 + phase) + .27 * sin(y * .127 - x);
    const base = range(-52, 4), tip = range(929, 1196);
    ribbon(false, t => point(mix(base, tip, t)), base, tip, width, width * .38, strength, .11);
    const branches = major ? 3 : 1;
    for (let i = 0; i < branches; i++) {
      const y = range(78, 815);
      const length = range(114, 304), side = range(0, 1) < .5 ? -1 : 1;
      const delta = range(4.5, 12) * side;
      ribbon(false, t => point(y + t * length) + delta * (1 - (1 - t) ** 3),
        y, y + length, width * .64, .22, strength * .57, .025);
    }
  }

  const map = new T.CanvasTexture(canvas);
  map.name = 'Petal vascular masks';
  map.colorSpace = T.NoColorSpace;
  map.flipY = false;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.addEventListener('dispose', () => cache.delete(T));
  cache.set(T, map);
  return map;
}
