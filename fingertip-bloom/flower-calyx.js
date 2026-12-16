// Local Y is the floral axis. Each organ is one indexed surface, including
// the whole whorl of sepals and the three stalks of a cherry blossom spray.
const TAU = 2 * Math.PI;
const { sin, cos, pow, exp } = Math;
const clamp = x => Math.max(0, Math.min(1, x));
const mix = (x, y, t) => x + (y - x) * t;
const smooth = t => t * t * (3 - 2 * t);
const cubic = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * t * (u * b + t * c) + t * t * t * d;
};

function random(seed) {
  let n = (seed * 2654435761) >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

// A linear greyscale relief shared by the albedo and bump channels. Veins
// fork away from the midrib. On bark the horizontal marks are lenticels.
function surface(THREE, rng, bark = false) {
  const w = 160, h = 256;
  const pixels = new Uint8Array(4 * w * h);
  const grooves = Array.from({ length: 15 }, () => rng() * TAU);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const t = j / h, x = i / w * 2 - 1;
      const s = x + sin(TAU * t * 2 + x * 4) * .014 + sin(TAU * t * 5 + x * 8) * .004;
      const grain = sin(74 * s + 3 * t + sin(16 * s)) * .035 + sin(212 * s + t * 5) * .028;
      let v = .81 + grain + (rng() - .5) * .105;
      if (bark) {
        v += .085 * sin(36 * s + sin(t * 15 + x)) - .19 * pow(Math.abs(cos(27 * s)), 15);
        const row = Math.floor(t * 15);
        const dots = sin(8 * x + grooves[row]);
        if (Math.abs(dots) < .42 && Math.abs(t * 15 - row - .5 + dots * .09) < .067) v += .32;
      } else {
        const d = Math.abs(s);
        const side = .5 + .5 * cos(TAU * (14 * t - 4.1 * d - 2.4 * d * d));
        v += .18 * exp(-x * x * 520) + .105 * pow(side, 10) * (1 - d);
        v -= .06 * exp(-pow((Math.abs(x) - .059) * 67, 2));
      }
      const offset = (j * w + i) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = Math.round(clamp(v) * 255);
      pixels[offset + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(pixels, w, h);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map, bumpMap: map, bumpScale: bark ? .0018 : .001,
    vertexColors: true, roughness: bark ? .84 : .65, side: THREE.DoubleSide
  });
}

