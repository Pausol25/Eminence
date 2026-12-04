import * as THREE from 'three';
import { printAlpha, cropBox } from '../lib/print.js';
import { BRAND } from '../brand.js';

// Turn the artwork image into the print texture: cropped (no empty left third), every pixel in the
// artwork's off-white, with transparency from printAlpha: the artwork's light marks are printed, its
// black background isn't — on the black shirt, the fabric itself becomes that background, so the
// shirt shows the original artwork. The result is what a screen-printer would put on the shirt.
// Options: `crop` (the front artwork's empty left third; the back artwork is already trimmed) and
// `darkMarks` (black-on-white artwork: print its black lines instead of its light areas).
export function makePrintTexture(img, { crop = true, darkMarks = false } = {}) {
  const { x, y, w, h } = crop ? cropBox(img.naturalWidth, img.naturalHeight) : { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  const ink = [1, 3, 5].map((i) => parseInt(BRAND.printInk.slice(i, i + 2), 16)); // hex read directly (not THREE.Color: linear values)
  for (let i = 0; i < px.length; i += 4) {
    const a = printAlpha(px[i], px[i + 1], px[i + 2], { darkMarks });
    px[i] = ink[0];
    px[i + 1] = ink[1];
    px[i + 2] = ink[2];
    px[i + 3] = a;
  }
  g.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(c); // created only after the canvas is final (GPU size is fixed at first upload)
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { texture: tex, aspect: w / h };
}
