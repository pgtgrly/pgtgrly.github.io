/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People: a head, a body and jointed limbs, with a profile face and an eye from the front.
import { mix } from '../kit/shape.js';
import { DYE, piece, smooth, circle, box } from '../hide.js';
import { once } from './store.js';
import { Puppet } from '../puppet.js';

const { black: K, red, green, leaf, blue, hide, pale, gold, skin } = DYE;

export const EYE = (H, x, y, s = 1, look = 0) => {
  const P = smooth([
    [x - 25 * s, y + 3 * s],
    [x - 10 * s, y - 10 * s],
    [x + 8 * s, y - 11 * s],
    [x + 25 * s, y - 1 * s],
    [x + 8 * s, y + 8 * s],
    [x - 10 * s, y + 8 * s],
  ]);
  H.dye(P, '#fff').line(P, 3.4 * s, true);
  H.line(
    smooth(
      [
        [x - 46 * s, y + 8 * s],
        [x - 34 * s, y + 3 * s],
        [x - 22 * s, y + 2 * s],
      ],
      false,
    ),
    3.6 * s,
  );
  H.dye(circle(x + (1 + look) * s, y - 1 * s, 8.6 * s, 24), K).punch(
    x + (3.4 + look) * s,
    y - 4 * s,
    0,
    'dot',
    2 * s,
  );
  H.line(
    smooth(
      [
        [x - 30 * s, y - 13 * s],
        [x - 8 * s, y - 24 * s],
        [x + 14 * s, y - 24 * s],
        [x + 29 * s, y - 14 * s],
      ],
      false,
    ),
    5.4 * s,
  );
};
export const jewel = (H, x, y, r, dye = red) => {
  H.cut(circle(x, y, r, 28), gold, 2.4)
    .cut(circle(x, y, r * 0.66, 24), dye, 1.8)
    .row(circle(x, y, r * 0.84, 24), r * 0.34, 'dot', r * 0.07, true)
    .punch(x, y, 0, 'dot', r * 0.2);
};
export function headdress(H, kind, a, b) {
  if (kind === 'crown') {
    const tier = (y0, y1, l0, r0, l1, r1, dye) => {
      const P = smooth(
        [
          [l0, y0],
          [mix(l0, l1, 0.4) - 6, mix(y0, y1, 0.45)],
          [l1, y1],
          [r1, y1],
          [mix(r0, r1, 0.4) + 6, mix(y0, y1, 0.45)],
          [r0, y0],
        ],
        true,
        5,
      );
      H.cut(P, dye, 3.4);
      return P;
    };
    H.cut(circle(-66, -112, 34), a, 3.4)
      .row(circle(-66, -112, 27), 8, 'tooth', 2.6, true, undefined, 0)
      .rosette(-66, -112, 18, 8, b);
    const p1 = tier(-106, -158, -58, 50, -52, 40, a),
      p2 = tier(-154, -200, -50, 38, -38, 26, b),
      p3 = tier(-196, -236, -36, 24, -20, 8, a);
    H.field(p1, 11, 'dot', 2, { edge: 5, alt: { every: 3, kind: 'diamond', r: 3.2 } })
      .field(p2, 10, 'dot', 1.8, { edge: 5, alt: { every: 4, kind: 'flower', r: 2.8 } })
      .field(p3, 9, 'dot', 1.7, { edge: 4 });
    H.cut(circle(-6, -246, 9, 20, 14), gold, 2.6).punch(-6, -246, 0, 'dot', 2.4);
    for (const [y, l, r] of [
      [-157, -56, 44],
      [-199, -42, 30],
    ])
      H.ribbon(
        [
          [l, y],
          [r, y],
        ],
        8,
        gold,
        { step: 8, r: 1.7 },
      );
    H.ribbon(
      smooth(
        [
          [-64, -96],
          [-30, -112],
          [10, -118],
          [52, -112],
        ],
        false,
      ),
      13,
      gold,
      { step: 9, r: 2.2 },
    );
    for (let i = 0; i < 6; i++) {
      const u = i / 5,
        x = mix(-52, 46, u),
        y = -112 - Math.sin(u * Math.PI) * 12;
      H.cut(
        smooth([
          [x - 8, y - 4],
          [x, y - 24 - (i === 3 ? 8 : 0)],
          [x + 8, y - 4],
        ]),
        i % 2 ? red : leaf,
        2,
      ).punch(x, y - 10, 0, 'petal', 2.6);
    }
  } else if (kind === 'turban') {
    const P = smooth([
      [-64, -88],
      [-78, -124],
      [-58, -166],
      [-8, -184],
      [44, -170],
      [64, -134],
      [52, -106],
      [0, -116],
      [-36, -100],
    ]);
    H.cut(P, a, 3.8);
    for (let i = 0; i < 6; i++) {
      const u = i / 5,
        s = smooth(
          [
            [mix(-68, 50, u), mix(-96, -112, u)],
            [mix(-66, 42, u), mix(-138, -140, u)],
            [mix(-34, 24, u), mix(-172, -172, u)],
          ],
          false,
        );
      H.line(s, 2.4);
      if (i < 5)
        H.row(
          s.map((q) => [q[0] + 12, q[1] - 2]),
          9,
          i % 2 ? 'petal' : 'dot',
          2.2,
          false,
          undefined,
          Math.PI / 2,
        );
    }
    H.ribbon(
      smooth(
        [
          [-68, -88],
          [-38, -104],
          [2, -120],
          [56, -112],
        ],
        false,
      ),
      15,
      gold,
      { kind: 'diamond', step: 11, r: 2.6 },
    );
    H.cut(
      smooth([
        [34, -150],
        [40, -196],
        [66, -222],
        [82, -196],
        [58, -152],
      ]),
      b,
      3.2,
    )
      .line(
        smooth(
          [
            [46, -152],
            [58, -190],
            [68, -214],
          ],
          false,
        ),
        2,
      )
      .row(
        smooth(
          [
            [54, -156],
            [68, -186],
            [74, -204],
          ],
          false,
        ),
        8,
        'dot',
        1.9,
      );
    jewel(H, 44, -146, 15, a);
    H.cut(
      smooth([
        [-66, -96],
        [-96, -70],
        [-104, -20],
        [-86, 24],
        [-78, -18],
        [-62, -60],
      ]),
      a,
      3,
    ).row(
      smooth(
        [
          [-80, -70],
          [-92, -34],
          [-88, 6],
        ],
        false,
      ),
      9,
      'dot',
      2,
    );
  } else if (kind === 'bun') {
    const P = smooth([
      [-8, -66],
      [-20, -100],
      [24, -112],
      [46, -102],
      [28, -134],
      [-14, -146],
      [-52, -126],
      [-62, -84],
      [-46, -40],
      [-24, -48],
    ]);
    H.cut(P, K, 3).field(P, 9, 'dot', 1.3, { edge: 7 });
    H.cut(circle(-80, -88, 34), K, 3)
      .row(circle(-80, -88, 27), 8, 'dot', 1.8, true)
      .rosette(-80, -88, 17, 8, red);
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        x = -58 - Math.sin(u * 3) * 14,
        y = -122 + u * 96;
      H.cut(circle(x, y, 8, 14), pale, 1.6).punch(x, y, 0, 'dot', 1.8);
    }
    H.ribbon(
      smooth(
        [
          [-24, -60],
          [-14, -104],
          [22, -114],
          [46, -104],
        ],
        false,
      ),
      8,
      gold,
      { step: 8, r: 1.6 },
    );
    jewel(H, 34, -108, 9, green);
  }
}
const head = (kind, a, b, dye, o = {}) =>
  once('head' + kind + a + b + dye + (o.key || ''), () =>
    piece([-124, -272, 100, 22], (H) => {
      const F = smooth(
        [
          [-19, 18],
          [-24, -14],
          [-46, -44],
          [-56, -82],
          [-42, -116],
          [-6, -128],
          [30, -122],
          [44, -104],
          [43, -88],
          [52, -74],
          [80, -52],
          [76, -46],
          [58, -44],
          [66, -35],
          [56, -30],
          [62, -22],
          [51, -15],
          [54, -2],
          [36, 6],
          [22, 5],
          [21, 18],
        ],
        true,
        6,
      );
      H.cut(F, dye, 3.8);
      H.punch(66, -52, 0, 'dot', 2.4);
      EYE(H, 16, -78, 1);
      H.dye(
        smooth([
          [53, -38],
          [68, -37],
          [60, -31],
          [66, -25],
          [54, -20],
          [46, -30],
        ]),
        red,
      ).line(
        [
          [48, -30],
          [62, -31],
        ],
        2.4,
      );
      H.line(
        smooth(
          [
            [46, -46],
            [38, -36],
            [40, -24],
          ],
          false,
        ),
        2,
      );
      if (o.moustache !== false && kind !== 'bun')
        H.dye(
          smooth([
            [54, -44],
            [38, -34],
            [22, -42],
            [14, -60],
            [24, -50],
            [40, -48],
          ]),
          K,
        );
      H.dye(
        smooth([
          [24, -114],
          [30, -102],
          [26, -92],
          [20, -102],
        ]),
        red,
      );
      H.line(
        smooth(
          [
            [-30, -78],
            [-38, -66],
            [-30, -52],
            [-22, -56],
          ],
          false,
        ),
        2.6,
      );
      jewel(H, -30, -38, 13, b);
      H.cut(
        smooth([
          [-36, -26],
          [-30, -10],
          [-22, -26],
        ]),
        gold,
        2,
      ).punch(-30, -20, 0, 'dot', 1.8);
      H.row(
        smooth(
          [
            [-14, -6],
            [6, 2],
            [22, -4],
          ],
          false,
        ),
        7,
        'dot',
        1.8,
      );
      H.row(
        smooth(
          [
            [-6, -46],
            [8, -40],
            [20, -26],
          ],
          false,
        ),
        7,
        'dot',
        1.3,
      );
      headdress(H, kind, a, b);
    }),
  );
