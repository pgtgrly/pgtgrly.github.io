/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The keys: round card on a lid each row of them has to itself.
import { join } from './kit/geo.js';
import { D, put, sp, spring } from './pop.js';
import { arc, both, card, circle, round, word } from './paper.js';

const K = Math.tan(10 * D);
// the sheet that a row of keys lies on
export const deckOf = (W, d) => [
  [-W, -K * W],
  [0, 0],
  [W, -K * W],
  [W, d - K * W],
  [0, d],
  [-W, d - K * W],
];
const cream = '#fbf3df',
  mint = '#5cb8a6';

export function keys(p) {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
    deck = [
      [-2.35, 1.95, 1.05],
      [-1.3, 1.45, 1.05],
      [-0.25, 0.95, 1.05],
      [0.8, 0.48, 1.0],
    ],
    made = {};
  deck.forEach(([z, h, d], i) => {
    const W = 5.7 - (i === 3 ? 0 : 0),
      f = p.v(z, 80, [
        [
          [
            [-W - 0.2, 0],
            [W + 0.2, 0],
            [W, h],
            [-W, h],
          ],
          i % 2 ? '#4fa796' : mint,
        ],
      ]),
      l = p.lid(f, h, [[deckOf(W, d), '#418f81']]);
    const make = (ch, x, y, r) => {
      const wide = ch === ' ',
        g = join(
          [
            card(wide ? round(-2.4, -0.32, 4.8, 0.64, 0.3) : circle(0, 0, r, 26), cream, {
              t: 0.13,
              edge: '#d9ccab',
            }),
            !wide &&
              word(ch, { height: 4, weight: 0.13, t: 0.2, z: 1.3, square: false, c: '#20222b' }).scale(
                0.1,
                0.1,
                0.1,
              ),
          ].filter(Boolean),
        ),
        k = (made[ch] = { s: sp(), n: 0 });

      if (wide) {
        const [L, R] = both([
          [
            [
              ...arc(-2.3, -K * 2.3, 0.32, 90, 270, 10),
              [0, -0.32],
              ...arc(2.3, -K * 2.3, 0.32, -90, 90, 10),
              [0, 0.32],
            ],
            cream,
            { t: 0.13, edge: '#d9ccab' },
          ],
        ]);
        g.dispose();
        [L, R].forEach((q, s) =>
          p.handle(
            p.on(l, q, s ? 1 : -1, (dt) => {
              if (s) spring(k.s, 0, dt, 300, 22);
              return put(0, y, 0.3 * p.flat - Math.max(0, k.s.x));
            }),
            { kind: 'key', ch },
          ),
        );
        return;
      }
      p.handle(
        p.on(l, g, x, (dt) => {
          spring(k.s, 0, dt, 300, 22);
          return put(x, y - K * Math.abs(x), 0.3 * p.flat - Math.max(0, k.s.x));
        }),
        { kind: 'key', ch },
      );
    };
    if (i < 3)
      [...rows[i]].forEach((ch, j) => {
        let x = (j - (rows[i].length - 1) / 2) * 1.08;
        if (Math.abs(x) < 0.05) x = 0.001;
        make(ch, x, 0.52, 0.46);
      });
    else make(' ', 0, 0.5, 0);
  });
  return made;
}
