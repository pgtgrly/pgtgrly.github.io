/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hedge in flower: one flower for every post, the newest still in bud, and it opens while somebody watches.
import { Sheet } from './sheet.js';
import { Field } from '../letters/field.js';
import { shapeOf } from '../letters/fills.js';
import { bloom, LEAF } from './bloom.js';
import { clamp } from '../kit/shape.js';

const { sin, PI, hypot, sqrt } = Math;
export class Hedge extends Sheet {
  /* room: where the flowers go; many: how many posts there are; keep: places that stay free */
  constructor(box, room, many, sizes, keep = []) {
    super(box, sizes, 57);
    const [l, b, r, t] = room;
    const [W, H] = [r - l, t - b];
    const { u } = this;
    const [x0, y0] = [box[0], box[1]];
    const [w, h] = [box[2] - box[0], box[3] - box[1]];
    // how far the hedge reaches up: a soft hill of leaves behind the flowers
    const crest = (x) => {
      const k = clamp((x - l) / W);
      const inside = clamp(Math.min(x - l + W * 0.02, r + W * 0.05 - x) / (W * 0.16));
      return b + H * (0.3 + 0.52 * sqrt(clamp(inside)) * (0.86 + 0.14 * sin(k * 9 + 1)));
    };
    this.field = Field.of(w, h, 3 * Math.max(0.7, u), (x, y) => {
      const [X, Y] = [x + x0, y + y0];
      const free = Math.min(
        ...keep.map(([a, c, d, e]) => hypot(X - clamp(X, a, d), Y - clamp(Y, c, e)) - 14 * u),
        400,
      );
      return Math.min(crest(X) - Y, free, 400);
    });
    this.origin = [x0, y0];
    this.flowers = [];
    const n = clamp(many, 0, 12);
    // the newest one is the largest; the others stand around it where there is still room
    let size = Math.min(H * 0.25, W * 0.26) / (n > 6 ? 1.35 : n > 3 ? 1.12 : 0.9);
    let plan = n ? this.#places(n, size, room) : [];
    for (; plan.length < n; plan = this.#places(n, size, room)) size *= 0.92;
    plan.forEach((f, i) => this.#flower(f.x, f.y, f.r, i));
    this.#leaves(room, crest);
    this.done();
    this.open(1);
  }
  /* a place for each of n flowers, or for as many as there is room for at this size */
  #places(n, size, room) {
    const [l, b, r, t] = room;
    const list = [{ x: l + (r - l) * 0.47, y: b + (t - b) * 0.47, r: size }];
    for (let i = 1; i < n; i++) {
      const s = size * (0.62 + (0.3 * ((i * 5) % 4)) / 3);
      const at = this.#spot(s * 1.04, room, list);
      if (!at) break;
      list.push({ x: at[0] + this.origin[0], y: at[1] + this.origin[1], r: s });
    }
    return list;
  }
  #spot(s, [l, b, r, t], taken) {
    const { field, random } = this;
    const [x0, y0] = this.origin;
    let best = null;
    for (let k = 0; k < 420; k++) {
      const [x, y] = [l + 0.5 * s + (r - l - s) * random() - x0, b + (t - b) * random() - y0];
      const room = taken.reduce(
        (v, f) => Math.min(v, hypot(f.x - x0 - x, f.y - y0 - y) - f.r),
        field.depth(x, y) * 1.25,
      );
      if (room > s * 0.86 && (!best || room - Math.abs(room - s * 1.15) > best[2]))
        best = [x, y, room - Math.abs(room - s * 1.15)];
    }
    return best;
  }
  #flower(x, y, R, i) {
    const all = bloom(this, x, y, R, i);
    for (const c of all) {
      c.flower = i;
      this.field.cover(
        shapeOf(c, 18).map(([p, q]) => [p - this.origin[0], q - this.origin[1]]),
        34,
      );
    }
    this.flowers.push({ x, y, r: R, i });
  }
  #leaves(room, crest) {
    const { field, u, h, random } = this;
    const [x0, y0] = this.origin;
    const most = 19 * u;
    for (let k = 0; k < 1100; k++) {
      const [x, y, free] = field.roomiest();
      if (free < 3 * u) break;
      const [X, Y] = [x + x0, y + y0];
      const t = clamp((Y - room[1]) / (crest(X) - room[1] || 1));
      const near = this.flowers.reduce(
        (a, f) => (hypot(f.x - X, f.y - Y) - f.r < hypot(a.x - X, a.y - Y) - a.r ? f : a),
        this.flowers[0] ?? { x: X, y: Y - 9, r: 0 },
      );
      const out = Math.atan2(Y - near.y, X - near.x) + (random() - 0.5) * 0.7;
      const r = Math.min(free * 1.25, most);
      const tone = (random() - 0.5) * 0.09;
      const c = r > 9 * u ? { r, turn: out + PI, width: 0.66, sharp: 0.8, sharp2: 0.8 } : null;
      if (c) {
        // as long as there is room for its points
        for (; c.r > 8 * u; c.r *= 0.9)
          if (shapeOf({ x, y, ...c }, 12).every(([p, q]) => field.depth(p, q) > -0.8 * u)) break;
        this.drop(X, Y, c.r, c.turn, c.width, {
          sharp: 0.8,
          sharp2: 0.8,
          a: LEAF(t * 0.85 + random() * 0.15, tone),
          b: LEAF(t * 0.85 + 0.2, tone + 0.05),
          split: 0.4,
          h: h * (0.7 + 0.3 * random()),
        });
        field.cover(shapeOf({ x, y, ...c }, 16), 26);
      } else {
        this.round(X, Y, free, {
          tight: free < 6 * u,
          a: random() < 0.12 ? '#fff0c8' : LEAF(t, tone),
          h: h * 0.75,
        });
        field.take(x, y, free + 0.4 * u);
      }
    }
  }
  /* the newest flower: 0 shut, 1 open. Everything else stays as it is */
  open(k) {
    const f = this.flowers[0];
    if (!f) return;
    const { springs } = this;
    this.coils.list.forEach((c, i) => {
      if (c.flower !== 0) return;
      const [dx, dy] = [c.x - f.x, c.y - f.y];
      const s = 1 - k;
      springs.hold(i, 1 - 0.62 * s, -dx * 0.6 * s, -dy * 0.6 * s, s * 3 * (hypot(dx, dy) / f.r));
    });
  }
  hit(x, y) {
    return this.flowers.findIndex((f) => hypot(x - f.x, y - f.y) < f.r);
  }
}