const torso = (a, b, dye, o = {}) =>
  once('torso' + a + b + dye + (o.lady || ''), () =>
    piece([-66, -150, 66, 20], (H) => {
      const w = o.lady ? 0.86 : 1,
        P = smooth(
          [
            [-34, 14],
            [-30, -20],
            [-25 * w, -52],
            [-46, -92],
            [-54, -120],
            [-24, -136],
            [0, -142],
            [24, -136],
            [54, -120],
            [46, -92],
            [25 * w, -52],
            [30, -20],
            [34, 14],
          ],
          true,
          6,
        );
      H.cut(P, dye, 3.8);
      if (o.lady) {
        const B = smooth([
          [-46, -96],
          [-52, -120],
          [-22, -126],
          [0, -106],
          [22, -126],
          [52, -120],
          [46, -96],
          [20, -84],
          [0, -92],
          [-20, -84],
        ]);
        H.cut(B, a, 2.6).field(B, 9, 'dot', 1.7, { edge: 5 });
      }
      for (const [y, r, d] of [
        [-132, 30, gold],
        [-126, 40, red],
        [-118, 50, gold],
      ])
        H.ribbon(
          smooth(
            [
              [-r, y],
              [-r * 0.55, y + r * 0.52],
              [0, y + r * 0.76],
              [r * 0.55, y + r * 0.52],
              [r, y],
            ],
            false,
          ),
          7,
          d,
          { step: 7.4, r: 1.7 },
        );
      jewel(H, 0, -78, 14, green);
      H.punch(0, -26, 0, 'dot', 3);
      if (!o.lady) {
        H.ribbon(
          smooth(
            [
              [-44, -116],
              [-8, -66],
              [30, -14],
            ],
            false,
          ),
          11,
          a,
          { step: 9, r: 2 },
        );
        H.row(
          smooth(
            [
              [-26, -60],
              [-24, -40],
              [-28, -14],
            ],
            false,
          ),
          7,
          'dot',
          1.6,
        );
      }
      H.ribbon(
        [
          [-34, 4],
          [34, 4],
        ],
        18,
        gold,
        { kind: 'flower', step: 15, r: 3.1 },
      );
      jewel(H, 0, 4, 12, red);
    }),
  );
