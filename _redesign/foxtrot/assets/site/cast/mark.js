/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture that stands for an app, as somebody. Whatever outline the app brings gets hands, feet and a pair of eyes on top.
import { loops } from '../marks.js';
import { PAINT } from '../draw/ink.js';
import { Body } from './body.js';

const HIGH = 100;
const area = (l) =>
  Math.abs(
    l.reduce((s, [x, y], i) => {
      const [u, v] = l[(i + 1) % l.length];
      return s + x * v - u * y;
    }, 0),
  );

export class Mark extends Body {
  constructor(app, { paint = PAINT.red, shade = PAINT.brick, limb = paint, me = 0 } = {}) {
    const raw = [...loops(app, 3)].sort((a, b) => area(b) - area(a)),
      all = raw.flat(),
      low = Math.min(...all.map(([, y]) => y)),
      tall = Math.max(...all.map(([, y]) => y)) - low || 1,
      lines = raw.map((l) => l.map(([x, y]) => [(x / tall) * HIGH, ((y - low) / tall) * HIGH])),
      points = lines.flat(),
      reach = (lo, hi) => {
        const x = points.filter(([, y]) => y >= lo && y <= hi).map(([v]) => v);
        return x.length ? [Math.min(...x), Math.max(...x)] : [-24, 24];
      },
      [a, b] = reach(-1, 16),
      [c, d] = reach(34, 62),
      q = Math.min(24, Math.max(11, (b - a) * 0.3)),
      mid = (a + b) / 2,
      // the highest point near the middle: the eyes sit there like two birds
      crown = Math.max(...points.filter(([x]) => Math.abs(x - mid) < 22).map(([, y]) => y), 60);
    super({
      hips: [mid - q, mid + q, 4],
      sides: [c + 5, d - 5, 48],
      face: [mid, crown + 4, 25, mid, 0, 0],
      limb,
      shoes: PAINT.brown,
      me,
    });
    Object.assign(this, {
      app,
      paint,
      shade,
      lines,
      wide: Math.max(...points.map(([x]) => Math.abs(x))) * 2,
    });
  }
  skin(pen) {
    const lines = this.lines.map((l) => l.map(([x, y]) => this.warp(x, y))),
      [out, ...holes] = lines;
    pen.push(5, 4);
    pen.shape(out, { fill: this.shade, holes, soft: false, line: 1 });
    pen.pop();
    pen.shape(out, { fill: this.paint, holes, soft: false, line: 1.1 });
  }
}
