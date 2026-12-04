import { it, expect } from 'vitest';
import { printAlpha, cropBox } from '../src/lib/print.js';

// The artwork is two colours: ink #131313 and bone #D7D6CD. Colourway: black shirt, off-white print.
// The artwork's light marks (face, beanie, script) are printed; its black background is NOT printed —
// the black fabric plays that part, so the shirt shows the original artwork with no box.
it('bone (light) pixels are fully printed', () => expect(printAlpha(215, 214, 205)).toBe(255));
it('ink (background) pixels are not printed: no box', () => expect(printAlpha(19, 19, 19)).toBe(0));
it('mid-greys (anti-aliased edges) are partly printed, so edges stay soft', () => {
  const a = printAlpha(128, 128, 128);
  expect(a).toBeGreaterThan(0);
  expect(a).toBeLessThan(255);
});
it('cropBox drops the empty left third of the 2000 × 1125 artwork', () => {
  expect(cropBox(2000, 1125)).toEqual({ x: 660, y: 0, w: 1340, h: 1125 });
});

// The back artwork (girl + script) is the other way round: black drawing on white paper. On the black
// shirt its BLACK marks are what gets printed (in the off-white), and the white paper is not.
it('darkMarks: black drawing pixels are fully printed', () => expect(printAlpha(0, 0, 0, { darkMarks: true })).toBe(255));
it('darkMarks: white paper is not printed', () => expect(printAlpha(255, 255, 255, { darkMarks: true })).toBe(0));
