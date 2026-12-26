/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The top of an inner page: one small chamber of the same rock, with a meadow, a heap that sand runs on to, and lava.
import { mix } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';

export function inner(grid, { cave: c }) {
  const { S } = grid;
  const h = c.y1 - c.y0;
  const mid = mix(c.x0, c.x1, 0.5);
  const heap = mix(c.x0, c.x1, 0.3) | 0;
  grid.pool(mid, c.x1 + 8, c.y1 - h * 0.16, c.y1 + 20, M.lava);
  grid.heap(heap, c.y0 + h * 0.4, c.y1 + 20, 60 * S, 34 * S, M.sand, 4);
  grid.spout(heap, c.y0 + h * 0.02, M.sand, 90, 20);
  grid.meadow(c.x0, mix(c.x0, c.x1, 0.46), c.y0 + h * 0.4, c.y1 + 20, 46, 6, 40 * S);
  grid.lamp(mix(c.x0, c.x1, 0.2), c.y0 + h * 0.16, h * 0.1, [0.55, 0.95, 1.75], 0.3);
  grid.roof(c.x0, c.y0 - 6, mid, c.y0 + h * 0.3, (x, y) => grid.spout(x, y, M.snow, 4));
}