const upper = (a, dye) =>
  once('upper' + a + dye, () =>
    piece([-24, -18, 24, 100], (H) => {
      H.cut(
        smooth([
          [-15, -10],
          [0, -16],
          [15, -10],
          [16, 30],
          [12, 84],
          [0, 94],
          [-12, 84],
          [-17, 30],
        ]),
        dye,
        3.6,
      );
      H.cut(
        smooth([
          [-17, -8],
          [0, -16],
          [17, -8],
          [18, 14],
          [0, 24],
          [-18, 14],
        ]),
        a,
        2.8,
      ).row(
        smooth(
          [
            [-12, 4],
            [0, 12],
            [12, 4],
          ],
          false,
        ),
        7,
        'dot',
        2,
      );
      H.ribbon(
        [
          [-16, 42],
          [15, 42],
        ],
        13,
        gold,
        { kind: 'diamond', step: 9, r: 2.4 },
      );
      H.row(
        [
          [0, 56],
          [0, 80],
        ],
        8,
        'dot',
        1.8,
      );
    }),
  );
const fore = (a, dye, hand = 'open') =>
  once('fore' + a + dye + hand, () =>
    piece([-34, -16, 40, 122], (H) => {
      if (hand === 'fist')
        H.cut(
          smooth([
            [-12, 74],
            [-15, 92],
            [-4, 104],
            [14, 100],
            [18, 86],
            [10, 74],
          ]),
          dye,
          3.2,
        )
          .line(
            [
              [-4, 86],
              [14, 88],
            ],
            2,
          )
          .line(
            [
              [-4, 94],
              [12, 95],
            ],
            2,
          );
      else {
        H.cut(
          smooth(
            [
              [-10, 72],
              [-13, 86],
              [-9, 98],
              [-16, 116],
              [-9, 118],
              [-3, 104],
              [-3, 120],
              [4, 120],
              [4, 104],
              [10, 117],
              [16, 114],
              [10, 98],
              [14, 90],
              [26, 84],
              [24, 77],
              [12, 78],
              [9, 72],
            ],
            true,
            4,
          ),
          dye,
          3.2,
        );
        H.dye(circle(1, 90, 5, 16), red);
      }
      H.cut(
        smooth([
          [-12, -8],
          [0, -13],
          [12, -8],
          [12, 34],
          [9, 76],
          [-9, 76],
          [-13, 34],
        ]),
        dye,
        3.6,
      );
      for (const y of [52, 61, 70])
        H.ribbon(
          [
            [-12, y],
            [11, y],
          ],
          6,
          y === 61 ? a : gold,
          { step: 6, r: 1.4, ink: 1.6 },
        );
      H.row(
        [
          [0, 2],
          [0, 42],
        ],
        8,
        'dot',
        1.7,
      );
    }),
  );
