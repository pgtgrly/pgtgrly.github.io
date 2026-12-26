/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark, walking about: an ivory ring, an orange disc, a black bomb with a cracked face, and a fuse that ends in a cron asterisk.
import { TAU } from '../kit/shape.js';
import { DYE, piece, smooth, circle, box } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';
import { PROPS } from './people.js';

const { black: K, red, wine, green, hide, gold, rose, orange } = DYE;

const PARTS = {
  halo: () =>
    once('halo', () =>
      piece([-290, -290, 290, 290], (H) => {
        const n = 28;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            P = smooth(
              [
                [-26, -226],
                [-14, -254],
                [4, -286],
                [14, -254],
                [26, -226],
              ],
              false,
            ).map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
          H.cut(P, i % 2 ? red : gold, 3);
          const f = (r) => [Math.sin(a) * r, -Math.cos(a) * r];
          H.punch(...f(246), a, 'petal', 5);
        }
        H.cut(circle(0, 0, 232, 90), '#fff1cf', 4.5);
        H.row(circle(0, 0, 222, 90), 11, 'dot', 2.6, true);
        H.cut(circle(0, 0, 208, 90), orange, 4.5);
        H.row(circle(0, 0, 197, 90), 12, 'dot', 2.6, true);
        for (let r = 1; r < 6; r++)
          H.row(
            circle(0, 0, 197 - r * 11, 80),
            12,
            r === 2 ? 'diamond' : 'dot',
            r === 2 ? 3.4 : 2.4 - r * 0.24,
            true,
            undefined,
            0,
          );
      }),
    ),
  body: () =>
    once('bomb', () =>
      piece([-170, -200, 176, 172], (H) => {
        H.cut(
          [
            [34, -146],
            [104, -106],
            [128, -148],
            [58, -188],
          ],
          K,
          4,
        );
        H.row(
          [
            [48, -168],
            [114, -130],
          ],
          11,
          'dot',
          2.8,
        );
        H.ribbon(
          [
            [50, -181],
            [132, -134],
          ],
          12,
          gold,
          { step: 9, r: 2 },
        );
        const B = circle(0, 0, 158, 90);
        H.cut(B, K, 5);
        H.row(circle(0, 0, 147, 90), 11, 'dot', 2.6, true);
        H.row(circle(0, 0, 135, 90), 15, 'moon', 3, true, undefined, Math.PI);
        // shine, scraped thin
        H.dye(
          smooth([
            [-118, -58],
            [-88, -104],
            [-52, -122],
            [-74, -92],
            [-102, -44],
          ]),
          '#7d6a63',
        ).row(
          smooth(
            [
              [-106, -58],
              [-84, -92],
              [-62, -110],
            ],
            false,
          ),
          10,
          'dot',
          2.4,
        );
        // the face
        const eye = (x, y, r, a) => {
          H.cut(circle(x, y, r + 11, 40), red, 3)
            .row(circle(x, y, r + 5.5, 40), 9, 'dot', 2, true)
            .cut(circle(x, y, r, 36), '#fff', 3.4)
            .dye(circle(x + 9, y + 3, r * 0.42, 24), K)
            .punch(x + 13, y - 2, 0, 'dot', 3.4);
          H.dye(
            smooth([
              [x - r - 20, y - r * a - 8],
              [x - 4, y - r - 30],
              [x + r + 18, y - r * (2 - a) - 6],
              [x + 2, y - r - 13],
            ]),
            rose,
          ).line(
            smooth(
              [
                [x - r - 20, y - r * a - 8],
                [x - 4, y - r - 30],
                [x + r + 18, y - r * (2 - a) - 6],
              ],
              false,
            ),
            2,
          );
        };
        eye(-44, -28, 33, 1.5);
        eye(50, -28, 33, 0.5);
        H.cut(
          smooth([
            [-6, -14],
            [14, -14],
            [22, 16],
            [38, 28],
            [10, 40],
            [-22, 32],
            [-12, 14],
          ]),
          rose,
          3,
        )
          .punch(-6, 28, 0, 'dot', 3.6)
          .punch(20, 29, 0, 'dot', 3.6);
        const M = smooth([
          [-86, 62],
          [-40, 56],
          [4, 64],
          [50, 56],
          [96, 58],
          [74, 104],
          [6, 122],
          [-62, 106],
        ]);
        H.cut(M, wine, 3.6);
        H.c.save();
        H.trace(M).c.clip();
        for (let i = 0; i < 9; i++) {
          const x = -78 + i * 20;
          H.cut(box(x, 50, 18, 27, 4), '#fff', 2.4);
          if (i % 2) H.cut(box(x - 3, 96, 17, 30, 4), '#fff', 2.4);
        }
        H.c.restore();
        H.line(M, 4, true);
        for (const [x, s] of [
          [-72, -1],
          [80, 1],
        ])
          H.cut(
            smooth([
              [x - 11, 70],
              [x + 11, 70],
              [x + s * 10, 34],
              [x + s * 4, 26],
            ]),
            '#fff',
            3,
          );
        H.dye(
          smooth([
            [4, 44],
            [-30, 40],
            [-66, 50],
            [-104, 40],
            [-122, 6],
            [-104, -2],
            [-98, 18],
            [-74, 28],
            [-40, 24],
            [4, 38],
            [48, 24],
            [82, 28],
            [106, 18],
            [112, -2],
            [130, 6],
            [112, 40],
            [74, 50],
            [38, 40],
          ]),
          '#fff1cf',
        );
        H.line(
          smooth([
            [4, 44],
            [-30, 40],
            [-66, 50],
            [-104, 40],
            [-122, 6],
            [-104, -2],
            [-98, 18],
            [-74, 28],
            [-40, 24],
            [4, 38],
            [48, 24],
            [82, 28],
            [106, 18],
            [112, -2],
            [130, 6],
            [112, 40],
            [74, 50],
            [38, 40],
          ]),
          2.6,
          true,
        );
        // the crack
        H.c.lineJoin = 'miter';
        H.line(
          [
            [24, -148],
            [10, -122],
            [34, -112],
            [12, -88],
            [30, -78],
            [8, -56],
          ],
          7,
          false,
          '#fff',
        );
        H.line(
          [
            [34, -112],
            [50, -104],
          ],
          4,
          false,
          '#fff',
        );
        H.line(
          [
            [12, -88],
            [-6, -80],
          ],
          4,
          false,
          '#fff',
        );
        H.c.lineJoin = 'round';
        H.row(
          smooth(
            [
              [-98, 92],
              [-56, 128],
              [0, 140],
              [56, 128],
              [98, 92],
            ],
            false,
          ),
          13,
          'flower',
          3.4,
        );
      }),
    ),
  fuse: (i) =>
    once('fuse' + (i % 2), () =>
      piece([-14, -8, 14, 40], (H) => {
        H.cut(
          smooth([
            [-8, -4],
            [8, -4],
            [9, 16],
            [8, 34],
            [-8, 34],
            [-9, 16],
          ]),
          i % 2 ? hide : gold,
          3,
        );
        for (let y = 0; y < 32; y += 8)
          H.line(
            [
              [-8, y + 4],
              [8, y],
            ],
            1.8,
          );
        H.row(
          [
            [0, 2],
            [0, 30],
          ],
          8,
          'dot',
          1.6,
        );
      }),
    ),
  star: () =>
    once('star', () =>
      piece([-90, -90, 90, 90], (H) => {
        const c = H.c,
          arm = (w, col) => {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.lineCap = 'round';
            for (let i = 0; i < 3; i++) {
              const a = (i * Math.PI) / 3 + Math.PI / 6;
              H.trace(
                [
                  [-Math.cos(a) * 55, -Math.sin(a) * 55],
                  [Math.cos(a) * 55, Math.sin(a) * 55],
                ],
                false,
              );
              c.stroke();
            }
          };
        arm(44, K);
        arm(23, '#fffdf4');
        H.c.lineCap = 'butt';
      }),
    ),
  arm: () =>
    once('darm', () =>
      piece([-34, -26, 34, 108], (H) => {
        const P = smooth([
          [-26, -12],
          [0, -24],
          [26, -12],
          [28, 34],
          [20, 92],
          [0, 102],
          [-20, 92],
          [-28, 34],
        ]);
        H.cut(P, green, 4).field(P, 13, 'dot', 2, { edge: 9 });
        H.ribbon(
          [
            [-27, 28],
            [27, 28],
          ],
          18,
          gold,
          { kind: 'flower', step: 15, r: 3.2 },
        );
      }),
    ),
  hand: () =>
    once('dhand', () =>
      piece([-46, -20, 50, 140], (H) => {
        H.cut(
          smooth([
            [-22, 80],
            [-34, 104],
            [-28, 124],
            [-12, 134],
            [14, 134],
            [32, 122],
            [36, 100],
            [24, 80],
          ]),
          green,
          4,
        );
        for (let i = 0; i < 4; i++)
          H.line(
            [
              [-18 + i * 14, 108],
              [-16 + i * 14, 130],
            ],
            2.4,
          );
        H.cut(
          smooth([
            [-20, -10],
            [0, -18],
            [20, -10],
            [24, 40],
            [22, 86],
            [-22, 86],
            [-24, 40],
          ]),
          green,
          4,
        );
        for (const y of [54, 68, 82])
          H.ribbon(
            [
              [-23, y],
              [23, y],
            ],
            10,
            y === 68 ? red : gold,
            { step: 9, r: 2.1 },
          );
        H.row(
          [
            [0, 0],
            [0, 44],
          ],
          10,
          'dot',
          2.2,
        );
      }),
    ),
  leg: () =>
    once('dleg', () =>
      piece([-46, -26, 46, 92], (H) => {
        const P = smooth([
          [-34, -14],
          [0, -24],
          [34, -14],
          [40, 30],
          [30, 76],
          [0, 84],
          [-30, 76],
          [-40, 30],
        ]);
        H.cut(P, red, 4);
        for (const x of [-18, 0, 18])
          H.line(
            smooth(
              [
                [x * 0.8, -14],
                [x * 1.3, 30],
                [x, 72],
              ],
              false,
            ),
            2.2,
          );
        H.field(P, 14, 'dot', 2.3, { edge: 9, alt: { every: 3, kind: 'diamond', r: 3.4 } });
      }),
    ),
  shoe: () =>
    once('dshoe', () =>
      piece([-34, -18, 100, 86], (H) => {
        H.cut(
          smooth(
            [
              [-20, -10],
              [20, -10],
              [22, 34],
              [40, 46],
              [74, 46],
              [86, 30],
              [76, 20],
              [92, 16],
              [98, 34],
              [84, 62],
              [50, 74],
              [-24, 74],
              [-26, 40],
            ],
            true,
            6,
          ),
          green,
          4,
        );
        H.ribbon(
          [
            [-24, 40],
            [23, 38],
          ],
          11,
          gold,
          { step: 9, r: 2.2 },
        );
        H.row(
          smooth(
            [
              [-14, 62],
              [40, 62],
              [76, 52],
            ],
            false,
          ),
          11,
          'dot',
          2.6,
        );
        H.row(
          [
            [-14, 14],
            [14, 14],
          ],
          9,
          'dot',
          2.4,
        );
      }),
    ),
};
/** One of his shoes: somebody has to bring it back. */
export const shoe = () => PARTS.shoe();
export function demon({ scale = 1, d } = {}) {
  const p = new Puppet({ scale, d, tilt: 0.0012 });
  p.add('halo', PARTS.halo(), null, [0, 0], { dz: 0.16 });
  p.add('body', PARTS.body(), null, [0, 0]);
  for (const [s, x] of [
    ['L', -58],
    ['R', 58],
  ])
    p.add('leg' + s, PARTS.leg(), 'body', [x, 142], { k: 11 }).add(
      'shoe' + s,
      PARTS.shoe(),
      'leg' + s,
      [0, 70],
      { k: 11 },
    );
  p.add('armL', PARTS.arm(), 'body', [-142, -18], { k: 7 })
    .add('handL', PARTS.hand(), 'armL', [0, 86], { k: 7 })
    .add('armR', PARTS.arm(), 'body', [142, -18], { k: 7 })
    .add('handR', PARTS.hand(), 'armR', [0, 86], { k: 7 });
  p.add('mace', PROPS.mace(), 'handR', [0, 112], { a: Math.PI * 0.55, k: 9 });
  p.chain('fuse', [0, 1, 2, 3].map(PARTS.fuse), 'body', [92, -158], 28, { a: Math.PI + 0.62, curl: -0.34 });
  p.add('star', PARTS.star(), 'fuse3', [0, 60]);
  p.rod('body', [0, 60], 560, 0).rod('handL', [0, 110], 520, -0.2).rod('handR', [0, 110], 520, 0.2);
  return p;
}
