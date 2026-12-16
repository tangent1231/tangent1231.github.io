// Six modal sketches share D E F# A B. A weather change can let the previous
// notes ring out without clashing with the new tonic. Each slot is an eighth.
const modes = {
  clear: {
    bpm: 57, root: 0, voice: 'silk', bass: [0, -2, -1, 0],
    lines: [[5,null,null,3,null,2,null,null], [1,null,3,null,2,null,null,null],
            [4,null,null,5,6,null,4,null], [3,null,1,null,0,null,null,null]]
  },
  sun: {
    bpm: 82, root: 0, voice: 'zither', bass: [0, 3, -1, 0],
    lines: [[5,6,7,null,9,null,8,7], [6,null,3,5,6,null,null,3],
            [4,5,7,null,8,9,10,null], [8,null,7,6,5,null,null,null]]
  },
  wind: {
    bpm: 66, root: 3, voice: 'flute', bass: [0, -3, -2, 0],
    lines: [[2,null,4,5,null,null], [3,null,null,1,0,null],
            [5,null,6,7,null,null], [4,2,null,0,null,null]]
  },
  rain: {
    bpm: 91, root: 4, voice: 'drops', bass: [0, -2, -3, 0],
    lines: [[7,null,5,3,null,1], [4,3,null,1,null,3],
            [5,null,4,2,0,null], [3,1,null,0,null,null]]
  },
  snow: {
    bpm: 62, root: 2, voice: 'crystal', bass: [0, -2, -3, 0],
    lines: [[5,null,8,7,null,5], [4,null,3,1,null,null],
            [3,5,null,6,null,4], [3,null,1,0,null,null]]
  },
  storm: {
    bpm: 58, root: 1, voice: 'wood', bass: [0, -2, 1, 0],
    lines: [[3,null,null,5,4,null,0,null], [2,null,1,null,null,0,-2,null],
            [6,null,5,3,null,2,null,1], [0,null,null,-2,0,null,null,null]]
  }
};
const scale = [0, 2, 4, 7, 9];
function pitch(degree) {
  const octave = Math.floor(degree / 5);
  return 293.665 * 2 ** (octave + scale[degree - 5 * octave] / 12);
}

// Partial frequency, relative loudness, relative decay.
const voices = {
  silk:   [[1,1,1], [2,.25,.55], [3,.10,.24]],
  zither: [[1,1,1], [2.002,.42,.65], [3.01,.18,.4], [4.02,.06,.18]],
  flute:  [[1,1,1], [2,.12,.8], [3,.065,.65]],
  drops:  [[1,1,1], [2.71,.16,.28], [4.18,.065,.13]],
  crystal:[[1,1,1], [2.004,.19,.58], [3.016,.08,.35], [5.94,.045,.13]],
  wood:   [[1,1,1], [1.997,.37,.74], [3.08,.2,.38]],
  bass:   [[1,1,1], [2,.34,.72], [3,.12,.5]]
};

