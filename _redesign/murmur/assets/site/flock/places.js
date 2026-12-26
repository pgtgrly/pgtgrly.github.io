/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places for the birds: spread evenly inside letters or a picture, and the loose cloth of birds that hangs round them.
import { body, font } from '../faces.js';

// points spread over whatever `paint` fills, `each` square pixels to a point. Even, never a grid, and in no order at all
export function inside(width, height, each, paint) {
  const scale = Math.min(1, 900 / Math.max(width, height));
  const w = Math.max(2, Math.round(width * scale));
  const h = Math.max(2, Math.round(height * scale));
  const x = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', {
    willReadFrequently: true,
  });
  x.scale(scale, scale);
  paint(x);
  const px = x.getImageData(0, 0, w, h).data;
  const out = [];
  for (let i = 1, n = Math.floor((width * height) / each); i < n; i++) {
    const u = (0.5 + i * 0.7548776662466927) % 1;
    const v = (0.5 + i * 0.5698402909980532) % 1;
    if (px[(Math.floor(v * h) * w + Math.floor(u * w)) * 4 + 3] > 127) out.push([u * width, v * height]);
  }
  return out;
}

// lines of letters: [{ text, x, y, size }], y at the foot of the letters
export const lettering = (lines, view, each, weight = 700) =>
  inside(view.w, view.h, each, (x) => {
    x.textBaseline = 'alphabetic';
    for (const { text, x: left, y, size, gap = 0 } of lines) {
      x.font = font(size, weight, body);
      if ('letterSpacing' in x) x.letterSpacing = `${gap}px`;
      x.fillText(text, left, y);
    }
  });
export const measure = (text, weight = 700) => {
  const x = document.createElement('canvas').getContext('2d');
  x.font = font(100, weight, body);
  const m = x.measureText(text);
  return {
    width: m.width / 100,
    left: m.actualBoundingBoxLeft / 100,
    right: m.actualBoundingBoxRight / 100,
    up: m.actualBoundingBoxAscent / 100,
  };
};
