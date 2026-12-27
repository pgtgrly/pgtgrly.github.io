/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap a flame or startle one of the little visitors at the edge of the floor.
import { eye, taps, lamps } from '../stage.js';
import { live } from '../live.js';
import { sound } from '../voice.js';
import { poke } from '../tick.js';
import { tipOf } from '../floor/lamps.js';
import { smoke } from '../floor/falling.js';

export const hand = { x: 0, z: 0, idle: 9 };
addEventListener('click', (e) => {
  if (e.target.closest?.('a, button, p, h2, li')) return;
  eye.under((e.clientX / live.W) * 2 - 1, 1 - (e.clientY / live.H) * 2, hand);
  hand.idle = 0;
  for (const f of taps) if (f(hand.x, hand.z)) break;
  poke();
});
taps.push((x, z) => {
  let best = null,
    m = Math.max(0.05, 30 / live.ppm);
  for (const l of lamps) {
    const t = tipOf(l),
      d =
        Math.min(Math.hypot(l.x - x, l.z - z), Math.hypot(t[0] - x, l.z - t[1] * 0.72 - z)) -
        (l.kind === 'clay' ? 0 : 0.05);
    if (d < m) {
      m = d;
      best = l;
    }
  }
  if (!best) return false;
  best.want = best.want > 0.5 ? 0 : 1;
  best.told = 2;
  if (best.want) sound.play('light');
  else smoke(best);
  return true;
});
