// Turning the artwork into a screen print — Pau's colourway: BLACK shirt, print in the artwork's
// off-white. The artwork has two colours: ink (#131313, the background) and bone (#D7D6CD, the face,
// beanie and script). Only the bone marks are printed; the black background is not printed because
// the black shirt IS the background. So the shirt shows the original artwork, with no box around it.
// Every pixel becomes "how much ink": 255 for bone, 0 for ink, with a soft ramp in between so the
// jagged photocopy edges stay smooth.

const THRESHOLD = 0.5; // luminance (0..1) halfway between ink (≈0.07) and bone (≈0.84)
const SOFT = 0.06; // half-width of the soft ramp around the threshold

// `darkMarks`: for artwork drawn the other way round (black drawing on white paper, like the back
// print), the dark marks are the ones printed and the light paper is left out.
export function printAlpha(r, g, b, { darkMarks = false } = {}) {
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  let t = (lum - (THRESHOLD - SOFT)) / (2 * SOFT); // 1 when clearly light, 0 when clearly dark
  if (darkMarks) t = 1 - t;
  return Math.round(Math.min(1, Math.max(0, t)) * 255);
}

// The artwork's left third is empty background. With no box it would print nothing anyway, but
// cropping it keeps the print texture tight around the image, so the print can be placed and sized
// by the image itself.
export function cropBox(w, h) {
  const x = Math.round(0.33 * w);
  return { x, y: 0, w: w - x, h };
}
