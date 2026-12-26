/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a picture is made on: it gathers coils and strips, and knows the few things every picture needs.
import { Coils } from '../strips/coils.js';
import { Ribbons } from '../strips/ribbons.js';
import { Springs } from '../strips/springs.js';
import { even } from '../letters/field.js';
import { rng, clamp, TAU } from '../kit/shape.js';

const { cos, sin, hypot } = Math;
export const GAP = 2.5; // between the points of a strip
export class Sheet {
  /* box: [left, bottom, right, top]; u: one unit of paper; h: how tall a strip is */
  constructor(box, { u, h }, seed = 1) {
    Object.assign(this, { box, u, h, list: [], strips: [], random: rng(seed) });
  }
  coil(o) {
    this.list.push({ h: this.h, inner: this.u, turns: 3, ...o, mark: this.list.length });
    return this.list.length - 1;
  }
  /* a round one that looks right for its size */
  round(x, y, r, o = {}) {
    const { u } = this;
    const turns = o.tight ? r / (1.55 * u) : clamp(r / (2.9 * u), 2.2, 11);
    return this.coil({
      x,
      y,
      r,
      inner: o.tight ? 1.1 * u : r * 0.07 + u,
      turns,
      turn: this.random() * TAU,
      ...o,
    });
  }
  /* pinched at one end (it points along turn), or at both */
  drop(x, y, r, turn, wide, o = {}) {
    const { u } = this;
    return this.coil({
      x, y, r, turn, width: wide, inner: r * 0.1, turns: clamp((r + r * wide) / (5.6 * u), 2.4, 9),
      sharp: 1.1, sharp2: 0, off: o.sharp2 ? 0 : 0.34, pin: 0.3, ...o,
    }); // prettier-ignore
  }
  /* a strip through these points */
  strip(points, o = {}, closed = false) {
    const s = { points: even(points, GAP, closed), h: this.h, gap: 6 * this.u, ...o };
    this.strips.push(s);
    return s;
  }
  /* the same, but softly bent from one point to the next */
  bend(points, o = {}, closed = false) {
    return this.strip(soft(points, closed), o, closed);
  }
  done() {
    const own = this.strips;
    this.coils = new Coils(this.list);
    this.ribbons = new Ribbons(own, GAP);
    own.forEach((s, i) => (s.live = this.ribbons.list[i])); // where front, pose and the like can be changed
    this.springs = new Springs(this.coils);
    return this;
  }
  tick(dt) {
    return this.springs.tick(dt);
  }
}
/* a soft curve through points */
export function soft(p, closed = false, n = 10) {
  const at = (i) => (closed ? p[(i + p.length) % p.length] : p[clamp(i, 0, p.length - 1)]);
  const out = [];
  for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // the distance between points decides how fast it goes, so that it never overshoots
    const t = [
      hypot(b[0] - a[0], b[1] - a[1]),
      hypot(c[0] - b[0], c[1] - b[1]),
      hypot(d[0] - c[0], d[1] - c[1]),
    ].map((v) => Math.max(1e-3, v) ** 0.5);
    for (let k = 0; k < n; k++) {
      const s = k / n;
      out.push(
        [0, 1].map((q) => {
          const m1 = t[1] * ((b[q] - a[q]) / t[0] - (c[q] - a[q]) / (t[0] + t[1]) + (c[q] - b[q]) / t[1]);
          const m2 = t[1] * ((c[q] - b[q]) / t[1] - (d[q] - b[q]) / (t[1] + t[2]) + (d[q] - c[q]) / t[2]);
          const [A, B] = [a === b ? c[q] - b[q] : m1, d === c ? c[q] - b[q] : m2];
          return (
            b[q] + A * s + (3 * (c[q] - b[q]) - 2 * A - B) * s * s + (2 * (b[q] - c[q]) + A + B) * s ** 3
          );
        }),
      );
    }
  }
  if (!closed) out.push(p.at(-1));
  return out;
}
export const ring = (x, y, r, from = 0, to = TAU, n = 40) =>
  Array.from({ length: n + 1 }, (_, i, a = from + ((to - from) * i) / n) => [x + cos(a) * r, y + sin(a) * r]);
