/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scope's sound: one switch, on the box and on the glass.
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const sound = new Sound(plan);
// the knob marked Volume
export const volume = (v) => {
  plan.level = v * 1.6;
  if (sound.on) sound.desk.out.gain.setTargetAtTime(plan.level, sound.desk.ctx.currentTime, 0.05);
};
