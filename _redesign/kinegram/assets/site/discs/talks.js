/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Twelve fish through twelve hoops.
import * as T from '../kit/three.min.js';
import { can, join, paint } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import { dress, drum, put } from '../parts.js';
import { HIGH } from '../turntable.js';

export default {
  k: 12,
  m: 1,
  F: 13,
  voice: 'splash',
  back: '#5fd6cb',
  top: ['#1766c9', '#1c74dd'],
  n: 24,
  side: '#0f4a96',
  rim: ['#ffe3c2', '#b3270f'],
  text: 'Talks',
  table: '#ff5a3c',
  edge: '#b0260f',
  rough: 0.12,
  base: () => [
    ...drum(2.35, HIGH, 0.86, ['#ffe3c2', '#ff5a3c'], 24, '#ff5a3c'),
    ...drum(1.5, 0.86, 1.3, ['#5fd6cb', '#ffe3c2'], 24, '#ffe3c2'),
  ],
  lean: [3.45, HIGH],
  *slots(use, sculpt, fine) {
    const hoop = join(
      Array.from({ length: 16 }, (_, i) =>
        paint(
          new T.TorusGeometry(0.56, 0.055, 10, 5, TAU / 16).rotateZ((i / 16) * TAU),
          i % 2 ? '#ffffff' : '#e8391f',
          0.4,
        ),
      ),
    );
    hoop.rotateY(Math.PI / 2 - 0.62);
    for (let f = 0; f < 12; f++) {
      const g = yield sculpt('fish', [f / 12, 0.029 * fine]);
      use(f, [
        put(
          dress(g, [['#ff7a1a', 0.32], ['#fff4e2', 0.32], ['#ffb52e', 0.4], '#14100e', ['#f3fbff', 0.3]]),
          0,
          HIGH,
          3.45,
        ),
        put(hoop.clone(), 0, HIGH + 1.3, 3.45),
        paint(put(can(0.05, 0.06, 0.75, 12), 0, HIGH + 0.37, 3.45), '#ffffff', 0.4),
      ]);
    }
  },
};
