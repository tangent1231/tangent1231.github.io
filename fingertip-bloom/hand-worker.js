// Application worker. The MediaPipe 0.10.21 WASM loader needs a classic worker.
let detector, model;
self.onmessage = async ({ data: { bitmap, time } }) => {
  try {
    if (!bitmap) {
      detector = await import('./hand.js');
      model = await detector.loadModel();
      self.postMessage({ result: null });
    } else {
      self.postMessage({ result: detector.detect(model, bitmap, time) });
    }
  } catch (error) {
    self.postMessage({ error: error.message || 'Hand tracking failed' });
  } finally {
    bitmap?.close();
  }
};
