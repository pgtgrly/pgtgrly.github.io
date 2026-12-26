/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything one hears: the page says what happened and where, and this puts it to the right ear.
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { clamp } from './page.js';

export const sound = new Sound(plan);
let eye = { x: 0, wide: 3 };
export const listen = (x, wide) => (eye = { x, wide });
// x: where on the wall it happens, in metres
export const say = (what, { x = eye.x, ...more } = {}) =>
  sound.play(what, { pan: clamp((x - eye.x) / eye.wide, -0.8, 0.8), ...more });
// three beats and a rest: the feet of whatever runs
const BEATS = [0.55, 0.8, 0, 1, 0, 0, 0, 0];
let last = 0;
export function feet(strides, far) {
  const now = Math.floor(strides * 8);
  if (now === last) return;
  last = now;
  const loud = BEATS[((now % 8) + 8) % 8];
  if (loud) say('hoof', { gain: loud * far });
}
