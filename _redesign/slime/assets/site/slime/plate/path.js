/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way for somebody who has to walk: over the same net as the mould, round words and salt, and rather not across the letters.
import { NEVER, free, round } from '../mould/grid.js';

const OVER_LETTERS = 2.4;

export function path(m, ax, ay, bx, by) {
  const { hx, hy, bare, shut, N } = m,
    from = free(m, ax, ay),
    to = free(m, bx, by);
  if (from < 0 || to < 0) return [[bx, by]];
  const cost = new Float32Array(N).fill(NEVER),
    back = new Int32Array(N).fill(-1),
    open = new Set([from]);
  cost[from] = 0;
  const left = (n) => Math.hypot(hx[to] - hx[n], hy[to] - hy[n]);
  while (open.size) {
    let n = -1,
      best = NEVER;
    for (const o of open) {
      const c = cost[o] + left(o);
      if (c < best) {
        best = c;
        n = o;
      }
    }
    if (n === to) break;
    open.delete(n);
    for (const o of round(m, n)) {
      if (shut[o]) continue;
      const c = cost[n] + Math.hypot(hx[o] - hx[n], hy[o] - hy[n]) * (bare[o] ? OVER_LETTERS : 1);
      if (c >= cost[o]) continue;
      cost[o] = c;
      back[o] = n;
      open.add(o);
    }
  }
  const way = [];
  for (let n = to; n >= 0 && n !== from; n = back[n]) way.unshift([hx[n], hy[n]]);
  // walkers don't zigzag: each point goes to the middle of its neighbours a few times
  for (let k = 0; k < 4; k++)
    for (let i = 1; i < way.length - 1; i++)
      way[i] = [0, 1].map((j) => way[i][j] * 0.5 + (way[i - 1][j] + way[i + 1][j]) * 0.25);
  way[Math.max(0, way.length - 1)] = [bx, by];
  return way;
}
