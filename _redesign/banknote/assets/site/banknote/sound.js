/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the note asks to be heard. The tune and the noises are in tune.js, and nothing sounds until somebody asks for it.
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';

export const sound = new Sound(plan);

const any = Math.random;
const play = (name, o) => sound.play(name, o);
export const say = {
  // v: how hard
  paper: (v) => play('paper', { gain: v, pitch: 0.85 + any() * 0.3 }),
  air: () => play('air', { gap: 0.2 }),
  tick: (v) => play('tick', { gain: v, pitch: 0.94 + any() * 0.12 }),
  print: () => play('print', { gap: 1 }),
  press: () => play('press'),
  fuse: () => play('fuse'),
  boom: () => play('boom'),
  drip: () => play('drip'),
  cut: () => play('cut', { gap: 0.2, pitch: 0.9 + any() * 0.25 }),
  coin: () => play('coin', { gap: 0.3 }),
  clunk: () => play('clunk'),
  flap: () => play('flap', { gap: 0.3 }),
  win: () => play('win', { gap: 1 }),
  hello: () => play('hello', { gap: 0.6 }),
  bark: () => play('bark', { gap: 0.4 }),
};
export const mood = (stop) => {
  if (sound.at !== stop) sound.mood(stop);
};
