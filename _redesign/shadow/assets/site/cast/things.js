/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that are carried, let fall or thrown: letters, a mountain, clouds, waves, umbrellas, fish, flowers.
import { TAU, mix, rng } from '../kit/shape.js';
import { DYE, piece, smooth, circle, box, inset, walk, bounds } from '../hide.js';
import { write, ink } from '../kit/strokes.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';

const { black: K, red, wine, green, leaf, blue, navy, gold, rose, orange } = DYE;

// the same outline, smaller or larger about its middle
const nest = (P, k) => {
  const b = bounds(P),
    cx = (b[0] + b[2]) / 2,
    cy = (b[1] + b[3]) / 2;
  return P.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
};
const THINGS = {
  // a letter. One that only turns up after the bang has a + behind it, and is dyed differently
  tile: ([ch, late]) =>
    piece([-78, -78, 78, 78], (H) => {
      const gold_ = !!late;
      H.cut(box(-68, -68, 136, 136, 26), K, 4).cut(
        box(-62, -62, 124, 124, 22),
        gold_ ? '#ffc83a' : '#fff6e0',
        3,
      );
      H.row(box(-53, -53, 106, 106, 16), 10, 'dot', 2.1, true, gold_ ? undefined : '#e8a24a');
      const t = write(ch, { height: 1 }),
        c = H.c;
      ink(c, t, 0, 2, 66, 66, 19);
      c.strokeStyle = navy;
      c.fillStyle = navy;
      c.save();
      ink(Object.assign(c, { strokeStyle: navy }), t, 0, 2, 66, 66, 19);
      c.restore();
      for (const s of t.strokes)
        walk(
          s.map(([a, b]) => [a * 66, 2 - b * 66]),
          10,
          (x, y) => H.punch(x, y, 0, 'dot', 2.2),
          false,
        );
    }),
  mount: () =>
    piece([-250, -330, 250, 60], (H) => {
      const P = smooth([
        [-226, 20],
        [-236, -30],
        [-190, -84],
        [-176, -150],
        [-118, -184],
        [-84, -256],
        [-24, -300],
        [30, -264],
        [64, -196],
        [118, -170],
        [148, -96],
        [214, -58],
        [228, 4],
        [150, 34],
        [40, 22],
        [-60, 40],
        [-160, 34],
      ]);
      H.cut(P, '#7d8a34', 5);
      const st = [
        [wine, 0.84, 40],
        ['#b7772c', 0.68, 30],
        [blue, 0.46, 10],
      ];
      for (const [d, k, y] of st) {
        const Q = nest(P, k).map((q) => [q[0], q[1] + y]);
        H.cut(Q, d, 3.4).field(Q, 19, 'moon', 3.4, { edge: 10, skip: (x, y) => Math.abs(x + 6) < 26 });
      }
      H.row(inset(P, 11), 12, 'dot', 2.7, true);
      const F = smooth([
        [-22, -176],
        [8, -178],
        [10, -80],
        [26, 10],
        [-44, 14],
        [-26, -80],
      ]);
      H.dye(F, '#eaf6ff').line(F, 3, true);
      for (const x of [-20, -8, 4])
        H.row(
          [
            [x, -160],
            [x + (x + 8) * 0.5, 4],
          ],
          13,
          'slit',
          2.4,
          false,
          blue,
        );
      const tree = (x, y, s, d) => {
        H.line(
          [
            [x, y],
            [x, y - 26 * s],
          ],
          6 * s,
        )
          .cut(
            smooth([
              [x - 22 * s, y - 24 * s],
              [x - 16 * s, y - 52 * s],
              [x, y - 66 * s],
              [x + 17 * s, y - 52 * s],
              [x + 22 * s, y - 24 * s],
            ]),
            d,
            3,
          )
          .field(circle(x, y - 42 * s, 18 * s, 16), 9 * s, 'dot', 1.9 * s, { edge: 2 });
      };
      tree(-168, -98, 0.9, green);
      tree(-128, -160, 0.8, leaf);
      tree(108, -146, 1, green);
      tree(168, -72, 0.9, leaf);
      tree(196, -40, 0.7, green);
      tree(-206, -28, 0.8, green);
      tree(74, -190, 0.7, leaf);
      tree(-70, -238, 0.7, green);
      H.cut(
        smooth(
          [
            [64, -52],
            [70, -88],
            [96, -114],
            [122, -88],
            [128, -52],
          ],
          true,
          3,
        ),
        gold,
        3,
      )
        .cut(box(86, -80, 20, 30, 4), K, 2)
        .punch(96, -98, 0, 'petal', 4);
      const deer = smooth(
        [
          [-150, -20],
          [-146, -40],
          [-118, -44],
          [-106, -62],
          [-96, -58],
          [-102, -34],
          [-104, -18],
          [-110, -18],
          [-112, -30],
          [-138, -30],
          [-142, -18],
        ],
        true,
        4,
      );
      H.cut(deer, '#ffd48a', 2.4)
        .line(
          [
            [-102, -60],
            [-108, -78],
          ],
          2,
        )
        .line(
          [
            [-99, -60],
            [-94, -78],
          ],
          2,
        );
    }),
  herb: () =>
    piece([-54, -108, 54, 10], (H) => {
      H.line(
        smooth(
          [
            [0, 4],
            [2, -30],
            [0, -70],
          ],
          false,
        ),
        6,
        false,
        green,
      );
      for (const [x, y, a] of [
        [-16, -20, -0.9],
        [18, -30, 0.9],
        [-15, -46, -0.7],
        [14, -56, 0.7],
      ]) {
        const P = smooth([
          [0, 14],
          [-10, -2],
          [0, -22],
          [10, -2],
        ]).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
        H.cut(P, leaf, 2.6).punch(x, y, a, 'petal', 3);
      }
      H.rosette(0, -78, 24, 8, '#fff').rosette(0, -78, 11, 6, gold);
    }),
  cloud: (i) =>
    piece([-150, -70, 150, 60], (H) => {
      const P = smooth(
        i
          ? [
              [-130, 30],
              [-136, -4],
              [-92, -24],
              [-70, -54],
              [-20, -44],
              [14, -62],
              [60, -36],
              [104, -34],
              [136, 6],
              [110, 34],
              [0, 40],
            ]
          : [
              [-110, 24],
              [-120, -6],
              [-76, -30],
              [-30, -52],
              [22, -40],
              [66, -46],
              [116, -10],
              [112, 26],
              [10, 32],
            ],
      );
      H.cut(P, i ? '#5e9cc0' : '#87b4c4', 3.6)
        .line(inset(P, 9), 2.4, true)
        .row(inset(P, 16), 11, 'dot', 2.4, true)
        .field(P, 20, 'moon', 4, { edge: 24, turn: Math.PI });
    }),
  wave: () =>
    piece(
      [-420, -46, 420, 150],
      (H) => {
        const P = [[-420, 150]];
        for (let i = 0; i <= 80; i++) {
          const u = i / 80,
            x = mix(-420, 420, u),
            k = (u * 8) % 1;
          P.push([x + Math.sin(k * TAU) * 14, -Math.abs(Math.sin(u * 8 * Math.PI)) * 34]);
        }
        P.push([420, 150]);
        H.cut(P, blue, 4);
        for (let r = 0; r < 4; r++)
          for (let i = 0; i < 16; i++) {
            const x = -394 + i * 52 + (r % 2) * 26,
              y = 22 + r * 30;
            H.line(
              smooth(
                [
                  [x - 22, y + 8],
                  [x - 10, y - 8],
                  [x + 8, y - 6],
                  [x + 14, y + 6],
                ],
                false,
              ),
              2.6,
              false,
              navy,
            ).punch(x, y + 6, 0, 'moon', 4);
          }
        for (let i = 0; i < 8; i++) H.row(circle(-367.5 + i * 105, -8, 18, 24), 8, 'dot', 2.4, true);
      },
      { pad: 0 },
    ),
  fish: (i) =>
    piece([-62, -34, 58, 34], (H) => {
      const P = smooth([
        [52, 0],
        [30, -20],
        [-8, -22],
        [-30, -8],
        [-56, -26],
        [-50, 0],
        [-56, 26],
        [-30, 8],
        [-8, 22],
        [30, 20],
      ]);
      H.cut(P, [rose, blue, gold][i], 3.4)
        .field(P, 10, 'moon', 2.4, { edge: 7, turn: -Math.PI / 2 })
        .dye(circle(32, -4, 6, 16), '#fff')
        .dye(circle(33, -4, 3, 12), K)
        .line(
          smooth(
            [
              [18, -16],
              [12, 0],
              [18, 16],
            ],
            false,
          ),
          2.2,
        );
    }),
  brolly: (i) =>
    piece([-74, -82, 74, 96], (H) => {
      H.line(
        smooth(
          [
            [0, -60],
            [0, 70],
            [-8, 86],
            [-20, 78],
          ],
          false,
        ),
        6,
      );
      const d = [red, blue, green][i],
        P = smooth([
          [-66, 0],
          [-50, -40],
          [0, -68],
          [50, -40],
          [66, 0],
          [44, -8],
          [22, 2],
          [0, -8],
          [-22, 2],
          [-44, -8],
        ]);
      H.cut(P, d, 3.6)
        .line(
          smooth(
            [
              [0, -66],
              [-20, -40],
              [-22, 0],
            ],
            false,
          ),
          2.4,
        )
        .line(
          smooth(
            [
              [0, -66],
              [20, -40],
              [22, 0],
            ],
            false,
          ),
          2.4,
        )
        .field(P, 12, 'dot', 2.4, { edge: 7, alt: { every: 3, kind: 'petal', r: 3 } })
        .punch(0, -72, 0, 'dot', 3);
    }),
  bloom: (i) =>
    piece([-30, -30, 30, 30], (H) => {
      const d = [gold, '#ff8a1c', rose, '#fff1cf'][i];
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU;
        H.cut(circle(Math.cos(a) * 14, Math.sin(a) * 14, 9, 12, 7, a), d, 1.8);
      }
      H.cut(circle(0, 0, 9, 16), i % 2 ? red : orange, 1.8)
        .row(circle(0, 0, 18, 24), 7, 'dot', 1.8, true)
        .punch(0, 0, 0, 'dot', 2.4);
    }),
  tiny: () =>
    piece([-34, -62, 40, 34], (H) => {
      H.cut(circle(0, 0, 28, 30), K, 3).row(circle(0, 0, 23, 24), 7, 'dot', 1.4, true);
      for (const x of [-9, 11]) H.dye(circle(x, -5, 7.4, 14), '#fff').dye(circle(x + 1.6, -4, 3.2, 10), K);
      H.dye(
        smooth([
          [-12, 9],
          [2, 14],
          [15, 9],
          [2, 20],
        ]),
        '#fff',
      );
      H.line(
        smooth(
          [
            [10, -26],
            [18, -38],
            [14, -46],
          ],
          false,
        ),
        4,
        false,
        gold,
      );
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3 + 0.5;
        H.line(
          [
            [14 - Math.cos(a) * 9, -51 - Math.sin(a) * 9],
            [14 + Math.cos(a) * 9, -51 + Math.sin(a) * 9],
          ],
          4.6,
          false,
          '#fff',
        );
      }
    }),
  peg: () =>
    piece(
      [-9, -5, 14, 28],
      (H) => {
        H.cut(
          smooth(
            [
              [-4, -2],
              [4, -2],
              [4, 16],
              [12, 20],
              [11, 25],
              [-5, 25],
            ],
            true,
            3,
          ),
          red,
          2.2,
        );
      },
      { pad: 5 },
    ),
  puff: () =>
    piece([-90, -90, 90, 90], (H) => {
      const P = smooth(
        Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * TAU,
            r = i % 2 ? 80 : 60;
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
      );
      H.cut(P, '#c98a56', 3.4);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU,
          S = [];
        for (let k = 0; k < 16; k++) {
          const q = a + k * 0.28,
            r = 58 - k * 2.6;
          S.push([Math.cos(q) * r, Math.sin(q) * r]);
        }
        H.line(S, 2.8);
      }
      H.row(circle(0, 0, 66, 40), 13, 'dot', 2.6, true).row(
        circle(0, 0, 30, 24),
        10,
        'moon',
        3,
        true,
        undefined,
        Math.PI,
      );
    }),
  /* scenery */
  tree: () =>
    piece(
      [-220, -560, 220, 20],
      (H) => {
        H.cut(
          smooth([
            [-46, 16],
            [-22, -40],
            [-26, -160],
            [-40, -250],
            [-14, -270],
            [4, -236],
            [22, -274],
            [44, -254],
            [26, -150],
            [24, -40],
            [48, 16],
          ]),
          '#9a5a22',
          4.4,
        );
        for (let i = 0; i < 11; i++)
          H.line(
            smooth(
              [
                [-22, -20 - i * 20],
                [0, -12 - i * 20],
                [24, -20 - i * 20],
              ],
              false,
            ),
            2.4,
          );
        H.row(
          [
            [0, -14],
            [0, -230],
          ],
          18,
          'diamond',
          3.6,
        );
        const R = rng(3),
          L = [];
        for (let ring = 0; ring < 5; ring++)
          for (let i = 0; i < 9 + ring * 4; i++) {
            const a = (i / (9 + ring * 4)) * TAU + ring * 0.3,
              r = 184 - ring * 38;
            L.push([Math.cos(a) * r, -388 + Math.sin(a) * r * 0.84, a, ring]);
          }
        for (const [x, y, a, q] of L) {
          const P = smooth([
            [0, -4],
            [-17, -26],
            [0, -62],
            [17, -26],
          ]).map(([u, v]) => [
            x + u * Math.cos(a + 1.57) - v * Math.sin(a + 1.57),
            y + u * Math.sin(a + 1.57) + v * Math.cos(a + 1.57),
          ]);
          H.cut(P, q % 2 ? leaf : green, 3);
          const m = [x + Math.cos(a) * 28, y + Math.sin(a) * 28];
          H.line(
            [
              [x, y],
              [x + Math.cos(a) * 48, y + Math.sin(a) * 48],
            ],
            1.8,
          )
            .punch(m[0] + Math.sin(a) * 6, m[1] - Math.cos(a) * 6, a + 1.57, 'petal', 2.8)
            .punch(m[0] - Math.sin(a) * 6, m[1] + Math.cos(a) * 6, a + 1.57, 'petal', 2.8);
          if (R() < 0.2) H.rosette(x, y, 13, 6, R() < 0.5 ? red : gold);
        }
      },
      { res: 0.7 },
    ),
  leafbook: () =>
    piece([-240, -150, 240, 150], (H) => {
      for (let i = 0; i < 5; i++) {
        const y = -112 + i * 56;
        H.cut(
          smooth(
            [
              [-232, y],
              [-222, y - 23],
              [222, y - 23],
              [232, y],
              [222, y + 23],
              [-222, y + 23],
            ],
            true,
            3,
          ),
          '#ffe0a0',
          3.4,
        );
        H.cut(circle(-150, y, 5.4, 14), '#fff', 2).cut(circle(150, y, 5.4, 14), '#fff', 2);
        H.line(
          [
            [-206, y - 15],
            [206, y - 15],
          ],
          1.2,
          false,
          '#c98a3a',
        ).line(
          [
            [-206, y + 15],
            [206, y + 15],
          ],
          1.2,
          false,
          '#c98a3a',
        );
      }
      H.line(
        [
          [-150, -150],
          [-150, 150],
        ],
        3,
        false,
        red,
      ).line(
        [
          [150, -150],
          [150, 150],
        ],
        3,
        false,
        red,
      );
    }),
  word: (i) =>
    piece(
      [-22, -12, 22, 12],
      (H) => {
        const R = rng(i * 7 + 3);
        let x = -19;
        H.line(
          [
            [-19, -7],
            [19, -7],
          ],
          1.6,
        );
        while (x < 15) {
          const w = 4 + R() * 5,
            k = R();
          if (k < 0.35) H.line(circle(x + w / 2, 1, w / 2, 14), 2, true);
          else if (k < 0.7)
            H.line(
              smooth(
                [
                  [x, -6],
                  [x + w, 0],
                  [x + 1, 7],
                ],
                false,
              ),
              2,
            );
          else
            H.line(
              [
                [x + w / 2, -7],
                [x + w / 2, 7],
              ],
              2,
            ).line(
              smooth(
                [
                  [x + w / 2, 0],
                  [x + w, 2],
                  [x + w - 1, 6],
                ],
                false,
              ),
              1.8,
            );
          x += w + 2.4;
        }
      },
      { pad: 3 },
    ),
  pen: () =>
    piece([-8, -90, 8, 20], (H) => {
      H.cut(
        smooth(
          [
            [-4, -84],
            [4, -84],
            [5, -10],
            [0, 14],
            [-5, -10],
          ],
          true,
          3,
        ),
        gold,
        2.6,
      ).row(
        [
          [0, -74],
          [0, -14],
        ],
        9,
        'dot',
        1.6,
      );
    }),
  moth: (i) =>
    piece(
      [-110, -90, 50, 90],
      (H) => {
        const P = smooth([
          [0, -4],
          [-18, -36],
          [-54, -38],
          [-48, -12],
          [-26, 0],
          [-44, 14],
          [-36, 36],
          [-14, 28],
          [0, 8],
        ]);
        H.cut(P, '#7a4a26', 3).punch(-34, -22, 0, 'dot', 5);
      },
      { res: 0.5 },
    ),
};
/** The leather itself. */
export const thing = (name, i = '') => once('thing ' + name + i, () => THINGS[name](i));
/** The same, as a puppet of one piece. */
export function single(name, i, o = {}) {
  const p = new Puppet({ d: 0.3, tilt: 0.0008, ...o });
  p.add('a', thing(name, i));
  return p;
}
