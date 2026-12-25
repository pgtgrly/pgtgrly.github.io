// The company. Every figure is drawn here, cut from hide: profile faces, eyes from the front, and more holes than sense.
import { TAU, mix, clamp, rng } from './kit/shape.js';
import { write, ink, distance } from './kit/strokes.js';
import { DYE, piece, smooth, circle, box, inset, walk, bounds } from './hide.js';
import { Puppet } from './puppet.js';

const { black: K, soot, red, wine, green, leaf, blue, navy, hide, pale, gold, rose, skin, orange } = DYE;
export const DY = DYE;
const store = new Map(),
  once = (key, f) => {
    if (!store.has(key)) store.set(key, f());
    return store.get(key);
  };
export const forget = () => store.clear();

/* ------------------------------------------------ the name ------------------------------------------------ */
// one great openwork board. w,h in units of 100. The letters are pale hide, the ground is black leather punched like a night sky
export function nameBoard(lines, w, h, { res = 1, small = false } = {}) {
  const hang = 40,
    body = [];
  const cusps = Math.max(5, Math.round(w / 170)),
    top = -h / 2,
    bot = h / 2,
    L = -w / 2,
    R = w / 2;
  for (let i = 0; i <= cusps * 10; i++) {
    const u = i / (cusps * 10),
      arch = Math.sin(u * Math.PI) * h * 0.075,
      c = Math.abs(Math.sin(u * cusps * Math.PI));
    body.push([mix(L, R, u), top - arch - c * 12]);
  }
  for (let i = 1; i < 14; i++)
    body.push([R + Math.sin((i / 14) * Math.PI * 5) ** 2 * 7, mix(top, bot, i / 14)]);
  for (let i = 0; i <= cusps * 12; i++) {
    const u = i / (cusps * 12),
      c = Math.abs(Math.sin(u * cusps * 1.5 * Math.PI));
    body.push([mix(R, L, u), bot + c * 18]);
  }
  for (let i = 1; i < 14; i++)
    body.push([L - Math.sin((i / 14) * Math.PI * 5) ** 2 * 7, mix(bot, top, i / 14)]);
  return piece(
    [L - 16, top - h * 0.075 - 30, R + 16, bot + 34 + hang],
    (H) => {
      const c = H.c,
        m = small ? 0.72 : 1,
        B = 44 * m;
      H.cut(body, K, 5);
      // beads hanging from the foot
      for (let i = 0; i < cusps * 3; i++) {
        const x = mix(L, R, (i + 0.5) / (cusps * 3)),
          y = bot + 17;
        H.line(
          [
            [x, y],
            [x, y + 16],
          ],
          2,
        );
        H.cut(circle(x, y + 24, 8 * m, 16, 11 * m), i % 2 ? red : gold, 2.4);
        H.punch(x, y + 24, 0, 'dot', 2.2 * m);
      }
      const f1 = inset(body, 12 * m),
        F = (d) => {
          const P = [],
            q = 10 * m,
            x0 = L + d,
            x1 = R - d,
            y0 = (u) => top - Math.sin(u * Math.PI) * h * 0.075 + d,
            y1 = bot - d;
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            P.push([mix(x0 + q, x1 - q, u), y0(u)]);
          }
          P.push([x1, y0(1) + q]);
          for (let i = 1; i < 12; i++) P.push([x1, mix(y0(1) + q, y1 - q, i / 12)]);
          P.push([x1, y1 - q], [x1 - q, y1]);
          for (let i = 1; i < 40; i++) P.push([mix(x1 - q, x0 + q, i / 40), y1]);
          P.push([x0 + q, y1], [x0, y1 - q]);
          for (let i = 1; i < 12; i++) P.push([x0, mix(y1 - q, y0(0) + q, i / 12)]);
          P.push([x0, y0(0) + q]);
          return P;
        },
        f2 = F(B * 0.66);
      H.row(f1, 9.5 * m, 'dot', 2.3 * m, true);
      c.save();
      H.trace(body);
      c.clip();
      H.trace(f2, true);
      c.lineWidth = B * 0.6;
      c.strokeStyle = red;
      c.stroke();
      H.trace(f2);
      c.globalCompositeOperation = 'multiply';
      c.restore();
      H.line(F(B * 0.34), 2.6 * m, true).line(F(B * 0.98), 2.6 * m, true);
      let q = 0;
      walk(f2, 41 * m, (x, y, a) => {
        if (q++ % 2) H.punch(x, y, a, 'flower', 4.6 * m);
        else {
          H.punch(x, y, a + Math.PI / 2, 'petal', 6 * m, gold);
          H.punch(x, y, a + Math.PI / 2, 'petal', 3 * m);
        }
      });
      walk(f2, 41 * m, (x, y, a) => {
        const dx = Math.cos(a) * 20.5 * m,
          dy = Math.sin(a) * 20.5 * m;
        for (const s of [-1, 1])
          H.punch(x + dx - Math.sin(a) * s * 8 * m, y + dy + Math.cos(a) * s * 8 * m, 0, 'dot', 2 * m);
      });
      H.row(F(B * 1.17), 8.4 * m, 'dot', 1.9 * m, true);
      H.line(F(B * 1.4), 5.5 * m, true, leaf);
      H.row(F(B * 1.4), 11 * m, 'dot', 1.5 * m, true);
      // the letters
      const inW = w - B * (small ? 3.0 : 4.0),
        inH = h - B * 3.1,
        n = lines.length,
        big = write(lines, { height: 1, gap: small ? 0.24 : 0.3, lead: 1.3 }),
        H1 = Math.min(inH / (n === 1 ? 1.12 : 1 + 1.3 * (n - 1) + 0.1), inW / (big.box.w + 0.2)),
        sx = Math.min(H1 * 1.42, inW / (big.box.w + 0.2)),
        t = write(lines, { height: 1, gap: small ? 0.24 : 0.3, lead: 1.3 }),
        W = H1 * 0.235,
        oy = h * 0.012,
        S = t.strokes.map((s) => s.map(([a, b]) => [a * sx, oy - b * H1])),
        D = distance(S.map((s) => s.map((p) => [p[0], p[1]])));
      const stroke = (width, col) => {
        c.lineWidth = width;
        c.strokeStyle = col;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        for (const s of S) {
          H.trace(s, false);
          c.stroke();
        }
      };
      // the ground: rays of punches, bigger by the letters, so the name stands in its own light
      const G = F(B * 1.66),
        gap = 10.6 * m,
        b = bounds(G);
      let j = 0;
      for (let y = b[1]; y < b[3]; y += gap * 0.866, j++)
        for (let x = b[0] + ((j % 2) * gap) / 2; x < b[2]; x += gap) {
          if (
            Math.abs(x) > w / 2 - B * 1.7 ||
            y > bot - B * 1.5 ||
            y < top - Math.cos((x / w) * Math.PI) * h * 0.075 + B * 1.55
          )
            continue;
          const d = D(x, y) - W / 2;
          if (d < 8 * m) continue;
          const ring = 0.5 + 0.5 * Math.cos((d / (gap * 1.7)) * TAU),
            near = clamp(1 - d / (W * 1.9));
          H.punch(x, y, 0, 'dot', (0.75 + ring * (0.7 + near * 1.5)) * m);
        }
      stroke(W + 15 * m, K);
      stroke(W + 7 * m, red);
      stroke(W + 1 * m, K);
      stroke(W - 4 * m, '#ffedc4');
      // worked down the middle: a fine dyed line each side, flowers and petals between
      stroke(W * 0.56, '#ffc65a');
      stroke(W * 0.56 - 5 * m, '#fff3d6');
      for (const s of S) {
        walk(
          s,
          W * 0.46,
          (x, y, a, i) => {
            if (i % 2) {
              H.punch(x, y, a, 'flower', W * 0.078, red);
              H.punch(x, y, 0, 'dot', W * 0.03);
            } else {
              H.punch(x, y, a, 'petal', W * 0.075, green);
              H.punch(x, y, a, 'petal', W * 0.034);
            }
          },
          false,
        );
        for (const k of [-1, 1]) {
          const off = s.map((p, i) => {
            const a = s[Math.max(0, i - 1)],
              e = s[Math.min(s.length - 1, i + 1)],
              l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1;
            return [p[0] - ((e[1] - a[1]) / l) * W * 0.375 * k, p[1] + ((e[0] - a[0]) / l) * W * 0.375 * k];
          });
          walk(
            off,
            8.4 * m,
            (x, y) => {
              if (D(x, y) > W * 0.34) H.punch(x, y, 0, 'dot', 1.7 * m, '#e08a34');
            },
            false,
          );
        }
      }
    },
    { res, pad: 8 },
  );
}

