/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stones one after another: a list that grows, lines along a curve, and double spirals.
// A place in the wave is counted in stones: the one at 12 goes when the wave gets to 12.
import { PITCH } from '../topple.js';
import { rng } from '../kit/shape.js';
import { RGB, code } from './ink.js';

/* Stones, kept as plain numbers. `dense` is how closely the neighbours stand (0 to 1); a negative one keeps the colour of its hidden
   side to itself until it leans. `fly` is for stones that fall further than their own height: where they land, how they spin, and
   which part of a painted sheet is on their face */
export class Stones {
  constructor() {
    Object.assign(this, { n: 0, at: [], when: [], front: [], back: [], land: [], skin: [] });
    this.seed = rng(7);
  }
  add(x, y, z, turn, when, ends, dense, front, back, fly = null) {
    this.at.push(x, y, z, turn);
    this.when.push(when, ends, this.seed(), dense);
    this.front.push(...RGB[front]);
    this.back.push(...RGB[back]);
    if (fly) {
      this.land.push(...fly.land);
      this.skin.push(...fly.skin);
    }
    return this.n++;
  }
  done() {
    const real = (list) => new Float32Array(list);
    return {
      n: this.n,
      at: real(this.at),
      when: real(this.when),
      front: new Uint8Array(this.front),
      back: new Uint8Array(this.back),
      land: real(this.land),
      skin: real(this.skin),
    };
  }
}

/* places PITCH apart on a smooth way through the points: [x, z, which way it goes] */
export function spots(points, step = PITCH) {
  const way = [];
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < 40; k++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const t = k / 40;
      way.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
        ),
      );
    }
  way.push(points.at(-1));
  let left = 0;
  const out = [];
  for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left <= l; left += step)
      out.push([
        a[0] + ((b[0] - a[0]) * left) / l,
        a[1] + ((b[1] - a[1]) * left) / l,
        Math.atan2(b[0] - a[0], b[1] - a[1]),
      ]);
    left -= l;
  }
  return out;
}

/* A line of stones. ink(i, n) gives the two colours of each; open: it leads on to something, so its last one has something to lean on */
export function line(set, points, from, ink, { dense = 0.12, open = true, high = () => 0 } = {}) {
  const list = spots(points);
  list.forEach(([x, z, turn], i) =>
    set.add(
      x,
      high(i),
      z,
      turn,
      from + i,
      open ? 99 : list.length - 1 - i,
      dense,
      ...ink(i, list.length).map(code),
    ),
  );
  return { list, from, to: from + list.length };
}

/* in to the middle and out again, side by side. It begins and ends on the rim, on opposite sides */
export function coil(x, z, r, gap, start, way = 1) {
  const turns = r / (gap * 2);
  const n = Math.ceil(turns * 14);
  const arm = (turned) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = start + turned + (way * i * turns * Math.PI * 2) / n;
      const q = Math.max(gap * 0.6, r * (1 - i / n));
      return [x + Math.cos(a) * q, z + Math.sin(a) * q];
    });
  return [...arm(0), ...arm(Math.PI).reverse()];
}

const FIVE = ['red', 'orange', 'yellow', 'green', 'blue'];
export const rainbow = (n) => (i) => [FIVE[Math.floor(i / n) % 5], FIVE[(Math.floor(i / n) + 2) % 5]];
