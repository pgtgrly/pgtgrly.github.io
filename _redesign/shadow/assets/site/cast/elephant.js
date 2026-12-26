/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The elephant who writes, with a little house on his back.
import { mix } from '../kit/shape.js';
import { DYE, piece, smooth, circle, box, inset } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';
import { EYE, jewel } from './people.js';

const { black: K, red, wine, green, gold } = DYE;

const PARTS = {
  body: () =>
    piece(
      [-172, -166, 176, 108],
      (H) => {
        const P = smooth([
          [-162, -30],
          [-140, -98],
          [-70, -138],
          [20, -146],
          [110, -126],
          [160, -66],
          [150, 20],
          [104, 70],
          [10, 88],
          [-90, 80],
          [-148, 40],
        ]);
        H.cut(P, '#8d6a4c', 4.4).field(P, 15, 'moon', 2.6, { edge: 12 });
        const J = smooth(
          [
            [-104, -140],
            [-30, -152],
            [50, -148],
            [92, -136],
            [104, -60],
            [98, 16],
            [40, 30],
            [-40, 34],
            [-104, 24],
            [-116, -60],
          ],
          true,
          6,
        );
        H.cut(J, red, 4).field(J, 17, 'flower', 3.4, { edge: 34, alt: { every: 2, kind: 'diamond', r: 4 } });
        H.line(inset(J, 9), 8, true, gold)
          .row(inset(J, 9), 11, 'dot', 2, true)
          .line(inset(J, 15), 2.2, true)
          .line(inset(J, 26), 9, true, green)
          .row(inset(J, 26), 12, 'petal', 2.8, true);
        for (let i = 0; i < 9; i++) {
          const x = -92 + i * 22,
            y = 30 + Math.sin((i / 8) * Math.PI) * 6;
          H.line(
            [
              [x, y],
              [x, y + 14],
            ],
            2,
          ).cut(circle(x, y + 20, 6.4, 14, 8), gold, 2);
        }
      },
      {},
    ),
  howdah: () =>
    piece([-90, -178, 90, 14], (H) => {
      H.cut(box(-70, -26, 140, 34, 8), wine, 4).row(
        [
          [-60, -8],
          [60, -8],
        ],
        16,
        'flower',
        3.6,
      );
      for (const x of [-62, -21, 21, 62])
        H.ribbon(
          [
            [x, -26],
            [x, -104],
          ],
          9,
          gold,
          { step: 9, r: 1.9 },
        );
      const R = smooth([
        [-84, -100],
        [-58, -128],
        [0, -160],
        [58, -128],
        [84, -100],
        [40, -108],
        [0, -112],
        [-40, -108],
      ]);
      H.cut(R, green, 4)
        .field(R, 12, 'dot', 2.2, { edge: 7, alt: { every: 3, kind: 'petal', r: 3 } })
        .cut(circle(0, -164, 7, 16, 11), gold, 2.6);
      for (let i = 0; i < 8; i++) H.cut(circle(-73 + i * 21, -92, 6, 12, 8), i % 2 ? gold : red, 2);
    }),
  head: () =>
    piece([-44, -128, 150, 82], (H) => {
      const P = smooth([
        [-28, -40],
        [-6, -88],
        [36, -110],
        [78, -100],
        [96, -72],
        [118, -40],
        [124, 4],
        [112, 38],
        [84, 44],
        [60, 58],
        [24, 54],
        [-14, 34],
        [-32, 0],
      ]);
      H.cut(P, '#8d6a4c', 4.4);
      H.field(P, 14, 'moon', 2.3, {
        edge: 14,
        skip: (x, y) => Math.hypot(x - 72, y + 22) < 34 || (x > 20 && y < -48),
      });
      const N = smooth([
        [4, -92],
        [40, -106],
        [78, -96],
        [94, -66],
        [70, -56],
        [40, -62],
        [16, -70],
      ]);
      H.cut(N, red, 3)
        .field(N, 11, 'dot', 2.2, { edge: 6, alt: { every: 2, kind: 'diamond', r: 3 } })
        .ribbon(
          smooth(
            [
              [2, -76],
              [38, -58],
              [70, -52],
              [98, -60],
            ],
            false,
          ),
          9,
          gold,
          { step: 9, r: 2 },
        );
      jewel(H, 52, -80, 12, green);
      EYE(H, 78, -20, 0.86);
      H.cut(
        smooth([
          [92, 34],
          [110, 34],
          [138, 34],
          [146, 12],
          [136, 48],
          [108, 58],
          [90, 54],
        ]),
        '#fff1cf',
        3,
      );
      H.dye(
        smooth([
          [62, 38],
          [84, 44],
          [92, 56],
          [70, 58],
        ]),
        red,
      );
    }),
  ear: () =>
    piece([-104, -26, 26, 150], (H) => {
      const P = smooth([
        [8, -14],
        [-34, -18],
        [-78, 4],
        [-94, 54],
        [-78, 108],
        [-46, 138],
        [-24, 112],
        [-14, 70],
        [14, 30],
      ]);
      H.cut(P, '#7a573c', 4)
        .line(inset(P, 10), 2.2, true)
        .row(inset(P, 16), 11, 'dot', 2.4, true)
        .field(P, 15, 'petal', 3, { edge: 26 });
    }),
  leg: () =>
    piece([-46, -28, 46, 92], (H) => {
      H.cut(
        smooth([
          [-34, -18],
          [0, -26],
          [34, -18],
          [34, 30],
          [26, 80],
          [-26, 80],
          [-34, 30],
        ]),
        '#8d6a4c',
        4,
      ).field(box(-26, -10, 52, 84), 14, 'moon', 2.3, { edge: 6 });
    }),
  foot: () =>
    piece([-40, -18, 46, 96], (H) => {
      H.cut(
        smooth(
          [
            [-25, -10],
            [0, -14],
            [25, -10],
            [24, 40],
            [32, 84],
            [-32, 84],
            [-24, 40],
          ],
          true,
          5,
        ),
        '#8d6a4c',
        4,
      );
      H.ribbon(
        [
          [-25, 48],
          [25, 48],
        ],
        13,
        gold,
        { kind: 'diamond', step: 10, r: 2.6 },
      );
      for (const x of [-18, 0, 18])
        H.cut(
          smooth([
            [x - 7, 84],
            [x - 6, 74],
            [x, 70],
            [x + 6, 74],
            [x + 7, 84],
          ]),
          '#fff1cf',
          2,
        );
      H.row(
        [
          [-18, 60],
          [18, 60],
        ],
        9,
        'dot',
        2.2,
      );
      H.row(
        [
          [0, 0],
          [0, 36],
        ],
        10,
        'dot',
        2,
      );
    }),
  trunk: (i) =>
    piece([-30, -14, 30, 42], (H) => {
      const a = mix(23, 10, i / 9),
        b = mix(23, 10, (i + 1) / 9);
      H.cut(
        smooth([
          [-a, -6],
          [0, -11],
          [a, -6],
          [b + 1, 16],
          [b, 34],
          [-b, 34],
          [-b - 1, 16],
        ]),
        '#8d6a4c',
        3.6,
      );
      H.line(
        smooth(
          [
            [-a + 4, 8],
            [0, 13],
            [a - 4, 8],
          ],
          false,
        ),
        2,
      ).line(
        smooth(
          [
            [-b + 3, 22],
            [0, 27],
            [b - 3, 22],
          ],
          false,
        ),
        2,
      );
      H.punch(0, 1, 0, 'dot', 2);
      if (i < 2)
        H.ribbon(
          [
            [-a, 2],
            [a, 2],
          ],
          7,
          gold,
          { step: 8, r: 1.6 },
        );
    }),
  rope: (i) =>
    piece([-14, -8, 14, 42], (H) => {
      const a = 6 - i * 0.5;
      if (i === 3)
        H.cut(
          smooth([
            [-4, 0],
            [4, 0],
            [10, 24],
            [0, 38],
            [-10, 24],
          ]),
          K,
          2.6,
        ).row(
          [
            [0, 6],
            [0, 30],
          ],
          7,
          'slit',
          2.4,
        );
      else H.cut(box(-a, -4, a * 2, 36, 3), '#8d6a4c', 3);
    }),
};
const part = (name, i = '') => once('elephant ' + name + i, () => PARTS[name](i));
export function elephant({ scale = 1, d } = {}) {
  const p = new Puppet({ scale, d, tilt: 0.0012 });
  p.add('body', part('body'));
  p.add('howdah', part('howdah'), 'body', [-8, -138]);
  for (const [n, x] of [
    ['A', -106],
    ['B', -58],
    ['C', 62],
    ['D', 108],
  ])
    p.add('leg' + n, part('leg'), 'body', [x, 58], { k: 9 }).add(
      'foot' + n,
      part('foot'),
      'leg' + n,
      [0, 70],
      { k: 9 },
    );
  p.add('head', part('head'), 'body', [146, -70], { k: 5 }).add('ear', part('ear'), 'head', [14, -44], {
    k: 6,
  });
  p.chain(
    'trunk',
    Array.from({ length: 9 }, (_, i) => part('trunk', i)),
    'head',
    [112, 22],
    30,
    { a: -0.3, curl: 0, k: 9 },
  );
  p.chain(
    'tail',
    [0, 1, 2, 3].map((i) => part('rope', i)),
    'body',
    [-156, -40],
    28,
    { a: 0.35, swing: 14, drag: 1.4, limit: 0.7 },
  );
  p.rod('body', [-40, 60], 460, -0.05).rod('body', [60, 60], 460, 0.06).rod('head', [40, 40], 520, 0.12);
  return p;
}
