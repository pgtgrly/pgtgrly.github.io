/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps. For the word game, the fuse burns down behind the word its tiles spell, the bomb goes off, and what comes down
// is a longer word. For the others, and for one with nothing to spell, coins with the app's picture are tossed instead.
import * as T from '../kit/three.min.js';
import { at, can, join, paint } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import { BRAND } from '../kit/studio.js';
import { game, tiles } from '../speller.js';
import { plaster } from '../plaster.js';
import { PLASTER, drum } from '../parts.js';
import { HIGH } from '../turntable.js';
import { bang } from './bang.js';
import { fizz } from './fizz.js';
import { BEFORE, AFTER, ring } from './letters.js';

const K = 10,
  STEP = 0.98; // the drum behind the letters
const COINS = [
  // two rings of them, half a toss apart: how far out, how high the ground is, how big, how high they go, when
  [3.84, HIGH, 0.38, 0.82, 0],
  [2.55, STEP, 0.46, 0.59, 5],
];

const coin = (app, sign, r = 0.5) => {
  const colour = { attract: '#c82914', orbit: '#381b9d', pour: '#006778' }[app?.motion] ?? '#e8391f';
  const face = paint(sign.stamp(app, r * 1.56, 0.06).translate(0, 0, 0.055), PLASTER, 0.4);
  return join([
    paint(at(can(r, r, 0.1, 48), 0, 0, 0, Math.PI / 2), PLASTER, 0.5),
    paint(at(can(r * 0.86, r * 0.86, 0.115, 48), 0, 0, 0, Math.PI / 2), colour, 0.4),
    face,
    face.clone().rotateX(Math.PI),
  ]);
};

export default {
  k: K,
  m: 1,
  F: 7,
  voice: 'coins',
  back: '#d8c9ff',
  top: ['#ffcf33', '#ffe07a'],
  n: 20,
  side: '#17307a',
  rim: [BRAND.ivory, '#17307a'],
  text: game?.name || '',
  table: '#7a4be0',
  edge: '#43258f',
  base: () => [
    ...drum(3.3, HIGH, STEP, ['#ff5a1f', '#ff7a3f'], 20, '#17307a'),
    ...drum(1.7, STEP, 1.2, [BRAND.ivory, BRAND.ink], 32, BRAND.ink),
  ],
  lean: [3.2, HIGH],
  foot: 1.2, // where its sign stands
  poses: { before: BEFORE, after: AFTER },
  // which of the two shows an app gets
  wears: (app) => (app && app === game && tiles.length ? 'word' : 'coins'),
  coin,
  early: (use) => ring(K, use),
  *slots(use, sculpt, fine) {
    if (!tiles.length) return;
    const moulds = {};
    for (let f = 0; f < K; f++) {
      yield;
      use(
        f,
        [...(yield* bang(f, sculpt, fine, STEP)), ...(yield* fizz(f, sculpt, fine, STEP, moulds))],
        null,
        'word',
      );
    }
  },
  // The twenty reliefs on this reel share one casting. Reuse their hinges and
  // figures, changing only the casting and the pose for this moment in flight.
  coins(app, g, places, hang) {
    let j = 0;
    const action = app?.motion;
    for (const [R, ground, r, high, late] of COINS) {
      for (let f = 0; f < K; f++) {
        const t = ((f + late) % K) / K,
          flat = t ? 1 : 0.9,
          wave = Math.sin(TAU * t),
          jump = 4 * high * t * (1 - t),
          m = (places[j] ??= hang(f, new T.Mesh(g, plaster), 'coins'));
        j++;
        m.geometry = g;
        m.scale.set((r * 2) / Math.sqrt(flat), flat * r * 2, 1);
        m.rotation.set(TAU * t, 0, wave * 0.18);
        let side = 0,
          reach = 0,
          rise = jump;
        if (action === 'orbit') {
          m.rotation.y = TAU * t;
          side = 0.21 * wave;
          reach = 0.24 * Math.cos(TAU * t);
        } else if (action === 'attract') {
          reach = (late ? 0.4 : -0.4) * jump;
          m.rotation.z += 0.26 * wave;
        } else if (action === 'pour') {
          rise = t ? high * (1 - t * t) : 0;
          side = -0.24 * wave;
        }
        m.position.set(side, ground + r * flat + rise, R + reach);
      }
    }
  },
};
