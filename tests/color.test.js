import { it, expect } from 'vitest';
import { acesFilmic, beforeToneMapping } from '../src/lib/color.js';

// With post-processing, the final pass tone-maps EVERYTHING, the background included. So the
// background colour has to be chosen "before the curve": the value that comes out as the brand ink.
it('acesFilmic keeps black black and compresses brights', () => {
  expect(acesFilmic(0)).toBeCloseTo(0, 3);
  expect(acesFilmic(10)).toBeLessThan(1);
});
it('beforeToneMapping finds the input that tone-maps back to the target', () => {
  for (const target of [0.00652, 0.05, 0.3]) expect(acesFilmic(beforeToneMapping(target))).toBeCloseTo(target, 5);
});
it('the ink background needs a brighter value before the curve', () => {
  expect(beforeToneMapping(0.00652)).toBeGreaterThan(0.00652);
});
