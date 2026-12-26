/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A letter with a life of its own: a fat show-card letter that has found its hands and feet.
import { ABC } from '../draw/alphabet.js';
import { PAINT } from '../draw/ink.js';
import { Body } from './body.js';

// where a face fits on each letter: eyes x, y, size, then the mouth x, y, size. In parts of the letter's width and height
const FACE = {
  A: [0.51, 0.9, 0.19, 0.51, 0.345, 0.14],
  B: [0.42, 0.94, 0.18, 0.4, 0.51, 0.13],
  C: [0.44, 0.93, 0.19, 0.36, 0.2, 0.14],
  D: [0.42, 0.94, 0.19, 0.44, 0.17, 0.15],
  E: [0.42, 0.93, 0.18, 0.46, 0.17, 0.15],
  F: [0.42, 0.93, 0.18, 0.4, 0.5, 0.12],
  G: [0.44, 0.93, 0.19, 0.42, 0.17, 0.15],
  H: [0.27, 0.9, 0.18, 0.5, 0.49, 0.13],
  I: [0.5, 0.86, 0.19, 0.5, 0.5, 0.12],
  J: [0.68, 0.88, 0.18, 0.62, 0.4, 0.11],
  K: [0.3, 0.9, 0.18, 0.4, 0.5, 0.12],
  L: [0.27, 0.88, 0.18, 0.4, 0.17, 0.15],
  M: [0.5, 0.66, 0.19, 0.5, 0.29, 0.15],
  N: [0.3, 0.9, 0.19, 0.52, 0.45, 0.13],
  O: [0.5, 0.95, 0.19, 0.5, 0.15, 0.15],
  P: [0.42, 0.95, 0.19, 0.4, 0.45, 0.13],
  Q: [0.5, 0.95, 0.19, 0.42, 0.17, 0.14],
  R: [0.42, 0.95, 0.19, 0.42, 0.48, 0.13],
  S: [0.5, 0.93, 0.19, 0.55, 0.36, 0.13],
  T: [0.5, 0.88, 0.19, 0.5, 0.5, 0.12],
  U: [0.5, 0.86, 0.18, 0.5, 0.15, 0.15],
  V: [0.5, 0.74, 0.19, 0.5, 0.29, 0.13],
  W: [0.5, 0.9, 0.19, 0.5, 0.6, 0.12],
  X: [0.5, 0.86, 0.18, 0.5, 0.46, 0.13],
  Y: [0.5, 0.82, 0.18, 0.5, 0.42, 0.12],
  Z: [0.48, 0.9, 0.19, 0.45, 0.16, 0.15],
};
const SHADE = 7; // how thick the board is

export class Letter extends Body {
  constructor(char, { paint, shade, limb = paint, shoes = PAINT.brown, me = 0 } = {}) {
    const [w, flat] = ABC[char] ?? ABC.O,
      lines = flat.map((l) =>
        Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2] - w / 2, l[i * 2 + 1]]),
      ),
      // how wide it is at the hips and at the shoulders
      reach = (lo, hi) => {
        const x = lines[0].filter(([, y]) => y >= lo && y <= hi).map(([v]) => v);
        return x.length ? [Math.min(...x), Math.max(...x)] : [-w * 0.3, w * 0.3];
      },
      [a, b] = reach(-20, 14),
      [c, d] = reach(28, 62),
      q = Math.min(24, Math.max(10, (b - a) * 0.27)),
      [ex, ey, es, mx, my, ms] = FACE[char] ?? FACE.O;
    super({
      hips: [(a + b) / 2 - q, (a + b) / 2 + q, 3],
      sides: [c + 4, d - 4, 46],
      face: [(ex - 0.5) * w, ey * 100, es * 100, (mx - 0.5) * w, my * 100, ms * 100],
      limb,
      shoes,
      me,
    });
    Object.assign(this, { char, paint, shade, w, lines });
  }
  // the board: its thickness first, then the face of it
  skin(pen) {
    const lines = this.lines.map((l) => l.map(([x, y]) => this.warp(x, y)));
    for (let k = SHADE; k > 0; k -= 1.4) {
      pen.push(k, k * 0.72);
      pen.shape(lines[0], { fill: this.shade, line: k === SHADE ? 1 : 0, soft: false });
      pen.pop();
    }
    pen.shape(lines[0], { fill: this.paint, holes: lines.slice(1), soft: false, line: 1.1 });
  }
}
