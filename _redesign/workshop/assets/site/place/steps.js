/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wooden steps that come down towards you, with a rope along them and lanterns at the turns.
import { lantern } from '../art/parts.js';
import { P } from '../art/paints.js';
import { dice, hash } from '../art/sheet.js';

// n boards from (x, y), each one dx to the side and dy lower than the one before
export function steps(
  sheet,
  lamps,
  x,
  y,
  { wide = 40, n = 9, dx = -4, dy = 5, seed = 1, lights = [0.3, 1] } = {},
) {
  const at = (k) => [Math.round(x + k * dx), Math.round(y + k * dy)];
  const roll = dice(seed);
  const post = (u, v, high) => {
    sheet.box(u, v - high, 3, high + 3, P.wood, 4);
    sheet.box(u, v - high, 1, high + 3, P.wood, 6);
    sheet.box(u + 2, v - high, 1, high + 3, P.wood, 2);
    sheet.box(u - 1, v - high - 1, 5, 1, P.wood, 7, 0, -0.9);
    sheet.box(u - 1, v - high, 5, 1, P.wood, 4);
  };
  const far = [0, Math.round(n * 0.52), n - 1].map(at);
  // the posts on the far side stand behind the boards
  for (const [u, v] of [far[0]]) post(u + 1, v, 13);
  for (let k = 0; k < n; k++) {
    const [u, v] = at(k);
    const w = wide + Math.round(k * 0.6);
    const cuts = [Math.floor(roll(w * 0.7, w * 0.2)), Math.floor(roll(w * 0.9, w * 0.5))];
    const base = 5.3 + roll(1, -0.7);
    for (let j = 0; j < dy; j++)
      for (let i = 0; i < w; i++) {
        const board = (i > cuts[0]) + (i > cuts[1] ? 1 : 0);
        const tone = Math.round(base + (hash(board, k, seed) - 0.5) * 1.8);
        const light = j === 0 ? tone + 1 : j < dy - 2 ? tone : j === dy - 2 ? 2 : 0;
        const worn = j > 0 && j < dy - 2 && hash((i + u) >> 2, j + k * 7, seed) > 0.8 ? -1 : 0;
        sheet.put(u + i, v + j, P.wood, i === 0 ? light + 1 : light + worn, 0, j < dy - 2 ? -0.8 : 0.4);
      }
    // the side board, in shadow
    for (let i = 0; i < 4; i++) sheet.box(u + w + i, v + 1 - i, 1, dy + 2, P.wood, i === 0 ? 3 : 1);
  }
  const near = far.map(([u, v], k) => [
    u + wide + [0, Math.round(n * 0.3), Math.round(n * 0.6)][k] - 1,
    v + 2,
  ]);
  for (const [u, v] of near) post(u, v, 13);
  const rope = ([a, b], [c, d]) => sheet.rope(a + 1, b - 13, c + 1, d - 13, 5, P.lamp, 6);
  rope(near[0], near[1]);
  rope(near[1], near[2]);
  const [last] = [at(n - 1)];
  const lit = lights.map((t) => {
    const [u, v] = at((n - 1) * t);
    return lantern(sheet, lamps, u - 5, v - 14, { post: 12 });
  });
  rope([far[0][0] + 1, far[0][1]], [at((n - 1) * lights[0])[0] - 6, at((n - 1) * lights[0])[1] + 3]);
  if (lights.length > 1)
    rope([at((n - 1) * lights[0])[0] - 6, at((n - 1) * lights[0])[1] + 3], [last[0] - 6, last[1] + 3]);
  return lit;
}
