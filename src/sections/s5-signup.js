import { revealHeading } from './timeline.js';
import { splitLines } from '../lib/text.js';
import { mountSignupForm } from '../ui/signupForm.js';
import { content } from '../content.js';

// Section 5 — Join the list. The shirt steps back and rises, out of the way, and the form arrives.
export default {
  id: 5,
  mount({ el, stage, shirt, timeline }) {
    mountSignupForm(el.querySelector('.signup__form'), { action: content.mailchimpAction });
    if (content.instagram) {
      const ig = el.querySelector('.signup__ig');
      ig.href = content.instagram;
      ig.hidden = false;
    }

    const tl = timeline({ length: '+=120%' });
    // Desktop: the camera slides left so the shirt moves to the right half, clear of the headline and form.
    const side = () => (window.innerWidth < 768 ? 0 : -0.75);
    tl.fromTo(stage.camera.position, { x: 0, y: 0.02, z: 3.0 }, { x: side, y: -0.25, z: 4.4, ease: 'power2.inOut', duration: 0.6 }, 0);
    tl.fromTo(stage.target, { x: 0, y: 0, z: 0 }, { x: side, y: 0, z: 0, ease: 'power2.inOut', duration: 0.6 }, 0);
    if (shirt) tl.fromTo(shirt.group.position, { y: 0.02 }, { y: 0.2, ease: 'power2.inOut', duration: 0.6 }, 0);
    revealHeading(tl, el.querySelector('.signup__title'), 0.25, { splitLines });
    tl.fromTo(el.querySelector('.signup__body'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2, ease: 'power3.out', immediateRender: true }, 0.4);
  },
};
