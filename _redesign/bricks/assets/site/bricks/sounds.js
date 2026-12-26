/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The noises by name, for the rest of the scene. What each one is made of is in tune.js.
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';

const player = new Sound(plan),
  one =
    (name) =>
    (gain = 1, more) =>
      player.play(name, { gain, ...more });
export const sound = {
  click: (gain = 1) => player.play('click', { gain, pitch: 0.85 + Math.random() * 0.35 }),
  clicks: (n) => player.play('clicks', { n, gap: 0.024 }),
  rattle: (n) => player.play('rattle', { n, gap: 0.026 }),
  mood: (stop) => player.mood(stop),
  ...Object.fromEntries(
    [
      'hello',
      'bark',
      'pull',
      'key',
      'ding',
      'squeak',
      'creak',
      'throw',
      'fuse',
      'bang',
      'clap',
      'launch',
    ].map((n) => [n, one(n)]),
  ),
};
