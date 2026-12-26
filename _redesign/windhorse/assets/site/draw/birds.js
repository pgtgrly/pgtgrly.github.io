/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flock that crosses the gorge: hundreds of the same small bird, and one that is not the same.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { lengths, spline, swell } from '../paint/brush.js';

const TAU = Math.PI * 2;

// a swallow seen from above. a: which way it flies; up: -1..1 where its wings are; coat: [body, wing, tip, edge]
export function bird(B, x, y, s, a, up, [body, wing, tip, edge], fine = false) {
  const [c, q] = [Math.cos(a) * s, Math.sin(a) * s];
  const at = (u, v) => [x + u * c - v * q, y + u * q + v * c];
  const line = fine ? 0.013 : 0.01;
  const open = 0.72 + 0.28 * up; // a wing on its way down looks shorter
  const back = 0.16 * (1 - up);
  for (const k of [-1, 1]) {
    const l = [
      at(0.24, k * 0.05),
      at(0.2 - back * 0.4, k * 0.38 * open),
      at(-0.02 - back, k * 0.72 * open),
      at(-0.42 - back, k * 1.05 * open),
      at(-0.2 - back, k * 0.6 * open),
      at(-0.12, k * 0.26 * open),
      at(-0.16, k * 0.04),
    ];
    B.flat(l, (u, v) => (Math.hypot(u - x, v - y) > s * 0.62 ? tip : wing));
    B.ink(l, line, edge, { closed: true });
    // half of the forked tail
    const f = [at(-0.3, 0), at(-0.5, k * 0.05), at(-0.92, k * 0.22), at(-0.56, k * 0.02)];
    B.flat(f, tip);
    B.ink(f, line * 0.7, edge, { closed: true });
  }
  const trunk = [
    at(0.5, 0),
    at(0.36, -0.1),
    at(0.1, -0.13),
    at(-0.36, -0.06),
    at(-0.36, 0.06),
    at(0.1, 0.13),
    at(0.36, 0.1),
  ];
  B.flat(trunk, body);
  B.ink(trunk, line, edge, { closed: true });
  if (fine) {
    for (const k of [-1, 1]) B.disc(...at(0.36, k * 0.05), s * 0.028, P.soot, { n: 6 });
    B.gold([at(0.24, 0), at(-0.3, 0)], swell(0.014, 0.2));
  }
}
const MANY = [P.chalk, P.chalk, P.sky, P.indigo];
const ONE = [P.orpiment, P.minium, P.cinnabar, P.lac];
const GHOST = P.azurite; // what the others fade towards while the one is being found

export class Flock {
  constructor(line, n, { size = 0.2, wide = 0.5 } = {}) {
    const r = rng(5);
    this.course = spline(line, { n: 10 });
    this.long = lengths(this.course);
    this.size = size;
    this.birds = Array.from({ length: n }, (_, i) => ({
      at: i / n + (r() - 0.5) * 0.02,
      off: (r() + r() - 1) * wide,
      beat: r() * TAU,
      s: size * (0.75 + r() * 0.5),
      dx: 0,
      dy: 0,
    }));
    this.one = { at: 0.4, dx: 0, dy: 0 };
    this.found = 0;
    this.want = 0;
  }
  on(k) {
    const d = (((k % 1) + 1) % 1) * this.long.at(-1);
    const i = Math.max(
      1,
      this.long.findIndex((l) => l >= d),
    );
    const [a, b] = [this.course[i - 1], this.course[i]];
    const f = (d - this.long[i - 1]) / (this.long[i] - this.long[i - 1] || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  // wind: { x, y, blow } in the same units. They make way for the horse
  tick(dt, t, wind) {
    this.found += (this.want - this.found) * (1 - Math.exp(-dt * 4));
    for (const q of [...this.birds, this.one]) {
      const [x, y] = this.where(q, t);
      const [u, v] = [x - wind.x, y - wind.y];
      const d = Math.hypot(u, v) || 1;
      const push = Math.max(0, 1.7 - d) * 0.9 * Math.min(1.2, wind.blow);
      const k = 1 - Math.exp(-dt * 5);
      q.dx += ((u / d) * push - q.dx) * k;
      q.dy += ((v / d) * push - q.dy) * k;
    }
  }
  where(q, t) {
    if (q === this.one) {
      const [x, y, a] = this.on(q.at + 0.03 * Math.sin(t * 0.21));
      return [x + q.dx, y + q.dy + 0.12 * Math.sin(t * 0.9), a];
    }
    const [x, y, a] = this.on(q.at + t * 0.011);
    const off = q.off + 0.1 * Math.sin(t * 0.8 + q.beat);
    return [x - Math.sin(a) * off + q.dx, y + Math.cos(a) * off + q.dy, a + 0.12 * Math.sin(t + q.beat)];
  }
  draw(B, t) {
    const coat = this.found > 0.02 ? MANY.map((c) => mix(c, GHOST, this.found * 0.72)) : MANY;
    for (const q of this.birds) {
      const [x, y, a] = this.where(q, t);
      bird(B, x, y, q.s, a, Math.sin(t * 7 + q.beat), coat);
    }
    const [x, y, a] = this.where(this.one, t);
    const s = this.size * (1.55 + 0.5 * this.found);
    for (let i = 0; this.found > 0.03 && i < 20; i++) {
      const b = (i / 20) * TAU + t * 0.2;
      const [r0, r1] = [s * 1.1, s * (1.1 + (i % 2 ? 1.1 : 0.6) * this.found)];
      B.gold(
        [0, 0.5, 1].map((k) => [
          x + Math.cos(b) * (r0 + (r1 - r0) * k),
          y + Math.sin(b) * (r0 + (r1 - r0) * k),
        ]),
        (k) => 0.026 * this.found * (1 - k),
      );
    }
    bird(B, x, y, s, a, Math.sin(t * 5), ONE, true);
  }
}
