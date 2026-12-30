/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps as small working models. Which one an app gets comes from its `motion` in content/_apps/, so a new app
// only needs that one word, and no app's name stands in any world.
//
//   pop      fall     letters drop in. Take the short word now, or wait for the longer one?
//   attract  crowd    grow an army through the number gates, then bend it with a magnet
//   orbit    rim      catch the ball, find the angle
//   pour     grains   pour some sand, listen to it fall
//
//   const toy = toyFor(apps.app, { pair: ['CAT', 'CATER'], room: [w, h], level: level.now, seed: 7 });
//
// `pair` is left out for the pair the app brings. `after: old` sweeps up what the toy before left behind.
// play.js says what every toy can do, and each toy's own file what its bodies are.
import { Fall } from './fall.js';
import { Crowd } from './crowd.js';
import { Rim } from './rim.js';
import { Grains } from './grains.js';

const TOYS = { pop: Fall, attract: Crowd, orbit: Rim, pour: Grains };

export function toyFor(app, options = {}) {
  const Kind = TOYS[app?.motion] ?? Rim;
  const spell = (options.pair ?? app?.spell ?? []).map((word) => String(word).toUpperCase());
  const guest = options.guest ?? app?.guest ?? '';
  const mark = TOYS[app?.motion] ? '' : (app?.mark ?? ''); // an app without a motion of its own: the ball draws this
  return new Kind({ ...options, pair: spell, guest, mark });
}