function ensemble(ctx) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  // A soft, dark reflection sits behind the dry instruments.
  const echo = ctx.createDelay(1), low = ctx.createBiquadFilter(), wet = ctx.createGain();
  echo.delayTime.value = .355;
  low.frequency.value = 1900;
  wet.gain.value = .19;
  echo.connect(low).connect(wet);
  wet.connect(echo);
  wet.connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  let bus, step, bar, next, lastThunder = -Infinity;

  function section() {
    if (bus) bus.gain.setTargetAtTime(0, ctx.currentTime, .125);
    bus = ctx.createGain();
    bus.connect(master);
    bus.connect(echo);
    step = bar = 0;
    next = ctx.currentTime + .022;
  }
  function sound(source, t, length, attack, peak, out) {
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + length);
    source.connect(amp).connect(out);
    source.start(t);
    source.stop(t + length + .01);
  }
  function note(voice, n, t, level, length, pan = 0) {
    const out = ctx.createStereoPanner ? ctx.createStereoPanner() : bus;
    if (out !== bus) {
      out.pan.value = pan;
      out.connect(bus);
    }
    const flute = voice === 'flute';
    for (const [ratio, volume, decay] of voices[voice]) {
      const osc = ctx.createOscillator();
      osc.frequency.value = pitch(n) * ratio;
      if (flute) {
        osc.detune.setValueAtTime(-26, t);
        osc.detune.linearRampToValueAtTime(0, t + .12);
        for (let i = 1; i <= 9; i++) osc.detune.linearRampToValueAtTime(i % 2 ? 6 : -6, t + .12 + i * .103);
      } else if (voice === 'zither') {
        osc.detune.setValueAtTime(14, t);
        osc.detune.exponentialRampToValueAtTime(.2, t + .095);
      }
      sound(osc, t, length * decay, flute ? .16 : .011, level * volume, out);
    }
  }
  function air(t, hz, volume, length) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    filter.type = hz < 200 ? 'lowpass' : 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = .6;
    filter.connect(bus);
    sound(source, t, length, length * .19, volume, filter);
  }
  function thunder(power) {
    const t = ctx.currentTime + .11;
    if (t - lastThunder < .88) return;
    lastThunder = t;
    air(t, 146, .19 + power * .11, 2.7);
    air(t + .38, 99, .21, 2.2);
    const rumble = ctx.createOscillator();
    rumble.frequency.setValueAtTime(102, t);
    rumble.frequency.exponentialRampToValueAtTime(46, t + 1.25);
    sound(rumble, t, 1.8, .075, .055 + .025 * power, bus);
  }
  function schedule(type, power) {
    const {bpm, root, voice, bass, lines} = modes[type];
    const snow = type === 'snow';
    const interval = 30 / (bpm * (snow ? .87 + .29 * power : .96 + .08 * power));
    next = Math.max(next, ctx.currentTime + .006);
    while (next < ctx.currentTime + .14) {
      const line = lines[bar % 4], degree = line[step], t = next;
      const answer = bar % 8 >= 4;
      const velocity = (.74 + power * .26) * (step === 0 ? 1 : .86);
      if (!step) {
        const base = root + bass[bar % 4] - 5;
        note('bass', base, t, snow ? .072 : .116, 3.6, -.14);
        note('silk', base + 3, t + .048, .061, 3.1, .18);
        if (type === 'wind') air(t, 580 + 330 * power, .025, 3.5);
        if (type === 'rain' || type === 'storm') air(t, 2800, .009 + power * .007, 3.8);
      }
      if (degree !== null) {
        const n = root + degree;
        const level = snow ? .084 : voice === 'drops' ? .076 : voice === 'flute' ? .104 : .12;
        const duration = snow ? 3.9 : voice === 'drops' ? 1.35 : voice === 'flute' ? 2.3 : 2.8;
        const pan = snow ? .27 * Math.cos(bar * 3 + step) :
          voice === 'drops' ? .42 * Math.sin(bar * 7 + step * 4) : .08;
        note(voice, n, t, level * velocity, duration, pan);
        // A second music-box tine gradually comes forward in heavier snow.
        if (snow && power > .28 && line[step + 1] === null) {
          note('crystal', n + 3, t + interval * .57, .041 * (power - .28), 2.5, -pan);
        }
        // The second phrase has a trailing response in a different register.
        if (answer && line[step + 1] === null && step < line.length - 1) {
          note('silk', n + (degree > 4 ? -5 : 3), t + interval * .84, .052, 2.1, -.32);
        }
      } else if (step === 2 && type === 'storm') {
        note('wood', root - 5, t, .085, 1.1);
      }
      next += interval;
      if (++step === line.length) { step = 0; bar++; }
    }
  }
  return {master, section, schedule, thunder};
}

export function createMusic() {
  let ctx, band, timer, release, enabled = false;
  let mode = 'clear', strength = 0;
  const tick = () => band.schedule(mode, strength);

  function stop() {
    if (!enabled) return;
    enabled = false;
    clearInterval(timer);
    timer = undefined;
    band.master.gain.setTargetAtTime(0, ctx.currentTime, .037);
    release = setTimeout(() => {
      const old = ctx;
      ctx = band = null;
      old.close().catch(() => {});
    }, 225);
  }
  async function start() {
    clearTimeout(release);
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      ctx = new Audio();
      band = ensemble(ctx);
    }
    const active = ctx;
    enabled = true;
    try {
      await active.resume();
    } catch (err) {
      if (ctx === active && enabled) stop();
      throw err;
    }
    if (!enabled || active !== ctx || timer !== undefined) return;
    band.master.gain.setTargetAtTime(.69, ctx.currentTime, .07);
    band.section();
    tick();
    timer = setInterval(tick, 60);
  }
  function update(type, power = 0, strike = false) {
    const previous = mode;
    mode = Object.prototype.hasOwnProperty.call(modes, type) ? type : 'clear';
    strength = Number.isFinite(power) ? Math.min(1, Math.max(0, power)) : 0;
    if (!enabled || timer === undefined) return;
    if (mode !== previous) {
      band.section();
      tick();
    }
    if (strike && mode === 'storm') band.thunder(strength);
  }
  return {start, stop, update};
}
