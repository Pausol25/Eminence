import * as THREE from 'three';

// Loading screen: the Logistics+ logo and a progress bar, shown from the very first paint (it's in
// index.html) until the heavy assets — mainly the two 8192 px NASA maps — have arrived. Without it
// the page would start with an empty map that pops in a second later.
//
// three.js routes every TextureLoader through one shared "loading manager"; listening to it gives
// us real progress (items loaded / items total) for free.
export function createLoader({ gsap, reduced }) {
  const el = document.getElementById('loader');
  const bar = el.querySelector('.loader__bar i');
  const pct = el.querySelector('.loader__pct');
  const manager = THREE.DefaultLoadingManager;
  let shown = 0;

  const setProgress = (p) => {
    shown = Math.max(shown, p); // never go backwards (new items can join the queue mid-way)
    bar.style.transform = `scaleX(${shown})`;
    pct.textContent = `${Math.round(shown * 100)}%`;
  };
  manager.onProgress = (_url, loaded, total) => setProgress(loaded / total);

  let done;
  let started = false; // has anything been queued at all?
  const finished = new Promise((resolve) => (done = resolve));
  manager.onStart = () => (started = true);
  manager.onLoad = () => done();
  setTimeout(() => done(), 12000); // safety net: never block the page if something hangs

  // Hide once everything is loaded. Returns a promise so the page can wait before enabling scroll.
  async function hide() {
    if (!started) done(); // nothing to wait for (e.g. no model requested yet)
    await finished;
    setProgress(1);
    if (reduced) {
      el.remove();
      return;
    }
    await gsap
      .timeline()
      .to(el.querySelector('.loader__inner'), { opacity: 0, y: -20, duration: 0.45, ease: 'power2.in', delay: 0.15 })
      .to(el, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }); // the panel lifts like a curtain
    el.remove();
  }
  return { hide };
}
