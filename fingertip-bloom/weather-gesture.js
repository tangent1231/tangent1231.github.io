const clamp = n => Math.max(0, Math.min(1, n));
const mix = (a, b, weight) => a + (b-a)*weight;

// Use lengths relative to the palm, independent of handedness and camera distance.
// A straight finger must also reach away from the wrist (exclude folded knuckles).
function classify(p, openness) {
  const d = (i,j) => Math.hypot(p[i].x-p[j].x, p[i].y-p[j].y, (p[i].z??0)-(p[j].z??0));
  const palm = Math.max(d(0,9), d(5,17), .001);
  function extended(tip) {
    const root = tip-3;
    const path = d(root,tip-2) + d(tip-2,tip-1) + d(tip-1,tip);
    return d(root,tip) > .8*path && d(0,tip) > d(0,tip-2)+.12*palm;
  }
  const [index,middle,ring,little] = [8,12,16,20].map(extended);
  // Foreshortening can make a folded thumb look far from the index joint.
  if (openness < .12 && !index && !middle) return 'clear';
  if (index && middle && ring && little) return 'sun';
  // The pinky must curl back toward the palm. Allow a dead zone between
  // a V, three raised fingers and an open palm while a finger is unfolding.
  if (index && middle && ring && !little && d(0,20)<d(0,18)+.08*palm &&
      d(0,16)>d(0,14)+.18*palm) return 'snow';
  if (!ring && !little) {
    if (index && middle && d(8,12) > Math.max(.3*palm, 1.18*d(5,9))) return 'storm';
    if (index && !middle && p[8].y < p[5].y-.15*palm) return 'rain';
    if (!index && !middle && openness < .28 && d(4,5)<.93*palm) return 'clear';
  }
  return null;
}

export function createInterpreter() {
  let stable, candidate, since, previous, lastStrike;
  let trail, windUntil, windPower;
  function reset() {
    stable = candidate = null;
    since = previous = lastStrike = windUntil = -Infinity;
    trail = [];
    windPower = 0;
  }
  reset();

  // Measure displacement over a short window, not the velocity between adjacent
  // noisy observations. A raised or lowered hand should not produce a gust.
  function wave(x,y,now) {
    trail.push({x,y,now});
    while (now-trail[0].now > 255) trail.shift();
    const start = trail[0], dt = now-start.now;
    const dx = Math.abs(x-start.x), dy = Math.abs(y-start.y);
    const speed = dx * 1000 / Math.max(1,dt);
    if (dt >= 75 && dx > .10 && dx > dy*1.35 && speed > .56) {
      windPower = Math.max(windPower*clamp((windUntil-now)/2000),clamp(speed/1.7));
      windUntil = now + 2000;
    }
    return now < windUntil;
  }

  function read(frame, now) {
    const p = frame?.landmarks;
    if (now-previous > 350 || now < previous) reset();
    if (p?.length !== 21 || !p.every(pt => Number.isFinite(pt?.x) && Number.isFinite(pt?.y))) {
      trail = [];
      candidate = null;
      return null;
    }
    const dt = now-previous;
    previous = now;
    let type = classify(p,frame.openness);
    const focus = type==='snow' ? [8,12,16] : type==='storm' ? [8,12] :
      type==='rain' ? [8] : [0,5,9,13,17];
    const mean = axis => focus.reduce((sum,i) => sum+p[i][axis],0)/focus.length;
    const x = clamp(1-mean('x')), y = clamp(mean('y'));
    if (type==='sun') {
      if (wave(x,y,now)) type='wind';
    } else trail = [];

    if (candidate !== type) {
      candidate = type;
      since = now;
    }
    const changed = stable?.type !== type;
    // Give transient poses a short grace period, never replay a lightning event.
    if (changed && now-since < (type ? 110 : 185)) return stable && {...stable, strike:false};
    if (!type) {
      stable = null;
      return null;
    }
    if (type!=='wind') windUntil = -Infinity;
    const strength = type==='clear' ? 0 :
      type==='wind' ? windPower*(.5+.5*clamp((windUntil-now)/2000)) :
      type==='sun' ? clamp(frame.openness) : clamp((.95-y)/.85);
    const weight = 1-Math.exp(-dt/65);
    const filtered = (key,value) => changed ? value : mix(stable[key],value,weight);
    const strike = type==='storm' && now-lastStrike >= (changed ? 900 : 3000);
    if (strike) lastStrike = now;
    stable = {type, x:filtered('x',x), y:filtered('y',y), power:filtered('power',strength)};
    return {...stable,strike};
  }
  return {read,reset};
}
