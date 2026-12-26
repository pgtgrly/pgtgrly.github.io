/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What holds what up: pull a brick, and whatever hung on it alone has nothing left to stand on.
import { PL, TYPES } from './pieces.js';
import { N, box } from './set.js';

const X = 144,
  Z = 52,
  Y = 190; // the space over the plate, in cells one stud wide and one plate high

// for every brick, the ones it is clicked to. A thing with moving parts counts as one brick
function links(S) {
  const grid = new Int32Array(X * Y * Z).fill(-1),
    cell = (x, y, z) => {
      const a = Math.floor(x + X / 2),
        b = Math.floor(y / PL + 0.02),
        c = Math.floor(z + 22);
      return a < 0 || b < 0 || c < 0 || a >= X || b >= Y || c >= Z ? -1 : (b * Z + c) * X + a;
    },
    root = (g) => (S.groups[g].on ? root(S.groups[g].on) : g),
    node = (i) => (S.G[i] ? N + root(S.G[i]) : i),
    each = (i, f) => {
      const [w, d, h] = TYPES[box.T[i]],
        [x, y, z] = S.P.subarray(i * 3, i * 3 + 3),
        across = Math.abs(S.Q[i * 4 + 1]) > 0.5 && Math.abs(S.Q[i * 4 + 1]) < 0.9,
        [a, b] = across ? [d, w] : [w, d];
      for (let p = 0.5; p < a; p++)
        for (let q = 0.5; q < b; q++) f(x - a / 2 + p, y - h / 2, z - b / 2 + q, h);
    },
    flat = (i) => Math.abs(S.Q[i * 4]) + Math.abs(S.Q[i * 4 + 2]) < 0.1,
    all = [];
  for (let i = 0; i < N; i++) if (!S.spare[i] && !box.mine[i]) all.push(i);
  for (const i of all)
    if (flat(i))
      each(i, (x, y, z, h) => {
        for (let v = 0.1; v < h; v += PL) {
          const c = cell(x, y + v, z);
          if (c >= 0) grid[c] = i;
        }
      });
  const L = new Map(),
    join = (a, b) => {
      if (a === b) return;
      for (const [p, q] of [
        [a, b],
        [b, a],
      ])
        L.has(p) ? L.get(p).push(q) : L.set(p, [q]);
    },
    ground = new Set();
  for (const i of all) {
    const n = node(i);
    if (flat(i))
      each(i, (x, y, z) => {
        if (y < 0.3) return ground.add(n);
        const c = cell(x, y - 0.2, z);
        if (c >= 0 && grid[c] >= 0) join(n, node(grid[c]));
      });
    else {
      // stuck on the side of something: whatever is just behind its foot
      const [x, y, z, w] = S.Q.subarray(i * 4, i * 4 + 4),
        up = [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)],
        r = TYPES[box.T[i]][2] / 2 + 0.3,
        c = cell(...up.map((v, k) => S.P[i * 3 + k] - v * r));
      if (c >= 0 && grid[c] >= 0) join(n, node(grid[c]));
    }
  }
  return { L, ground, node, all };
}
const reach = ({ L, ground }, without) => {
  const seen = new Set(ground);
  seen.delete(without);
  const go = [...seen];
  while (go.length)
    for (const n of L.get(go.pop()) || [])
      if (n !== without && !seen.has(n)) {
        seen.add(n);
        go.push(n);
      }
  return seen;
};
export function orphans(S, b) {
  const W = (S.links ||= links(S)),
    n = W.node(b);
  if (n !== b) return [];
  const before = (W.held ||= reach(W, -1)),
    after = reach(W, b);
  return W.all.filter((i) => i !== b && before.has(W.node(i)) && !after.has(W.node(i)));
}
// something has another place now, so all of it has to be looked at again
export const changed = (S) => {
  S.links = null;
};
