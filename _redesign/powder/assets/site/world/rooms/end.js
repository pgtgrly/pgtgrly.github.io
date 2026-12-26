/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last chamber: a low sun over a lake, and everything that fell standing up again as the name.
import { clamp, noise } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';
import { range } from '../hills.js';

/* `full(n, height, shade)` is told of every cell of the hills. Hands back what the hills need to be built up */
export function end(grid, { cave: c, tall, name: [one, two = one] }, full) {
  const { W, S } = grid;
  const h = c.y1 - c.y0;
  const level = c.y0 + h * (tall ? 0.78 : 0.76);
  const ground = level - 2 * S;
  const high = tall ? h * 0.19 : h * 0.4;
  const shelf = tall ? h * 0.055 : 0;
  const x0 = W * (tall ? 0.05 : 0.075);
  const x1 = W - x0;
  const mid = x0 + (x1 - x0) * 0.615;
  const gap = 30 * S;
  grid.low[4] = level;
  grid.pool(c.x0, c.x1 + 8, level, c.y1 + 40, M.water);
  const rows = tall
    ? [
        { text: one, x0, x1, y0: ground - high * 2 - shelf, y1: ground - high - shelf, shelf: shelf * 0.55 },
        { text: two, x0: x0 + W * 0.05, x1: x1 - W * 0.05, y0: ground - high, y1: ground, last: 1, shelf: 2 },
      ]
    : [
        { text: one, x0, x1: mid - gap, y0: ground - high, y1: ground, last: 1, shelf: 2 },
        { text: two, x0: mid + gap, x1, y0: ground - high, y1: ground, last: 1, shelf: 2 },
      ];
  const hills = range(grid, rows, c.x0 + 6 * S, c.x1 - 6 * S, ground, full);
  const sun = [tall ? W * 0.5 : mid, ground - high * (tall ? 2.35 : 1.02) - shelf, h * (tall ? 0.075 : 0.1)];
  grid.lamp(...sun, [2.8, 1.15, 0.42], tall ? 0.1 : 0.12);
  grid.lamp(W * 0.2, c.y0 + 30, 26 * S, [1.2, 0.5, 1.1], 0.2);
  if (tall) for (const x of [x0, x1]) grid.lamp(x, ground - high * 0.8, 9 * S, [2.8, 1.15, 0.42], 0.16);
  for (const [at, tip] of [
    [0.03, 0.12],
    [0.97, 0.1],
  ])
    beach(grid, W * at, W * 0.1, level - h * tip, h * tip, c.y1 + 40);
  const rock = { x: tall ? W * 0.5 : mid, y: level + (c.y1 - level) * 0.7 };
  island(grid, rock, 74 * S, c.y1 + 20);
  return { ...hills, cave: c, level, island: rock };
}

/* a low rock in the lake, just big enough for two */
function island(grid, { x: x0, y: y0 }, half, y1) {
  grid.each(x0 - half * 1.3, y0 - 10, x0 + half * 1.3, y1, (x, y) => {
    const u = Math.abs(x - x0) / half;
    const top = y0 + (u ** 5 * 0.32 + noise(x * 0.06, 4, 4) * 0.05) * half;
    if (y > top && [M.air, M.water].includes(grid.at(x, y))) grid.put(x, y, y < top + 3 ? M.stone : M.wood);
  });
}

function beach(grid, x0, wide, top, high, y1) {
  grid.each(x0 - wide, top, x0 + wide, y1, (x, y) => {
    const t = top + high * (Math.abs(x - x0) / wide) ** 1.4 + noise(x * 0.03, 2, 2) * 5;
    if (y <= t + high || ![M.air, M.water].includes(grid.at(x, y))) return;
    grid.put(x, y, M.sand, -1, clamp(20 + (y - t) * 0.55 + noise(x * 0.02, 1, 1) * 18, 0, 255), false);
  });
}
