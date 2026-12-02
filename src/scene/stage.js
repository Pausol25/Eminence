import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BRAND } from '../brand.js';

// The "stage": one WebGL canvas fixed behind the whole page.
// Sections never create their own renderer; they all animate objects on this one scene.
// That is what lets the T-shirt stay on screen while everything around it changes.
// (Adapted from the LP Spain Hub project: same stage, darker studio lighting for Eminence.)
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  // Cap the pixel ratio: retina screens at 3x would render 9x the pixels for little visible gain.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BRAND.ink);

  // A narrow field of view (35°) flattens perspective a bit: it feels like product photography.
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
  camera.position.set(0, 0, 3.2);
  // We animate a *target point* instead of camera rotation: tweening "where to look" is far more
  // intuitive than tweening angles. render() calls camera.lookAt(target) every frame.
  const target = new THREE.Vector3(0, 0, 0);

  // Dark studio lighting, like a garment shot on black:
  // - a soft, dim studio environment (RoomEnvironment) so the fabric has gentle all-round shading;
  // - a warm key light from the upper left that shapes the folds;
  // - a cool rim light from behind that draws a thin bright edge, separating the shirt from the black.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  const sun = new THREE.DirectionalLight('#fff4e6', 2.2); // key
  sun.position.set(-2.5, 3, 3);
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#dfe8ff', 2.6); // stronger now that the shirt is black
  rim.position.set(2, 1.5, -3);
  scene.add(rim);

  const frameCallbacks = [];
  const drift = { enabled: false, x: 0, y: 0, tx: 0, ty: 0 };
  const offset = new THREE.Vector3();
  const clock = new THREE.Clock();

  // The canvas's CSS box (full screen, see styles.css) decides its size; the drawing buffer and the
  // camera follow it. We compare sizes every frame instead of trusting 'resize' events: phone
  // toolbars and device emulation can change the visible area without firing one. The check is
  // two number comparisons, so it costs nothing, and the aspect can never disagree with the screen.
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); // false = don't touch the CSS size, only the drawing buffer
    camera.aspect = w / h;
    // Tall screens (phones) see less sideways. Zoom out just enough that the whole T-shirt (sleeves
    // included) still fits across a portrait phone; landscape screens keep the full framing.
    camera.zoom = Math.min(1, camera.aspect / 0.95);
    camera.updateProjectionMatrix();
  }
  const size = new THREE.Vector2();
  function resizeIfNeeded() {
    renderer.getSize(size);
    if (size.x !== canvas.clientWidth || size.y !== canvas.clientHeight) resize();
  }
  resize();

  return {
    renderer,
    scene,
    camera,
    target,
    sun,
    setBackground(hex) {
      scene.background.set(hex);
    },
    onFrame(fn) {
      frameCallbacks.push(fn);
    },
    // Mouse drift: the camera leans a little towards the pointer. GSAP owns camera.position (scroll),
    // so we add the offset only for the moment of drawing and then take it off again — the scroll
    // animation never sees it. The offset eases towards its target, so it feels weighty, not twitchy.
    enableDrift() {
      drift.enabled = true;
      window.addEventListener('pointermove', (e) => {
        drift.tx = (e.clientX / window.innerWidth) * 2 - 1;
        drift.ty = (e.clientY / window.innerHeight) * 2 - 1;
      });
      document.addEventListener('pointerleave', () => (drift.tx = drift.ty = 0));
    },
    render() {
      resizeIfNeeded();
      const dt = clock.getDelta();
      frameCallbacks.forEach((fn) => fn(dt));
      camera.lookAt(target);
      if (drift.enabled) {
        drift.x += (drift.tx - drift.x) * 0.05;
        drift.y += (drift.ty - drift.y) * 0.05;
        // Scale with distance, so close-ups drift a little and wide shots a bit more.
        const k = 0.035 * camera.position.distanceTo(target);
        offset.set(drift.x * k, -drift.y * k * 0.6, 0).applyQuaternion(camera.quaternion); // in screen directions
        camera.position.add(offset);
        camera.lookAt(target);
        renderer.render(scene, camera);
        camera.position.sub(offset);
        camera.lookAt(target);
      } else {
        renderer.render(scene, camera);
      }
    },
    resize,
  };
}

// Background colors are tweened channel by channel. GSAP can't tween a hex string on a
// THREE.Color, but it can tween its r/g/b numbers, so we hand it { r, g, b } objects.
export function rgb(hex) {
  const c = new THREE.Color(hex);
  return { r: c.r, g: c.g, b: c.b };
}
