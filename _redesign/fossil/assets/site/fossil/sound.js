/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the dig asks to be heard. The tune and the noises are in tune.js, and nothing sounds until somebody asks for it.
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';

export const sound = new Sound(plan);

const play = (name, o) => sound.play(name, o);
export const say = {
  dig: () => play('dig', { gap: 0.09 }),
  step: (gain) => play('step', { gain }),
  rattle: () => play('rattle', { gap: 0.4 }),
  fuse: () => play('fuse'),
  boom: () => play('boom'),
  knock: (i = 0) => play('knock', { pitch: 1 + i * 0.16 }),
  tap: (gain = 1) => play('tap', { gain, gap: 0.1 }),
  win: () => play('win', { gap: 1 }),
  hello: () => play('hello', { gap: 0.6 }),
  bark: () => play('bark', { gap: 0.4 }),
};
export const mood = (stop) => {
  if (sound.at === stop) return;
  sound.mood(stop);
};
