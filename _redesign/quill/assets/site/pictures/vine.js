/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A vine for the side of a page: one stem, leaves to both sides, and a flower at every place that is given.
import { Sheet, soft } from './sheet.js';
import { bloom, LEAF } from './bloom.js';

const { hypot, atan2, PI, cos, sin } = Math;
export class Vine extends Sheet {
  /* places: [[x, y, radius, which flower]…] from the top down; foot: where the stem comes from */
  constructor(box, places, foot, sizes) {
    super(box, sizes, 31);
    const { u, h, random } = this;
    for (const [x, y, r, i] of places) bloom(this, x, y, r, i);
    const line = soft([...places.map(([x, y]) => [x, y]), foot], false, 14);
    const under = (x, y, more) => places.some(([a, b, r]) => hypot(x - a, y - b) < r + more);
    // the stem goes from flower to flower and passes under none of them
    let part = [];
    const parts = [part];
    for (const p of line) {
      if (!under(p[0], p[1], 1)) part.push(p);
      else if (part.length) parts.push((part = []));
    }
    for (const p of parts) if (p.length > 2) this.strip(p, { a: LEAF(0.25), h: h * 1.1 });
    let far = 0;
    let side = 1;
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [x, y]] = [line[i - 1], line[i]];
      far += hypot(x - ax, y - ay);
      if (far < 25 * u) continue;
      const r = (10 + 7 * random()) * u;
      const a = atan2(ay - y, ax - x) + side * (0.75 + 0.3 * random());
      const at = [x + cos(a) * (r + 1.5 * u), y + sin(a) * (r + 1.5 * u)];
      side = -side;
      far = 0;
      if (under(...at, r * 0.9)) continue;
      const t = 0.3 + 0.6 * random();
      this.drop(...at, r, a, 0.62, {
        sharp: 0.8,
        sharp2: 0.8,
        a: LEAF(t),
        b: LEAF(t + 0.2, 0.04),
        split: 0.4,
        h: h * 0.9,
      });
    }
    // a drop of the strip rolled up at its foot
    this.round(foot[0], foot[1] - 7 * u, 7 * u, { a: LEAF(0.2), turn: PI / 2, h: h * 1.1 });
    this.done();
  }
}
