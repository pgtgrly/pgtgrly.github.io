/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three places everything else is measured from, in metres. 0 is the water, and you walk from the gate towards the star.
import { fbm, mix, smooth } from './kit/shape.js';

export const STAR = [0, 20, 0];
export const GATE = 190;

/* the lie of the land */
export function land(x, z) {
  const n = fbm(x * 0.06, z * 0.06, 3, 4),
    av = Math.abs(x),
    r = Math.hypot(x, z);
  let y = 0.55 + n * 0.6;
  if (z > GATE - 12) {
    const d = Math.hypot(x * 0.8, Math.min(0, z - GATE - 40) + Math.max(0, z - GATE - 40) * 0.3);
    y = mix(
      y,
      -0.75 - 0.45 * smooth(GATE + 60, GATE + 74, z) + n * 1.5 + smooth(24, 60, av) * 0.9,
      smooth(70, 34, d),
    );
  }
  if (z < GATE + 14) y = mix(-1.0 + n * 0.5, y, smooth(12.6, 13.4, av));
  if (r < 60) y = mix(-1.3 + n * 0.5, y, smooth(46, 56, r));
  if (x > 20 && x < 58 && Math.abs(z - 92) < 21) y = Math.min(y, -0.5);
  return y;
}
