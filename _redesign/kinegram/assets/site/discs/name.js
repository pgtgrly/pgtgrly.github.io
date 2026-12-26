/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: each letter lands, squashes and leaps a beat after the one before it.
import { ball, paint } from '../kit/geo.js';
import { solid } from '../kit/letters.js';
import words from '../words.js';
import { PLASTER, drum, put } from '../parts.js';
import { HIGH } from '../turntable.js';

const S = Math.sin,
  C = Math.cos;
// the first name stands on the upper step, whatever follows it on the lower one
const [FIRST = '', ...REST] = words.name.toUpperCase().split(' '),
  LAST = REST.join(' ');

export default {
  k: 4,
  m: 1,
  F: 8,
  voice: 'letters',
  back: '#ffb81c',
  top: ['#e8391f', '#e8391f', '#f0532f'],
  n: 24,
  side: '#c92a14',
  rim: ['#f6efe0', '#c92a14'],
  text: words.name,
  table: '#1c3fd0',
  edge: '#1833a8',
  base: () => [
    ...drum(3.36, HIGH, 1.68, ['#1c3fd0', '#ffc21f'], 24, '#1c3fd0'),
    ...drum(2.3, 1.68, 2.8, ['#e8391f', '#f6efe0'], 20, '#ffc21f'),
  ],
  lean: [3.9, HIGH],
  *slots(use) {
    // the name: each letter lands, squashes and leaps a beat after the one before
    const line = (w, h, R, y, turnBy) => {
      const s = solid([w], {
        height: h,
        weight: 0.155,
        depth: 0.3,
        bevel: 0.035,
        gap: 0.2,
        each: true,
        steps: 2,
      });
      return s.letters.map((l, i) => ({
        g: paint(l.g, PLASTER, 0.72),
        a: ((l.x - (s.letters[0].x + s.letters.at(-1).x) / 2) / R) * turnBy,
        h,
        R,
        y,
        i,
      }));
    };
    const all = [...line(FIRST, 0.78, 2.95, 1.68, 1.02), ...line(LAST, 0.88, 3.92, HIGH, 1.05)],
      JUMP = [
        [0, 1.08, 0.86],
        [0.19, 0.95, 1.09],
        [0.29, 1, 1],
        [0.15, 0.96, 1.07],
      ];
    for (let f = 0; f < 4; f++) {
      yield;
      use(
        f,
        all
          .map((l) => {
            const [y, sx, sy] = JUMP[(f - l.i + 16) % 4],
              g = l.g.clone();
            g.computeBoundingBox();
            const low = g.boundingBox.min.y;
            g.translate(0, -low, 0);
            g.scale(sx, sy, sx);
            g.rotateZ(0.06 * S(f * 2.5 + l.i * 2));
            g.translate(0, l.y + y, l.R);
            g.rotateY(l.a);
            return g;
          })
          .concat(
            [
              [0.36, 2.92, 1.68, '#e8391f', 0],
              [0.42, 3.8, HIGH, '#ffc21f', 2],
            ].map(([r, R, y, c, o]) => {
              const p = (f + o) % 4,
                g = paint(ball(r, 28, 20), c, 0.32);
              g.scale(1, p ? 1 : 0.84, 1);
              return put(
                g,
                S(Math.PI / 4) * R,
                y + r * (p ? 1 : 0.84) + [0, 0.42, 0.62, 0.4][p],
                C(Math.PI / 4) * R,
              );
            }),
          ),
      );
    }
  },
};
