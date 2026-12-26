/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where one scene ends and the next begins: a bank of cloud right across, as in the old paintings. Also the mist that rocks stand in.
import { rng } from '../kit/shape.js';
import { P } from '../paint/pigments.js';
import { bank } from '../draw/cloud.js';

export const EDGE = [P.sky, P.pale, P.sky, P.pale]; // the colour both scenes have at their common edge
const COLOURS = [
  [1, 0, 3],
  [0, 1, 4],
  [1, 3, 0],
  [4, 1, 2],
]; // of each join: its long banks, by turns, and what stands on them

// i: which of the four joins it is; y: where; w: half the width; hole: [x, half the width] left open for water
export function seam(F, i, y, w, { hole = null } = {}) {
  const dice = rng(300 + i * 7);
  const list = [];
  const [long, lit, odd] = COLOURS[i];
  const gap = 2.15;
  const n = Math.ceil((w * 2 + 1.6) / gap);
  for (let k = 0; k <= n; k++) {
    const x = -w - 0.8 + k * gap + (dice() - 0.5) * 0.5;
    const rise = 0.42 * Math.sin(k * 1.9 + i * 2);
    const open = (at, far) => !hole || Math.abs(at - hole[0]) > hole[1] + far;
    // something round behind, a long low bank in front of it, and its tail in the wind
    const x2 = x + gap * 0.5;
    if ((k + i) % 3 && open(x2, 0.75))
      list.push({
        x: x2,
        y: y - 0.5 + rise * 0.5,
        r: 0.72 + dice() * 0.42,
        tone: k % 2 ? lit : odd,
        more: 2,
      });
    const way = k % 2 ? 1 : -1;
    const edge = hole && !open(x, 1.35) ? hole[0] + Math.sign(x - hole[0]) * (hole[1] + 1.35) : x;
    list.push({
      x: edge,
      y: y + rise * 0.6 + 0.05,
      r: 1.42,
      squash: 0.46,
      tone: Math.floor(k / 2) % 2 ? lit : long,
      more: 1,
      tails: k % 2 === i % 2 ? [[way * 0.5, 0.22, way * 2.6, 0.26]] : [],
    });
  }
  bank(F, list, {
    next: (c, k) =>
      F.next(c.x, c.y, { depth: 0.35 + (k % 2) * 0.3, late: 0.1 + ((k * 7) % 5) * 0.1, sway: 0.03 }),
  });
}
// dry dots in the colour of the air along the foot of something, so that it has no hard end
export function mist(B, x0, x1, y, colour, high = 0.8) {
  const line = Array.from({ length: 9 }, (_, i) => [x0 + ((x1 - x0) * i) / 8, y + 0.04]);
  // it thins out towards both ends, so that no upright edge is left standing
  for (const k of [1, 0.55])
    B.dots(line, (q) => high * k * Math.min(1, 4 * q, 4 * (1 - q)) ** 0.6, colour, 1, { side: -1 });
}
