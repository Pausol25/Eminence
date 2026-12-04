import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';
import { teeOut } from './s3b-top.js';

// Section 5 — Drop 001. The two pieces together for the first time: the tee comes back from the
// left and hangs beside the top, both angled slightly towards each other, framed by the huge
// condensed headline: "DROP 001" above, "COMING SOON" below.
// On phones they overlap (the top a little in front), so both still fit across the screen.
const pairX = () => (window.innerWidth < 768 ? 0.27 : 0.5);

export default {
  id: 5,
  mount({ el, stage, shirt, top, timeline }) {
    const tl = timeline({ length: '+=200%' });
    tl.fromTo(stage.camera.position, { x: 0, y: 0.13, z: 1.85 }, { x: 0, y: 0.04, z: 3.3, ease: 'power2.inOut', duration: 0.5 }, 0);
    tl.fromTo(stage.target, { x: 0, y: 0.12, z: 0 }, { x: 0, y: 0.02, z: 0, ease: 'power2.inOut', duration: 0.5 }, 0);
    if (shirt) {
      tl.fromTo(shirt.group.position, { x: teeOut, z: 0 }, { x: () => -pairX(), z: -0.12, ease: 'power3.out', duration: 0.5 }, 0);
      tl.fromTo(shirt.group.rotation, { y: Math.PI * 2 + 0.6 }, { y: Math.PI * 2 + 0.22, ease: 'power3.out', duration: 0.5 }, 0);
    }
    if (top) {
      tl.fromTo(top.group.position, { x: 0, z: 0 }, { x: pairX, z: 0.12, ease: 'power2.inOut', duration: 0.5 }, 0);
      tl.fromTo(top.group.rotation, { y: Math.PI * 2 }, { y: Math.PI * 2 - 0.22, ease: 'power2.inOut', duration: 0.5 }, 0);
    }
    revealHeading(tl, el.querySelector('.drop__top'), 0.2, { splitLines });
    revealHeading(tl, el.querySelector('.drop__bottom'), 0.32, { splitLines });
    tl.fromTo(el.querySelector('.drop__note'), { opacity: 0 }, { opacity: 0.7, duration: 0.1, immediateRender: true }, 0.5);
  },
};
