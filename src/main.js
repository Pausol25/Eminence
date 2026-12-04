import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createStage } from './scene/stage.js';
import * as THREE from 'three';
import { loadShirt, flatShirt, TOP, TEE } from './scene/shirt.js';
import { makePrintTexture } from './scene/printTexture.js';
import { sections } from './sections/index.js';
import { aimX, aimY } from './sections/s1-intro.js';
import { TOP_START } from './sections/s3b-top.js';
import { sectionFromQuery, withTimeout } from './lib/math.js';
import { sectionTimeline, reducedProgress } from './sections/timeline.js';
import { createLoader } from './ui/loader.js';
import { BRAND } from './brand.js';

gsap.registerPlugin(ScrollTrigger);

// Respect the visitor's "reduce motion" setting (or force it with ?reducedMotion=1 for testing).
const reduced =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  new URLSearchParams(window.location.search).get('reducedMotion') === '1';

// Start listening for asset progress before anything heavy (the T-shirt model) is requested.
const loader = createLoader({ gsap, reduced });

// Any canvas text must be drawn with the real fonts, so wait for them.
await Promise.all([`400 64px ${BRAND.fontHead}`, `400 16px "${BRAND.fontBody}"`].map((f) => document.fonts.load(f))).catch(() => {});

// Fold shadows (ambient occlusion) only on desktop-class screens: they cost GPU time phones need.
const desktop = window.innerWidth >= 768 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const stage = createStage(document.getElementById('stage'), { ao: desktop });

// The print first (100 KB): the artwork, turned into the off-white print texture.
const art = await withTimeout(new THREE.ImageLoader().loadAsync(`${import.meta.env.BASE_URL}art/eminence-print.webp`), 8000, null);
const print = art ? makePrintTexture(art) : null;
// The back print: the girl + "Eminence" script, black-on-white artwork → its black lines in off-white.
const backArt = await withTimeout(new THREE.ImageLoader().loadAsync(`${import.meta.env.BASE_URL}art/eminence-back.webp`), 8000, null);
const backPrint = backArt ? makePrintTexture(backArt, { crop: false, darkMarks: true }) : null;

// The hero T-shirt (the loading screen waits for it). It gets at most 12 s: on a stalled phone
// connection, or if it fails, the page carries on with a flat silhouette of the shirt instead
// (?fallback=1 forces that, for testing).
const forceFallback = new URLSearchParams(window.location.search).get('fallback') === '1';
// The second piece, the cami crop top, loads alongside it.
const base = import.meta.env.BASE_URL;
const [model, topModel] = forceFallback
  ? [null, null]
  : await Promise.all([withTimeout(loadShirt(base + TEE.url, TEE), 12000, null), withTimeout(loadShirt(base + TOP.url, TOP), 12000, null)]);
if (!model && !forceFallback) console.warn('T-shirt model unavailable: showing the flat fallback.');
if (model && print) model.applyPrint(print, { x: 0.02, y: 0.03, width: 0.46, straight: true, depth: 0.4 }); // big on the chest and belly, inside the boxy front (so the script's E stays clear of the side seam)
if (model && backPrint) model.applyPrint(backPrint, { side: 'back', x: -0.15, y: -0.02, height: 0.56, straight: true, depth: 0.4 }); // back, on the right
const shirt = model || flatShirt(print);
stage.scene.add(shirt.group);
stage.onFrame(shirt.tick);
// The top wears the face print, smaller, on the midriff. Without the 3D model there is no top: the
// sections simply skip it.
const top = model ? topModel : null;
if (top && print) top.applyPrint(print, { y: -0.07, width: 0.31, straight: true, depth: 0.5 }); // big and centred, like the tee
if (top && backPrint) top.applyPrint(backPrint, { side: 'back', x: -0.07, y: -0.02, height: 0.42, straight: true, depth: 0.5 }); // back, on the right, like the tee
if (top) top.lift.position.y = TOP.hang;
if (top) {
  stage.scene.add(top.group);
  stage.onFrame(top.tick);
}

// Smooth scrolling (off for reduced motion). ScrollTrigger follows the smoothed position.
const lenis = reduced ? null : new Lenis({ lerp: 0.09 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
}
gsap.ticker.lagSmoothing(0);

// Shared scene objects are added to ctx as they are built (the shirt in Task 2).
// `resets` holds functions that put shared objects back to the opening picture (see refresh below).
// `ready` resolves when the loading curtain has lifted: one-off intro animations wait for it.
let markReady;
const ready = new Promise((resolve) => (markReady = resolve));
const ctx = { stage, shirt, top, gsap, ScrollTrigger, lenis, reduced, ready, resets: [] };

// Opening picture of the shared objects (section 1's start). The refresh handler restores it before
// replaying the sections, so a resize mid-page never leaves stale values on screen.
ctx.resets.push(() => {
  if (shirt) {
    shirt.group.position.set(0, -0.22, 0);
    shirt.group.rotation.set(0, -0.6, 0);
  }
  if (top) {
    top.group.position.set(TOP_START.x, 0, 0); // waiting off-screen to the right until its scene
    top.group.rotation.set(0, TOP_START.rotY, 0);
  }
  stage.camera.position.set(aimX(), aimY() + 0.05, 3.2);
  stage.target.set(aimX(), aimY(), 0);
});
ctx.resets[0]();
sections.forEach((s) => {
  const el = document.querySelector(`[data-section="${s.id}"]`);
  const timeline = (opts) => sectionTimeline({ ...ctx, el }, opts);
  s.mount({ ...ctx, el, timeline });
});

gsap.ticker.add(() => stage.render());

// After every refresh (resize, load), reset the scene to the opening picture and replay the sections
// in order up to the current scroll. Sections share objects, so this keeps one correct picture.
// (Lesson learned on LP Spain: STYLE-GUIDE.md §10.1.)
ScrollTrigger.addEventListener('refresh', () => {
  lenis?.resize();
  ctx.resets.forEach((fn) => fn());
  ScrollTrigger.getAll()
    .sort((a, b) => a.start - b.start)
    .forEach((st) => {
      const p = reduced ? reducedProgress(st) : st.progress;
      if (p > 0) st.animation.progress(0).progress(p);
    });
});

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!reduced && finePointer) stage.enableDrift();
if (!reduced) shirt.setSway(true);
if (!reduced) top?.setSway(true); // the shirt sways very slightly, as if hanging

// ?section=N → jump straight into that section (developer shortcut).
const jump = sectionFromQuery(window.location.search, sections.length);

// Hold scrolling until assets are loaded, then lift the loading curtain.
lenis?.stop();
loader.hide().then(() => {
  document.body.classList.remove('is-loading');
  lenis?.start();
  markReady();
  ScrollTrigger.refresh();
  if (jump) {
    const el = document.querySelector(`[data-section="${sections[jump - 1].id}"]`);
    const st = ScrollTrigger.getAll().find((t) => t.trigger === el);
    const top = st ? st.start : 0;
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo(0, top);
    ScrollTrigger.update();
  }
});

window.__em = ctx; // handy for poking at the scene from the browser console