/* ------------------------------------------------ people ------------------------------------------------ */
const EYE = (H, x, y, s = 1, look = 0) => {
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
const jewel = (H, x, y, r, dye = red) => {
  H.cut(circle(x, y, r, 28), gold, 2.4)
    .cut(circle(x, y, r * 0.66, 24), dye, 1.8)
    .row(circle(x, y, r * 0.84, 24), r * 0.34, 'dot', r * 0.07, true)
    .punch(x, y, 0, 'dot', r * 0.2);
};
function headdress(H, kind, a, b) {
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
  scroll: () =>
    once('scroll', () =>
      piece([-20, -76, 110, 30], (H) => {
        H.cut(box(0, -64, 92, 78, 4), pale, 3);
        for (let i = 0; i < 7; i++)
          H.line(
            [
              [10, -52 + i * 9],
              [82 - (i % 3) * 9, -52 + i * 9],
            ],
            1.8,
            false,
            soot,
          );
        for (const x of [0, 92])
          H.cut(box(x - 5, -72, 10, 94, 4), wine, 2.4).row(
            [
              [x, -64],
              [x, 14],
            ],
            9,
            'dot',
            1.8,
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

/* ------------------------------------------------ the studio's demon ------------------------------------------------ */
// the mark, walking about: an ivory ring, an orange disc, a black bomb with a cracked face, and a fuse that ends in a cron asterisk
export const DEMON = {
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
export function demon({ scale = 1, d } = {}) {
  const p = new Puppet({ scale, d, tilt: 0.0012 });
  p.add('halo', DEMON.halo(), null, [0, 0], { dz: 0.16 });
  p.add('body', DEMON.body(), null, [0, 0]);
  for (const [s, x] of [
    ['L', -58],
    ['R', 58],
  ])
    p.add('leg' + s, DEMON.leg(), 'body', [x, 142], { k: 11 }).add(
      'shoe' + s,
      DEMON.shoe(),
      'leg' + s,
      [0, 70],
      { k: 11 },
    );
  p.add('armL', DEMON.arm(), 'body', [-142, -18], { k: 7 })
    .add('handL', DEMON.hand(), 'armL', [0, 86], { k: 7 })
    .add('armR', DEMON.arm(), 'body', [142, -18], { k: 7 })
    .add('handR', DEMON.hand(), 'armR', [0, 86], { k: 7 });
  p.add('mace', PROPS.mace(), 'handR', [0, 112], { a: Math.PI * 0.55, k: 9 });
  p.chain('fuse', [0, 1, 2, 3].map(DEMON.fuse), 'body', [92, -158], 28, { a: Math.PI + 0.62, curl: -0.34 });
  p.add('star', DEMON.star(), 'fuse3', [0, 60]);
  p.rod('body', [0, 60], 560, 0).rod('handL', [0, 110], 520, -0.2).rod('handR', [0, 110], 520, 0.2);
  return p;
}

/* ------------------------------------------------ the frame ------------------------------------------------ */
export const valance = (w, h) =>
  piece(
    [0, 0, w, h + 46],
    (H) => {
      const c = H.c;
      c.fillStyle = K;
      c.fillRect(-20, -20, w + 40, h + 20);
      H.ribbon(
        [
          [-20, h - 14],
          [w + 20, h - 14],
        ],
        17,
        red,
        { kind: 'diamond', step: 13, r: 3.6 },
      );
      H.row(
        [
          [-20, h - 30],
          [w + 20, h - 30],
        ],
        9,
        'dot',
        1.8,
      );
      const n = Math.round(w / 62),
        s = w / n;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * s,
          dye = [red, green, gold, blue][i % 4],
          P = smooth([
            [x - s * 0.47, h - 4],
            [x - s * 0.4, h + 16],
            [x, h + 42],
            [x + s * 0.4, h + 16],
            [x + s * 0.47, h - 4],
          ]);
        H.cut(P, dye, 3.2);
        H.row(inset(P, 6), 7, 'dot', 1.5, true);
        H.punch(x, h + 14, 0, 'petal', 6.4);
        for (const k of [-1, 1]) H.punch(x + k * 12, h + 9, k * 0.5, 'petal', 3.8);
      }
    },
    { pad: 0 },
  );
export const stick = () =>
  once('stick', () =>
    piece(
      [-6, 0, 6, 100],
      (H) => {
        H.dye(box(-4.2, 0, 8.4, 100), soot);
      },
      { pad: 3, res: 0.5 },
    ),
  );
// the board the words hang on: solid black, so they can be read whatever the lamp does, with light coming through its edge
export const board = (w, h) =>
  piece(
    [-w / 2 - 14, -14, w / 2 + 14, h + 26],
    (H) => {
      const n = Math.max(4, Math.round(w / 46)),
        P = [];
      for (let i = 0; i <= n * 8; i++) {
        const u = i / (n * 8);
        P.push([mix(-w / 2, w / 2, u), -Math.abs(Math.sin(u * n * Math.PI)) * 9]);
      }
      P.push([w / 2, h]);
      for (let i = 0; i <= n * 8; i++) {
        const u = i / (n * 8);
        P.push([mix(w / 2, -w / 2, u), h + Math.abs(Math.sin(u * n * Math.PI)) * 15]);
      }
      P.push([-w / 2, h]);
      H.dye(P, '#120301').line(P, 4, true);
      const B = box(-w / 2 + 9, 7, w - 18, h - 14);
      H.line(B, 7, true, red);
      H.row(B, 10, 'dot', 2, true);
      for (let i = 0; i < n; i++) {
        const x = mix(-w / 2, w / 2, (i + 0.5) / n);
        H.punch(x, h + 6.5, 0, i % 2 ? 'petal' : 'flower', i % 2 ? 4 : 2.6);
      }
    },
    { pad: 4 },
  );

/* ------------------------------------------------ animals ------------------------------------------------ */
const nest = (P, k) => {
  const b = bounds(P),
    cx = (b[0] + b[2]) / 2,
    cy = (b[1] + b[3]) / 2;
  return P.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
};
const E = {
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
};
const get = (group, name, i = '') => once(group + name + i, () => ({ E, X })[group][name](i));
export function elephant({ scale = 1, d } = {}) {
  const p = new Puppet({ scale, d, tilt: 0.0012 });
  p.add('body', get('E', 'body'));
  p.add('howdah', get('E', 'howdah'), 'body', [-8, -138]);
  for (const [n, x] of [
    ['A', -106],
    ['B', -58],
    ['C', 62],
    ['D', 108],
  ])
    p.add('leg' + n, get('E', 'leg'), 'body', [x, 58], { k: 9 }).add(
      'foot' + n,
      get('E', 'foot'),
      'leg' + n,
      [0, 70],
      { k: 9 },
    );
  p.add('head', get('E', 'head'), 'body', [146, -70], { k: 5 }).add(
    'ear',
    get('E', 'ear'),
    'head',
    [14, -44],
    { k: 6 },
  );
  p.chain(
    'trunk',
    Array.from({ length: 9 }, (_, i) => get('E', 'trunk', i)),
    'head',
    [112, 22],
    30,
    { a: -0.3, curl: 0, k: 9 },
  );
  p.chain(
    'tail',
    [0, 1, 2, 3].map((i) => get('X', 'rope', i)),
    'body',
    [-156, -40],
    28,
    { a: 0.35, swing: 14, drag: 1.4, limit: 0.7 },
  );
  p.rod('body', [-40, 60], 460, -0.05).rod('body', [60, 60], 460, 0.06).rod('head', [40, 40], 520, 0.12);
  return p;
}
const X = {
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
  /* the cat, before and after */
  catbody: () =>
    piece([-120, -70, 118, 56], (H) => {
      const P = smooth([
        [-108, -16],
        [-96, -50],
        [-40, -60],
        [30, -56],
        [88, -58],
        [108, -30],
        [100, 16],
        [50, 30],
        [-30, 36],
        [-92, 32],
        [-110, 10],
      ]);
      H.cut(P, '#f0a03a', 4);
      for (const x of [-78, -46, -14, 18, 50])
        H.cut(
          smooth([
            [x - 9, -56],
            [x + 7, -57],
            [x + 12, -20],
            [x + 2, 14],
            [x - 5, -20],
          ]),
          K,
          2,
        ).row(
          smooth(
            [
              [x + 1, -46],
              [x + 4, -20],
              [x + 2, 2],
            ],
            false,
          ),
          8,
          'dot',
          1.9,
        );
      H.row(inset(P, 8), 10, 'dot', 2, true);
      H.ribbon(
        smooth(
          [
            [72, -58],
            [82, -20],
            [70, 24],
          ],
          false,
        ),
        13,
        red,
        { kind: 'diamond', step: 10, r: 2.8 },
      );
    }),
  cathead: () =>
    piece([-74, -96, 84, 66], (H) => {
      const P = smooth(
        [
          [-52, 6],
          [-54, -34],
          [-62, -84],
          [-26, -58],
          [16, -58],
          [50, -86],
          [48, -36],
          [52, 4],
          [30, 40],
          [0, 50],
          [-30, 40],
        ],
        true,
        6,
      );
      H.cut(P, '#f0a03a', 4);
      for (const k of [-1, 1]) {
        H.cut(
          smooth([
            [k * 50 - 3, -72],
            [k * 30 - 3, -54],
            [k * 46 - 3, -46],
          ]),
          rose,
          2,
        );
        const e = smooth([
          [k * 24 - 16 - 2, -14],
          [k * 24 - 2, -28],
          [k * 24 + 16 - 2, -14],
          [k * 24 - 2, -4],
        ]);
        H.dye(e, '#fff')
          .line(e, 3.4, true)
          .dye(circle(k * 24 + 1, -15, 5.4, 16, 9), K);
        for (const q of [-6, 4, 14])
          H.line(
            [
              [k * 22 - 2, 18 + q * 0.3],
              [k * 68 - 2, 10 + q],
            ],
            2,
          );
      }
      for (const x of [-14, -2, 10])
        H.cut(
          smooth([
            [x - 4, -54],
            [x + 4, -54],
            [x, -32],
          ]),
          K,
          1.6,
        );
      H.dye(
        smooth([
          [-10, 6],
          [6, 6],
          [-2, 15],
        ]),
        red,
      ).line(
        smooth(
          [
            [-22, 18],
            [-12, 26],
            [-2, 16],
            [8, 26],
            [18, 18],
          ],
          false,
        ),
        2.8,
      );
      H.row(
        smooth(
          [
            [-30, 30],
            [-2, 42],
            [26, 30],
          ],
          false,
        ),
        8,
        'dot',
        2,
      );
    }),
  catleg: () =>
    piece([-22, -16, 22, 62], (H) => {
      H.cut(
        smooth([
          [-15, -8],
          [0, -13],
          [15, -8],
          [13, 26],
          [9, 54],
          [-9, 54],
          [-13, 26],
        ]),
        '#f0a03a',
        3.4,
      ).ribbon(
        [
          [-13, 22],
          [13, 22],
        ],
        8,
        K,
        { step: 8, r: 1.8 },
      );
    }),
  catfoot: () =>
    piece([-20, -12, 32, 60], (H) => {
      H.cut(
        smooth([
          [-10, -6],
          [0, -10],
          [10, -6],
          [9, 28],
          [10, 38],
          [26, 42],
          [28, 52],
          [-11, 52],
          [-10, 30],
        ]),
        '#f0a03a',
        3.2,
      )
        .row(
          [
            [0, 0],
            [0, 32],
          ],
          8,
          'dot',
          1.7,
        )
        .line(
          [
            [14, 46],
            [14, 52],
          ],
          1.8,
        )
        .line(
          [
            [20, 46],
            [20, 52],
          ],
          1.8,
        );
    }),
  cattail: (i) =>
    piece([-14, -8, 14, 34], (H) => {
      const a = 9 - i * 0.6;
      H.cut(
        smooth([
          [-a, -4],
          [a, -4],
          [a - 0.5, 14],
          [a - 1, 30],
          [1 - a, 30],
          [0.5 - a, 14],
        ]),
        i % 2 ? K : '#f0a03a',
        3,
      ).row(
        [
          [0, 2],
          [0, 26],
        ],
        8,
        'dot',
        1.7,
      );
    }),
  hat: () =>
    piece([-60, -92, 60, 14], (H) => {
      const P = smooth([
        [-34, 0],
        [-36, -26],
        [-56, -42],
        [-44, -70],
        [-18, -72],
        [0, -86],
        [20, -72],
        [46, -70],
        [56, -42],
        [36, -26],
        [34, 0],
      ]);
      H.cut(P, '#fff4dc', 3.8);
      for (const x of [-18, 0, 18])
        H.line(
          [
            [x, -26],
            [x * 1.4, -52],
          ],
          2,
        );
      H.ribbon(
        [
          [-35, -8],
          [35, -8],
        ],
        14,
        blue,
        { kind: 'tooth', step: 10, r: 2.6 },
      );
    }),
  tray: () =>
    piece([-104, -96, 104, 22], (H) => {
      H.cut(
        smooth(
          [
            [-96, -4],
            [96, -4],
            [80, 12],
            [-80, 12],
          ],
          true,
          3,
        ),
        gold,
        3.6,
      ).row(
        [
          [-80, 4],
          [80, 4],
        ],
        11,
        'diamond',
        2.8,
      );
      const D = smooth([
        [-84, -8],
        [-66, -30],
        [-46, -8],
      ]);
      for (const [x, y] of [
        [-56, -20],
        [-24, -20],
        [8, -20],
        [40, -20],
        [-40, -46],
        [-8, -46],
        [24, -46],
        [-24, -72],
        [8, -72],
      ])
        H.cut(circle(x, y, 16, 24), (x + y) % 3 ? '#ffb02e' : rose, 3).field(
          circle(x, y, 16, 24),
          7,
          'dot',
          1.5,
          { edge: 4 },
        );
      for (const x of [66])
        H.cut(
          smooth([
            [x - 16, -8],
            [x - 14, -40],
            [x - 6, -56],
            [x + 8, -56],
            [x + 14, -40],
            [x + 16, -8],
          ]),
          blue,
          3,
        ).row(
          [
            [x, -14],
            [x, -46],
          ],
          9,
          'petal',
          2.4,
        );
    }),
  /* Fizz */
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
  tile: (ch) =>
    piece([-78, -78, 78, 78], (H) => {
      const gold_ = 'ER'.includes(ch);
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
  /* the errand */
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
  /* what comes out */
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
  man: () =>
    piece(
      [-130, -190, 130, 200],
      (H) => {
        H.dye(
          smooth([
            [-40, -110],
            [-34, -158],
            [0, -176],
            [34, -158],
            [40, -110],
            [26, -76],
            [60, -58],
            [112, -30],
            [126, 60],
            [126, 200],
            [-126, 200],
            [-126, 60],
            [-112, -30],
            [-60, -58],
            [-26, -76],
          ]),
          '#2a1006',
        );
      },
      { res: 0.3 },
    ),
};
export const thing = (name, i) => get('X', name, i ?? '');
export function single(name, i, o = {}) {
  const p = new Puppet({ d: 0.3, tilt: 0.0008, ...o });
  p.add('a', thing(name, i));
  return p;
}
export function cat({ scale = 1 } = {}) {
  const p = new Puppet({ scale });
  p.add('body', thing('catbody'));
  for (const [n, x] of [
    ['A', -84],
    ['B', -58],
    ['C', 50],
    ['D', 78],
  ])
    p.add('leg' + n, thing('catleg'), 'body', [x, 20], { k: 12 }).add(
      'foot' + n,
      thing('catfoot'),
      'leg' + n,
      [0, 46],
      { k: 12 },
    );
  p.add('head', thing('cathead'), 'body', [108, -58], { k: 6 }).add('hat', thing('hat'), 'head', [-4, -56], {
    k: 6,
  });
  p.chain(
    'tail',
    [0, 1, 2, 3, 4, 5, 6].map((i) => thing('cattail', i)),
    'body',
    [-102, -34],
    26,
    { a: 2.5, k: 6 },
  );
  p.add('tray', thing('tray'), 'body', [0, -74], { k: 6 });
  p.rod('body', [-40, 20], 460, -0.05).rod('body', [50, 20], 460, 0.05);
  return p;
}
export function penguin({ scale = 1 } = {}) {
  const p = new Puppet({ scale });
  p.add('body', thing('fizz'));
  p.add('fr', thing('flip'), 'body', [52, -86], { a: -0.6 })
    .add('fl', thing('flip'), 'body', [-54, -88], { a: 0.4 })
    .add('wr', thing('web'), 'body', [18, 12], { k: 14 })
    .add('wl', thing('web'), 'body', [-30, 12], { k: 14 });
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
  n.piece = thing('mhead');
  p.chain(
    'tail',
    Array.from({ length: 11 }, (_, i) => thing('mtail', i)),
    'torso',
    [-24, 8],
    34,
    { a: 1.9, k: 5 },
  );
  return p;
}
export function bird() {
  const p = new Puppet({ d: 0.5, tilt: 0 });
  p.add('a', thing('parrot'))
    .add('w', thing('wing'), 'a', [6, -10], { k: 30 })
    .add('v', thing('wing'), 'a', [2, -8], { k: 30 });
  return p;
}
export function peacock({ scale = 1, n = 17 } = {}) {
  const p = new Puppet({ scale, tilt: 0.0009 });
  p.add('body', thing('peacock'));
  for (let i = 0; i < n; i++)
    p.add('f' + i, thing('feather'), 'body', [-6, 12], { k: 3.4, dz: 0.03 + (i % 3) * 0.02 });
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

/* ------------------------------------------------ this side of the cloth ------------------------------------------------ */
// lit from the far side: a warm line round the edge, and the rest is dark
const RIM = (H, shapes, soft = 1) => {
  const c = H.c;
  for (const [w, a] of [
    [17, 0.07],
    [10, 0.11],
    [5.6, 0.22],
    [2.6, 0.55],
  ])
    for (const P of shapes) {
      H.trace(P);
      c.lineWidth = w;
      c.strokeStyle = `rgba(236,122,40,${a * soft})`;
      c.stroke();
    }
  for (const P of shapes) {
    H.trace(P);
    c.fillStyle = '#0b0302';
    c.fill();
  }
};
const wisp = (H, P, a = 0.3, w = 1.8) => H.line(smooth(P, false), w, false, `rgba(226,120,44,${a})`);
const shoulders = (k, y) => {
    const H = [
      [25, -22],
      [31, -8],
      [56, 6],
      [98, 20],
      [120, 44],
      [131, 90],
      [136, 190],
    ];
    return smooth(
      [...H.map(([a, b]) => [a * k, y + b]), ...H.map(([a, b]) => [-a * k, y + b]).reverse()],
      true,
      5,
    );
  },
  neck = (w, a, b) => [
    [-w, a],
    [w, a],
    [w * 1.15, b],
    [-w * 1.15, b],
  ];
const H_ = {
  plain: (H) => {
    RIM(H, [
      shoulders(1, 0),
      neck(25, -40, 10),
      circle(-38, -58, 7, 14, 11),
      circle(38, -58, 7, 14, 11),
      circle(0, -64, 37, 36, 45),
    ]);
    wisp(
      H,
      [
        [-24, -34],
        [0, -28],
        [24, -34],
      ],
      0.22,
    );
  },
  bun: (H) => {
    RIM(H, [shoulders(0.9, -2), neck(21, -40, 10), circle(0, -64, 36, 36, 43), circle(0, -50, 23, 26, 21)]);
    wisp(
      H,
      [
        [0, -106],
        [-1, -86],
        [0, -72],
      ],
      0.3,
    );
    const c = H.c;
    for (let i = 0; i < 17; i++) {
      const a = 0.1 + (i / 16) * 2.95;
      c.fillStyle = `rgba(255,206,128,${0.42 + (i % 3) * 0.1})`;
      c.beginPath();
      c.arc(Math.cos(a) * 27, -47 + Math.sin(a) * 24, 4.4, 0, TAU);
      c.fill();
    }
    wisp(
      H,
      [
        [-100, 60],
        [-30, 44],
        [40, 100],
        [60, 150],
      ],
      0.35,
      2.4,
    );
  },
  turban: (H) => {
    RIM(H, [
      shoulders(1.06, 2),
      neck(26, -40, 10),
      circle(-38, -52, 7, 14, 11),
      circle(38, -52, 7, 14, 11),
      circle(0, -58, 36, 36, 42),
      smooth([
        [-50, -76],
        [-44, -108],
        [0, -124],
        [46, -106],
        [50, -76],
        [0, -62],
      ]),
      smooth([
        [18, -74],
        [34, -62],
        [38, 6],
        [26, 30],
        [14, 4],
        [10, -60],
      ]),
    ]);
    for (const k of [0, 1, 2])
      wisp(
        H,
        [
          [-46, -80 - k * 11],
          [0, -72 - k * 13],
          [46, -82 - k * 11],
        ],
        0.34,
      );
  },
  child: (H) => {
    RIM(H, [
      shoulders(0.72, 20),
      neck(17, -20, 30),
      circle(-31, -30, 7, 14, 9),
      circle(31, -30, 7, 14, 9),
      circle(0, -36, 31, 32, 35),
      smooth([
        [-20, -62],
        [-6, -84],
        [4, -70],
        [16, -80],
        [20, -60],
      ]),
    ]);
  },
  braids: (H) => {
    RIM(H, [shoulders(0.72, 18), neck(17, -20, 30), circle(0, -36, 31, 32, 35)]);
    wisp(
      H,
      [
        [0, -70],
        [0, -30],
        [0, -8],
      ],
      0.3,
    );
    for (const k of [-1, 1]) {
      const S = Array.from({ length: 6 }, (_, i) =>
        circle(k * (24 + i * 2.4), -10 + i * 15, 9 - i * 0.5, 14, 9),
      );
      RIM(H, S, 0.9);
      H.dye(circle(k * 37, 72, 8, 12, 6), 'rgba(220,60,24,.8)');
    }
  },
};
export function crowd(w, put) {
  const kinds = Object.keys(H_),
    pcs = Object.fromEntries(
      kinds.map((k) => [
        k,
        put(once('crowd' + k, () => piece([-150, -150, 150, 170], H_[k], { front: true, res: 0.8 }))),
      ]),
    ),
    r = rng(11),
    L = [],
    s = w.phone ? 0.56 : 0.74;
  let x = -w.hx - 0.3,
    last = '';
  while (x < w.hx + 0.5) {
    let k = kinds[Math.floor(r() * kinds.length)];
    if (k === last) k = kinds[(kinds.indexOf(k) + 2) % kinds.length];
    last = k;
    L.push({
      x,
      k,
      y: -4.36 - r() * 0.3,
      s: s * (0.9 + r() * 0.26),
      ph: r() * TAU,
      sp: 0.4 + r() * 0.5,
      j: 0,
      v: 0,
      a: 0,
      soft: 0.012 + r() * 0.022,
    });
    x += (1.5 + r() * 1.0) * s * 1.1;
  }
  const body =
      !w.phone &&
      put(
        once('drummer', () =>
          piece(
            [-230, -190, 230, 200],
            (H) => {
              RIM(
                H,
                [
                  smooth([
                    [-206, 96],
                    [-196, 58],
                    [-120, 44],
                    [0, 38],
                    [120, 44],
                    [196, 58],
                    [206, 96],
                    [196, 134],
                    [120, 150],
                    [0, 156],
                    [-120, 150],
                    [-196, 134],
                  ]),
                ],
                1.2,
              );
              for (let i = 0; i < 15; i++) {
                const a = -188 + i * 25;
                H.line(
                  [
                    [a, 62],
                    [a + 12, 136],
                    [a + 25, 62],
                  ],
                  2.4,
                  false,
                  'rgba(232,130,50,.4)',
                );
              }
              RIM(
                H,
                [
                  shoulders(0.92, -34),
                  neck(25, -90, -30),
                  circle(-38, -100, 7, 14, 11),
                  circle(38, -100, 7, 14, 11),
                  circle(0, -108, 37, 36, 44),
                  smooth([
                    [-50, -124],
                    [-46, -158],
                    [0, -174],
                    [48, -156],
                    [50, -124],
                    [0, -110],
                  ]),
                ],
                1.2,
              );
              for (const k of [0, 1, 2])
                wisp(
                  H,
                  [
                    [-46, -128 - k * 11],
                    [0, -120 - k * 14],
                    [46, -130 - k * 11],
                  ],
                  0.4,
                );
            },
            { front: true },
          ),
        ),
      ),
    arm =
      !w.phone &&
      put(
        once('drumarm', () =>
          piece(
            [-46, -30, 46, 150],
            (H) =>
              RIM(
                H,
                [
                  smooth([
                    [-24, -10],
                    [0, -22],
                    [24, -10],
                    [22, 40],
                    [15, 84],
                    [24, 112],
                    [16, 134],
                    [-14, 134],
                    [-24, 112],
                    [-15, 84],
                    [-22, 40],
                  ]),
                ],
                1.3,
              ),
            { front: true },
          ),
        ),
      );
  return {
    list: L,
    step(w, dt) {
      const q = w.quake;
      for (const h of L) {
        if (q > 0.9 && h.v === 0 && h.j === 0) h.v = 1.2 + 1.8 * ((h.ph * 7) % 1);
        h.v -= 9 * dt;
        h.j += h.v * dt;
        if (h.j <= 0) {
          h.j = 0;
          h.v = 0;
        }
        h.a +=
          (Math.sin(w.t * h.sp + h.ph) * 0.045 + clamp((w.lamp.x - h.x) * 0.012, -0.07, 0.07) - h.a) *
          Math.min(1, dt * 2);
      }
    },
    draw(g, w) {
      const glow = clamp(1.05 - w.lamp.out * 0.92 + w.flash * 0.8, 0.06, 2),
        one = [glow, glow, glow];
      if (body) {
        const X = w.side ? -w.hx + 1.45 : w.hx - 1.45,
          hit = w.hits,
          s = 0.0064,
          y = -4.12,
          m = (a, x, y, k = 1) => [
            Math.cos(a) * s * k,
            -Math.sin(a) * s * k,
            -Math.sin(a) * s,
            -Math.cos(a) * s,
            x,
            y,
          ];
        g.draw(body, m(Math.sin(w.t * 1.1) * 0.03, X, y), [0, 0, 0], 1, one, 0.016);
        for (const [i, k] of [
          [0, -1],
          [1, 1],
        ])
          g.draw(arm, m(k * (-0.62 - hit[i] * 0.34), X + k * 0.56, y + 0.02, 1), [0, 0, 0], 1, one, 0.02);
      }
      for (const h of L) {
        if (body && Math.abs(h.x - (w.side ? -w.hx + 1.45 : w.hx - 1.45)) < 1.0) continue;
        const near = clamp(1.25 - Math.abs(h.x - w.lamp.x) * 0.09, 0.35, 1.2) * glow,
          c = (Math.cos(h.a) * h.s) / 100,
          n = (Math.sin(h.a) * h.s) / 100;
        g.draw(pcs[h.k], [c, -n, -n, -c, h.x, h.y + h.j], [0, 0, 0], 1, [near, near, near], h.soft * 1.4);
      }
    },
  };
}
export function moths(w, put) {
  const p = put(thing('moth')),
    r = rng(21);
  return Array.from({ length: 3 }, (_, i) => ({
    a: r() * TAU,
    b: r() * TAU,
    s: 0.7 + r() * 0.9,
    x: 0,
    y: 0,
    d: 3,
    step(w, dt) {
      const k = this.s * (1 + w.flash);
      this.a += dt * k * 1.7;
      this.b += dt * k * 1.13;
      const R = 0.55 + 0.5 * Math.sin(this.b * 1.7) + i * 0.3;
      this.x = w.lamp.x + Math.cos(this.a) * R * 1.5;
      this.y = w.lamp.y + 0.3 + Math.sin(this.a * 1.31 + i) * R;
      this.d = w.lamp.D * (0.42 + 0.3 * Math.sin(this.b + i * 2));
    },
    draw(g) {
      const f = 0.35 + 0.65 * Math.abs(Math.sin(w.t * (17 + i * 3))),
        s = 0.0032,
        t = Math.sin(this.a * 2) * 0.8,
        c = Math.cos(t) * s,
        n = Math.sin(t) * s;
      if (w.lamp.out > 0.6) return;
      for (const k of [-1, 1]) g.draw(p, [c * f * k, n * f * k, n, -c, this.x, this.y], [this.d, 0, 0], 0.8);
    },
  }));
}
