import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';
import { mountSignupForm } from '../ui/signupForm.js';
import { content } from '../content.js';

// Section 6 — Join the list. The two pieces step back and rise, out of the way, and the form arrives.
export default {
  id: 6,
  mount({ el, stage, shirt, top, timeline }) {
    mountSignupForm(el.querySelector('.signup__form'), { action: content.mailchimpAction });
    if (content.instagram) {
      const ig = el.querySelector('.signup__ig');
      ig.href = content.instagram;
      ig.hidden = false;
    }

    const tl = timeline({ length: '+=120%' });
    // Desktop: the camera slides left so the garments move to the right half, clear of the headline and form.
    const side = () => (window.innerWidth < 768 ? 0 : -0.8);
    tl.fromTo(stage.camera.position, { x: 0, y: 0.04, z: 3.3 }, { x: side, y: -0.25, z: 4.4, ease: 'power2.inOut', duration: 0.6 }, 0);
    tl.fromTo(stage.target, { x: 0, y: 0.02, z: 0 }, { x: side, y: 0, z: 0, ease: 'power2.inOut', duration: 0.6 }, 0);
    // The pair closes up (the top slightly in front), so both stay on screen beside the form.
    const phone = () => window.innerWidth < 768;
    if (shirt) tl.fromTo(shirt.group.position, { x: () => (phone() ? -0.27 : -0.5), y: 0 }, { x: () => (phone() ? -0.2 : -0.08), y: 0.2, ease: 'power2.inOut', duration: 0.6 }, 0);
    if (top) tl.fromTo(top.group.position, { x: () => (phone() ? 0.27 : 0.5), y: 0 }, { x: () => (phone() ? 0.2 : 0.4), y: 0.2, ease: 'power2.inOut', duration: 0.6 }, 0);
    revealHeading(tl, el.querySelector('.signup__title'), 0.25, { splitLines });
    tl.fromTo(el.querySelector('.signup__body'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2, ease: 'power3.out', immediateRender: true }, 0.4);
  },
};
