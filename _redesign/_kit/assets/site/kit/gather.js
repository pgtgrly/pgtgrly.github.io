/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plainer version of a shape: all points of a piece that lie in one small cube become one point.
import * as T from './three.min.js';
import { hypot } from './shape.js';

// Rows of four whole numbers, each of them once. Numbered in the order in which they came
class Rows {
  constructor(most) {
    this.mask = (1 << Math.ceil(Math.log2(most * 2 + 2))) - 1;
    this.slots = new Int32Array(this.mask + 1).fill(-1);
    this.rows = new Int32Array(most * 4);
    this.size = 0;
  }
  at(a, b, c, d) {
    const { slots, rows, mask } = this;
    let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(d, 49979687);
    for (h ^= h >>> 15; ; h++) {
      const n = slots[(h &= mask)],
        r = n * 4;
      if (n < 0) break;
      if (rows[r] === a && rows[r + 1] === b && rows[r + 2] === c && rows[r + 3] === d) return n;
    }
    rows.set([a, b, c, d], this.size * 4);
    return (slots[h] = this.size++);
  }
}

// which side of a thing a point is on, so that an edge stays an edge
const side = (x, y, z) => {
  const a = Math.abs(x),
    b = Math.abs(y),
    c = Math.abs(z);
  return a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5;
};

// the sum of all rows that became one. wide: how many numbers a row has
function sum(from, which, size, wide = 3) {
  const out = new Float32Array(size * wide);
  for (let v = 0; v < which.length; v++)
    for (let i = 0, p = which[v] * wide; i < wide; i++) out[p + i] += from[v * wide + i];
  return out;
}

// which spot every point goes to. ends: where each piece ends
function settle(P, cube, ends) {
  const spots = new Rows(P.length / 3),
    which = new Uint32Array(P.length / 3);
  let v = 0;
  ends.forEach((end, piece) => {
    const a = P[v * 3],
      b = P[v * 3 + 1],
      c = P[v * 3 + 2];
    for (; v < end; v++)
      which[v] = spots.at(
        Math.floor((P[v * 3] - a) / cube),
        Math.floor((P[v * 3 + 1] - b) / cube),
        Math.floor((P[v * 3 + 2] - c) / cube),
        piece,
      );
  });
  return { which, size: spots.size };
}

// the triangles that still have three corners, each of them once
function corners(I, point, spot) {
  const once = new Rows(I.length / 3),
    out = [];
  for (let i = 0; i < I.length; i += 3) {
    const a = spot[I[i]],
      b = spot[I[i + 1]],
      c = spot[I[i + 2]];
    if (a === b || b === c || c === a) continue;
    const n = once.size,
      k = a < b && a < c ? once.at(a, b, c, 0) : b < c ? once.at(b, c, a, 0) : once.at(c, a, b, 0);
    if (k === n) out.push(point[I[i]], point[I[i + 1]], point[I[i + 2]]);
  }
  return new Uint32Array(out);
}

// pieces: each for itself, so that a window stays in front of its wall
export function gather(g, cube, pieces) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    n = P.length / 3,
    spots = settle(P, cube, (pieces && g.userData.ends) || [n]),
    sides = new Rows(n),
    which = spots.which.map((s, v) => sides.at(s, side(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]), 0, 0)),
    count = new Uint32Array(sides.size),
    crowd = new Uint32Array(spots.size),
    out = new T.BufferGeometry(),
    place = sum(P, spots.which, spots.size),
    at = new Float32Array(sides.size * 3);
  for (let v = 0; v < n; v++) {
    count[which[v]]++;
    crowd[spots.which[v]]++;
  }
  for (let p = 0; p < sides.size; p++)
    for (let i = 0, s = sides.rows[p * 4]; i < 3; i++) at[p * 3 + i] = place[s * 3 + i] / crowd[s];
  out.setAttribute('position', new T.BufferAttribute(at, 3));
  for (const name of ['normal', 'color', 'aM', 'uv']) {
    if (!g.attributes[name]) continue;
    const { array, itemSize: wide } = g.attributes[name],
      l = sum(array, which, sides.size, wide);
    for (let p = 0; p < sides.size; p++) {
      const long = name === 'normal' ? hypot(l[p * 3], l[p * 3 + 1], l[p * 3 + 2]) || 1 : count[p];
      for (let i = 0; i < wide; i++) l[p * wide + i] /= long;
    }
    out.setAttribute(name, new T.BufferAttribute(l, wide));
  }
  out.setIndex(new T.BufferAttribute(corners(g.index.array, which, spots.which), 1));
  return out;
}
