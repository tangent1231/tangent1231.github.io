// Use metric 3D landmarks. Ratios of distances are independent of hand size,
// handedness, camera aspect ratio and the direction in which the palm faces.
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const scale = (value, low, high) => Math.max(0, Math.min(1, (value - low) / (high - low)));

export function measureOpenness(points) {
  const d = (a, b) => distance(points[a], points[b]);
  const width = Math.max(1e-5, d(5, 17));
  let extension = 0;
  for (const tip of [8, 12, 16, 20]) {
    // The straight line from wrist to fingertip gets shorter as the finger
    // curls, while the summed lengths along that finger remain nearly fixed.
    const path = d(0, tip - 3) + d(tip - 3, tip - 2) + d(tip - 2, tip - 1) + d(tip - 1, tip);
    extension += scale(d(0, tip) / Math.max(1e-5, path), 0.50, 0.95) / 4;
  }
  const thumb = scale(d(4, 5) / width, 0.45, 1.03);
  const spread = scale(d(8, 20) / width, 0.95, 1.68);
  return scale(extension * (0.76 + 0.10 * spread) + thumb * 0.14, 0.045, 0.94);
}

export async function loadModel() {
  const { FilesetResolver, HandLandmarker } = await import('./vendor/vision_bundle.mjs');
  if (!await FilesetResolver.isSimdSupported()) {
    throw new DOMException('WebAssembly SIMD is required', 'NotSupportedError');
  }
  const base = new URL('./vendor', import.meta.url).href;
  const files = await FilesetResolver.forVisionTasks(base);
  return HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: base + '/hand_landmarker.task', delegate: 'CPU' },
    runningMode: 'VIDEO',
    numHands: 1
  });
}

export function detect(model, frame, time) {
  const { landmarks, worldLandmarks } = model.detectForVideo(frame, time);
  if (!worldLandmarks[0] || !landmarks[0]) return null;
  return { landmarks: landmarks[0], openness: measureOpenness(worldLandmarks[0]) };
}

// Keep inference off the animation thread when OffscreenCanvas is available.
// The classic worker is needed because this MediaPipe loader uses importScripts.
function openWorker(session) {
  const worker = new Worker(new URL('./hand-worker.js', import.meta.url));
  session.worker = worker;
  let done, fail;
  worker.onmessage = ({ data }) => data.error ? fail(new Error(data.error)) : done(data.result);
  worker.onerror = event => fail(new Error(event.message));
  const send = (bitmap, time) => new Promise((resolve, reject) => {
    done = resolve;
    fail = reject;
    worker.postMessage({ bitmap, time }, bitmap ? [bitmap] : []);
  });
  return send().then(() => async (video, time) => {
    const bitmap = await createImageBitmap(video);
    if (session.signal.aborted) {
      bitmap.close();
      return null;
    }
    return send(bitmap, time);
  });
}

async function openDetector(session) {
  if (window.Worker && window.OffscreenCanvas && window.createImageBitmap) {
    try {
      return await openWorker(session);
    } catch (error) {
      session.worker?.terminate();
      if (session.signal.aborted) throw error;
      // Some mobile browsers expose OffscreenCanvas without WebGL in workers.
    }
  }
  const model = await loadModel();
  if (session.signal.aborted) model.close();
  else session.model = model;
  return (video, time) => detect(model, video, time);
}

function release(stream) {
  stream?.getTracks().forEach(track => track.stop());
}

export function createTracker(video, { onFrame, onStatus }) {
  let current = null;

  function stop() {
    const session = current;
    if (!session) return;
    current = null;
    session.controller.abort();
    cancelAnimationFrame(session.frame);
    session.worker?.terminate();
    release(session.stream);
    video.pause();
    video.srcObject = null;
    session.model?.close();
  }

  async function start() {
    stop();
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new DOMException('Camera requires HTTPS and a supported browser', 'NotSupportedError');
    }
    const controller = new AbortController();
    const { signal } = controller;
    const session = current = { controller, signal };
    const cancelled = new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
    const ended = () => {
      if (signal.aborted) return;
      stop();
      onStatus('ended');
    };
    window.addEventListener('pagehide', ended, { signal });
    onStatus('loading');

    try {
      const permission = navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
        audio: false
      }).then(stream => {
        // The permission prompt can outlive a cancellation or a new session.
        if (signal.aborted) release(stream);
        else session.stream = stream;
      });
      await Promise.race([permission, cancelled]);
      if (signal.aborted) return;
      const track = session.stream.getVideoTracks()[0];
      if (!track || track.readyState === 'ended') throw new DOMException('No video track', 'NotFoundError');
      track.addEventListener('ended', ended, { signal });
      video.muted = true;
      video.playsInline = true;
      video.srcObject = session.stream;
      const ready = Promise.all([openDetector(session), video.play()]);
      const result = await Promise.race([ready, cancelled]);
      if (signal.aborted) return;
      const [predict] = result;
      let lastTime = -Infinity;
      let lastFrame = -1;
      let filtered = null;
      async function update(time) {
        if (signal.aborted) return;
        // Only one prediction in flight. Skip repeats on high-refresh displays.
        if (video.readyState >= 2 && video.currentTime !== lastFrame && time - lastTime >= 32) {
          lastFrame = video.currentTime;
          try {
            const frame = await predict(video, time);
            if (signal.aborted) return;
            const weight = 1 - Math.exp(-(time - lastTime) / 68);
            lastTime = time;
            if (frame) {
              filtered = filtered === null ? frame.openness : filtered + (frame.openness - filtered) * weight;
              frame.openness = filtered < 0.01 ? 0 : filtered > 0.99 ? 1 : filtered;
            } else filtered = null;
            onFrame(frame);
          } catch {
            ended();
            return;
          }
        }
        if (!signal.aborted) session.frame = requestAnimationFrame(update);
      }
      onStatus('ready');
      if (!signal.aborted) session.frame = requestAnimationFrame(update);
    } catch (error) {
      if (signal.aborted) return;
      stop();
      throw error;
    }
  }

  return { start, stop };
}
