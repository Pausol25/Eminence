import { aimX, aimY } from './s1-intro.js';
import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';

// Section 2 — The print. The camera closes in on the chest until the print fills the frame,
// with a slight angle so the folds read. One short line of copy.
export default {
  id: 2,
  mount({ el, stage, shirt, timeline }) {
    const tl = timeline({ length: '+=200%' });
    // Close-up framing: aim at the print's centre, slightly from the right so the fabric curve shows.
    tl.fromTo(stage.camera.position, { x: aimX, y: () => aimY() + 0.02, z: 2.8 }, { x: 0.14, y: 0.0, z: 1.08, ease: 'power2.inOut', duration: 0.6 }, 0);
    tl.fromTo(stage.target, { x: aimX, y: aimY, z: 0 }, { x: 0, y: -0.05, z: 0.15, ease: 'power2.inOut', duration: 0.6 }, 0);
    if (shirt) tl.fromTo(shirt.group.rotation, { y: 0.15 }, { y: 0, ease: 'power2.inOut', duration: 0.6 }, 0);
    // ...then a very slow drift across the print while the line is on screen.
    tl.fromTo(stage.camera.position, { x: 0.14 }, { x: -0.08, duration: 0.4 }, 0.6);
    revealHeading(tl, el.querySelector('.print__title'), 0.45, { splitLines, index: el.querySelector('.section-index') });
  },
};
