/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What it eats, and how far off it smells it.
import { NEVER, free } from './grid.js';

const REACH = 330;

export const smell = (m) => {
  const { cols, rows, g, hx, hy, bare, want } = m;
  want[0].fill(0);
  want[1].fill(0);
  for (const f of m.food) {
    const mine = want[f.kin],
      reach = f.far || REACH,
      i0 = Math.max(0, ((f.x - reach) / g) | 0),
      i1 = Math.min(cols - 1, ((f.x + reach) / g) | 0),
      j0 = Math.max(0, ((f.y - reach) / g) | 0),
      j1 = Math.min(rows - 1, ((f.y + reach) / g) | 0);
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const n = j * cols + i,
          q = Math.hypot(hx[n] - f.x, hy[n] - f.y);
        if (q < reach && (f.loud || !bare[n])) mine[n] = Math.max(mine[n], 1 - q / reach);
      }
  }
};
// f: { x, y, kin, far, weight, loud }. quiet: many are coming, smell them all at once later
export const feed = (m, f, quiet) => {
  const { cols, rows, g, hx, hy, x, y } = m;
  f.n = free(m, f.x, f.y);
  f.kin ||= 0;
  f.eaten = NEVER;
  if (f.n < 0) return null;
  if (Math.hypot(hx[f.n] - f.x, hy[f.n] - f.y) < g * 0.95) {
    x[f.n] = hx[f.n] = f.x;
    y[f.n] = hy[f.n] = f.y;
  } else {
    f.x = hx[f.n];
    f.y = hy[f.n];
  }
  m.food.push(f);
  if (quiet) return f;
  smell(m);
  const reach = Math.ceil((f.far || REACH) / g),
    i0 = f.n % cols,
    j0 = (f.n / cols) | 0;
  for (let j = Math.max(0, j0 - reach); j <= Math.min(rows - 1, j0 + reach); j++)
    for (let i = Math.max(0, i0 - reach); i <= Math.min(cols - 1, i0 + reach); i++)
      if (m.wet[j * cols + i] < NEVER) m.front.push(j * cols + i);
  return f;
};
export const starve = (m, f) => {
  m.food = m.food.filter((o) => o !== f);
  smell(m);
};
// ground it can cross but has no wish to: the holes in the letters
export const spare = (m, test) => {
  for (let n = 0; n < m.N; n++) m.bare[n] = test(m.hx[n], m.hy[n]) ? 1 : 0;
  smell(m);
};
export const eat = (m) => {
  for (const f of m.food) if (f.eaten >= NEVER && m.wet[f.n] < NEVER && m.kin[f.n] === f.kin) f.eaten = m.t;
};
