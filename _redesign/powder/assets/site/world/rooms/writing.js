/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dark chamber: letters of glass full of ink, and candles to read them by.
import { mix } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';

export function writing(grid, { cave: c, tall }) {
  const { S } = grid;
  const h = c.y1 - c.y0;
  const n = tall ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const x = mix(c.x0, c.x1, (i + 0.5) / n) | 0;
    const f = grid.floor(x, c.y0 + h * 0.7, c.y1 + 40);
    const t = (18 + (22 * ((i * 7) % 5)) / 4) * S;
    grid.each(x - 8 * S, f - t, x + 8 * S, f + 4, (X, Y) => grid.put(X, Y, M.wax));
    grid.wick(x, f - t - 1, 7 * S);
    grid.lamp(x, f - t - 16 * S, 7 * S, [3.4, 2.1, 1.1], 2.6, 1);
  }
  grid.each(c.x0, c.y1 - h * 0.03, c.x1, c.y1 + 30, (x, y) => {
    if (!grid.at(x, y)) grid.put(x, y, M.sand, -1, 236, false);
  });
}
