/* The two halves share one mechanical pivot. x,y stays on the meeting point
   of their sharpened edges, even as the angle between the blades changes. */
(function () {
  'use strict';
  const L = 152, length = 360, slope = 0.105;
  const path = s => new Path2D(s);
  const body = path(
    'M152 0 Q91 -13 35 -16 C13 -17 1 -21 -12 -15 C-22 -11 -45 19 -73 24 ' +
    'C-100 28 -114 1 -155 1 C-188 1 -208 18 -208 42 C-208 68 -181 77 -148 71 ' +
    'C-119 66 -99 48 -80 44 Q-57 39 -17 17.745 L152 0Z ' +
    'M-98 36 C-116 22 -132 13 -155 13 C-181 13 -196 26 -196 42 ' +
    'C-196 59 -176 65 -149 59 C-128 54 -112 44 -98 36Z'
  );
  const spine = path('M-40 14 L-23 -5 Q-12 -19 4 -17 L35 -15 Q93 -12 152 0 Q76 -6 17 -5 Q-3 -6 -40 14Z');
  const edge = path('M-19 17 Q1 10 29 9 L152 0 L-17 17.745Z');
  const polish = path('M-18 16.5 Q0 10 29 9 L151 0 M17 -5 Q76 -6 150 0');
  const grain = path('M22 -12 L64 -10 M20 -10 L46 -9 M47 -8 L90 -6 M34 -13 L68 -11 M20 5 L72 4 M62 3 L111 1 M20 7 L108 2 M81 -4 L123 -2');
  const shank = path('M-58 20 L-42 31 Q-60 40 -83 45 L-85 23 Q-72 24 -58 20Z');
  const bands = path('M-56 18 L-43 32 M-61 21 L-49 35 M-80 23 L-73 44 M-85 23 L-79 45');
  const scroll = path('M-52 31 C-63 31 -65 23 -71 26 C-77 29 -72 36 -68 33 C-65 31 -69 29 -69 30 M-75 39 C-68 38 -64 31 -61 35');
  const hoop = path('M-205 43 C-205 22 -186 4 -155 4 C-128 4 -113 16 -98 22 M-194 46 C-188 72 -133 62 -102 41 M-81 26 Q-57 25 -31 4');
  const hoopDark = path('M-199 41 C-199 13 -155 -8 -106 22 M-203 54 C-190 81 -126 67 -95 48 M-75 41 Q-50 33 -27 20');
  const cloud = path('M17 4 C29 4 31 -10 42 -5 C49 -2 42 5 38 1 C36 -1 40 -3 41 -1 M27 5 C36 0 37 6 46 3 C53 0 55 -3 68 -2 M47 -4 C55 -5 56 -3 60 -3 M48 4 Q53 1 59 1');
  const screw = path('M-5.5 3.5 L5.5 -3.5');

  function ramp(g, colors) {
    for (let i = 0; i < colors.length; i += 2) g.addColorStop(colors[i], colors[i + 1]);
    return g;
  }
  const steel = [0,'#292527',.15,'#737881',.33,'#fbf6e9',.49,'#c7c9c9',.65,'#8a9399',.9,'#484e52',1,'#232329'];
  const bronze = [0,'#513115',.18,'#ba853b',.35,'#fff3ba',.52,'#eab662',.7,'#945621',.9,'#dfa74e',1,'#71401d'];
  const iron = [0,'#0e0c0c',.10,'#302b28',.18,'#55504a',.26,'#272524',.48,'#121216',.8,'#282627',.91,'#505054',1,'#17151a'];
  const chamfer = [0,'#878377',.2,'#ece2cd',.46,'#423f3e',.76,'#181319',1,'#a59b85'];
  const gleam = [0,'rgba(255,244,207,0)',.33,'rgba(255,249,221,.09)',.5,'rgba(255,255,252,.78)',.7,'rgba(255,243,202,.08)',1,'rgba(255,229,183,0)'];

  function trace(c, p, color, width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(p);
  }
  function pivot(c, a) {
    c.save();
    c.rotate(-a);
    function disk(r, paint) {
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fillStyle = paint;
      c.fill();
    }
    c.translate(.8, 1.5);
    disk(14.7, 'rgba(22,13,9,.66)');
    c.translate(-.8, -1.5);
    disk(14, '#392715');
    disk(13, ramp(c.createLinearGradient(-5,-12,5,12), bronze));
    disk(9.8, '#623611');
    disk(8.6, ramp(c.createRadialGradient(-3,-4,0,0,0,9), [0,'#fff5bb',.58,'#e0a84f',1,'#955221']));
    c.rotate(a);
    c.translate(.6, 1);
    trace(c, screw, '#ffe3a5', 2.7);
    c.translate(-.6, -1);
    trace(c, screw, '#493019', 2.8);
    c.restore();
  }
  function half(c, side, a, scale, dpr) {
    c.save();
    c.scale(1, side);
    const shine = Math.cos(a + .7) * side;
    const dx = 8 * shine;
    const brass = ramp(c.createLinearGradient(-78,16,-57,41), bronze);
    const bevel = ramp(c.createLinearGradient(-110,-6,-96,71), chamfer);
    // One shadow per forged half, including the hole in the bow.
    c.shadowColor = 'rgba(23,10,3,.47)';
    c.shadowOffsetX = scale * dpr * (side > 0 ? 2 : 4);
    c.shadowOffsetY = scale * dpr * (side > 0 ? 4 : 8);
    c.shadowBlur = scale * dpr * (side > 0 ? 6 : 10);
    c.fillStyle = ramp(c.createLinearGradient(-174,0,-156,73), iron);
    c.fill(body, 'evenodd');
    c.shadowColor = 'transparent';
    c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0;
    trace(c, body, '#191312', 2.4);
    c.save();
    c.clip(body, 'evenodd');
    trace(c, body, bevel, 3.3);
    trace(c, hoopDark, 'rgba(2,1,5,.75)', 2.1);
    trace(c, hoop, 'rgba(255,241,211,' + (.51 + .2 * shine) + ')', 1.8);
    const spot = -172 + 42 * Math.sin(a);
    c.fillStyle = ramp(c.createLinearGradient(spot-38,0,spot+12,0), gleam);
    c.globalAlpha *= .53;
    c.fillRect(-209,0,123,76);
    c.restore();
    c.save();
    c.clip(body, 'evenodd');
    c.fillStyle = ramp(c.createLinearGradient(25-dx,-20,25+dx,17), steel);
    c.fillRect(-67,-22,221,64);
    c.fillStyle = ramp(c.createLinearGradient(0,-21-dx,0,6+dx), [0,'#202227',.4,'#545b60',.9,'#b1afb0',1,'#e7e4d8']);
    c.fill(spine);
    c.fillStyle = '#fcf9e9';
    c.fill(edge);
    trace(c, polish, 'rgba(36,34,30,.74)', .95);
    trace(c, grain, 'rgba(255,252,239,.44)', .47);
    const band = 79 + 51 * Math.sin(a * 2);
    c.fillStyle = ramp(c.createLinearGradient(band-41,9,band+29,-12), gleam);
    c.fillRect(-24,-20,180,37);
    trace(c, cloud, 'rgba(255,244,215,.95)', 1.7);
    c.translate(-.5,-.8);
    trace(c, cloud, '#55504a', 1.48);
    c.translate(.5,.8);
    c.fillStyle = '#362218';
    c.fill(shank);
    trace(c, bands, '#39200e', 6.3);
    trace(c, bands, brass, 4.1);
    trace(c, scroll, brass, 2.25);
    c.restore();
    c.restore();
  }

  window.drawShears = function (ctx, x, y, angle, size, open, layer) {
    if (!(size > 0)) return;
    const swing = .122 * Math.min(1, Math.max(0, open || 0));
    const scale = size / length;
    // Inner edge in blade coordinates: y = slope * (L - x).
    const reach = L * slope / (Math.sin(swing) + slope * Math.cos(swing));
    const transform = typeof ctx.getTransform === 'function' && ctx.getTransform();
    const dpr = transform ? Math.hypot(transform.a, transform.b) : (window.devicePixelRatio || 1);
    ctx.save();
    ctx.setLineDash([]);
    ctx.shadowColor = 'transparent';
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.translate(-reach, 0);
    if (layer !== 'over') {
      ctx.save();
      ctx.rotate(swing);
      half(ctx, -1, angle + swing, scale, dpr);
      ctx.restore();
    }
    if (layer !== 'under') {
      ctx.rotate(-swing);
      half(ctx, 1, angle - swing, scale, dpr);
      pivot(ctx, angle - swing);
    }
    ctx.restore();
  };
})();
