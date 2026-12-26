/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The green chamber: vines, a pond, a meadow that has run wild, and rain that falls through a hole in the roof.
import { mix } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';

export function talks(grid, { cave: c, tall }) {
  const { W, S, R } = grid;
  const h = c.y1 - c.y0;
  const level = c.y1 - h * 0.11;
  grid.low[2] = level;
  const seat = grid.marks.talks?.[tall ? 0 : 2]; // somebody sits on the foot of the L, or on top of the T: nothing grows there
  const taken = (x) =>
    seat &&
    x > mix(seat.x0, seat.x1, tall ? -0.2 : 0.42) &&
    x < seat.x1 + (tall ? 0.2 : 0) * (seat.x1 - seat.x0);
  grid.roof(c.x0, c.y0 - 10, c.x1, c.y0 + h * 0.3, (x, y) => {
    if (x > W * 0.12 && x < W * 0.74 && R() < 0.6) grid.spout(x, y, M.water, 8);
    if (R() < 0.05 && !(tall && taken(x))) vine(grid, x, y, (20 + R() * 90) * S);
  });
  grid.pool(c.x0, W * 0.46, level, c.y1 + 40, M.water);
  grid.meadow(W * 0.36, c.x1, c.y1 - 60, c.y1 + 40, tall ? 320 : 950, 8 * S, 46 * S);
  grid.meadow(W * 0.36, c.x1, c.y1 - 60, c.y1 + 40, tall ? 60 : 170, 40 * S, 165 * S);
  grid.meadow(c.x0, W * 0.1, c.y1 - 70, c.y1 + 40, 90, 60 * S, 150 * S);
  for (const l of grid.marks.talks ?? [])
    for (let i = 0; i < 9; i++) {
      const x = mix(l.x0, l.x1, R()) | 0;
      if (taken(x)) continue;
      let y = (l.y0 - 3) | 0;
      while (y < l.y1 && grid.at(x, y) !== M.wood) y++;
      if (y < l.y1) grid.stem(x, y - 1, (8 + R() * 30) * S);
    }
  for (let i = 0; i < 160; i++) {
    const x = mix(W * 0.3, c.x1, R()) | 0;
    grid.put(x, grid.floor(x, c.y0 + h * 0.5, c.y1) - 8 - R() * 20, M.seed, -1, 40, false);
  }
  grid.lamp(W * 0.82, c.y0 + h * 0.04, 30 * S, [2.3, 1.8, 0.9], 0.42);
  grid.lamp(W * 0.22, c.y1 - h * 0.24, 10 * S, [2.2, 1.6, 0.5], 0.4, 1);
  grid.lamp(W * 0.6, c.y1 - h * 0.2, 9 * S, [2.2, 1.6, 0.5], 0.4, 1);
}

function vine(grid, x, y, l) {
  const { S, R } = grid;
  const g = (R() * 60) | 0;
  let px = x;
  for (let q = 1; q < l; q++) {
    px += (R() - 0.5) * 0.9;
    if (grid.at(px, y + q)) return;
    grid.put(px, y + q, M.plant, g + R() * 90, 0, false);
    if (R() < 0.16)
      for (let i = 1; i < 4 * S; i++)
        grid.put(px + (q & 1 ? i : -i), y + q + i * 0.5, M.plant, g + 90, 0, false);
  }
}
