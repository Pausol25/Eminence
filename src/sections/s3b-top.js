import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';

// Section 4 — The top (scene 2). Scrolling on from the tee's full turn: the tee slides away to the
// left and the second piece, the cami top, swings in from the right. The camera settles on it, a headline rises, and it turns once.
// (File named 3b because it sits between the tee's turn and the drop.)

// Where the top waits before its scene (off-screen right, turned away). main.js's reset uses it too.
export const TOP_START = { x: 2.6, rotY: -0.9 };
// How far left the tee leaves: off-screen on any screen.
export const teeOut = () => (window.innerWidth < 768 ? -2.2 : -2.8);

export default {
  id: 4,
  mount({ el, stage, shirt, top, timeline, reduced }) {
    const tl = timeline({ length: '+=300%' });

    // Scene change: the tee exits.
    if (shirt) {
      tl.fromTo(shirt.group.position, { x: 0 }, { x: teeOut, ease: 'power2.in', duration: 0.35 }, 0);
      tl.fromTo(shirt.group.rotation, { y: Math.PI * 2 }, { y: Math.PI * 2 + 0.6, ease: 'power2.in', duration: 0.35 }, 0);
    }

    // The top swings in and the camera frames it (it's shorter and hangs higher, so the camera looks up a little).
    if (top) {
      tl.fromTo(top.group.position, { x: TOP_START.x }, { x: 0, ease: 'power3.out', duration: 0.4 }, 0.12);
      tl.fromTo(top.group.rotation, { y: TOP_START.rotY }, { y: 0, ease: 'power3.out', duration: 0.4 }, 0.12);
    }
    tl.fromTo(stage.camera.position, { x: 0, y: 0.06, z: 2.6 }, { x: 0, y: 0.13, z: 1.85, ease: 'power2.inOut', duration: 0.45 }, 0.1);
    tl.fromTo(stage.target, { x: 0, y: 0, z: 0 }, { x: 0, y: 0.12, z: 0, ease: 'power2.inOut', duration: 0.45 }, 0.1);

    revealHeading(tl, el.querySelector('.top__title'), 0.42, { splitLines, index: el.querySelector('.section-index') });

    // One full turn, with its two facts.
    if (top) tl.fromTo(top.group.rotation, { y: 0 }, { y: Math.PI * 2, ease: 'power1.inOut', duration: 0.4 }, 0.56);
    const [a, b] = el.querySelectorAll('.top__fact');
    tl.fromTo(a, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.08, ease: 'power3.out', immediateRender: true }, 0.6);
    tl.fromTo(b, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.08, ease: 'power3.out', immediateRender: true }, 0.7);
    if (!reduced) tl.to([a, b], { opacity: 0, duration: 0.06 }, 0.94);
  },
};