const thigh = (a, b) =>
  once('thigh' + a + b, () =>
    piece([-44, -22, 50, 122], (H) => {
      const P = smooth([
        [-28, -14],
        [0, -18],
        [30, -12],
        [40, 36],
        [36, 100],
        [4, 112],
        [-28, 102],
        [-36, 36],
      ]);
      H.cut(P, a, 3.8);
      for (const k of [-1, 0, 1])
        H.line(
          smooth(
            [
              [k * 12, -10],
              [k * 19, 40],
              [k * 14, 92],
            ],
            false,
          ),
          2,
        );
      H.field(P, 13, 'dot', 2, { edge: 11, alt: { every: 3, kind: 'petal', r: 2.7 } });
      H.ribbon(
        smooth(
          [
            [-31, 90],
            [4, 101],
            [37, 88],
          ],
          false,
        ),
        15,
        b,
        { kind: 'diamond', step: 11, r: 2.8 },
      );
    }),
  );
const shin = (a, dye) =>
  once('shin' + a + dye, () =>
    piece([-26, -16, 72, 122], (H) => {
      H.cut(
        smooth(
          [
            [-14, -8],
            [0, -13],
            [14, -8],
            [14, 34],
            [9, 84],
            [22, 92],
            [54, 98],
            [66, 104],
            [62, 111],
            [-14, 111],
            [-15, 92],
            [-10, 80],
            [-15, 34],
          ],
          true,
          6,
        ),
        dye,
        3.6,
      );
      H.ribbon(
        [
          [-13, 76],
          [11, 78],
        ],
        9,
        gold,
        { step: 7, r: 1.8 },
      );
      H.row(
        [
          [-11, 88],
          [18, 93],
        ],
        7,
        'dot',
        2.2,
      );
      H.row(
        [
          [0, 0],
          [-1, 64],
        ],
        9,
        'dot',
        1.7,
      );
      H.line(
        [
          [48, 103],
          [60, 107],
        ],
        1.8,
      );
      H.cut(
        smooth([
          [-14, -14],
          [12, -14],
          [18, 8],
          [-18, 8],
        ]),
        a,
        2.6,
      ).row(
        [
          [-13, 0],
          [13, 0],
        ],
        7,
        'tooth',
        2.2,
      );
    }),
  );
