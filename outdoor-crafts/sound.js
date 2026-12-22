/* Short, locally synthesised paper and tool sounds. No audio before a gesture. */
(function (win) {
  'use strict';

  const rate = 24000;
  const tau = 2 * Math.PI;
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  // duration in ms, voice variants, minimum interval in ms, output peak
  const sounds = {
    snip:   [162, 5, 76, 0.43],
    fold:   [318, 3, 86, 0.38],
    unfold: [590, 2, 300, 0.42],
    scrap:  [240, 3, 74, 0.19],
    stamp:  [266, 1, 160, 0.57],
    chime:  [980, 1, 640, 0.25],
    tap:    [110, 2, 65, 0.24],
    rub:    [137, 4, 86, 0.12],
    undo:   [208, 2, 98, 0.26]
  };
  let ctx, bus, muted = false;
  const last = Object.create(null);
  const samples = Object.create(null);
  const active = new Set();
  const frames = ms => Math.round(ms * rate / 1000);

  function render(name, spec) {
    const buf = ctx.createBuffer(1, frames(spec[0]), rate);
    const out = buf.getChannelData(0);

    // A dry fibre texture. Blending overlapping bursts lets each cut travel
    // across the spectrum instead of replaying an identical white-noise tick.
    function paper(start, ms, hz, q, level, attack) {
      const pos = frames(start);
      const n = Math.min(frames(ms), out.length - pos);
      const edge = Math.max(1, Math.round(attack * n));
      const w = tau * hz / rate;
      const a = Math.sin(w) / (2 * q);
      const k = a / (1 + a), b = 2 * Math.cos(w) / (1 + a), c = (a - 1) / (1 + a);
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      let grain = 1, step = 0;
      for (let i = 0; i < n; i++) {
        if (i % 56 === 0) step = (rand(0.34, 1.26) - grain) / 56;
        grain += step;
        const x = Math.random() * 2 - 1;
        const y = k * (x - x2) + b * y1 + c * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        const env = i < edge ? i / edge : (n - i) / (n - edge);
        out[pos + i] += level * grain * y * env;
      }
    }

    // An impulse excites the individual resonances of steel, wood or porcelain.
    function ring(start, hz, decay, level, rise) {
      const pos = frames(start);
      const n = Math.min(frames(decay * 7), out.length - pos);
      const angle = tau * hz / rate;
      const fade = Math.exp(-1 / frames(decay));
      const attack = frames(rise || 0.75);
      let p = 0, older = -Math.sin(angle), gain = level;
      const k = 2 * Math.cos(angle);
      for (let i = 0; i < n; i++) {
        out[pos + i] += p * gain * Math.min(1, i / attack);
        const next = p * k - older;
        older = p; p = next; gain *= fade;
      }
    }

    if (name === 'snip') {
      const end = rand(69, 94);
      const pitch = rand(0.94, 1.06);
      paper(0, 20, 4200, 1.5, 0.21, 0.12);
      ring(1, 3140 * pitch, 11, 0.032);
      paper(3, end, 1340, 1.6, 0.43, 0.49);
      paper(10, end - 6, 3370, 1.4, 0.52, 0.66);
      paper(end * 0.55, end * 0.48, 6050, 2.4, 0.31, 0.68);
      // Fibres catch and let go just before the blades close.
      for (let i = 0; i < 8; i++) {
        paper(rand(10, end - 4), rand(2, 7), rand(2050, 4350), 1, rand(0.09, 0.25), 0.12);
      }
      paper(end, 12, 2150, 0.85, 0.45, 0.07);
      ring(end, 574 * pitch, 8, 0.13);
      ring(end + 1, 2280 * pitch, 13, 0.068);
      ring(end + 1, 4977 * pitch, 8, 0.026);
      paper(end + 14, 8, 1140, 1.1, 0.12, 0.1);
    } else if (name === 'fold' || name === 'unfold') {
      const opening = name === 'unfold';
      const sheets = opening ? 4 : 2;
      for (let j = 0; j < sheets; j++) {
        const t = j * (opening ? 115 : 92) + rand(0, 12);
        const pitch = rand(0.8, 1.2);
        paper(t, 155, 820 * pitch, 1.4, 0.55, 0.32);
        paper(t + 14, 112, 2390 * pitch, 1.3, 0.25, 0.44);
        for (let i = 0; i < 6; i++) {
          paper(t + rand(19, 105), rand(6, 24), rand(1850, 5120), 1.4, rand(0.08, 0.29), 0.14);
        }
      }
      const t = opening ? 455 : 200;
      paper(t, 74, 425, 1.1, 0.61, 0.12);
      paper(t, 83, 1780, 1.5, 0.28, 0.08);
      ring(t, 219, 22, 0.075, 2);
    } else if (name === 'rub' || name === 'scrap' || name === 'undo') {
      const reverse = name === 'undo';
      const drop = name === 'scrap';
      const span = spec[0] - 7;
      paper(0, span, rand(570, 1050), 1.2, 0.62, reverse ? 0.77 : 0.28);
      paper(0, span * 0.91, rand(1740, 2460), 1.4, 0.29, 0.41);
      for (let i = 0; i < (drop ? 3 : 1); i++) {
        paper(span * (reverse ? 0.68 : 0.09 + i * 0.34), 37, rand(2590, 4600), 2, 0.19, 0.2);
      }
      if (reverse) ring(150, 732, 13, 0.078);
    } else if (name === 'stamp' || name === 'tap') {
      const heavy = name === 'stamp';
      paper(0, heavy ? 43 : 14, heavy ? 1140 : 1980, 0.9, 0.38, 0.05);
      ring(0, heavy ? 183 : 620, heavy ? 43 : 16, 0.36);
      ring(1, heavy ? 401 : 1090, 18, 0.14);
      ring(2, heavy ? 694 : 1766, 12, 0.085);
      if (heavy) paper(49, 102, 723, 1.5, 0.21, 0.16);
    } else if (name === 'chime') {
      [659.26, 987.77].forEach((f, i) => {
        const t = i * 136;
        ring(t, f, 172, 0.24, 6);
        ring(t, f * 2.006, 103, 0.079, 3);
        ring(t, f * 3.07, 56, 0.039, 2);
        ring(t, f * 4.62, 28, 0.017);
      });
    }

    let peak = 0.0001;
    for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
    const scale = spec[3] / peak;
    for (let i = 0; i < out.length; i++) out[i] *= scale * Math.min(1, (out.length - i - 1) / 96);
    return buf;
  }

  function unlock() {
    if (muted) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        const Audio = win.AudioContext || win.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio();
        bus = ctx.createGain();
        bus.connect(ctx.destination);
        Object.keys(last).forEach(k => delete last[k]);
      }
      if (ctx.state !== 'running' && ctx.resume) {
        const pending = ctx.resume();
        if (pending && pending.catch) pending.catch(function () {});
      }
    } catch (_) { /* Sound is optional in restricted WebViews. */ }
  }

  function silence() {
    active.forEach(source => {
      try { source.stop(); } catch (_) {}
    });
    active.clear();
  }

  function mute(value) {
    muted = !!value;
    if (muted) silence();
    else unlock();
  }

  function play(name, strength = 1) {
    if (muted || !ctx || !bus || ctx.state === 'closed' || document.hidden) return;
    if (!Object.prototype.hasOwnProperty.call(sounds, name) || !(strength > 0)) return;
    const spec = sounds[name];
    const time = ctx.currentTime * 1000;
    if (time - last[name] < spec[2] || active.size >= 8) return;
    if (name === 'rub' && time - last.snip < 100) return;
    try {
      const pool = samples[name] || (samples[name] = []);
      if (pool.length < spec[1]) pool.push(render(name, spec));
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = pool[Math.floor(rand(0, pool.length))];
      src.playbackRate.value = name === 'chime' ? 1 : rand(0.93, 1.07);
      gain.gain.value = Math.min(1.25, strength) * rand(0.86, 1);
      src.connect(gain);
      gain.connect(bus);
      src.onended = function () {
        active.delete(src);
        src.disconnect();
        gain.disconnect();
      };
      src.start();
      active.add(src);
      last[name] = time;
    } catch (_) { /* Keep the craft usable without audio. */ }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) silence();
  });
  win.PaperSound = { unlock, mute, play };
})(window);
