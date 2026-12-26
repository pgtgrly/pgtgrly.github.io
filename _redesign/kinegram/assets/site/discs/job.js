/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Twelve horses at a gallop, somebody keeping up with them on the inside, and a duck.
import { at } from '../kit/geo.js';
import { PLASTER, dress, drum, put } from '../parts.js';
import { HIGH } from '../turntable.js';

const S = Math.sin,
  C = Math.cos;

export default {
  k: 12,
  m: 1,
  F: 13,
  voice: 'hooves',
  back: '#ff9fbd',
  top: ['#0f7d5b', '#12936b'],
  n: 24,
  side: '#0a5a41',
  rim: ['#ffd23c', '#0a5a41'],
  text: 'Twelve horses',
  table: '#ffd23c',
  edge: '#0b5c43',
  base: () => [...drum(2.55, HIGH, 1.0, ['#ffd23c', '#ff6f91'], 24, '#ff6f91')],
  lean: [3.45, HIGH],
  *slots(use, sculpt, fine) {
    for (let f = 0; f < 12; f++) {
      const h = yield sculpt('horse', [f / 12, 0.038 * fine]),
        r = yield sculpt('runner', [f / 12, 0.035 * fine]);
      use(f, [
        put(at(dress(h, [PLASTER, '#7c2b17', '#e8391f', '#1a1210']), 0, 0, 0, 0, 0, 0, 0.94), 0, HIGH, 3.45),
        put(at(dress(r, ['#c98a5e', '#1c3fd0', '#ffffff', '#1a1210']), 0, 0, 0, 0, 0, 0, 0.74), 0, 1.0, 1.95),
      ]);
    }
  },
  *odd(add, sculpt, fine) {
    const d = yield sculpt('duck', [0, 0.028 * fine]);
    add(
      put(dress(d, [['#ffc21a', 0.35], '#f0532f', '#1a1210']), S(0.262) * 4.05, HIGH, C(0.262) * 4.05, 0.262),
    );
  },
};
