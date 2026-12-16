# Browser hand tracking

MediaPipe by Google, distributed under the [Apache License 2.0](LICENSE).

* [MediaPipe Tasks Vision 0.10.21](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.21) supplies the original ES module, JavaScript loader and SIMD WebAssembly binary. These three files are extracted from the [npm tarball](https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz). Development files, alternate module formats and the legacy non-SIMD build are omitted.
* [Hand Landmarker Full](https://huggingface.co/litert-community/MediaPipe-HandLandmarker-Full) is Google's unmodified [float16 version 1 model bundle](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task), containing the palm and hand landmark detectors.

These files are fetched from the same site only after the visitor enables gesture control. The app passes camera frames to the model in browser memory. Manual control works without the model.

SHA-256

```
fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1  hand_landmarker.task
40f4123dfcd75cfa58add046919cc6f52fde66f009ff582997c09ba54c6ba27c  vision_bundle.mjs
4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb  vision_wasm_internal.js
f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7  vision_wasm_internal.wasm
```

## 3D flower renderer

[Three.js r170](https://www.npmjs.com/package/three/v/0.170.0) is distributed under the [MIT license](three-LICENSE.txt). The unmodified build/three.module.min.js module loads from this site only when the 3D or comparison view is opened.
