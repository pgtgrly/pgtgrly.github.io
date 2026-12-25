// The firing plan. Shells go up from the barges, letters are aimed star by star, and each line of the programme is its own sequence.
import { GLYPH } from './kit/strokes.js';
import { rng, clamp, mix, smooth, TAU } from './kit/shape.js';
import { PLACE } from './city.js';
import './land.js';
import { NL } from './sky.js';
import { SHELL, SALT, pick } from './stars.js';
import words, { game, before, after, tiles as LETTERS } from './words.js';
// the same letters in other orders, the right one last. No letters: one empty order, and the bomb goes off alone
const mixes = (n) => {
    const a = LETTERS.slice(0, n),
      by = (f) => a.map((_, i) => a[f(i)]);
    return n < 3
      ? [a]
      : [
          by((i) => (i + n - 1) % n),
          by((i) => n - 1 - ((i + 1) % n)),
          by((i) => i ^ 1 ^ (n % 2 && i === n - 1 ? 1 : 0)),
          a,
        ];
  },
  spelt = (w) => w.map((t) => t.letter).join('');
const STUDIO = (words.studio?.name || '').toUpperCase().replace(/[^A-Z]/g, '');

const len = (s) => {
  let l = 0;
  for (let i = 1; i < s.length; i++) l += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  return l;
};
// n points spread evenly along some strokes
function along(strokes, gap) {
  const out = [];
  for (const s of strokes) {
    const L = len(s),
      n = Math.max(1, Math.round(L / gap));
    let j = 1,
      d0 = 0;
    for (let i = 0; i <= n; i++) {
      const d = (L * i) / n;
      for (;;) {
        const l = Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]);
        if (d0 + l >= d - 1e-6 || j === s.length - 1) {
          const t = l ? clamp((d - d0) / l) : 0;
          out.push([mix(s[j - 1][0], s[j][0], t), mix(s[j - 1][1], s[j][1], t)]);
          break;
        }
        d0 += l;
        j++;
      }
    }
  }
  return out;
}
const ring = (x, y, r, a = 0, b = TAU, n = 40, ry = r) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos(a + ((b - a) * i) / n),
    y + ry * Math.sin(a + ((b - a) * i) / n),
  ]);
const OTHER = {
  '?': [
    0.42,
    [
      [...ring(0.21, 0.77, 0.21, 2.9, -1.05, 12, 0.23), [0.2, 0.42], [0.2, 0.3]],
      [
        [0.2, 0.02],
        [0.21, 0.03],
      ],
    ],
  ],
  ',': [
    0.06,
    [
      [
        [0.05, 0.05],
        [0, -0.13],
      ],
    ],
  ],
  '#': [
    0.6,
    [
      [
        [0.1, 0.1],
        [0.26, 0.9],
      ],
      [
        [0.36, 0.1],
        [0.52, 0.9],
      ],
      [
        [0, 0.34],
        [0.58, 0.34],
      ],
      [
        [0.03, 0.66],
        [0.6, 0.66],
      ],
    ],
  ],
  '*': [
    0.6,
    [0, 1, 2].map((i) => {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      return [
        [0.3 - 0.3 * Math.cos(a), 0.5 - 0.3 * Math.sin(a)],
        [0.3 + 0.3 * Math.cos(a), 0.5 + 0.3 * Math.sin(a)],
      ];
    }),
  ],
};
// small letters, for a sign that keeps the studio's own spelling
const X = 0.66,
  o = (x = 0.32) => ring(x, 0.33, 0.32, 0, TAU, 26, 0.33),
  c = (a, b, x = 0.32) => ring(x, 0.33, 0.32, a, b, 20, 0.33),
  hook = (x, w, h = X) => [
    [x, 0],
    [x, h - w / 2],
    ...ring(x + w / 2, h - w / 2, w / 2, Math.PI, 0, 12),
    [x + w, 0],
  ];
const SMALL = {
  a: [
    0.64,
    [
      o(),
      [
        [0.64, X],
        [0.64, 0],
      ],
    ],
  ],
  b: [
    0.64,
    [
      [
        [0, 1],
        [0, 0],
      ],
      o(),
    ],
  ],
  c: [0.6, [c(0.75, TAU - 0.75)]],
  d: [
    0.64,
    [
      o(),
      [
        [0.64, 1],
        [0.64, 0],
      ],
    ],
  ],
  e: [0.64, [[[0.02, 0.35], [0.63, 0.35], ...c(0.1, TAU - 0.7)]]],
  f: [
    0.4,
    [
      [
        [0.4, 1],
        [0.3, 1],
        [0.16, 0.86],
        [0.16, 0],
      ],
      [
        [0, X],
        [0.36, X],
      ],
    ],
  ],
  g: [0.64, [o(), [[0.64, X], [0.64, -0.08], ...ring(0.32, -0.04, 0.32, 0, -2.5, 14, 0.26)]]],
  h: [
    0.56,
    [
      [
        [0, 1],
        [0, 0],
      ],
      hook(0, 0.56),
    ],
  ],
  i: [
    0.03,
    [
      [
        [0, X],
        [0, 0],
      ],
      [
        [0, 0.9],
        [0.01, 0.91],
      ],
    ],
  ],
  j: [
    0.2,
    [
      [
        [0.2, X],
        [0.2, -0.1],
        [0.06, -0.28],
        [0, -0.28],
      ],
      [
        [0.2, 0.9],
        [0.21, 0.91],
      ],
    ],
  ],
  k: [
    0.5,
    [
      [
        [0, 1],
        [0, 0],
      ],
      [
        [0.46, X],
        [0, 0.24],
      ],
      [
        [0.16, 0.38],
        [0.5, 0],
      ],
    ],
  ],
  l: [
    0.03,
    [
      [
        [0, 1],
        [0, 0],
      ],
    ],
  ],
  m: [
    0.96,
    [
      [
        [0, X],
        [0, 0],
      ],
      hook(0, 0.48),
      hook(0.48, 0.48),
    ],
  ],
  n: [
    0.56,
    [
      [
        [0, X],
        [0, 0],
      ],
      hook(0, 0.56),
    ],
  ],
  o: [0.64, [o()]],
  p: [
    0.64,
    [
      [
        [0, X],
        [0, -0.3],
      ],
      o(),
    ],
  ],
  q: [
    0.64,
    [
      [
        [0.64, X],
        [0.64, -0.3],
      ],
      o(),
    ],
  ],
  r: [
    0.36,
    [
      [
        [0, X],
        [0, 0],
      ],
      [
        [0, 0.42],
        [0.14, 0.62],
        [0.36, X],
      ],
    ],
  ],
  s: [
    0.46,
    [
      [
        ...ring(0.23, 0.49, 0.2, 0.5, Math.PI * 1.5, 12, 0.165),
        ...ring(0.23, 0.165, 0.23, Math.PI / 2, -2.6, 12, 0.165),
      ],
    ],
  ],
  t: [
    0.36,
    [
      [
        [0.14, 0.92],
        [0.14, 0.12],
        [0.22, 0],
        [0.36, 0],
      ],
      [
        [0, X],
        [0.34, X],
      ],
    ],
  ],
  u: [
    0.56,
    [
      [[0, X], [0, 0.28], ...ring(0.28, 0.28, 0.28, Math.PI, TAU, 14), [0.56, X]],
      [
        [0.56, 0.3],
        [0.56, 0],
      ],
    ],
  ],
  v: [
    0.56,
    [
      [
        [0, X],
        [0.28, 0],
        [0.56, X],
      ],
    ],
  ],
  w: [
    0.88,
    [
      [
        [0, X],
        [0.22, 0],
        [0.44, 0.56],
        [0.66, 0],
        [0.88, X],
      ],
    ],
  ],
  x: [
    0.52,
    [
      [
        [0, X],
        [0.52, 0],
      ],
      [
        [0.52, X],
        [0, 0],
      ],
    ],
  ],
  y: [
    0.56,
    [
      [
        [0, X],
        [0.28, 0],
      ],
      [
        [0.56, X],
        [0.16, -0.3],
      ],
    ],
  ],
  z: [
    0.5,
    [
      [
        [0, X],
        [0.5, X],
        [0, 0],
        [0.5, 0],
      ],
    ],
  ],
};
export const letter = (c) => GLYPH[c] || OTHER[c],
  wide = (s, gap = 0.28, sx = 1) =>
    [...s].reduce((a, c) => a + (c === ' ' ? 0.06 : (letter(c) || GLYPH[' '])[0]) * sx + gap, -gap);