const sash = (a) =>
  once('sash' + a, () =>
    piece([-26, -8, 26, 132], (H) => {
      const P = smooth([
        [-11, 0],
        [11, 0],
        [15, 50],
        [22, 112],
        [0, 124],
        [-20, 110],
        [-14, 50],
      ]);
      H.cut(P, a, 3.2).field(P, 10, 'dot', 1.8, { edge: 6 });
      H.ribbon(
        [
          [-19, 106],
          [20, 107],
        ],
        12,
        gold,
        { kind: 'tooth', step: 9, r: 2.4 },
      );
    }),
  );
export const PROPS = {
  hammer: () =>
    once('hammer', () =>
      piece([-20, -100, 62, 40], (H) => {
        H.cut(box(-6, -78, 12, 112, 4), hide, 3).row(
          [
            [0, -60],
            [0, 26],
          ],
          9,
          'dot',
          1.7,
        );
        H.cut(
          smooth(
            [
              [-16, -96],
              [30, -96],
              [36, -90],
              [36, -76],
              [30, -70],
              [-16, -70],
              [-20, -83],
            ],
            true,
            4,
          ),
          K,
          3,
        ).row(
          [
            [-10, -83],
            [28, -83],
          ],
          9,
          'dot',
          2.2,
        );
      }),
    ),
  mace: () =>
    once('mace', () =>
      piece([-46, -190, 46, 40], (H) => {
        H.cut(box(-7, -100, 14, 134, 5), gold, 3).row(
          [
            [0, -88],
            [0, 26],
          ],
          9,
          'dot',
          1.9,
        );
        const P = smooth([
          [0, -180],
          [32, -160],
          [38, -128],
          [18, -100],
          [-18, -100],
          [-38, -128],
          [-32, -160],
        ]);
        H.cut(P, red, 3.6)
          .field(P, 11, 'dot', 2, { edge: 7, alt: { every: 3, kind: 'flower', r: 3 } })
          .ribbon(
            [
              [-36, -132],
              [36, -132],
            ],
            11,
            gold,
            { step: 8, r: 2 },
          );
      }),
    ),
};
// a person. dyes: [cloth, trim], skin
export function person({
  kind = 'turban',
  cloth = blue,
  trim = red,
  dye = skin,
  lady = false,
  prop,
  scale = 1,
  d,
  hands = ['fist', 'open'],
  face,
} = {}) {
  const p = new Puppet({ scale, d });
  p.add('torso', torso(cloth, trim, dye, { lady }));
  p.add('sash', sash(trim), 'torso', [-26, 4], { swing: 22, drag: 1.6, limit: 0.7 });
  for (const [s, x] of [
    ['L', -13],
    ['R', 14],
  ])
    p.add('thigh' + s, thigh(cloth, trim), 'torso', [x, 6], { k: 11 }).add(
      'shin' + s,
      shin(trim, dye),
      'thigh' + s,
      [0, 94],
      { k: 11 },
    );
  p.add('head', head(kind, cloth, trim, dye, face || {}), 'torso', [2, -132], { k: 8 });
  [
    ['L', 47, hands[1]],
    ['R', -47, hands[0]],
  ].forEach(([s, x, h]) =>
    p
      .add('up' + s, upper(cloth, dye), 'torso', [x, -118], { k: 8 })
      .add('fore' + s, fore(trim, dye, h), 'up' + s, [0, 80], { k: 8 }),
  );
  if (prop) p.add('prop', PROPS[prop](), 'foreR', [2, 88], { a: Math.PI / 2, k: 10 });
  p.rod('torso', [0, -60], 640, 0.05);
  p.rod('foreR', [0, 92], 560, 0.22);
  p.rod('foreL', [0, 100], 560, -0.2);
  p.arm = [80, 92];
  p.leg = [94, 100];
  p.hip = 200;
  return p;
}
// walk: phase in steps, stride 0..1
export function stride(p, ph, amp = 1, crouch = 0) {
  for (const [s, o] of [
    ['R', 0],
    ['L', Math.PI],
  ]) {
    const a = ph * Math.PI + o,
      up = Math.max(0, Math.sin(a));
    p.set('thigh' + s, -Math.cos(a) * 0.52 * amp * -1 - up * 0.28 * amp - crouch * 0.7, 16).set(
      'shin' + s,
      up * 0.95 * amp + crouch * 1.2,
      16,
    );
  }
  p.bob = Math.abs(Math.sin(ph * Math.PI)) * 0.1 * amp;
}
