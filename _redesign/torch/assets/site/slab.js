/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The capitals of the name, cut the way old type founders cut the face they called Egyptian: heavy, even strokes and square feet. One unit is the height of a capital.
const box = (x, y, w, h) => ({ box: [x, y, w, h] });
const poly = (...p) => ({ poly: p });
const bend = (d, w) => ({ bend: d, w });
export const LETTERS = {
  P: {
    w: 0.76,
    parts: [
      box(0.09, 0, 0.21, 1),
      box(0, 0, 0.42, 0.105),
      box(0, 0.895, 0.3, 0.105),
      bend('M0.2,0.915H0.44C0.71,0.915 0.71,0.445 0.44,0.445H0.2', 0.17),
    ],
  },
  R: {
    w: 0.86,
    parts: [
      box(0.09, 0, 0.21, 1),
      box(0, 0, 0.4, 0.105),
      box(0, 0.895, 0.3, 0.105),
      bend('M0.2,0.915H0.44C0.7,0.915 0.7,0.475 0.44,0.475H0.2', 0.17),
      poly(0.36, 0.47, 0.57, 0.5, 0.79, 0.06, 0.56, 0.06),
      box(0.54, 0, 0.33, 0.105),
    ],
  },
  A: {
    w: 0.98,
    parts: [
      poly(0.36, 1, 0.6, 1, 0.9, 0.05, 0.67, 0.05, 0.46, 0.8, 0.25, 0.05, 0.08, 0.05),
      box(0.22, 0.26, 0.5, 0.125),
      box(0, 0, 0.36, 0.105),
      box(0.57, 0, 0.42, 0.105),
    ],
  },
  N: {
    w: 0.98,
    parts: [
      box(0.1, 0, 0.165, 1),
      box(0.71, 0, 0.165, 1),
      poly(0.08, 1, 0.33, 1, 0.875, 0, 0.64, 0),
      box(0, 0.895, 0.3, 0.105),
      box(0, 0, 0.37, 0.105),
      box(0.61, 0.895, 0.37, 0.105),
    ],
  },
  V: {
    w: 0.96,
    parts: [
      poly(0.38, 0, 0.6, 0, 0.88, 0.95, 0.71, 0.95, 0.52, 0.24, 0.31, 0.95, 0.08, 0.95),
      box(0, 0.895, 0.41, 0.105),
      box(0.6, 0.895, 0.36, 0.105),
    ],
  },
  G: {
    w: 0.92,
    parts: [
      bend(
        'M0.76,0.72C0.7,0.99 0.33,0.995 0.19,0.76C0.09,0.59 0.09,0.41 0.19,0.24C0.32,0.02 0.66,0.03 0.745,0.2',
        0.185,
      ),
      box(0.655, 0.02, 0.19, 0.44),
      box(0.5, 0.375, 0.42, 0.105),
      box(0.72, 0.64, 0.115, 0.34),
    ],
  },
};
export const GAP = 0.085;
export const width = (text, gap = GAP) => [...text].reduce((a, c) => a + (LETTERS[c]?.w ?? 0.4) + gap, -gap);
/* draw a line of capitals at x, y (the foot of the first one), h high */
export function capitals(c, text, x, y, h, gap = GAP) {
  let at = 0;
  c.save();
  c.translate(x, y);
  c.scale(h, h);
  for (const l of text) {
    const g = LETTERS[l];
    if (!g) {
      at += 0.4;
      continue;
    }
    c.save();
    c.translate(at, 0);
    for (const p of g.parts) {
      if (p.box) c.fillRect(...p.box);
      else if (p.poly) {
        c.beginPath();
        for (let i = 0; i < p.poly.length; i += 2) c.lineTo(p.poly[i], p.poly[i + 1]);
        c.fill();
      } else {
        c.lineWidth = p.w;
        c.stroke(new Path2D(p.bend));
      }
    }
    c.restore();
    at += g.w + gap;
  }
  c.restore();
}