export class Show {
  // a place on tonight's stage: the plane the camera is looking at. x across, y up, z further away
  P(x, y, z = 0) {
    const { o, r, u, n } = this.stage;
    return [0, 1, 2].map((i) => o[i] + r[i] * x + u[i] * y + n[i] * z);
  }
  constructor(sky, bang, { mult = 1, still = false } = {}) {
    this.sky = sky;
    this.bang = bang;
    this.mult = mult;
    this.still = still;
    this.live = [];
    this.todo = [];
    this.now = 0;
    this.r = rng(4711);
    this.seed = 1;
    this.cue = -1;
    this.turn = 0;
    this.word = { s: '', at: -9 };
    this.puffs = [];
    this.lamps = [];
    this.big = -9;
    this.stage = { o: [0, 0, 330], r: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
    this.half = 200;
    this.top = 200;
    this.rows();
    this.power = 1;
    this.dark = 0;
  }
  /* pictures made of points */
  rows() {
    const r = rng(9),
      put = (row, pts) => {
        this.sky.points(row, pts);
        return { row, n: pts.length };
      };
    this.row = {};
    let k = 0;
    for (const c of [...Object.keys(GLYPH), ...Object.keys(OTHER)]) {
      if (c === ' ') continue;
      const [w, st] = letter(c);
      this.row[c] = put(
        k++,
        st.flatMap((s) =>
          along([s], 0.0155).flatMap(([x, y], i, p) => {
            const a = p[Math.max(0, i - 1)],
              b = p[Math.min(p.length - 1, i + 1)],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            return [0.013, -0.013].map((o) => [
              x - w / 2 - ((b[1] - a[1]) / l) * o,
              y - 0.5 + ((b[0] - a[0]) / l) * o,
              0,
              r(),
            ]);
          }),
        ),
      );
    }
    // the studio's mark, 64 units across: ivory ring, orange disc, and on it a bomb outlined in cold white stars round a dark inside.
    // The last number picks the salt: 1 orange, 2 the shine on the bomb, 3 its rim, 4 crack, fuse and spark, 5 the ring
    const M = [],
      m = (x, y, c) => M.push([(x - 32) / 64, (32 - y) / 64, c, r()]),
      sx = 47,
      sy = 15.5,
      bx = 28.5,
      by = 36,
      B = 16.5,
      arms = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin((i * Math.PI) / 3), -Math.cos((i * Math.PI) / 3)]),
      cap = [
        [34.2, 23.4],
        [32, 21.2],
        [35.6, 15.2],
        [44.4, 20.6],
        [40.6, 26.6],
        [38.4, 25.9],
      ],
      body = (x, y) => B - Math.hypot(x - bx, y - by);
    const neck = (x, y) => {
        let q = 9;
        for (let i = 0; i < cap.length; i++) {
          const [ax, ay] = cap[i],
            [cx, cy] = cap[(i + 1) % cap.length];
          q = Math.min(q, ((cx - ax) * (y - ay) - (cy - ay) * (x - ax)) / Math.hypot(cx - ax, cy - ay));
        }
        return q;
      },
      spark = (x, y) => {
        let q = 99;
        for (const [ax, ay] of arms) {
          const t = clamp((x - sx) * ax + (y - sy) * ay, 0, 8.4);
          q = Math.min(q, Math.hypot(x - sx - ax * t, y - sy - ay * t));
        }
        return q;
      };
    for (const R of [31.2, 30.1, 29])
      for (let i = 0, n = Math.round(R * 6.6); i < n; i++)
        m(
          32 + R * Math.cos(((i + ((R * 7) % 1)) / n) * TAU),
          32 + R * Math.sin(((i + ((R * 7) % 1)) / n) * TAU),
          5,
        );
    for (let i = 0; i < 2300; i++) {
      const R = 25.6 * Math.sqrt((i + 0.5) / 2300),
        a = i * 2.39996,
        x = 32 + R * Math.cos(a),
        y = 32 + R * Math.sin(a);
      if (body(x, y) < -1.7 && neck(x, y) < -1.7 && spark(x, y) > 3.1) m(x, y, 1);
    }
    for (const R of [B, B - 0.8])
      for (const [x, y] of along([ring(bx, by, R, 0, TAU, 90)], 0.36)) if (spark(x, y) > 1.8) m(x, y, 3);
    for (const q of [1, 0.88])
      for (const [x, y] of along(
        [[...cap, cap[0]].map(([x, y]) => [38 + (x - 38) * q, 20.8 + (y - 20.8) * q])],
        0.36,
      ))
        if (body(x, y) < -0.3 && spark(x, y) > 1.5) m(x, y, 3);
    const Z = [
      [40.3, 26.6],
      [38.5, 30.2],
      [34.8, 30.1],
      [32.4, 33.8],
      [35.2, 30.9],
      [39.2, 31.7],
      [42.4, 28.1],
    ].map(([x, y]) => [41.4 + (x - 41.4) * 1.3, 27.4 + (y - 27.4) * 1.3]);
    for (const [x, y] of along([Z], 0.36)) m(x, y, 4);
    for (const [ax, ay] of arms)
      for (const o of [-0.7, 0.7])
        for (let j = 2; j < 21; j++) m(sx + ax * j * 0.42 - ay * o, sy + ay * j * 0.42 + ax * o, 6);
    for (const [x, y] of along(
      [
        [
          [39.9, 18.2],
          [41.2, 16],
          [43, 15.6],
        ],
      ],
      0.4,
    ))
      m(x, y, 6);
    for (const [x, y] of along(
      [
        [
          [17.2, 32.4],
          [18.4, 29.4],
          [20.4, 27.2],
          [23, 25.8],
        ],
      ],
      0.6,
    ))
      for (const o of [-0.45, 0.45]) m(x + o * 0.7, y + o * 0.7, 2);
    this.row.mark = put(k, M.slice(0, 3072));
    k += 3;
    this.bomb = M.slice(0, 3072);
    const box = (a, q) => [
      ...ring(a - q, a - q, q, 0, TAU / 4, 6),
      ...ring(q - a, a - q, q, TAU / 4, TAU / 2, 6),
      ...ring(q - a, q - a, q, TAU / 2, TAU * 0.75, 6),
      ...ring(a - q, q - a, q, TAU * 0.75, TAU, 6),
      [a, a - q],
    ];
    this.row.tile = put(
      k++,
      along([box(0.5, 0.16), box(0.455, 0.13)], 0.034).map(([x, y]) => [x, y, 0, r()]),
    );
    // Fizz, a penguin
    const F = [];
    for (const [st, c] of [
      [[ring(0, 0.02, 0.36, 0, TAU, 50, 0.47)], 1],
      [[ring(0, -0.1, 0.235, -0.62, Math.PI + 0.62, 30, 0.3)], 0],
      [[ring(-0.115, 0.2, 0.055, 0, TAU, 9), ring(0.115, 0.2, 0.055, 0, TAU, 9)], 0],
      [
        [
          [
            [-0.35, 0.1],
            [-0.53, -0.12],
            [-0.46, -0.19],
            [-0.34, -0.1],
          ],
          [
            [0.35, 0.1],
            [0.53, -0.12],
            [0.46, -0.19],
            [0.34, -0.1],
          ],
        ],
        1,
      ],
    ])
      for (const [x, y] of along(st, 0.032)) F.push([x, y, c, r()]);
    this.row.fizz = put(k++, F);
    this.beak = put(
      k++,
      along(
        [
          [
            [-0.09, 0.1],
            [0, 0.01],
            [0.09, 0.1],
            [-0.09, 0.1],
          ],
          [
            [-0.24, -0.47],
            [-0.07, -0.47],
          ],
          [
            [0.24, -0.47],
            [0.07, -0.47],
          ],
        ],
        0.028,
      ).map(([x, y]) => [x, y, 0, r()]),
    );
    const H = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU;
      H.push([
        0.031 * 16 * Math.sin(a) ** 3,
        0.031 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.06,
      ]);
    }
    this.row.heart = put(
      k++,
      along([H], 0.03).map(([x, y]) => [x, y, 0, r()]),
    );
    this.free = k;
  }
  // the name, in lances tied to a frame between two masts
  frame(lines, w) {
    const pts = [],
      r = rng(31),
      sx = w.sx,
      gap = w.gap;
    let y = w.top;
    const all = [];
    lines.forEach((s, li) => {
      const h = w.heights[li];
      y -= h;
      let x = (-wide(s, gap, sx) * h) / 2;
      for (const c of s) {
        const [cw, st] = c === ' ' ? [0.06, []] : letter(c) || GLYPH[' '];
        for (const q of st) {
          const p = q.map((a) => [x + a[0] * h * sx, y + a[1] * h]);
          all.push(p);
        }
        x += (cw * sx + gap) * h;
      }
      y -= w.lead;
    });
    const W = w.half,
      total = all.reduce((a, s) => a + len(s), 0),
      rows = w.rows,
      gapm = Math.max(w.step, (total * rows) / 3900);
    for (const s of all) {
      const p = along([s], gapm);
      p.forEach((a, i) => {
        const b = p[Math.min(p.length - 1, i + 1)],
          c = p[Math.max(0, i - 1)],
          dx = b[0] - c[0],
          dy = b[1] - c[1],
          l = Math.hypot(dx, dy) || 1;
        for (let k = 0; k < rows; k++) {
          const o = (k - (rows - 1) / 2) * w.fat;
          pts.push([
            a[0] - (dy / l) * o,
            a[1] + (dx / l) * o,
            0,
            clamp((a[0] / W + 1) / 2 + (r() - 0.5) * 0.1),
          ]);
        }
      });
    }
    const n = Math.min(4096, pts.length);
    this.sky.points(this.free, pts.slice(0, n));
    this.name = { row: this.free, n, y0: y + w.lead, half: W, top: w.top, at: [w.x, 0, w.z] };
  }
  // the studio's sign, in lances: its bomb in a ring, and under it the studio's own name. b says how big and where, in metres
  sign(b) {
    const r = rng(77),
      txt = [],
      G = (c) => SMALL[c] || letter(c) || GLYPH[' '],
      gap = 0.26,
      wd = (s) => [...s].reduce((a, c) => a + (c === ' ' ? 0.2 : G(c)[0]) + gap, -gap);
    const hs = b.lines.map((l) => Math.min(b.max, b.w / wd(l))),
      all = hs.reduce((p, h, i) => p + h * (i ? 1.42 : 1), 0) + hs.at(-1) * 0.12;
    let y = b.foot + all;
    b.h = hs[0];
    b.y = y + b.gap + b.R;
    b.text = [b.foot - hs.at(-1) * 0.32, y + b.gap * 0.45];
    b.lines.forEach((line, i) => {
      const h = hs[i];
      y -= i ? h * 1.42 : h;
      let x = (-wd(line) * h) / 2;
      for (const c of line) {
        const [cw, st] = c === ' ' ? [0.2, []] : G(c);
        for (const [px, py] of along(st, 0.048))
          txt.push([x + px * h, y + py * h, 0, clamp((x + px * h) / b.w + 0.5 + (r() - 0.5) * 0.1)]);
        x += (cw + gap) * h;
      }
    });
    const pts = this.bomb.map(([x, y, c]) => [
      x * b.R * 2,
      b.y + y * b.R * 2,
      c,
      clamp(0.5 + x * 0.8 + (r() - 0.5) * 0.1),
    ]);
    this.sky.points(this.free + 4, pts);
    this.sky.points(this.free + 7, txt.slice(0, 2048));
    this.board = {
      ...b,
      row: this.free + 4,
      n: pts.length,
      row2: this.free + 7,
      n2: Math.min(2048, txt.length),
      low: b.text[0],
      lit: this.board?.lit,
    };
  }
  // black boards behind the sign, so nothing shines through it: [place, half width along the sign, height, round or square]
  backs(up = 1) {
    const b = this.board,
      S = PLACE.sign,
      y = (46 * Math.PI) / 180,
      W = b.w / 2 + b.h * 0.7;
    return [
      { at: [S[0], b.text[0], S[1]], w: W * 2, h: b.text[1] - b.text[0], yaw: y },
      { at: [S[0], b.y, S[1]], w: b.R * 2.06, round: true, yaw: y },
      { at: [S[0], -0.3, S[1]], w: W * 2.3, h: 1.6, d: 9, yaw: y, deck: true },
    ].map((o) =>
      o.deck
        ? o
        : {
            ...o,
            at: [o.at[0], o.round ? o.at[1] * up - b.R * 1.1 * (1 - up) : o.at[1] * up, o.at[2]],
            h: o.h && Math.max(0.01, o.h * up),
            w: o.round ? Math.max(0.01, o.w * up) : o.w,
          },
    );
  }
  add(o) {
    const u = new Float32Array(40),
      S = ++this.seed;
    const {
      at = this.P(0, 0),
      v = [0, 0, 0],
      c0 = SALT.none,
      c1 = c0,
      kind = 0,
      stuff = 0,
      life = 2,
      drag = 2,
      speed = 0,
      g = 9,
      shut = 0.5,
      n = 100,
      segs = 8,
      wide: wd = 1.5,
      X = [0, 0, 0, 0],
      gain = 1,
      T = 2600,
      dark = 0,
      sink = 0,
      hold = 0,
      ax = this.stage.r,
      up = this.stage.u,
    } = o;
    const N = Math.max(1, Math.round(n));
    u.set([
      ...at,
      0,
      ...v,
      life,
      ...c0,
      kind,
      ...c1,
      stuff,
      drag,
      speed,
      g,
      shut,
      N,
      segs,
      S,
      wd * (kind === 7 ? 1 : this.sky.px || 1),
      ...X,
      gain,
      T,
      dark,
      sink,
      ...ax,
      kind === 5 ? clamp(X[1] / 45, 0.15, 1) : 1,
      ...up,
      0,
    ]);
    const s = {
      u,
      n: N,
      segs,
      t0: this.now,
      end: this.now + (o.end ?? life * 1.16 + shut * 3.4 + hold),
      tag: o.tag,
      thin: kind === 8 || kind === 6 || kind === 9 || kind === 4,
    };
    if (o.lamp) s.lamp = this.lamp({ tag: o.tag, ...o.lamp });
    this.live.push(s);
    return s;
  }
  // smoke: where, how many, how wide a cloud of it, how big each puff is and how thick
  smoke(at, n, spread, size, { d = 0.5, life = 11, v = [0, 1, 0], late = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = this.r() * TAU,
        y = this.r() * 2 - 1,
        q = Math.sqrt(1 - y * y),
        k = spread * (0.35 + 0.65 * this.r()),
        e = [Math.cos(a) * q, y, Math.sin(a) * q];
      this.puffs.push({
        p: at.map((c, j) => c + e[j] * k),
        v: v.map((c, j) => c + e[j] * size * 0.1),
        s: size * (0.45 + 0.3 * this.r()),
        g: size * (0.7 + 0.5 * this.r()),
        t0: this.now + this.r() * late,
        life: life * (0.7 + 0.6 * this.r()),
        id: this.r(),
        d: d * (0.6 + 0.8 * this.r()),
      });
    }
    if (this.puffs.length > 190) this.puffs.splice(0, this.puffs.length - 190);
  }
  later(d, f, always) {
    const id = this.cue;
    this.todo.push({
      t: this.now + d,
      f: () => {
        if (always || id === this.cue) f();
      },
    });
  }
  every(first, gap, f) {
    let n = 0;
    const go = () => {
      f(n++);
      this.later(typeof gap === 'function' ? gap(n) : gap, go);
    };
    this.later(first, go);
  }
  flash(at, size = 9, gain = 5, life = 0.07, c = [1, 0.84, 0.62]) {
    this.add({ kind: 11, at, c0: c, speed: size, gain, life, segs: 1, n: 1, end: life * 3.2 });
  }
  sound(p, f, ...a) {
    if (this.still) return;
    const d = p.map((v, i) => v - this.sky.eye[i]),
      L = Math.hypot(...d),
      A = this.sky.axes;
    this.bang[f](L, (d[0] * A[0] + d[2] * A[2]) / L, ...a);
  }
  // which tube it leaves from: the nearest barge, or one right beside you when you stand among them
  from(p) {
    const s = this.stage;
    if (s.launch) return s.launch(p, this.r);
    const T = PLACE.tubes;
    let best = null,
      q = 1e9;
    for (let i = 0; i < 14; i++) {
      const t = T[(this.r() * T.length) | 0],
        e = Math.abs(t[0] - p[0]) + 60 * this.r();
      if (e < q) {
        q = e;
        best = t;
      }
    }
    return best.slice(0, 3);
  }
  climb(to, T, { from, tail = this.cue === 0 ? 0.5 : 1 } = {}) {
    const a = from || this.from(to),
      near = Math.hypot(...a.map((v, i) => v - this.sky.eye[i])) < 70;
    this.flash([a[0], a[1] + 0.6, a[2]], near ? 1.6 : 5, near ? 2 : 3.5, 0.07);
    this.add({
      kind: 4,
      stuff: 1,
      at: a,
      X: [...to, T],
      life: 0.95,
      drag: 1.4,
      g: 6,
      shut: 0.16,
      n: 190 * this.mult * tail,
      segs: 2,
      gain: 0.46,
      T: 2500,
      end: T + 1.7,
      wide: 1.1,
      lamp: near
        ? {
            p: [a[0], a[1] + 2.4, a[2]],
            v: [0, 0, 0],
            fall: -5,
            c0: [1, 0.66, 0.32],
            c1: [1, 0.42, 0.12],
            I: 11,
            life: 2.4,
            rise: 0.16,
            R: 6,
          }
        : null,
    });
    this.smoke([a[0], a[1] + (near ? 0.5 : 2), a[2]], near ? 3 : 2, near ? 0.5 : 2, near ? 2.2 : 7, {
      d: 0.4,
      life: near ? 7 : 9,
      v: [0.6, near ? 1.4 : 2.4, 0],
    });
    if (near)
      this.gerb(a[0], a[1], a[2], {
        spread: 0.3,
        speed: 16,
        life: 0.5,
        n: 380 / this.drip,
        secs: 0.22,
        gain: 0.5,
        T: 3000,
      });
    this.sound(a, 'lift');
  }
  // send one up and break it at a place in the sky. Two breaks close together share one flash, so the sky never flickers
  fire(kind, x, y, o = {}) {
    const at = o.at || this.P(x, y, o.z ?? 0),
      T = o.rise ?? 1.15,
      S = SHELL[kind],
      k = o.size ?? 1;
    if (T > 0) this.climb(at, T, { from: o.from && [...o.from] });
    const go = () => {
      const c = o.c0 ?? pick(this.r, [SALT.red, SALT.green, SALT.blue, SALT.gold, SALT.violet, SALT.pink]),
        c1 = o.c1 ?? c,
        R = S.r * k,
        soft = this.now - this.big < 0.55,
        ember = S.stuff === 1,
        life = S.life * (o.life ?? 1) * Math.sqrt(k);
      if (!soft) this.big = this.now;
      const warm = [1, 0.58, 0.2];
      const sh = this.add({
        ...S,
        tag: kind === 'giant' ? 'giant' : undefined,
        at,
        v: [this.r() * 4 - 2, 3, 0],
        c0: c,
        c1,
        n: S.n * (S.kind === 2 ? 1 : this.mult) * Math.min(1.5, Math.sqrt(k)),
        speed: R * S.drag,
        life,
        X: S.kind === 1 ? [this.r() - 0.5, 0.6 + this.r(), 0.5 + this.r(), 0] : S.X,
        gain: S.gain * (o.gain ?? 1),
        T: S.T,
        lamp: {
          p: o.shine || at,
          c0: ember ? warm : S.stuff === 2 ? warm : c,
          c1: ember ? [1, 0.42, 0.1] : c1,
          I: (o.I ?? 9 * Math.min(2.2, k * k)) * (o.gain ?? 1),
          life,
          rise: soft ? 0.3 : 0.12,
          R: o.R ?? 34 + 18 * k,
          fall: ember ? 7 : 3,
        },
      });
      this.flash(at, 13 * k, (soft ? 1.2 : 4) * (o.gain ?? 1), 0.08);
      this.smoke(at, Math.round(4 + 3 * Math.min(k, 2)), R * 0.8, R * 0.75, {
        d: 0.26,
        late: 0.5,
        v: [0.8, -0.6, 0],
      });
      if (o.crackle || (kind === 'chrysanthemum' && this.r() < 0.4)) this.crackle(at, R, S.life * 0.55);
      if (o.heart)
        this.add({
          ...SHELL.peony,
          at,
          v: [0, 3, 0],
          c0: o.heart,
          c1: o.heart,
          n: 60 * this.mult,
          speed: R * 0.42 * 2.5,
          X: [0, 0, 0, 0.03],
          life: 1.7,
          gain: 0.95,
        });
      this.sound(at, 'burst', 0.7 + 0.4 * Math.min(k, 1.5), !!o.crackle);
      return sh;
    };
    if (T > 0) this.later(T, go, true);
    else return go();
  }
  crackle(p, R = 40, at = 1.4, n = 1500) {
    this.add({
      kind: 3,
      stuff: 1,
      at: p,
      v: [0, 3, 0],
      speed: R * 2.4,
      drag: 2.4,
      g: 8,
      n: n * this.mult,
      segs: 3,
      life: 0.3,
      shut: 0.05,
      wide: 1.5,
      X: [at, 1.0, 9, 0],
      T: 3500,
      gain: 1.0,
      end: at + 1.9,
    });
  }
  // a pattern shell: every star is aimed at a point of the drawing
  aim(row, x, y, size, o = {}) {
    const p = this.row[row] || row;
    if (!p) return;
    const T = o.rise ?? 1.0;
    const at = this.P(x, y, o.z ?? 0),
      life = o.life ?? 3.2;
    const go = () => {
      this.flash(at, 7, 1.6, 0.07);
      this.sound(at, 'burst', 0.5);
      return this.add({
        kind: 5,
        at,
        lamp: {
          p: at,
          c0: o.c0 || SALT.gold,
          c1: o.c1 || o.c0 || SALT.gold,
          I: 2.6,
          life,
          rise: 0.3,
          R: 34,
          fall: 2,
        },
        c0: o.c0 || SALT.gold,
        c1: o.c1 || o.c0 || SALT.gold,
        n: p.n,
        segs: 3,
        life,
        drag: o.drag ?? 5.5,
        g: (o.g ?? 3.0) * clamp(size / 45, 0.2, 1),
        shut: o.shut ?? 0.42,
        X: [p.row, size, 0, o.implode ?? 0],
        dark: o.dark ?? 0.46,
        gain: o.gain ?? 0.95,
        wide: o.wide ?? 2.3 * clamp(size / 55, 1, 1.8),
        stuff: o.stuff ?? 0,
        tag: o.tag,
      });
    };
    if (T > 0) {
      this.climb(at, T, { tail: 0.5, from: o.from && [...o.from] });
      this.later(T, go, true);
    } else return go();
  }
  // a word across the sky, all of it at once or letter after letter
  write(
    s,
    {
      y = 0.62,
      max = 0.27,
      w = 0.81,
      step = 0.05,
      delay = 0,
      c0 = SALT.gold,
      c1,
      life = 3.4,
      rise = 0.95,
      ...o
    } = {},
  ) {
    s = s.toUpperCase();
    const W = wide(s),
      h = Math.min(this.top * max, (this.half * 2 * w) / Math.max(W, 0.5));
    let x = (-W * h) / 2;
    [...s].forEach((c, i) => {
      const g = letter(c) || GLYPH[' '];
      if (this.row[c]) {
        const X = x + (g[0] * h) / 2;
        this.later(
          delay + i * step,
          () => this.aim(c, X, y * this.top, h, { c0, c1, life, rise, ...o }),
          true,
        );
      }
      x += ((c === ' ' ? 0.06 : g[0]) + 0.28) * h;
    });
    return { h, W: W * h };
  }
  /* typing: each key sends its own letter, and when you stop the whole word goes up together */
  // over the burning name, words go in the strip of sky above it
  clearOf() {
    if (this.cue || this.band) return {};
    const s = this.top - this.roof;
    return { y: (this.roof + s * 0.48) / this.top, max: (s * 0.66) / this.top, w: this.tall ? 0.86 : 0.66 };
  }
  key(c) {
    c = c.toUpperCase();
    const w = this.word;
    if (!letter(c)) return;
    if (this.now - w.at > 1.7 || w.s.length > 13) {
      w.s = '';
      w.x = -0.8 * this.half;
      w.row = 0;
      w.c = [
        [SALT.ice, SALT.white],
        [SALT.gold, SALT.gold],
        [SALT.pink, SALT.white],
        [SALT.green, SALT.gold],
        [SALT.orange, SALT.gold],
      ][this.turn++ % 5];
    }
    w.at = this.now;
    if (c === ' ' && !w.s) return;
    w.s += c;
    const above = !this.cue,
      sky = above && this.roof ? this.top - this.roof : 0,
      h = above && sky ? Math.min(sky * 0.62, this.half * 0.36) : Math.min(this.top * 0.22, this.half * 0.36),
      g = letter(c)[0];
    if (w.x + g * h > this.half * 0.86) {
      w.x = -0.8 * this.half;
      w.row = above ? 0 : 1 - w.row;
    }
    if (c !== ' ')
      this.aim(
        c,
        w.x + (g * h) / 2,
        above && sky ? this.roof + sky * 0.48 : this.top * (0.7 - 0.3 * w.row),
        h,
        { c0: w.c[0], c1: w.c[1], rise: 0.55, life: 2.6 },
      );
    w.x += (g + 0.28) * h;
  }
  whole(s) {
    s = s
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 !?.,'&+:/*#-]/g, '')
      .slice(0, 16);
    if (!s) return;
    this.retire();
    const t = s.replace(/[^A-Z]/g, '');
    this.busy = this.now + 4;
    if (t === 'BOOM' || t === 'BANG') {
      this.write(s, { c0: SALT.white, life: 2.2 });
      return this.later(2.6, () => this.salute(), true);
    }
    if (t === 'HEART' || t === 'LOVE')
      return this.aim('heart', 0, this.top * 0.62, Math.min(this.top * 0.5, this.half * 1.3), {
        c0: SALT.red,
        c1: SALT.pink,
        life: 3.6,
      });
    if (t === 'BOMB' || t === 'CRON' || (t.length > 5 && STUDIO.startsWith(t))) return this.mark();
    if (before && (t === before || t === after)) return this.spell();
    this.write(s, { c0: SALT.gold, c1: SALT.white, step: 0, life: 3.8, max: 0.3, ...this.clearOf() });
    this.later(
      1.0,
      () => {
        for (const k of [-1, 1])
          this.fire('willow', k * 0.72 * this.half, this.top * 0.8, { rise: 0.5, size: 0.8, gain: 0.7 });
      },
      true,
    );
  }
  /* pieces used by more than one line of the programme */
  mark(o = {}) {
    const R = o.R ?? Math.min(this.top * 0.285, this.half * 0.8),
      mx = o.x ?? 0,
      my = o.y ?? this.top * 0.575;
    this.aim('mark', mx, my, R * 2, {
      c0: SALT.white,
      c1: SALT.orange,
      life: o.life ?? 4.8,
      g: o.life ? 1.0 : 1.5,
      gain: 0.85,
      shut: 0.2,
      wide: 2.1,
      rise: o.rise ?? 1.0,
      tag: 'mark',
    });
    this.later(
      (o.rise ?? 1) + 0.35,
      () => {
        this.wick = this.gerb(...this.P(mx + R * 0.469, my + R * 0.516), {
          dir: [0.1, 0.25, 0],
          spread: 1.6,
          speed: 19,
          life: 1.1,
          n: 420,
          secs: o.secs ?? 3.3,
          gain: 0.24,
          T: 3100,
        });
      },
      true,
    );
  }
  // where the studio's picture goes: the bomb on one side, the next game on the other
  plot() {
    const t = this.top,
      h = this.half,
      b = this.cue === 1 && this.board;
    if (b) {
      return { ...b.tiles, R: b.R, mx: 0, my: b.y };
    }
    const n = Math.max(3, LETTERS.length),
      s = Math.min((h * 1.72) / (n * 1.1), t * 0.235),
      x = (i) => (i - (n - 1) / 2) * s * 1.1;
    return {
      s,
      x,
      y: t * 0.44,
      F: Math.min(t * 0.29, h * 0.55),
      fx: x(n - 1.5),
      fy: t * 0.745,
      R: this.tall ? Math.min(t * 0.21, h * 0.475) : Math.min(t * 0.305, h * 0.43),
      mx: -h * (this.tall ? 0.485 : 0.52),
      my: t * (this.tall ? 0.735 : 0.575),
    };
  }
  tile(i, { letter: c, late }, id, o = {}) {
    if (this.taken !== id) return;
    const { s, x, y } = this.tiles,
      life = o.life ?? (late ? 4.2 : 6.4),
      z = { life, g: 1.1, shut: 0.28, tag: 'cat', from: o.from, wide: this.tiles.w };
    this.aim('tile', x(i), y, s, {
      ...z,
      c0: late ? SALT.white : SALT.gold,
      gain: 0.7 * Math.min(1, 0.25 + (this.tiles.w ?? 2) * 0.5),
    });
    this.later(
      0.12,
      () =>
        this.taken === id &&
        this.aim(c, x(i), y, s * 0.52, {
          ...z,
          c0: SALT.ice,
          c1: SALT.ice,
          gain: 0.62 * Math.min(1, (this.tiles.w ?? 2) * 0.6),
          rise: 0.95,
        }),
      true,
    );
  }
  // the game's short word goes up. Fizz follows with the letters that make it longer, and lets them go when he is ready
  spell(wait = 2.4) {
    if (!game) return;
    const P = (this.tiles = this.plot()),
      { s, x, y, F, fx, fy } = P,
      id = (this.taken = this.takes = (this.takes || 0) + 1);
    const n = before.length;
    this.said = before;
    for (let i = 0; i < n; i++) this.later(i * 0.16, () => this.tile(i, LETTERS[i], id), true);
    this.later(
      0.9,
      () => {
        const o = { life: 5.2, g: 0.9, shut: 0.28, rise: 0.9, wide: P.w };
        this.aim('fizz', fx, fy, F, { ...o, c0: SALT.white, c1: SALT.blue, gain: 0.8 });
        this.aim(this.beak, fx, fy, F, { ...o, c0: SALT.orange, gain: 0.85 });
      },
      true,
    );
    this.waiting = !n
      ? null
      : [
          this.now + wait,
          () => {
            if (this.taken !== id) return;
            this.said = after;
            for (let i = n; i < after.length; i++)
              this.later((i - n) * 0.2, () => this.tile(i, LETTERS[i], id), true);
            this.later(
              1.6,
              () => {
                for (let i = 0; i < after.length && this.taken === id; i++)
                  this.crackle(this.P(x(i), y), s * 0.45, 0.1, 420);
              },
              true,
            );
          },
        ];
  }
  cut(tag, left = 0.25) {
    for (const s of this.live)
      if (s.tag === tag) {
        s.u[7] = Math.min(s.u[7], this.now - s.t0 + left);
        s.end = Math.min(s.end, this.now + 1.2);
        if (s.lamp) s.lamp.life = Math.min(s.lamp.life, this.now - s.t0 + left);
      }
  }
  take() {
    const n = this.said.length;
    this.taken = 0;
    this.said = '';
    this.cut('cat');
    if (this.tiles)
      for (let i = 0; i < n; i++) {
        this.crackle(this.P(this.tiles.x(i), this.tiles.y), this.tiles.s * 0.7, 0.05, 700);
        this.fire('peony', this.tiles.x(i), this.tiles.y, {
          rise: 0,
          size: this.tiles.s / 60,
          c0: SALT.gold,
          c1: SALT.white,
        });
      }
    this.waiting = null;
  }
  // strange consequences: the bomb goes, and what flies out of it is the same letters in another order
  jumble(at) {
    const P = (this.tiles ||= this.plot()),
      L = this.said.length === before.length && this.said ? mixes(before.length) : mixes(after.length),
      from = at || this.P(P.mx, P.my),
      id = (this.taken = this.takes = (this.takes || 0) + 1),
      k = P.R / 45;
    let w;
    for (let i = 0; i <= L.length; i++) {
      w = L[(this.turns = (this.turns ?? -1) + 1) % L.length];
      if (spelt(w) !== this.said) break;
    }
    this.said = spelt(w);
    this.waiting = null;
    this.cut('cat', 0.12);
    this.cut('mark', 0.05);
    this.signOut();
    if (this.wick) {
      this.wick.u[27] = Math.min(this.wick.u[27], this.now - this.wick.t0 + 0.05);
      this.wick = null;
    }
    if (!at) {
      this.flash(from, 26 * k, 5, 0.13, [1, 0.9, 0.74]);
      this.add({
        ...SHELL.palm,
        stuff: 1,
        n: 300 * this.mult,
        at: from,
        c0: SALT.orange,
        speed: 110 * k,
        drag: 2.6,
        g: 13 * k,
        T: 3300,
        life: 1.6,
        gain: 1.1,
        X: [0, 0, 0, 0.5],
        lamp: { p: from, c0: [1, 0.62, 0.26], c1: [1, 0.4, 0.1], I: 9, life: 1.8, rise: 0.16, R: 40 },
      });
      this.crackle(from, P.R * 0.9, 0.35, 900);
      this.smoke(from, 8, P.R * 0.6, P.R * 0.7, { d: 0.5 });
      this.sound(from, 'burst', 1.1, true);
    }
    w.forEach((c, i) => this.later(0.05 + i * 0.09, () => this.tile(i, c, id, { from, life: 5.2 }), true));
  }
  // one much too loud: the lights of the city trip, and come back street by street
  salute(then, on) {
    const [x, y] = on ? [on.mx, on.my] : [0, this.top * 0.45],
      at = this.P(x, y),
      k = on ? Math.max(0.3, on.R / (this.tall ? 62 : 45)) : this.tall ? 0.6 : 1;
    if (on) {
      const w = this.P(x + on.R * 0.469, y + on.R * 0.516);
      this.flash(w, 9 * k, 3, 0.1);
      this.gerb(...w, { spread: 1.6, speed: 40 * k, life: 0.7, n: 1100, secs: 0.75, gain: 0.8, T: 3200 });
    } else this.climb(at, 0.8, { tail: 2 });
    this.later(
      0.8,
      () => {
        this.big = this.now;
        this.flash(at, 60 * k, 13, 0.2, [1, 0.95, 0.88]);
        this.add({
          ...SHELL.palm,
          stuff: 1,
          n: 700 * this.mult,
          at,
          c0: SALT.white,
          speed: 230 * k,
          drag: 2.6,
          T: 3600,
          life: 2.6,
          gain: 1.7,
          X: [0, 0, 0, 0.5],
          lamp: { p: at, c0: [1, 0.92, 0.8], c1: [1, 0.5, 0.16], I: 30, life: 2.4, rise: 0.14, R: 60 },
        });
        this.smoke(at, 12, 40 * k, 34 * k, { d: 0.6, life: 14 });
        this.boom = 1;
        this.power = 0;
        this.dark = this.now;
        this.sound(at, 'burst', 1.7, true);
        then?.(at);
        this.later(
          0.5,
          () => {
            for (let i = 0; i < 7; i++)
              this.later(
                i * 0.3,
                () =>
                  this.fire(
                    'crossette',
                    (this.r() * 2 - 1) * this.half * 0.8,
                    this.top * (0.35 + 0.5 * this.r()),
                    {
                      rise: 0.4,
                      size: (0.5 + this.r() * 0.5) * k,
                      c0: pick(this.r, [SALT.white, SALT.orange]),
                    },
                  ),
                true,
              );
          },
          true,
        );
      },
      true,
    );
  }
  // a shell for the water: half of it above the river, half of it mirrored
  splash(x, z) {
    const E = this.sky.eye,
      k = clamp(Math.hypot(x - E[0], E[1], z - E[2]) / 330, 0.06, 1.3),
      at = [x, 0.6, z];
    this.flash([x, 2 * k, z], 16 * k, 3, 0.1);
    this.add({
      kind: 0,
      stuff: 2,
      at,
      v: [0, 12 * k, 0],
      c0: SALT.gold,
      c1: pick(this.r, [SALT.green, SALT.red, SALT.ice]),
      n: 260 * this.mult,
      segs: 9,
      speed: 85 * k,
      drag: 2.4,
      g: 9 * k,
      life: 1.7,
      shut: 0.6,
      T: 2800,
      X: [0, 0, 0, 0.1],
      gain: 1.6,
      lamp: {
        p: [x, 6 * k, z],
        c0: [1, 0.6, 0.24],
        c1: [1, 0.5, 0.3],
        I: 7,
        life: 1.7,
        rise: 0.1,
        R: 34 * k,
      },
    });
    this.smoke([x, 4 * k, z], 4, 10 * k, 16 * k);
    this.sound(at, 'burst', 0.5);
  }
  // a small tube of fire on every point of a frame, and the sparks that fall from it
  burning(b, tag) {
    const { row, n, at, ax, up, w, on = 1, burn = 95, k, drip = 1, hand = 0 } = b;
    this.add({
      kind: 7,
      at,
      ax,
      up,
      v: [this.still ? 0.3 : on, burn, 0],
      c0: [1, 0.5, 0.15],
      c1: [1, 0.74, 0.38],
      n,
      segs: 1,
      speed: 1.5 * k,
      X: [row, hand, 0, 0],
      gain: b.gain || 3,
      wide: w,
      life: burn,
      end: burn + 5,
      tag,
    });
    for (const [m, sp, life, gain, segs] of [
      [16000, 0.8, 3.1, 0.74, 5],
      [5000, 2.0, 1.0, 0.8, 4],
    ])
      this.add({
        kind: 8,
        stuff: 1,
        at,
        ax,
        up,
        v: [1, 0, 0],
        X: [row, n, 0, burn],
        n: m * this.drip * drip,
        segs,
        speed: sp * k,
        life,
        drag: 1.5,
        g: 11 * k,
        shut: 0.2,
        gain: gain * (b.fall || 1),
        T: 2750,
        wide: 1.0,
        end: burn + 3,
        tag,
      });
  }
  lances() {
    const N = this.name;
    if (!N) return;
    this.lit = this.now;
    const k = this.fire1;
    if (!this.band) this.rig(N.at, { x: 0, half: N.half, top: N.top, y0: N.y0, k, tag: 'name' });
    this.burning(
      {
        row: N.row,
        n: N.n,
        at: N.at,
        ax: [1, 0, 0],
        up: [0, 1, 0],
        w: this.thick,
        k,
        on: 0.45,
        gain: this.glow || 2.3,
        hand: 1,
      },
      'name',
    );
    for (const i of [-1, 0, 1])
      this.lamp({
        p: [N.at[0] + i * N.half * 0.62, (N.y0 + N.top) / 2, N.at[2]],
        c0: [1, 0.55, 0.22],
        c1: [1, 0.55, 0.22],
        I: 5,
        life: 95,
        rise: 0.3,
        R: 26,
        tag: 'name',
      });
  }
  signs() {
    const b = this.board,
      S = this.stage;
    if (!b || b.lit) return;
    b.lit = this.now;
    const at = S.o,
      o = { at, ax: S.r, up: S.u, k: b.R / 26, burn: 200, on: 0.8 };
    this.burning({ ...o, row: b.row, n: b.n, w: b.R * 0.0125, gain: 1.7, drip: 0.3 }, 'sign');
    this.burning({ ...o, row: b.row2, n: b.n2, w: b.h * 0.036, gain: 2.5, drip: 0.3 }, 'sign');
    this.rig(at, {
      x: 0,
      half: Math.max(b.R, b.w / 2) * 1.0,
      top: b.y + b.R,
      y0: b.low,
      k: b.R / 26,
      tag: 'sign',
      end: 200,
    });
    this.lamp({
      p: this.P(0, b.y, -16),
      c0: [1, 0.42, 0.12],
      c1: [1, 0.42, 0.12],
      I: 3.4,
      life: 200,
      rise: 0.5,
      R: 17,
      tag: 'sign',
    });
    this.lamp({
      p: this.P(0, b.y - b.R * 1.3, -16),
      c0: [1, 0.6, 0.26],
      c1: [1, 0.6, 0.26],
      I: 2.4,
      life: 200,
      rise: 0.5,
      R: 16,
      tag: 'sign',
    });
  }
  signOut() {
    if (!this.board?.lit) return;
    this.out('sign');
    this.board.lit = 0;
    this.later(3.6, () => this.signs());
  }
  // the masts, the battens and the wires that hold a frame up, just visible in its own light
  rig(at, { half: w, top: t, y0, k, tag, end = 100 }) {
    const { r, u } = tag === 'name' ? { r: [1, 0, 0], u: [0, 1, 0] } : this.stage,
      X = w + 3.6 * k,
      hi = t + 7 * k,
      c = [1, 0.52, 0.2],
      W = (x, y) => [0, 1, 2].map((i) => at[i] + r[i] * x + u[i] * y),
      L = (a, b, g = 0.05, g1 = g, wd = 1.1) => {
        const A = W(...a),
          B = W(...b);
        this.add({
          kind: 13,
          at: A,
          v: B.map((v, i) => v - A[i]),
          c0: c.map((v) => v * g),
          c1: c.map((v) => v * g1),
          segs: 1,
          n: 1,
          X: [0, 0, 0, end - 2],
          wide: wd,
          gain: 1,
          end,
          tag,
        });
      };
    for (const s of [-1, 1]) {
      for (const o of [-0.8, 0.8]) L([s * X + o * k, 0.5], [s * X + o * k, hi], 0.05, 0.2, 1.3);
      for (let y = 1; y < hi - 2.2 * k; y += 2.6 * k) {
        const g = 0.035 + 0.13 * clamp((y - y0 + 14) / 24);
        L([s * X - 0.8 * k, y], [s * X + 0.8 * k, y + 2.4 * k], g, g, 0.9);
      }
      L([s * X, hi], [s * (X + 40 * k), 0], 0.1, 0.0, 0.8);
    }
    L([-X, hi], [0, t + 3 * k], 0.16, 0.12, 0.9);
    L([0, t + 3 * k], [X, hi], 0.12, 0.16, 0.9);
    for (const y of [y0 - 0.9 * k, t + 0.9 * k]) L([-X, y], [X, y], 0.085, 0.085, 0.9);
  }
  out(tag = 'name') {
    for (const s of this.live)
      if (s.tag === tag && !s.gone) {
        s.gone = 1;
        const age = this.now - s.t0;
        if (s.u[11] === 7) s.u[5] = Math.min(s.u[5], age + 0.5);
        else s.u[27] = Math.min(s.u[27], age + 0.5);
        s.end = this.now + 4.5;
      }
    for (const l of this.lamps) if (l.tag === tag) l.life = Math.min(l.life, (this.now - l.t0 + 0.8) / 0.75);
    if (tag === 'name') this.lit = null;
  }
  gerb(
    x,
    y,
    z,
    {
      dir = [0, 1, 0],
      spread = 0.2,
      speed = 60,
      life = 1.7,
      n = 2200,
      secs = 6,
      T = 2900,
      gain = 0.6,
      c0,
      c1,
      stuff = 1,
      lamp,
    } = {},
  ) {
    return this.add({
      kind: 6,
      stuff,
      at: [x, y, z],
      v: [spread, 0, 0],
      X: [...dir, secs],
      n: n * this.drip,
      segs: 4,
      speed,
      life,
      drag: 1.3,
      g: 13,
      shut: 0.28,
      gain,
      T,
      c0,
      c1,
      wide: 1.1,
      end: secs + life + 1.2,
      lamp,
    });
  }
  // gold pouring off the whole length of the bridge
  falls(secs = 9, gain = 0.62, n = 17000) {
    const B = PLACE.bridge;
    for (const o of [-9]) {
      const a = B.at(70, o, B.y - 1),
        b = B.at(B.L - 120, o, B.y - 1);
      this.add({
        kind: 9,
        stuff: 1,
        at: a,
        v: b.map((v, i) => v - a[i]),
        X: [0, 0, 0, secs],
        n: n * this.drip,
        segs: 4,
        life: 2.1,
        drag: 0.9,
        g: 9,
        shut: 0.34,
        gain,
        T: 3300,
        wide: 1.05,
        end: secs + 3.2,
      });
      for (const k of [0.25, 0.7])
        this.lamp({
          p: a.map((v, i) => mix(v, b[i], k)),
          c0: [1, 0.74, 0.42],
          c1: [1, 0.74, 0.42],
          I: 5,
          life: secs + 2,
          rise: 1,
          R: 40,
        });
    }
  }
  /* the programme */
  // letters and pictures still hanging in the sky make way for the next ones
  retire() {
    for (const s of this.live)
      if (s.u[11] === 5) {
        const age = this.now - s.t0;
        s.u[7] = Math.min(s.u[7], Math.max(0.1, age + 0.3));
        s.end = Math.min(s.end, this.now + 1);
        if (s.lamp) s.lamp.life = Math.min(s.lamp.life, age + 0.3);
      } else if ((s.u[11] === 6 || s.u[11] === 9) && s.tag !== 'fuse')
        s.u[27] = Math.min(s.u[27], this.now - s.t0 + 0.8);
  }
  enter(i) {
    if (i === this.cue) return;
    this.retire();
    this.cut('giant', 0.9);
    if (this.cue === 0) this.out();
    for (const l of this.lamps)
      if (l.tag === 'deck') {
        l.t0 = this.now;
        l.life = 1.5;
        l.rise = 0.01;
      }
    if (this.cue === 1 && this.board) {
      this.out('sign');
      this.board.lit = 0;
    }
    this.cue = i;
    this.waiting = null;
    this.setStage?.(i);
    [this.c0, this.c1, this.c2, this.c3, this.c4, this.c5][i]?.call(this);
  }
  // one: the name, and behind it the whole sky in colour
  c0() {
    this.lances();
    const h = this.half,
      t = this.top;
    if (this.band) {
      this.every(0.1, 5, (n) =>
        this.fire(n % 2 ? 'willow' : 'peony', (n % 2 ? 1 : -1) * h * (0.4 + 0.4 * this.r()), t * 0.74, {
          size: 0.55,
          gain: 0.7,
          c0: SALT.gold,
        }),
      );
      return;
    }
    const room = Math.max(30, t - this.roof),
      k = clamp((room * (this.tall ? 0.5 : 0.62)) / 46, 0.22, this.tall ? 0.52 : 1.35),
      w = this.tall ? 0.86 : 1,
      y = (v) => this.roof + room * mix(0.5, 0.86, clamp((v - 0.7) / 0.18)),
      sky = [
        () => {
          this.fire('chrysanthemum', 0, y(0.8), { size: k * 1.25, c0: SALT.gold, c1: SALT.red });
          this.later(0.6, () => {
            this.fire('peony', -0.6 * h * w, y(0.72), {
              size: k * 1.1,
              c0: SALT.blue,
              c1: SALT.ice,
              heart: SALT.white,
              z: 40,
            });
            this.fire('peony', 0.6 * h * w, y(0.72), {
              size: k * 1.1,
              c0: SALT.red,
              c1: SALT.pink,
              heart: SALT.gold,
              z: 40,
            });
          });
        },
        () => {
          this.fire('willow', -0.32 * h * w, y(0.86), { size: k * 1.15 });
          this.later(0.65, () =>
            this.fire('peony', 0.36 * h * w, y(0.78), {
              size: k * 1.2,
              c0: SALT.red,
              c1: SALT.gold,
              heart: SALT.white,
            }),
          );
        },
        () => {
          this.fire('peony', -0.72 * h * w, y(0.8), { size: k, c0: SALT.green, c1: SALT.white });
          this.later(0.6, () => this.fire('brocade', 0.1 * h * w, y(0.84), { size: k * 1.25 }));
          this.later(1.2, () =>
            this.fire('peony', 0.74 * h * w, y(0.76), {
              size: k,
              c0: SALT.blue,
              c1: SALT.violet,
              heart: SALT.gold,
            }),
          );
        },
        () => {
          this.fire('palm', -0.4 * h * w, y(0.8), { size: k * 1.1 });
          this.later(0.6, () =>
            this.fire('ring', 0.4 * h * w, y(0.82), { size: k * 0.9, c0: SALT.pink, c1: SALT.white }),
          );
          this.later(0.62, () =>
            this.fire('peony', 0.4 * h * w, y(0.82), { size: k * 0.55, c0: SALT.ice, rise: 1.1 }),
          );
        },
      ];
    this.every(0, 2.7, (n) => {
      if (!(this.busy > this.now)) sky[n % sky.length]();
    });
    this.every(0.1, 9.5, () => {
      for (const s of [-1, 1])
        for (const q of this.tall ? [0.95] : [0.86, 1.04]) {
          const p = this.P(s * q * h, 5, -150);
          this.gerb(...p, { dir: [-s * 0.16, 1, 0], secs: 7.5, speed: 60, gain: 0.8 });
          this.lamp({
            p: [p[0], 26, p[2]],
            c0: [1, 0.62, 0.28],
            c1: [1, 0.62, 0.28],
            I: 2.4,
            life: 9,
            rise: 0.6,
            R: 20,
          });
        }
    });
    this.every(80, 96, () => {
      this.out();
      this.later(3.4, () => this.lances());
    });
  }
  // two: the studio's sign over its own reflection
  c1() {
    this.signs();
    this.every(0.05, 13.2, () => {
      if (this.busy > this.now) return;
      const P = this.plot(),
        n = (this.go = (this.go || 0) + 1);
      this.signs();
      this.later(1.4, () => {
        this.wick = this.gerb(...this.P(P.mx + P.R * 0.469, P.my + P.R * 0.516), {
          dir: [0.1, 0.25, 0],
          spread: 1.6,
          speed: (19 * P.R) / 40,
          life: 1.1,
          n: 420 / this.drip,
          secs: 5.7,
          gain: 0.24,
          T: 3100,
        });
      });
      this.later(0.25, () => this.spell(2.9));
      this.later(7.1, () => {
        if (this.go === n && (this.said || !before) && !(this.busy > this.now)) this.jumble();
      });
    });
  }
  // three: up among the bursts, with stars going by on both sides
  c2() {
    this.every(0.05, 6.2, (n) => {
      if (!(this.busy > this.now)) this.talk(n % 3);
    });
    this.every(0.0, 1.7, (n) => {
      const s = n % 2 ? 1 : -1,
        z = -this.stage.d * (0.62 - 0.2 * this.r());
      this.fire(
        ['willow', 'peony', 'brocade', 'chrysanthemum'][n % 4],
        s * this.half * (this.tall ? 0.62 : 0.5) * (0.9 + 0.25 * this.r()),
        this.top * (0.42 + 0.3 * this.r()),
        {
          z,
          size: this.tall ? 0.55 : 0.8,
          gain: 0.85,
          c0: [SALT.blue, SALT.pink, SALT.green, SALT.violet][(n >> 1) % 4],
          c1: [SALT.ice, SALT.gold, SALT.white, SALT.ice][(n >> 1) % 4],
        },
      );
    });
  }
  talk(i) {
    this.busy = this.now + 3;
    const t = this.top,
      h = this.half;
    if (i === 0) {
      this.fire('brocade', 0, t * 0.6, { size: this.tall ? 0.8 : 1.1, gain: 0.8 });
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6 + 0.5,
          R = Math.min(h * 0.72, t * 0.34);
        this.later(0.5 + k * 0.17, () =>
          this.fire('ring', Math.cos(a) * R * (this.tall ? 0.8 : 1.3), t * 0.62 + Math.sin(a) * R * 0.8, {
            size: 0.38,
            c0: [SALT.ice, SALT.green, SALT.violet][k % 3],
            rise: 0.8,
          }),
        );
      }
    }
    if (i === 1) {
      this.write('API', {
        y: 0.62,
        max: 0.36,
        w: this.tall ? 0.84 : 0.5,
        step: 0.22,
        c0: SALT.ice,
        c1: SALT.white,
        implode: 3.4,
        dark: 0,
        drag: 3.2,
        life: 4.2,
      });
      if (!this.tall)
        for (const k of [-1, 1])
          this.later(0.4, () => this.fire('willow', k * h * 0.72, t * 0.74, { size: 0.7, gain: 0.7 }));
    }
    if (i === 2) {
      const v = [0.3, 0.42, 0.36, 0.55, 0.5, 0.68, 0.62, 0.8, 0.9];
      v.forEach((y, k) =>
        this.later(k * 0.12, () => {
          const x = (k - 4) * h * 0.185,
            at = this.P(x, y * t),
            foot = this.P(x, -0.1 * t);
          this.climb(at, 0.7, { from: foot, tail: 1.6 });
          this.gerb(...foot, {
            spread: 0.02,
            dir: this.stage.u,
            speed: y * t * 2.2,
            life: 1.25,
            secs: 1.6,
            n: 900,
            gain: 0.8,
            stuff: 0,
            c0: SALT.red,
            c1: SALT.red,
          });
          this.later(0.7, () =>
            this.fire('peony', x, y * t, { rise: 0, size: 0.3, c0: SALT.red, c1: SALT.pink, gain: 1.1 }),
          );
        }),
      );
    }
  }
  // four: from above, where every shell opens like a flower
  c3() {
    this.every(0.05, 6.4, (n) => {
      if (!(this.busy > this.now)) this.title(n % Math.max(1, this.titles.length));
    });
    this.every(0.0, 2.3, (n) => {
      const e = n % 2 ? 1 : -1,
        F = [
          ['peony', SALT.pink, SALT.white],
          ['chrysanthemum', SALT.gold, SALT.blue],
          ['peony', SALT.violet, SALT.ice],
          ['brocade'],
          ['peony', SALT.red, SALT.gold],
          ['palm'],
          ['crossette', SALT.ice, SALT.white],
        ][n % 7];
      this.fire(
        F[0],
        e * this.half * (this.tall ? 0.5 : 0.84),
        this.top * (this.tall ? [0.93, 0.2][(n >> 1) % 2] : [0.8, 0.34, 0.58][n % 3]),
        {
          z: 30 + 60 * this.r(),
          size: this.tall ? 0.62 : 0.95,
          gain: 0.8,
          c0: F[1],
          c1: F[2],
          heart: F[0] === 'peony' ? SALT.gold : null,
        },
      );
    });
  }
  title(i) {
    this.busy = this.now + 4;
    const s = this.titles[i] || 'WRITING',
      c = [
        [SALT.ice, SALT.white],
        [SALT.pink, SALT.white],
        [SALT.green, SALT.ice],
        [SALT.orange, SALT.gold],
        [SALT.green, SALT.gold],
      ][i % 5];
    this.write(s, {
      c0: c[0],
      c1: c[1],
      step: 0.1,
      life: 4.6,
      y: 0.58,
      max: 0.3,
      w: this.tall ? 0.78 : 0.7,
      z: -20,
      gain: 1.35,
    });
  }
  // five: beside the tubes. What you fire leaves from right in front of you
  c4() {
    const B = PLACE.barge;
    for (const [x, z, I] of [
      [-31, 4.5, 0.9],
      [-14, -5, 1.1],
      [12, 5, 1.2],
    ])
      this.lamp({
        p: [B[0] + x, 6.5, B[1] + z],
        c0: [1, 0.6, 0.3],
        c1: [1, 0.6, 0.3],
        I,
        life: 1e4,
        rise: 0.5,
        R: 7,
        tag: 'deck',
      });
    this.write('HELLO', {
      c0: SALT.ice,
      c1: SALT.white,
      step: 0.09,
      life: 4.4,
      y: this.tall ? 0.54 : 0.6,
      max: 0.3,
      w: 0.72,
    });
    this.later(0.5, () => {
      const X = this.half * (this.tall ? 0.56 : 0.78),
        Y = this.top * 0.84,
        size = this.tall ? 0.46 : 0.68;
      this.fire('peony', -X, Y, { size, c0: SALT.red, c1: SALT.gold, heart: SALT.white });
      this.later(0.6, () =>
        this.fire('peony', X, Y, { size, c0: SALT.blue, c1: SALT.ice, heart: SALT.gold }),
      );
    });
    this.every(5.0, 2.9, (n) => {
      if (!(this.busy > this.now)) this.any(n, n % 2 ? 0.85 : 1);
    });
  }
  any(n, k = 1) {
    const type =
      this.kind || ['peony', 'willow', 'crossette', 'ring', 'palm', 'strobe', 'chrysanthemum'][n % 7];
    this.fire(type, (this.r() * 1.5 - 0.75) * this.half, this.top * (0.58 + 0.28 * this.r()), {
      size: k * (this.tall ? 0.8 : 1),
      crackle: this.kind === 'crackle' || n % 5 === 4,
    });
  }
  // six: one enormous willow over the river, seen from among the people who watch it. It comes down until it goes out just above their heads
  c5() {
    const L = (d, f) => this.later(d, f),
      W = this.stage.willow || [-57, 176, 168],
      k = this.tall ? 0.8 : 1;
    this.falls(7, 0.34, 6000);
    this.every(0.05, 12, (n) => {
      this.fire('giant', 0, 0, {
        at: [W[0] + (n % 2 ? 14 : 0), W[1], W[2]],
        rise: 0.8,
        gain: this.tall ? 0.54 : 0.84,
        I: this.tall ? 12 : 7.7,
        R: 120,
        shine: [W[0], W[1] - 12, W[2] - 40],
      });
      // its light comes down with it and moves across the crowd
      for (const [d, x, v, I] of [
        [1.6, -40, 9, 2.6],
        [3.0, 46, -10, 2.6],
        [4.6, -20, 8, 3.0],
        [6.2, 30, -9, 2.6],
      ])
        L(d, () =>
          this.lamp({
            p: [W[0] + x, 62, W[2] - 112],
            v: [v, 0, -1],
            fall: 7,
            c0: [1, 0.66, 0.3],
            c1: [1, 0.5, 0.17],
            I,
            life: 5,
            rise: 1.1,
            R: 34,
          }),
        );
      for (const [d, x, y, kind, o] of [
        [3.6, -0.8, 0.56, 'brocade', { size: 0.8 }],
        [5.2, 0.8, 0.6, 'brocade', { size: 0.8 }],
        [7.4, -0.52, 0.62, 'willow', { size: 0.9 }],
      ])
        L(d, () => {
          if (!(this.busy > this.now))
            this.fire(kind, x * this.half * (this.tall ? 0.9 : 1), y * this.top, {
              ...o,
              z: 40,
              size: o.size * k,
            });
        });
      // the last shell, and every arm goes up
      L(8.0, () => {
        this.fire('chrysanthemum', 0, this.top * 0.6, {
          rise: 0.9,
          size: 2.1 * k,
          c0: SALT.gold,
          c1: SALT.white,
          I: 9,
          R: 90,
        });
        this.later(1.0, () => {
          this.cheered = this.now;
        });
      });
    });
  }

  lamp(l) {
    this.lamps.push({ t0: this.now, fall: 0, ...l });
    return this.lamps.at(-1);
  }
  // the ten brightest things burning, as lights for everything else. A light fades to nothing before it drops off the list
  shine() {
    const N = this.now,
      A = this.sky.lights,
      C = this.sky.colours,
      L = [];
    this.lamps = this.lamps.filter((l) => N - l.t0 < l.life * 1.1);
    for (const l of this.lamps) {
      const t = N - l.t0,
        f = t / l.life,
        v = l.I * (1 - Math.exp(-t / l.rise)) * (1 - smooth(l.life > 50 ? 0.985 : 0.45, 1.05, f));
      if (v > 0.01) L.push([l.R > 25 ? v * (this.sky.shade ?? 1) : v, l, f, t]);
    }
    L.sort((a, b) => b[0] - a[0]);
    const cut = L[NL]?.[0] || 0;
    A.fill(0);
    C.fill(0);
    for (let i = 0; i < NL; i++) {
      C[i * 4 + 3] = 1;
      if (!L[i]) continue;
      const [v, l, f, t] = L[i],
        k = v - cut,
        m = smooth(0.38, 0.62, f),
        q = l.life > 50 ? 0.9 + 0.1 * Math.sin(N * 9 + i * 7) * Math.sin(N * 5.3 + i) : 1;
      A.set(
        [
          l.p[0] + (l.v ? l.v[0] * t : 0),
          Math.max(1.5, l.p[1] - l.fall * t),
          l.p[2] + (l.v ? l.v[2] * t : 0),
          1,
        ],
        i * 4,
      );
      C.set(
        [0, 1, 2].map((j) => k * q * mix(l.c0[j], l.c1[j], m)),
        i * 4,
      );
      C[i * 4 + 3] = 1 / (l.R * l.R);
    }
  }
  // smoke for this frame, furthest first
  drift(eye, axes) {
    const N = this.now,
      w = this.sky.wind,
      F = [axes[6], axes[7], axes[8]],
      out = [];
    this.puffs = this.puffs.filter((p) => N - p.t0 < p.life);
    for (const p of this.puffs) {
      const t = N - p.t0;
      if (t < 0) continue;
      const f = t / p.life,
        e = (1 - Math.exp(-1.1 * t)) / 1.1,
        x = p.p[0] + p.v[0] * e + w * 0.42 * t,
        y = Math.max(1.2, p.p[1] + p.v[1] * e),
        z = p.p[2] + p.v[2] * e,
        d = (x - eye[0]) * F[0] + (y - eye[1]) * F[1] + (z - eye[2]) * F[2],
        s = p.s + p.g * (1 - Math.exp(-0.45 * t));
      if (d < -s) continue;
      out.push([d, x, y, z, s, p.id, p.d * smooth(0, 0.1, f) * (1 - smooth(0.35, 1, f))]);
    }
    out.sort((a, b) => b[0] - a[0]);
    const P = this.sky.puffs;
    out.forEach((o, i) => {
      P[i * 8] = o[1];
      P[i * 8 + 1] = o[2];
      P[i * 8 + 2] = o[3];
      P[i * 8 + 3] = o[4];
      P[i * 8 + 4] = o[5];
      P[i * 8 + 5] = o[6];
    });
    this.sky.smoke = out.length;
  }

  step(dt) {
    this.now += dt;
    const N = this.now;
    for (let i = 0; i < this.todo.length; i++)
      if (this.todo[i].t <= N) {
        const [j] = this.todo.splice(i--, 1);
        j.f();
      }
    if (this.waiting && N > this.waiting[0]) {
      const f = this.waiting[1];
      this.waiting = null;
      f();
    }
    const w = this.word;
    if (w.s && N - w.at > 1.15 && !w.done) {
      const s = w.s;
      w.s = '';
      w.at = -9;
      if (s.trim().length > 1) this.whole(s);
    }
    this.live = this.live.filter((s) => N < s.end);
    for (const s of this.live) s.u[3] = N - s.t0;
    if (this.dark) {
      const d = N - this.dark;
      this.power = d < 2.2 ? 0 : clamp((d - 2.2) / 3.5);
      if (d > 6) {
        this.dark = 0;
        this.power = 1;
      }
    }
    this.boom = (this.boom || 0) * Math.exp(-dt * 5);
    // the name and the sign smoke all the time
    if (this.lit && this.name && !this.band && N > (this.fume || 0)) {
      this.fume = N + 0.5;
      const n = this.name,
        x = (this.r() * 2 - 1) * n.half;
      this.smoke([n.at[0] + x, n.top + 1, n.at[2] + 1], 1, 2, 9 * this.fire1, {
        d: 0.12,
        life: 6,
        v: [0, 5, 2],
      });
    }
  }
  clear() {
    this.cheered = -99;
    this.live = [];
    this.todo = [];
    this.lamps = [];
    this.puffs = [];
    this.waiting = null;
    this.cue = -1;
    this.busy = 0;
    this.power = 1;
    this.dark = 0;
    this.big = -9;
    if (this.board) this.board.lit = 0;
  }
}