function meshData(THREE) {
  const vertices = [], colors = [], uv = [], indices = [];
  function vertex(x, y, z, color, u, v) {
    vertices.push(x, y, z);
    colors.push(color.r, color.g, color.b);
    uv.push(u, v);
  }
  function strip(n, outward = true) {
    const next = vertices.length / 3 - n - 1;
    for (let b = next; b < next + n; b++) {
      const a = b - n - 1;
      if (outward) indices.push(a, b, a + 1, a + 1, b, b + 1);
      else indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  function build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }
  return { vertex, strip, build };
}

function add(group, THREE, geometry, material, name) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// Revolved fleshy cup, with fluting continuous into the five cherry lobes.
// The final small-radius ring under the petals is hidden in the flower core.
function cup(THREE, cherry, count, phase) {
  const data = meshData(THREE);
  const rings = cherry ? [
    [-.22, 0, 0x4c3021], [-.2205, .033, 0x69402a], [-.204, .043, 0x8e5732],
    [-.177, .049, 0x887138], [-.142, .067, 0x8a6633], [-.098, .103, 0x883b32],
    [-.059, .143, 0x9d4241], [-.025, .152, 0xb85955], [.006, .118, 0x812533], [.025, 0, 0x952336]
  ] : [
    [-.144, 0, 0x958054], [-.144, .047, 0xb9a367], [-.138, .055, 0x605834],
    [-.124, .056, 0x70853e], [-.11, .081, 0x839648], [-.091, .124, 0x809143],
    [-.058, .162, 0x879a4d], [-.019, .168, 0x778236], [.009, .134, 0x879041], [.032, 0, 0xb5ab59]
  ];
  const n = 48;
  rings.forEach(([y, r, color], j) => {
    const t = j / (rings.length - 1);
    for (let i = 0; i <= n; i++) {
      const a = TAU * i / n;
      const rib = cos((a - phase) * count + .55 * t);
      const radius = r * (1 + rib * .052 + cos(a * 3 - t) * .026);
      data.vertex(radius * cos(a), y, radius * sin(a),
        new THREE.Color(color).multiplyScalar(1 + .16 * rib), i / n * count, t);
    }
    if (j) data.strip(n);
  });
  return data.build();
}

export function createCalyx(THREE, id, seed = 1) {
  const group = new THREE.Group();
  group.name = 'Calyx ' + id;
  const cherry = id === 'sakura', peony = id === 'peony';
  const rng = random(seed), phase = rng() * TAU;
  const count = cherry || peony ? 5 : 4;
  const material = surface(THREE, rng);
  add(group, THREE, cup(THREE, cherry, count, phase), material, 'Receptacle');
  const palette = cherry ? [0x6d2828, 0x973433, 0xad5542, 0x8a7032] :
    peony ? [0x435329, 0x778941, 0x99a848, 0x8c5142] :
    id === 'hehua' ? [0x636830, 0xaaa653, 0xcaa783, 0xce7181] :
    [0x718141, 0xb5bc77, 0xdcd8a8, 0xf2eed5];
  const [base, body, light, edge] = palette.map(c => new THREE.Color(c));
  const blades = Array.from({ length: count }, (_, i) => ({
    angle: phase + TAU * i / count + (rng() - .5) * .073,
    height: (cherry ? .205 : peony ? .301 : .157) * (.8 + rng() * .28),
    reach: (cherry ? .365 : peony ? .435 : .322) * (.94 + rng() * .12),
    span: (cherry ? .39 : peony ? .743 : .79) * (.92 + rng() * .16),
    twist: (rng() - .5) * .21,
    tint: .87 + rng() * .25,
    reflex: .02 + rng() * .062
  }));

  function whorl(open) {
    const data = meshData(THREE);
    const rows = 24, cols = 16;
    blades.forEach((leaf, i) => {
      const k = open;
      const start = cherry ? -.108 : -.116;
      const radius = cherry ? .253 : peony ? .373 : .258;
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        const arc = sin(Math.PI * t);
        const y = mix(cubic(start, -.061, leaf.height * .50, leaf.height, t),
          cubic(start, -.061, -.029, cherry ? -.055 - leaf.reflex : .039 - leaf.reflex, t), k);
        const r = mix(cubic(cherry ? .093 : .066, radius * .57, radius * .97, radius, t),
          cubic(cherry ? .093 : .066, .185, leaf.reach * .74, leaf.reach, t), k);
        const span = leaf.span * (1 - k * .16) * (.013 + pow(Math.max(0, sin(Math.PI * (.22 + .78 * t))), cherry ? 1.26 : .69));
        for (let l = 0; l <= cols; l++) {
          const u = l / cols, x = 2 * u - 1, side = Math.abs(x);
          const angle = leaf.angle + x * span + leaf.twist * t * t + .045 * sin(t * 3);
          const fluting = .0025 * cos(x * 13 + 1.5 * t) + .007 * exp(-x * x * 45);
          const roll = .015 * x + .012 * x * x + fluting;
          const ridge = roll * arc + .005 * sin(5 * t + i) * t;
          const radial = r + ridge * (1 - k) - .013 * side * side * arc * k;
          const elevation = y - ridge * k + .009 * sin(3 * x + i) * t * t;
          const c = base.clone().lerp(body, smooth(clamp(t * 2.1)))
            .lerp(light, .79 * t + .14 * exp(-x * x * 45))
            .lerp(edge, pow(t, 6) * .75 + pow(side, 9) * .22)
            .multiplyScalar(leaf.tint * (.96 + .06 * cos(x * 14 + i + t * 2)));
          data.vertex(radial * cos(angle), elevation, radial * sin(angle), c, u, t);
        }
        if (j) data.strip(cols);
      }
    });
    return data.build();
  }

  // Morphing preserves the sepal roots and lets the renderer interpolate
  // both positions and normals without rebuilding geometry for each frame.
  const closed = whorl(0), spread = whorl(1);
  closed.morphAttributes.position = [spread.attributes.position];
  closed.morphAttributes.normal = [spread.attributes.normal];
  const leaves = add(group, THREE, closed, material, 'Sepals');
  function update(open) {
    leaves.morphTargetInfluences[0] = smooth(clamp(open * 1.19));
  }
  return { group, update };
}

