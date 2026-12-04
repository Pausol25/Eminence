// Colour helpers for the post-processing pipeline (tested in tests/color.test.js).
//
// three.js's ACES Filmic tone-mapping curve, for one channel of a neutral (grey) colour, in linear
// light. It's the "film" curve the renderer applies to the 3D scene: shadows slightly crushed,
// highlights rolled off. (The 1/0.6 factor is three's built-in exposure boost for this curve.)
// For greys the curve's colour matrices cancel out, so one channel is the whole story.
export function acesFilmic(x, exposure = 1) {
  const v = (x * exposure) / 0.6;
  const y = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  return Math.min(1, Math.max(0, y));
}

// The inverse: which input comes out of the curve as `target`? Found by bisection (the curve
// always rises, so halving the range 60 times pins it down far below one colour step).
export function beforeToneMapping(target, exposure = 1) {
  let lo = 0, hi = 64;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (acesFilmic(mid, exposure) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
