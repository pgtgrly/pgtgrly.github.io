/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animals: a monkey who can carry a mountain, a peacock, parrots and a penguin.
import { mix } from '../kit/shape.js';
import { DYE, piece, smooth, circle, inset } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';
import { EYE, jewel, headdress, person } from './people.js';

const { black: K, red, green, leaf, blue, gold, rose } = DYE;

const PARTS = {
  fizz: () =>
    piece([-86, -196, 104, 26], (H) => {
      const P = smooth([
        [-62, 6],
        [-76, -50],
        [-66, -112],
        [-50, -152],
        [-10, -182],
        [34, -170],
        [54, -134],
        [60, -84],
        [70, -40],
        [54, 8],
        [0, 18],
      ]);
      H.cut(P, '#2b86c8', 4.4).field(P, 12, 'dot', 2, { edge: 8, skip: (x, y) => x > -30 });
      const B = smooth([
        [-26, 4],
        [-34, -46],
        [-16, -94],
        [4, -104],
        [-4, -134],
        [16, -152],
        [38, -146],
        [48, -120],
        [46, -84],
        [58, -40],
        [44, 4],
        [8, 12],
      ]);
      H.cut(B, '#fff8e8', 3.4).field(
        smooth([
          [-20, -8],
          [-22, -46],
          [-6, -84],
          [40, -80],
          [50, -40],
          [36, -2],
        ]),
        12,
        'flower',
        2.7,
        { edge: 4, col: '#8fc4e6' },
      );
      H.cut(
        smooth([
          [42, -126],
          [66, -128],
          [96, -116],
          [66, -106],
          [42, -108],
        ]),
        '#ff9a1f',
        3.4,
      ).line(
        [
          [46, -117],
          [84, -116],
        ],
        2.2,
      );
      H.dye(circle(24, -130, 12, 24), '#fff')
        .line(circle(24, -130, 12, 24), 3.2, true)
        .dye(circle(27, -130, 7, 18), K)
        .punch(30, -133, 0, 'dot', 2.4);
      H.dye(circle(14, -108, 7, 16), rose);
      H.ribbon(
        smooth(
          [
            [-52, -98],
            [-10, -88],
            [48, -96],
          ],
          false,
        ),
        15,
        red,
        { kind: 'diamond', step: 12, r: 3 },
      );
    }),
  flip: () =>
    piece([-28, -14, 28, 104], (H) => {
      H.cut(
        smooth([
          [-13, -4],
          [0, -10],
          [14, -4],
          [20, 40],
          [6, 94],
          [-10, 88],
          [-19, 40],
        ]),
        '#1f6fae',
        3.8,
      ).row(
        smooth(
          [
            [0, 6],
            [4, 40],
            [0, 76],
          ],
          false,
        ),
        11,
        'petal',
        2.6,
      );
    }),
  web: () =>
    piece([-22, -8, 48, 28], (H) => {
      H.cut(
        smooth(
          [
            [-14, 0],
            [8, -4],
            [38, 10],
            [44, 20],
            [-16, 20],
          ],
          true,
          4,
        ),
        '#ff9a1f',
        3,
      ).row(
        [
          [-6, 12],
          [34, 14],
        ],
        10,
        'dot',
        2,
      );
    }),
  mtail: (i) =>
    piece([-14, -8, 14, 44], (H) => {
      const a = 8.5 - i * 0.5;
      H.cut(
        smooth([
          [-a, -4],
          [a, -4],
          [a - 0.4, 18],
          [a - 0.8, 38],
          [0.8 - a, 38],
          [0.4 - a, 18],
        ]),
        i % 3 === 2 ? red : gold,
        3,
      ).row(
        [
          [0, 2],
          [0, 34],
        ],
        9,
        'dot',
        1.8,
      );
    }),
  mhead: () =>
    piece([-124, -272, 100, 22], (H) => {
      const F = smooth(
        [
          [-19, 18],
          [-26, -12],
          [-50, -40],
          [-58, -80],
          [-44, -114],
          [-6, -128],
          [30, -122],
          [46, -104],
          [40, -86],
          [48, -72],
          [70, -62],
          [84, -44],
          [80, -24],
          [58, -12],
          [44, 4],
          [22, 5],
          [21, 18],
        ],
        true,
        6,
      );
      H.cut(F, gold, 3.8);
      const M = smooth([
        [40, -70],
        [68, -60],
        [82, -42],
        [78, -26],
        [56, -14],
        [32, -20],
        [26, -44],
      ]);
      H.cut(M, rose, 3);
      H.punch(74, -48, 0, 'dot', 3).line(
        smooth(
          [
            [80, -34],
            [60, -28],
            [40, -34],
          ],
          false,
        ),
        2.8,
      );
      for (let i = 0; i < 6; i++)
        H.line(
          smooth(
            [
              [22 - i * 8, -4 - i * 3],
              [10 - i * 9, -16 - i * 7],
              [6 - i * 9, -32 - i * 8],
            ],
            false,
          ),
          2.2,
        );
      EYE(H, 14, -80, 1);
      H.cut(circle(-34, -66, 17, 24), rose, 3).punch(-34, -66, 0, 'dot', 4.4);
      jewel(H, -34, -36, 12, green);
      headdress(H, 'crown', red, green);
    }),
  parrot: () =>
    piece([-86, -40, 52, 40], (H) => {
      H.cut(
        smooth([
          [-20, 0],
          [-50, 4],
          [-84, 18],
          [-52, 20],
          [-20, 14],
        ]),
        blue,
        2.8,
      ).row(
        [
          [-68, 16],
          [-30, 10],
        ],
        9,
        'dot',
        2,
      );
      const P = smooth([
        [34, -26],
        [14, -30],
        [-8, -16],
        [-28, 2],
        [-14, 20],
        [14, 18],
        [30, 2],
        [40, -10],
      ]);
      H.cut(P, green, 3.4).field(P, 9, 'dot', 1.7, { edge: 6 });
      H.cut(
        smooth([
          [36, -24],
          [50, -16],
          [44, -2],
          [36, -8],
        ]),
        red,
        2.6,
      );
      H.dye(circle(24, -18, 5.4, 14), '#fff').dye(circle(25, -18, 2.8, 10), K);
      H.ribbon(
        smooth(
          [
            [8, -28],
            [16, -10],
            [30, 0],
          ],
          false,
        ),
        6,
        red,
        { step: 7, r: 1.3 },
      );
    }),
  wing: () =>
    piece([-62, -58, 20, 14], (H) => {
      const P = smooth([
        [10, 4],
        [6, -16],
        [-18, -44],
        [-56, -52],
        [-46, -28],
        [-50, -12],
        [-32, -4],
        [-20, 8],
      ]);
      H.cut(P, leaf, 3)
        .row(
          smooth(
            [
              [0, -8],
              [-20, -30],
              [-46, -44],
            ],
            false,
          ),
          9,
          'petal',
          2.4,
        )
        .row(
          smooth(
            [
              [-4, 0],
              [-24, -14],
              [-42, -20],
            ],
            false,
          ),
          9,
          'dot',
          2,
        );
    }),
  feather: () =>
    piece([-34, -330, 34, 10], (H) => {
      H.line(
        [
          [0, 0],
          [0, -250],
        ],
        4,
        false,
        green,
      );
      for (let i = 0; i < 17; i++) {
        const y = -56 - i * 12,
          l = 11 + i * 0.7;
        for (const k of [-1, 1])
          H.line(
            smooth(
              [
                [0, y],
                [k * l * 0.7, y - 9],
                [k * l, y - 22],
              ],
              false,
            ),
            3.4,
            false,
            i % 2 ? green : leaf,
          );
      }
      const P = smooth([
        [0, -246],
        [-26, -276],
        [-20, -308],
        [0, -322],
        [20, -308],
        [26, -276],
      ]);
      H.cut(P, leaf, 3)
        .cut(circle(0, -284, 19, 24, 22), gold, 2.4)
        .cut(circle(0, -282, 12.5, 20, 14), blue, 2)
        .cut(circle(0, -279, 6.4, 16), K, 0)
        .row(inset(P, 5), 7, 'dot', 1.6, true)
        .punch(0, -279, 0, 'dot', 2.2);
    }),
  peacock: () =>
    piece([-70, -240, 76, 90], (H) => {
      const P = smooth([
        [-46, 14],
        [-40, -28],
        [-8, -56],
        [0, -110],
        [-6, -168],
        [4, -206],
        [30, -214],
        [42, -196],
        [36, -178],
        [30, -140],
        [44, -88],
        [52, -30],
        [36, 24],
        [0, 38],
        [-34, 34],
      ]);
      H.cut(P, blue, 4.2).field(P, 11, 'moon', 2.5, { edge: 8, turn: Math.PI });
      H.cut(
        smooth([
          [40, -200],
          [64, -190],
          [40, -184],
        ]),
        gold,
        2.6,
      );
      H.dye(circle(24, -196, 7, 18), '#fff')
        .line(circle(24, -196, 7, 18), 2.4, true)
        .dye(circle(26, -196, 3.6, 12), K);
      for (const [x, y] of [
        [-10, -236],
        [4, -240],
        [18, -238],
      ])
        H.line(
          [
            [14, -212],
            [x, y + 6],
          ],
          2.4,
        ).cut(circle(x, y + 2, 5, 12), gold, 2);
      H.ribbon(
        smooth(
          [
            [-6, -148],
            [14, -138],
            [32, -144],
          ],
          false,
        ),
        9,
        gold,
        { step: 8, r: 1.9 },
      );
      for (const x of [-6, 14])
        H.line(
          [
            [x, 34],
            [x + 2, 76],
          ],
          5,
          false,
          '#9a5a22',
        ).line(
          [
            [x - 8, 84],
            [x + 2, 74],
            [x + 16, 84],
          ],
          4,
          false,
          '#9a5a22',
        );
    }),
};
const part = (name, i = '') => once('beast ' + name + i, () => PARTS[name](i));
export function penguin({ scale = 1 } = {}) {
  const p = new Puppet({ scale });
  p.add('body', part('fizz'));
  p.add('fr', part('flip'), 'body', [52, -86], { a: -0.6 })
    .add('fl', part('flip'), 'body', [-54, -88], { a: 0.4 })
    .add('wr', part('web'), 'body', [18, 12], { k: 14 })
    .add('wl', part('web'), 'body', [-30, 12], { k: 14 });
  p.rod('body', [0, -20], 520, 0.04);
  return p;
}
export function monkey({ scale = 1 } = {}) {
  const p = person({
    kind: 'crown',
    cloth: red,
    trim: green,
    dye: gold,
    scale,
    hands: ['fist', 'open'],
    prop: 'mace',
  });
  const n = p.by.head;
  n.piece = part('mhead');
  p.chain(
    'tail',
    Array.from({ length: 11 }, (_, i) => part('mtail', i)),
    'torso',
    [-24, 8],
    34,
    { a: 1.9, k: 5 },
  );
  return p;
}
export function bird() {
  const p = new Puppet({ d: 0.5, tilt: 0 });
  p.add('a', part('parrot'))
    .add('w', part('wing'), 'a', [6, -10], { k: 30 })
    .add('v', part('wing'), 'a', [2, -8], { k: 30 });
  return p;
}
export function peacock({ scale = 1, n = 17 } = {}) {
  const p = new Puppet({ scale, tilt: 0.0009 });
  p.add('body', part('peacock'));
  for (let i = 0; i < n; i++)
    p.add('f' + i, part('feather'), 'body', [-6, 12], { k: 3.4, dz: 0.03 + (i % 3) * 0.02 });
  p.fan = n;
  p.rod('body', [0, 20], 520, 0);
  return p;
}
export const fanOut = (p, k) => {
  for (let i = 0; i < p.fan; i++) {
    const u = i / (p.fan - 1) - 0.5;
    p.set('f' + i, mix(-1.92 + u * 0.16, u * 3.05 - 0.12, k));
  }
};