export function createTwig(THREE, bases) {
  const group = new THREE.Group();
  group.name = 'Cherry twig';
  const data = meshData(THREE), rng = random(757);
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  const junction = v(0, -.24, 0);
  const stemEnd = v(.12, -.36, 0);
  // Parallel transport keeps the grain on the same side of each curved stalk.
  function stalk(points, radius, colors, wood) {
    const path = new THREE.CubicBezierCurve3(...points);
    const [first, middle, last] = colors.map(c => new THREE.Color(c));
    const cols = wood ? 20 : 12, steps = 18, phase = rng() * TAU;
    let normal = Math.abs(path.getTangent(0).z) < .85 ? v(0, 0, 1) : v(1, 0, 0);
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const p = path.getPoint(t), axis = path.getTangent(t);
      const across = axis.clone().cross(normal).normalize();
      normal = across.clone().cross(axis).normalize();
      for (let i = 0; i <= cols; i++) {
        const u = i / cols, a = u * TAU;
        const groove = cos(5 * a + t * 2 + phase) + .46 * sin(9 * a - t);
        const r = radius(t) * (1 + groove * .047 + sin(t * 31 + a * 2) * (wood ? .042 : .013));
        const q = p.clone().addScaledVector(normal, cos(a) * r).addScaledVector(across, sin(a) * r);
        const color = first.clone().lerp(middle, clamp(2 * t)).lerp(last, clamp(2 * t - 1))
          .multiplyScalar(1 + .1 * groove + .09 * (rng() - .5));
        data.vertex(q.x, q.y, q.z, color, u, t * (wood ? 1 : 2));
      }
      if (j) data.strip(cols, false);
    }
  }
  stalk([stemEnd, v(.089, -.292, .012), v(.018, -.303, -.014), v(-.005, -.215, 0)],
    t => (.036 + .009 * t + .008 * exp(-pow((t - .77) * 8, 2))) * clamp(t * 19) * clamp((1 - t) * 8),
    [0x9f7953, 0x56372d, 0x643a2b], true);
  bases.forEach((top, i) => {
    const bend = top.clone().sub(junction);
    const a = junction.clone().addScaledVector(bend, .34);
    a.y += .041;
    const b = top.clone().addScaledVector(bend, -.13);
    b.y -= .048;
    stalk([junction, a, b, top.clone().add(v(0, .01, 0))],
      t => .013 + .008 * pow(2 * t - 1, 4) + .003 * sin(t * Math.PI + i) ** 2,
      [0x6c3022, 0x898239, 0xa75239], false);
  });
  // Tight chestnut bud scales at the branch node.
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + .3;
    const point = (r, y) => v(r * cos(a), y, r * sin(a));
    stalk([point(.019, -.264), point(.049, -.23), point(.043, -.21), point(.057, -.176 - .026 * rng())],
      t => .019 * sin(t * Math.PI) ** .8 * (1.3 - t * .6),
      [0x513020, 0x93492b, 0xbaa259], false);
  }
  add(group, THREE, data.build(), surface(THREE, rng, true), 'Twig and pedicels');
  return group;
}
