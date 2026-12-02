// One place that builds every section's pinned scroll timeline, so the rules live here once:
//
// - Normal: the section is pinned and `scrub`bed — the scroll position IS the playhead.
// - Reduced motion (the visitor asked their OS for less motion): still pinned, but no scrubbing.
//   Entering a section jumps it straight to its final picture; going back above it resets it.
//   Section 1 is the exception (`hold`): it keeps its opening picture (the title) until you leave it.
export function sectionTimeline({ gsap, ScrollTrigger, el, reduced }, { length, hold = false, first = false }) {
  // Shared 3D objects: a section must NOT apply its "from" values until it's actually reached
  // (immediateRender: false). Section 1 is the one that defines the opening picture, so it may.
  const defaults = first ? { ease: 'none' } : { ease: 'none', immediateRender: false };

  const scrollTrigger = {
    trigger: el,
    start: 'top top',
    end: pinLength(length, reduced),
    pin: true,
    invalidateOnRefresh: true, // re-read function-based values (window-size dependent) on resize
    lpHold: hold, // read by reducedProgress() below
  };

  if (!reduced) {
    return gsap.timeline({ defaults, scrollTrigger: { ...scrollTrigger, scrub: true } });
  }

  const tl = gsap.timeline({ defaults, paused: true });
  const show = () => tl.progress(1);
  const reset = () => tl.progress(0);
  ScrollTrigger.create({
    ...scrollTrigger,
    animation: tl, // linked (so refresh logic can find it) but never played by ScrollTrigger:
    toggleActions: 'none none none none', // we drive the timeline ourselves in the callbacks
    onEnter: () => !hold && show(),
    onLeave: show,
    onEnterBack: () => (hold ? reset() : show()),
    onLeaveBack: reset,
  });
  return tl;
}

// Editorial headline reveal: split the heading into lines (each in a clipping box), then let the
// lines rise into view one after another, with the small section number fading in just before.
// Section-local HTML, so the hidden start applies immediately (immediateRender: true).
export function revealHeading(tl, heading, at, { splitLines, index } = {}) {
  const lines = splitLines(heading);
  if (index) tl.fromTo(index, { opacity: 0, x: -12 }, { opacity: 0.75, x: 0, duration: 0.08, ease: 'power2.out', immediateRender: true }, at - 0.03);
  tl.fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 0.14, stagger: 0.035, ease: 'power3.out', immediateRender: true }, at);
}

// Without scrubbing there is nothing to watch while a section is pinned, so long pins would just
// feel stuck. Reduced motion keeps a short pin: enough to read the section, then move on.
export function pinLength(length, reduced) {
  return reduced ? '+=60%' : length;
}

// In reduced-motion mode a section is either "not reached" (0) or "done" (1), never in between.
export function reducedProgress(st) {
  if (st.vars.lpHold) return st.progress >= 1 ? 1 : 0;
  return st.progress > 0 ? 1 : 0;
}
