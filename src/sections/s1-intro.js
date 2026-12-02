// Section 1 — Intro. On arrival (once the loader lifts) the "Eminence" script wipes up out of the dark
// and the shirt rises into the light. Scrolling then turns the shirt towards you while the script
// leaves, setting up the close-up in section 2.
//
// Composition: like the artwork itself, the script sits left and the shirt right. On phones the
// script goes on top and the shirt is centred and lower (see `aimX` / `aimY`).
export const aimX = () => (window.innerWidth < 768 ? 0 : -0.32); // camera looks left of the shirt → shirt appears right
export const aimY = () => (window.innerWidth < 768 ? 0.24 : 0); // phones: look above the shirt → shirt sits lower, under the script

export default {
  id: 1,
  startState: { shirt: { y: -0.22, rotY: -0.6 }, camera: { z: 3.2 } },

  mount({ el, gsap, stage, shirt, timeline, reduced, ready }) {
    const script = el.querySelector('.intro__script');

    // One-off intro, on time (not scroll): wipe the script in from the bottom, lift the shirt from below.
    // Reduced motion: everything simply visible.
    if (!reduced) {
      gsap.set(script, { clipPath: 'inset(100% 0% 0% 0%)' });
      if (shirt) gsap.set(shirt.lift.position, { y: -0.35 });
      ready.then(() => {
        gsap.to(script, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' });
        if (shirt) gsap.to(shirt.lift.position, { y: 0, duration: 2.2, ease: 'power3.out', delay: 0.2 });
        gsap.fromTo(el.querySelectorAll('.intro__meta'), { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.2, stagger: 0.15 });
      });
    }

    // Scrolling: the shirt turns towards you and rises; the camera eases in; the script leaves.
    const tl = timeline({ length: '+=150%', hold: true, first: true });
    if (shirt) {
      tl.fromTo(shirt.group.position, { y: -0.22 }, { y: 0, ease: 'power2.inOut', duration: 1 }, 0);
      tl.fromTo(shirt.group.rotation, { y: -0.6 }, { y: 0.15, ease: 'power2.inOut', duration: 1 }, 0);
    }
    const camY = (d) => () => aimY() + d;
    tl.fromTo(stage.camera.position, { x: aimX, y: camY(0.05), z: 3.2 }, { x: aimX, y: camY(0.02), z: 2.8, ease: 'power2.inOut', duration: 1 }, 0);
    tl.fromTo(stage.target, { x: aimX, y: aimY, z: 0 }, { x: aimX, y: aimY, z: 0, duration: 1 }, 0);
    tl.to(script, { opacity: 0, y: -60, ease: 'power2.in', duration: 0.4 }, 0.55);
    tl.to(el.querySelectorAll('.intro__meta'), { opacity: 0, duration: 0.2 }, 0.5);
  },
};
