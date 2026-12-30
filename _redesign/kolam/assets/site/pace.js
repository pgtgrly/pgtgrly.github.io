/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws fewer pixels when frames come slowly, more again when there is time.
import { live } from './live.js';
import { slowCard, look } from './stage.js';

/* keep it smooth: draw fewer pixels when frames come slowly, more again when there is time */
live.sum = 0;
live.frames = 0;
live.calm = 0;
const STEPS = [1, 0.84, 0.7, 0.58, 0.48, 0.4];
live.step = slowCard ? 4 : 0;
export function pace(ms) {
  if (ms > 1500 || window.loading?.walking) return;
  live.sum += ms;
  if (++live.frames < 24) return;
  const m = live.sum / live.frames;
  live.sum = live.frames = 0;
  if (m > 27 && live.step < STEPS.length - 1) {
    live.step++;
    live.calm = 0;
  } else if (m < 13 && live.step > (slowCard ? 3 : 0) && ++live.calm > 14) {
    live.step--;
    live.calm = -40;
  } else return;
  look.scale = STEPS[live.step];
  look.samples = live.step > 2 ? 0 : 4;
  look.size(live.W, live.H, look.dpr);
}
