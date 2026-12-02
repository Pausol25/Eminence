import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';

// Section 4 — Drop 001. The shirt hangs front-on in the centre; a huge condensed headline frames it:
// "DROP 001" above, "COMING SOON" below.
export default {
  id: 4,
  mount({ el, stage, shirt, timeline }) {
    const tl = timeline({ length: '+=200%' });
    tl.fromTo(stage.camera.position, { x: 0, y: 0.06, z: 2.6 }, { x: 0, y: 0.02, z: 3.0, ease: 'power2.inOut', duration: 0.5 }, 0);
    if (shirt) tl.fromTo(shirt.group.position, { y: 0 }, { y: 0.02, ease: 'power2.inOut', duration: 0.5 }, 0);
    revealHeading(tl, el.querySelector('.drop__top'), 0.2, { splitLines });
    revealHeading(tl, el.querySelector('.drop__bottom'), 0.32, { splitLines });
    tl.fromTo(el.querySelector('.drop__note'), { opacity: 0 }, { opacity: 0.7, duration: 0.1, immediateRender: true }, 0.5);
  },
};
