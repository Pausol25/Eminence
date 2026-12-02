// Section 3 — The garment. The camera pulls back and the shirt turns one full circle, showing the
// plain back and the sleeves. Two facts Pau confirmed appear on either side as it turns.
export default {
  id: 3,
  mount({ el, stage, shirt, timeline, reduced }) {
    const tl = timeline({ length: '+=250%' });
    tl.fromTo(stage.camera.position, { x: -0.08, y: 0.0, z: 1.08 }, { x: 0, y: 0.06, z: 2.6, ease: 'power2.inOut', duration: 0.3 }, 0);
    tl.fromTo(stage.target, { x: 0, y: -0.05, z: 0.15 }, { x: 0, y: 0, z: 0, ease: 'power2.inOut', duration: 0.3 }, 0);
    // A full turn (2π). Ending on 2π instead of 0 keeps the motion continuous; it looks the same.
    if (shirt) tl.fromTo(shirt.group.rotation, { y: 0 }, { y: Math.PI * 2, ease: 'power1.inOut', duration: 0.65 }, 0.25);
    const [a, b] = el.querySelectorAll('.garment__fact');
    tl.fromTo(a, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.1, ease: 'power3.out', immediateRender: true }, 0.3);
    tl.fromTo(b, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.1, ease: 'power3.out', immediateRender: true }, 0.5);
    // The facts clear away at the end of the turn. Not in reduced-motion mode: there the section jumps
    // straight to its final picture, and that picture should still show the facts.
    if (!reduced) tl.to([a, b], { opacity: 0, duration: 0.08 }, 0.9);
  },
};
