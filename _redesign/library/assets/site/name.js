/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the name, cut to fit a wall of shelves.
import { BAY, Y0, Y1, RH } from './light.js';
import { GLYPH } from './kit/strokes.js';
import words from './words.js';

const [FIRST = '', LAST = ''] = (words.name ?? '').toUpperCase().split(' ');

const rr = (x, X, Y, w, h, a, b = a, back = false) => {
  const k = 0.45,
    L = [
      ['M', X, Y],
      ['L', X + w - b, Y],
      ['C', X + w - b * k, Y, X + w, Y + b * k, X + w, Y + b],
      ['L', X + w, Y + h - b],
      ['C', X + w, Y + h - b * k, X + w - b * k, Y + h, X + w - b, Y + h],
      ['L', X + a, Y + h],
      ['C', X + a * k, Y + h, X, Y + h - a * k, X, Y + h - a],
      ['L', X, Y + a],
      ['C', X, Y + a * k, X + a * k, Y, X + a, Y],
    ];
  L[0][1] += a;
  for (const [c, ...p] of L) c === 'M' ? x.moveTo(...p) : c === 'L' ? x.lineTo(...p) : x.bezierCurveTo(...p);
  x.closePath();
};
const poly = (x, p) => {
  p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
  x.closePath();
};
// a letter w wide and h high, v the thickness of its uprights and t of its bars
const G = {
  P(x, w, h, v, t, b = 0.6 * h) {
    x.beginPath();
    rr(x, 0, 0, w, b, 0.001, Math.min(b / 2, w * 0.46));
    rr(x, v, t, w - v * 2, b - t * 2, 0.001, Math.min(b / 2 - t, w * 0.26));
    x.fill('evenodd');
    x.fillRect(0, 0, v, h);
  },
  R(x, w, h, v, t) {
    G.P(x, w, h, v, t, 0.57 * h);
    x.beginPath();
    poly(x, [
      [w * 0.4, 0.57 * h - t * 0.6],
      [w * 0.4 + v * 1.12, 0.57 * h - t * 0.6],
      [w, h],
      [w - v * 1.16, h],
    ]);
    x.fill();
  },
  A(x, w, h, v, t) {
    const a = v * 0.56,
      q = v * 1.08,
      e = (y) => (w / 2 - a) * (1 - y / h) + q,
      y0 = h * (1 - (w / 2 - q) / (w / 2 - a)),
      b0 = 0.655 * h,
      b1 = b0 + t * 0.84;
    x.beginPath();
    poly(x, [
      [w / 2 - a, 0],
      [w / 2 + a, 0],
      [w, h],
      [0, h],
    ]);
    poly(x, [
      [w / 2, y0],
      [w - e(b0), b0],
      [e(b0), b0],
    ]);
    poly(x, [
      [e(b1), b1],
      [w - e(b1), b1],
      [w - q, h],
      [q, h],
    ]);
    x.fill('evenodd');
  },
  V(x, w, h, v) {
    const a = v * 0.56,
      q = v * 1.08,
      y0 = (h * (w / 2 - q)) / (w / 2 - a);
    x.beginPath();
    poly(x, [
      [0, 0],
      [q, 0],
      [w / 2, y0],
      [w - q, 0],
      [w, 0],
      [w / 2 + a, h],
      [w / 2 - a, h],
    ]);
    x.fill();
  },
  N(x, w, h, v) {
    x.fillRect(0, 0, v, h);
    x.fillRect(w - v, 0, v, h);
    x.beginPath();
    poly(x, [
      [0, 0],
      [v * 1.12, 0],
      [w, h],
      [w - v * 1.12, h],
    ]);
    x.fill();
  },
  G(x, w, h, v, t) {
    const r = Math.min(w * 0.44, h * 0.34);
    x.beginPath();
    rr(x, 0, 0, w, h, r);
    rr(x, v, t, w - v * 2, h - t * 2, Math.max(0.05, r - v * 0.8));
    x.fill('evenodd');
    x.clearRect(w * 0.56, h * 0.31, w * 0.5, h * 0.19);
    x.fillRect(w * 0.54, h * 0.5, w * 0.46, t * 0.9);
    x.fillRect(w - v, h * 0.5, v, h * 0.22);
  },
};
// any other letter: its skeleton, as thick as the rest
const plain = (c) => (x, w, h, v) => {
  const [wide, strokes] = GLYPH[c] ?? [0.5, []];
  x.strokeStyle = x.fillStyle;
  x.lineWidth = v;
  x.beginPath();
  for (const s of strokes)
    s.forEach(([a, b], i) =>
      x[i ? 'lineTo' : 'moveTo'](v / 2 + (a / wide) * (w - v), h - v / 2 - b * (h - v)),
    );
  x.stroke();
};
export class Name {
  constructor(narrow) {
    // wide: a letter to a bay, so the uprights are the space between letters. Narrow: two to a bay above, and one long shelf with no uprights below
    this.narrow = narrow;
    const x0 = (this.x0 = narrow ? -BAY : -3 * BAY),
      x1 = (this.x1 = narrow ? 2 * BAY : 3 * BAY);
    this.mid = (x0 + x1) / 2;
    this.span = x1 - x0;
    this.h = Y1 - Y0;
  }
  draw(x, K, ink) {
    const { narrow, x0 } = this;
    const put = (g, X, top, w, h, v, t) => {
      const q = document.createElement('canvas');
      q.width = Math.ceil(w * K) + 4;
      q.height = Math.ceil(h * K) + 4;
      const y = q.getContext('2d');
      y.fillStyle = ink;
      y.setTransform(K, 0, 0, K, 2, 2);
      (G[g] ?? plain(g))(y, w, h, v, t);
      x.drawImage(q, Math.round((X - x0) * K) - 2, Math.round((Y1 - top) * K) - 2);
    };
    const lines = narrow
      ? [
          [FIRST, Y1 - 0.05, 9 * RH - 0.06],
          [LAST, Y0 + 9 * RH - 0.05, 9 * RH - 0.06],
        ]
      : [
          [FIRST, Y0 + 18 * RH - 0.05, 8 * RH - 0.06],
          [LAST, Y0 + 9 * RH - 0.05, 8 * RH - 0.06],
        ];
    lines.forEach(([t, top, h], j) => {
      [...t].forEach((g, i) => {
        if (!narrow) put(g, (i - t.length / 2) * BAY + 0.11, top, BAY - 0.22, h, 0.475, 0.41);
        else if (!j) put(g, x0 + Math.floor(i / 2) * BAY + 0.1 + (i % 2) * 1.19, top, 1.01, h, 0.275, 0.33);
        else {
          const w = (this.span - 0.2 - 3 * 0.18) / 4;
          put(g, x0 + 0.1 + i * (w + 0.18), top, w, h, 0.4, 0.37);
        }
      });
    });
  }
  // no uprights below on a narrow screen, and an archway each side of the last name on a wide one
  wide(k, row) {
    return this.narrow && row > 9 && k >= -1 && k <= 1;
  }
  gone(k, row) {
    return !this.narrow && row > 9 && (k === -3 || k === 2);
  }
  has(k) {
    return (k + 0.5) * BAY > this.x0 && (k + 0.5) * BAY < this.x1;
  }
}
