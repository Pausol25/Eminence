// Small pure helpers used by the scroll animations.

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

// Map `value` from [inMin, inMax] to [outMin, outMax], clamped.
// Typical use: turn a section's scroll progress (0..1) into the progress of
// one sub-animation inside it, e.g. remap(p, 0.2, 0.6) → 0 until 20%, 1 after 60%.
export function remap(value, inMin, inMax, outMin = 0, outMax = 1) {
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return lerp(outMin, outMax, t);
}

// Read `?section=N` from a query string; used to jump straight into one section while developing.
export function sectionFromQuery(search, count) {
  const raw = new URLSearchParams(search).get('section');
  if (raw === null || !/^\d+$/.test(raw)) return null;
  return clamp(parseInt(raw, 10), 1, count);
}

// Text for a counting-up number: 54.6 → "55+", 1 → "~$1B", 12500 → "12,500".
// The count-up tweens a plain number; this turns each frame's value into what's displayed.
export function formatCount(value, { prefix = '', suffix = '' } = {}) {
  return prefix + Math.round(value).toLocaleString('en-US') + suffix;
}
