/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Heavy, plain letters, one unit high, cut from flat sheet: the ones the name is made of, and those the other pages ask for.
import { TAU } from '../tools.js';

export const poly = (x, ...p) => {
    p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
    x.closePath();
  },
  ring = (x, cx, cy, rx, ry, ix, iy) => {
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, 7);
    x.ellipse(cx, cy, ix, iy, 0, 0, 7);
    x.fill('evenodd');
  };
export const GLYPH = {
  P: [
    0.68,
    (x) => {
      x.beginPath();
      poly(x, [0, 0], [0.25, 0], [0.25, 1], [0, 1]);
      x.fill();
      x.beginPath();
      x.moveTo(0.1, 0);
      x.lineTo(0.36, 0);
      x.arc(0.36, 0.32, 0.32, -TAU / 4, TAU / 4);
      x.lineTo(0.1, 0.64);
      x.closePath();
      x.moveTo(0.24, 0.21);
      x.lineTo(0.345, 0.21);
      x.arc(0.345, 0.32, 0.11, -TAU / 4, TAU / 4);
      x.lineTo(0.24, 0.43);
      x.closePath();
      x.fill('evenodd');
    },
  ],
  R: [
    0.74,
    (x) => {
      GLYPH.P[1](x);
      x.beginPath();
      poly(x, [0.24, 0.56], [0.5, 0.54], [0.75, 1], [0.47, 1]);
      x.fill();
    },
  ],
  A: [
    0.86,
    (x) => {
      x.beginPath();
      poly(x, [0.29, 0], [0.57, 0], [0.86, 1], [0.6, 1], [0.545, 0.8], [0.315, 0.8], [0.26, 1], [0, 1]);
      poly(x, [0.43, 0.3], [0.375, 0.6], [0.485, 0.6]);
      x.fill('evenodd');
    },
  ],
  N: [
    0.8,
    (x) => {
      x.beginPath();
      poly(
        x,
        [0, 0],
        [0.26, 0],
        [0.55, 0.55],
        [0.55, 0],
        [0.8, 0],
        [0.8, 1],
        [0.54, 1],
        [0.25, 0.45],
        [0.25, 1],
        [0, 1],
      );
      x.fill();
    },
  ],
  V: [
    0.84,
    (x) => {
      x.beginPath();
      poly(x, [0, 0], [0.27, 0], [0.42, 0.62], [0.57, 0], [0.84, 0], [0.56, 1], [0.28, 1]);
      x.fill();
    },
  ],
  G: [
    0.82,
    (x) => {
      ring(x, 0.43, 0.5, 0.43, 0.5, 0.18, 0.26);
      x.clearRect(0.45, 0.345, 0.5, 0.155);
      x.fillRect(0.43, 0.49, 0.39, 0.185);
      x.fillRect(0.6, 0.49, 0.22, 0.36);
    },
  ],
  B: [
    0.7,
    (x) => {
      x.beginPath();
      x.roundRect(0, 0, 0.64, 0.54, [0, 0.26, 0.26, 0]);
      x.roundRect(0, 0.46, 0.7, 0.54, [0, 0.27, 0.27, 0]);
      x.fill();
      x.globalCompositeOperation = 'destination-out';
      x.beginPath();
      x.roundRect(0.24, 0.18, 0.18, 0.19, [0, 0.09, 0.09, 0]);
      x.roundRect(0.24, 0.62, 0.22, 0.2, [0, 0.1, 0.1, 0]);
      x.fill();
      x.globalCompositeOperation = 'source-over';
    },
  ],
  L: [
    0.6,
    (x) => {
      x.fillRect(0, 0, 0.25, 1);
      x.fillRect(0, 0.78, 0.6, 0.22);
    },
  ],
  O: [0.9, (x) => ring(x, 0.45, 0.5, 0.45, 0.5, 0.2, 0.27)],
  0: [0.8, (x) => ring(x, 0.4, 0.5, 0.4, 0.5, 0.15, 0.27)],
  4: [
    0.8,
    (x) => {
      x.beginPath();
      poly(
        x,
        [0.36, 0],
        [0.68, 0],
        [0.68, 0.58],
        [0.8, 0.58],
        [0.8, 0.78],
        [0.68, 0.78],
        [0.68, 1],
        [0.44, 1],
        [0.44, 0.78],
        [0, 0.78],
        [0, 0.6],
      );
      poly(x, [0.44, 0.28], [0.24, 0.58], [0.44, 0.58]);
      x.fill('evenodd');
    },
  ],
  C: [
    0.78,
    (x) => {
      ring(x, 0.43, 0.5, 0.43, 0.5, 0.18, 0.26);
      x.clearRect(0.45, 0.36, 0.5, 0.28);
    },
  ],
  T: [
    0.72,
    (x) => {
      x.fillRect(0, 0, 0.72, 0.22);
      x.fillRect(0.235, 0, 0.25, 1);
    },
  ],
  E: [
    0.62,
    (x) => {
      x.fillRect(0, 0, 0.25, 1);
      x.fillRect(0, 0, 0.62, 0.21);
      x.fillRect(0, 0.4, 0.56, 0.2);
      x.fillRect(0, 0.79, 0.62, 0.21);
    },
  ],
};
export const glyph = (x, l, cx, cy, h) => {
  const [w, f] = GLYPH[l];
  x.save();
  x.translate(cx - (w * h) / 2, cy - h / 2);
  x.scale(h, h);
  f(x);
  x.restore();
};

export const has = (l) => l in GLYPH;
export const widthOf = (word) => [...word].reduce((a, l) => a + GLYPH[l][0], 0) + 0.085 * (word.length - 1);
export const NAME = { first: 'PRANAV', last: 'GARG' };
