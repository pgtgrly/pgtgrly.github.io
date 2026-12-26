/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it spreads: from everything at its edge to whatever smells better, quicker towards more. It keeps clear of the other one.
import { NEVER, round, incoming } from './grid.js';
import { wake } from './ground.js';

const THIN = 0.012;

// ground that a colony has crossed and given up is open to the other one
const left = (m, n) => {
  if (m.t - m.wet[n] < 2.5) return false;
  for (let e = n * 4; e < n * 4 + 4; e++) if (m.D[e] > THIN) return false;
  let some = false;
  incoming(m, n, (e) => (some ||= m.D[e] > THIN));
  return !some;
};
export const spread = (m, dt, lo, hi, speed) => {
  const { g, t, hx, hy, wet, kin, shut, quick, want, D } = m,
    keep = [],
    add = [];
  for (const n of m.front) {
    if (wet[n] >= NEVER) continue;
    if (n < lo || n >= hi) {
      keep.push(n);
      continue;
    }
    let open = false;
    const us = kin[n],
      mine = want[us];
    for (const o of round(m, n)) {
      if (shut[o] || mine[o] <= 0 || (wet[o] < NEVER && (kin[o] === us || !left(m, o)))) continue;
      if (round(m, o).some((q) => wet[q] < NEVER && kin[q] !== us && !left(m, q))) {
        open = true; // the other one is next to it: wait
        continue;
      }
      const due =
        Math.max(wet[n], t - dt * 3) +
        Math.hypot(hx[o] - hx[n], hy[o] - hy[n]) / g / (speed * quick[o] * (0.35 + 1.5 * mine[o]));
      if (due > t) {
        open = true;
        continue;
      }
      if (wet[o] < NEVER) for (let e = o * 4; e < o * 4 + 4; e++) D[e] = 0;
      wake(m, o, us, due);
      add.push(o);
    }
    if (open) keep.push(n);
  }
  m.front = keep.concat(add);
};
