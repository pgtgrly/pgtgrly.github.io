/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stops without words: garlands, lamps, somebody’s flowers.
import { phone } from '../stage.js';
import { live } from '../live.js';
import { lamp } from '../floor/lamps.js';
import { garland, strew } from '../floor/flowers.js';

export function corner(p, s) {
  const small = phone(),
    U = live.U,
    m = (live.plan.M / 2) * U,
    side = p.w / 2 - U * 0.9;
  if (small) {
    for (const s of [-1, 1]) {
      lamp(p.x - m * 0.6, p.y + s * (m + 0.1), { turn: s > 0 ? 2.6 : 0.5, r: 0.034, power: 0.8 });
      lamp(p.x + m * 0.6, p.y + s * (m + 0.1), { turn: s > 0 ? -2.6 : -0.5, r: 0.034, power: 0.8 });
      garland(
        [
          [p.x - m, p.y + s * (m + 0.2)],
          [p.x, p.y + s * (m + 0.235)],
          [p.x + m, p.y + s * (m + 0.2)],
        ],
        0.016,
      );
    }
    return;
  }
  for (const k of [-1, 1]) {
    garland(
      [
        [p.x + k * side, p.y - m * 0.72],
        [p.x + k * (m + U * 1.5), p.y - m * 0.25],
        [p.x + k * (m + U * 1.5), p.y + m * 0.25],
        [p.x + k * side, p.y + m * 0.72],
      ],
      0.021,
    );
    lamp(p.x + k * (side - U * 0.1), p.y, { turn: -k * 1.2, r: 0.05 });
    strew(p.x + k * (m + U * 2.2), p.y, 26, 0.05, 0.16);
    lamp(p.x + k * m * 0.93, p.y - m * 0.9, { turn: -k * 0.7, r: 0.044 });
  }
}
