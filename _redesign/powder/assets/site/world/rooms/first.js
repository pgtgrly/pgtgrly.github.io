/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: a lake of lava under it, a spring that runs along the ledge and falls in, a cold hole in the roof.
import { mix } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';

export function first(grid, { cave: c, slabs: [slab], tall }) {
  const { W, S } = grid;
  const h = c.y1 - c.y0;
  const shore = tall ? c.x0 : slab.x1 + 2;
  const level = (c.y1 - h * (tall ? 0.05 : 0.085)) | 0;
  grid.pool(shore - 40 * S, c.x1 + 6, level, c.y1 + 30, M.lava);
  grid.each(c.x1 - 26 * S, level - 5, c.x1 + 10, level - 2, (x, y) => {
    if (grid.at(x, y) === M.rock && (!grid.at(x - 1, y) || !grid.at(x - 2, y))) grid.put(x, y, M.drain);
  });
  if (!tall) spring(grid, slab);
  const sky = W * (tall ? 0.8 : 0.755);
  grid.roof(sky - 60 * S, c.y0 - 10, sky + 60 * S, c.y0 + h * 0.16, (x, y) => grid.spout(x, y, M.snow, 7));
  // the two cold lights hang under the links at the top, not behind them
  grid.lamp(W * (tall ? 0.72 : 0.755), c.y0 + h * (tall ? 0.24 : 0.2), h * 0.05, [0.55, 0.95, 1.75], 0.3);
  grid.lamp(W * 0.045, c.y0 + h * (tall ? 0.26 : 0.36), h * 0.05, [1.4, 0.5, 1.1], 0.14);
  dress(grid, grid.marks.name);
  if (tall) {
    // a shelf over the lava, for somebody who likes to sit warm
    const y = c.y0 + h * 0.875;
    grid.each(c.x0, y, W * 0.36, y + 5 * S, (x, Y) => {
      if (Y - y < 5 * S * (1 - (x / (W * 0.36)) ** 3)) grid.put(x, Y, M.stone);
    });
  } else grid.meadow(slab.x0, slab.x1 - 96 * S, slab.y0 - 60, slab.y0 + 30, 105, 6, 34 * S);
}

function spring(grid, slab) {
  const { S } = grid;
  const x0 = slab.x1 - 34 * S;
  const y0 = grid.floor(x0, slab.y0 - 40, slab.y0 + 40);
  grid.each(x0 - 3, y0 - 33 * S, x0, y0, (x, y) => grid.put(x, y, M.wood));
  grid.each(x0 - 3, y0 - 35 * S, x0 + 8 * S, y0 - 32 * S, (x, y) => grid.put(x, y, M.wood));
  for (let x = 0; x < 5 * S; x++) grid.spout(x0 + x, y0 - 31 * S, M.water, 210);
}

// every letter does what its stuff does: the wax burns, the sandstone sheds sand, the leaves flower, the ice drips
function dress(grid, m) {
  if (!m?.length) return;
  const { S, R } = grid;
  const of = (i) => m[i % m.length];
  const candle = of(2);
  grid.wick(candle.cx, candle.y0, 9 * S);
  grid.lamp(candle.cx, candle.y0 - 15 * S, 5 * S, [3.2, 1.35, 0.35], 0.5, 1);
  const sand = of(3);
  for (let i = 0; i < 7; i++) grid.spout(mix(sand.x0, sand.x1, 0.1 + 0.13 * i), sand.y1 + 1, M.sand, 3, 8);
  const bush = of(4);
  for (let i = 0; i < 130; i++) {
    const X = mix(bush.x0, bush.x1, R()) | 0;
    const Y = mix(bush.y0, bush.y1, R()) | 0;
    if (grid.at(X, Y) !== M.plant) continue;
    const r = 1.2 + R() * 2.2 * S;
    const g = (R() * 256) | 0;
    grid.each(X - r, Y - r, X + r + 1, Y + r + 1, (x, y) => {
      if ((x - X) ** 2 + (y - Y) ** 2 < r * r && grid.at(x, y) === M.plant) grid.put(x, y, M.petal, g);
    });
  }
  for (const l of [of(1), of(6)])
    for (let i = 0; i < 3; i++) grid.spout(mix(l.x0, l.x1, 0.2 + 0.3 * i), l.y1 + 1, M.water, 4);
}
