/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What it sounds like in here. The tune, the rain and every noise are in tune.js; this is the page's one player of them.
import { plan } from './tune.js';
import { Sound } from './sound/sound.js';

export const sound = new Sound(plan);
let beat = 0,
  tock = false;
// the clock in the bomb: one tick each time `t` has gone half a second further
export const tick = (t, gain) => {
  if (t - beat < 0.5 && t >= beat) return;
  beat = t;
  tock = !tock;
  sound.play('tick', { gain, pitch: tock ? 1 : 0.82 });
};
// so many covers beating at once, 0 to 1
let air = 0;
export const wings = (k) => {
  if (!sound.on || Math.abs(k - air) < 0.02) return;
  air = k;
  sound.steady?.wings.level(k, undefined, 0.4);
};
