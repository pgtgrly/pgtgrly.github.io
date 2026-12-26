/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps. For the featured one, the fuse burns down behind the word its tiles spell, the bomb goes off, and what comes down
// is a longer word. For the others, and for one with nothing to spell, coins with the app's picture are tossed instead.
import * as T from '../kit/three.min.js';
import { at, can, join, paint } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import { BRAND } from '../kit/studio.js';
import { game, tiles } from '../words.js';
import { PLASTER, drum } from '../parts.js';
import { relief } from '../signs.js';
import { HIGH } from '../turntable.js';
import { bang } from './bang.js';
import { fizz } from './fizz.js';
import { BEFORE, AFTER, word } from './letters.js';

const K = 10,
  STEP = 0.98; // the drum behind the letters
const COINS = [
  // two rings of them, half a toss apart: how far out, how high the ground is, how big, how high they go, when
  [3.84, HIGH, 0.4, 0.95, 0],
  [2.55, STEP, 0.56, 1.0, 5],
];

const coin = (app, r) => {
  const raised = () => relief(app, r * 1.25, 0.05);
  return join([
    paint(at(can(r, r, 0.1, 48), 0, 0, 0, Math.PI / 2), PLASTER, 0.5),
    paint(at(can(r * 0.86, r * 0.86, 0.115, 48), 0, 0, 0, Math.PI / 2), '#e8391f', 0.5),
    paint(raised().translate(0, 0, 0.055), PLASTER, 0.55),
    paint(raised().translate(0, 0, 0.055).rotateX(Math.PI), PLASTER, 0.55),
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
  wears: (app) => (app && app === game && tiles.length ? 'word' : `coins ${app?.slug ?? ''}`),
  *slots(use, sculpt, fine) {
    if (!tiles.length) return;
    for (let f = 0; f < K; f++) {
      yield;
      use(
        f,
        [...(yield* bang(f, sculpt, fine, STEP)), ...(yield* fizz(f, sculpt, fine, STEP)), ...word(f, K)],
        null,
        'word',
      );
    }
  },
  // the coins of one app: one solid for each ring, standing ten times in ten places
  coins(app, hang) {
    for (const [R, ground, r, high, late] of COINS) {
      const g = coin(app, r);
      for (let f = 0; f < K; f++) {
        const t = ((f + late) % K) / K,
          flat = t ? 1 : 0.9,
          m = new T.Mesh(g);
        m.scale.set(1 / Math.sqrt(flat), flat, 1);
        m.rotation.x = TAU * t;
        m.position.set(0, ground + r * flat + 4 * high * t * (1 - t), R);
        hang(f, m, this.wears(app));
      }
    }
  },
};
