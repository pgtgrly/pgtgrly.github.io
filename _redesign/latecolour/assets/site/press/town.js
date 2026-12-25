// The town the chase goes through, drawn once with the pen. One street, 270 metres long, five places to stop.
import { Pen, ring, box, letter } from './pen.js';
import { clamp, mix, TAU } from '../kit/shape.js';

export const X = [0, 62, 128, 196, 262]; // where the stops are along the street
const N = [0, 0, 0, 0],
  I = {
    paper: N,
    cream: [0.22, 0, 0, 0],
    sand: [0.45, 0.06, 0, 0],
    sun: [1, 0, 0, 0],
    amber: [1, 0.3, 0, 0],
    blush: [0, 0.24, 0, 0],
    rose: [0.05, 0.55, 0, 0],
    pink: [0, 1, 0, 0],
    coral: [0.55, 0.72, 0, 0],
    red: [1, 1, 0, 0],
    ice: [0, 0, 0.2, 0],
    sky: [0, 0, 0.48, 0],
    blue: [0, 0, 1, 0],
    mint: [0.42, 0, 0.34, 0],
    leaf: [0.95, 0, 0.72, 0],
    lilac: [0, 0.12, 0.1, 0.36],
    violet: [0, 0.3, 0.3, 0.9],
  },
  shade = (c, k = 0.42) => [c[0], c[1], Math.min(1, c[2] + 0.1), Math.min(1, (c[3] || 0) + k)],
  tint = (c, k) => c.map((v) => v * k);
const WALLS = [I.cream, I.blush, I.sand, I.ice, I.amber, I.coral, I.mint, I.paper, I.sun, I.rose],
  ROOFS = [I.red, I.blue, I.coral, I.violet, I.leaf, I.amber];

export function town(things, { tall = false, words, band = null }) {
  const p = new Pen(11),
    r = p.r,
    plats = [],
    boards = {},
    birds = [],
    sets = { letters: [], tiles: [], awnings: [], sheets: [], lamps: [], folk: [] },
    pick = (a) => a[Math.floor(r() * a.length)];
  const inside = (S, x, y) => {
    let n = 0;
    for (const s of S)
      for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
        const [a, b] = s[i],
          [c, d] = s[j];
        if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) n ^= 1;
      }
    return n;
  };
  const shadow = (q, z = 0.015, k = 0.6) => p.fill(q, [0, 0, 0, k], { only: 3, z });
  const seg = (a, b, w, opt = {}) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(...d) || 1,
      O = [p.O, p.A, p.B];
    p.on(
      a,
      d.map((v) => v / l),
      Math.abs(d[1] / l) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    );
    p.line(
      [
        [0, 0],
        [l, 0],
      ],
      w,
      { z: 0, over: Math.min(0.06, w), ...opt },
    );
    p.on(...O);
  };
  const quad = (a, b, d, ink, opt) => {
    p.on(
      a,
      b.map((v, i) => v - a[i]),
      d.map((v, i) => v - a[i]),
    );
    p.fill(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      ink,
      { z: 0, ...opt },
    );
  };
  const block = (x, y, z, w, h, d, front, side, top, lw = 0.05) => {
    p.front(z).fill(box(x, y, x + w, y + h), front);
    p.edges(box(x, y, x + w, y + h), lw);
    p.right(x + w).fill(box(-z, y, -z + d, y + h), side);
    p.edges(box(-z, y, -z + d, y + h), lw);
    p.left(x).fill(box(z - d, y, z, y + h), side);
    p.edges(box(z - d, y, z, y + h), lw);
    p.top(y + h).fill(box(x, -z, x + w, -z + d), top);
    p.edges(box(x, -z, x + w, -z + d), lw);
  };

  // windows, each a little different
  const cuts = [],
    pane = (x, y, w, h, k = 'sash', c = I.blue, fine = 1) => {
      cuts.push([x - w * 0.55, y - 0.4, x + w * 1.55, y + h + 0.1]);
      const b = box(x, y, x + w, y + h);
      if (k === 'lit') {
        p.lit = 1;
        p.fill(b, I.sun, { z: 0.012 });
        p.lit = 0;
      } else {
        p.fill(b, [0, 0.05, 0.55, 0.35], { z: 0.012 });
        const s = 0.25 + r() * 0.4;
        p.fill(
          [
            [x + 0.04, y + h * s],
            [x + w - 0.04, y + h * (s + 0.25)],
            [x + w - 0.04, y + h - 0.04],
            [x + 0.04, y + h - 0.04],
          ],
          N,
          { black: 0.96, z: 0.014, only: 4 },
        );
      }
      p.edges(b, 0.05 * fine);
      p.line(
        [
          [x + w / 2, y],
          [x + w / 2, y + h],
        ],
        0.03 * fine,
      );
      p.line(
        [
          [x, y + h * 0.52],
          [x + w, y + h * 0.52],
        ],
        0.035 * fine,
      );
      p.fill(box(x - 0.1, y - 0.12, x + w + 0.1, y), I.paper, { z: 0.06 });
      p.line(
        [
          [x - 0.14, y - 0.12],
          [x + w + 0.14, y - 0.12],
        ],
        0.075 * fine,
        { z: 0.07 },
      );
      p.line(
        [
          [x - 0.12, y],
          [x + w + 0.12, y],
        ],
        0.03,
        { z: 0.07 },
      );
      shadow(
        [
          [x - 0.08, y - 0.12],
          [x + w + 0.1, y - 0.12],
          [x + w + 0.22, y - 0.42],
          [x + 0.06, y - 0.42],
        ],
        0.016,
        0.55,
      );
      if (k === 'shut')
        for (const s of [-1, 1]) {
          const a = s < 0 ? x - w * 0.5 - 0.04 : x + w + 0.04,
            q = box(a, y - 0.02, a + w * 0.5, y + h + 0.02);
          p.fill(q, c, { z: 0.03 });
          p.edges(q, 0.04, { z: 0.045 });
          for (let i = 1; i < 7; i++)
            p.line(
              [
                [a + 0.06, y + (h * i) / 7],
                [a + w * 0.5 - 0.06, y + (h * i) / 7 - 0.02],
              ],
              0.018,
              { z: 0.045 },
            );
        }
      if (k === 'box') {
        p.fill(box(x - 0.08, y - 0.1, x + w + 0.08, y + 0.22), I.coral, { z: 0.14 });
        p.edges(box(x - 0.08, y - 0.1, x + w + 0.08, y + 0.22), 0.035, { z: 0.16 });
        for (let i = 0; i < 7; i++) {
          const a = x + (w * (i + 0.3 + r() * 0.4)) / 7,
            t = y + 0.3 + r() * 0.4;
          p.fill(ring(a, t, 0.13 + r() * 0.08, 0.11 + r() * 0.06, 9), r() < 0.6 ? I.leaf : I.pink, {
            z: 0.15 + i * 0.004,
          });
          p.line(
            [
              [a, y + 0.2],
              [a + (r() - 0.5) * 0.1, t],
            ],
            0.02,
            { z: 0.17 },
          );
        }
      }
    };
  const bricks = (x0, y0, x1, y1, n) => {
    for (let i = 0; i < n; i++) {
      const x = mix(x0, x1, r()),
        y = Math.round(mix(y0, y1, r()) / 0.16) * 0.16,
        w = 0.22 + r() * 0.5;
      if (x + w > x1 || cuts.some((c) => x + w > c[0] && x < c[2] && y + 0.2 > c[1] && y < c[3])) continue;
      p.line(
        [
          [x, y],
          [x + w, y],
        ],
        0.02,
        { step: 1 },
      );
      if (r() < 0.5)
        p.line(
          [
            [x + w * 0.4, y],
            [x + w * 0.4, y + 0.15],
          ],
          0.018,
          { step: 1 },
        );
      if (r() < 0.3)
        p.line(
          [
            [x + 0.15, y + 0.16],
            [x + w + 0.1, y + 0.16],
          ],
          0.018,
          { step: 1 },
        );
    }
  };
  const chimney = (x, y, z, h = 1.6, w = 0.9) => {
    const c = pick([I.coral, I.sand, I.rose, I.paper]);
    block(x, y, z, w, h, w * 0.8, c, shade(c), I.violet, 0.045);
    p.front(z);
    bricks(x + 0.05, y + 0.1, x + w - 0.05, y + h - 0.2, 7);
    block(x - 0.1, y + h, z + 0.1, w + 0.2, 0.16, w * 0.8 + 0.2, I.paper, shade(I.paper), I.paper, 0.04);
    for (let i = 0; i < 2; i++) {
      const a = x + w * (0.28 + 0.44 * i);
      p.front(z - w * 0.4);
      const q = [
        [a - 0.13, y + h + 0.14],
        [a + 0.13, y + h + 0.14],
        [a + 0.1, y + h + 0.62],
        [a - 0.1, y + h + 0.62],
      ];
      p.fill(q, I.coral);
      p.edges(q, 0.035);
      p.fill(ring(a, y + h + 0.62, 0.1, 0.035, 10), N, { black: 1, z: 0.01 });
    }
  };
  const tank = (x, y, z, s = 1) => {
    const leg = 1.3 * s,
      R = 1.15 * s,
      H = 2 * s;
    for (const [a, b] of [
      [-0.8, 0.5],
      [0.8, 0.5],
      [-0.8, -0.6],
      [0.8, -0.6],
    ]) {
      seg([x + a * R, y, z + b], [x + a * R * 0.92, y + leg, z + b], 0.07);
    }
    p.front(z + 0.5);
    p.line(
      [
        [x - R * 0.8, y + 0.1],
        [x + R * 0.75, y + leg],
      ],
      0.035,
    );
    p.line(
      [
        [x + R * 0.8, y + 0.1],
        [x - R * 0.75, y + leg],
      ],
      0.035,
    );
    const b = [
      ...ring(x, y + leg + 0.1, R, 0.22, 14, Math.PI, TAU),
      ...ring(x, y + leg + H, R, 0.18, 14, 0, Math.PI),
    ];
    p.front(z + 0.6).fill(b, I.amber);
    p.fill(
      [
        [x + R * 0.3, y + leg - 0.1],
        [x + R, y + leg + 0.1],
        [x + R, y + leg + H],
        [x + R * 0.3, y + leg + H - 0.1],
      ],
      [1, 0.3, 0, 0.6],
      { z: 0.01 },
    );
    p.outline(b, 0.06);
    for (let i = 1; i < 9; i++) {
      const a = -Math.cos((i / 9) * Math.PI) * R;
      p.line(
        [
          [x + a, y + leg - 0.1 * Math.sin((i / 9) * Math.PI)],
          [x + a, y + leg + H],
        ],
        0.02,
        { z: 0.03 },
      );
    }
    for (const h of [0.28, 0.62])
      p.line(ring(x, y + leg + H * h, R * 1.01, 0.2, 14, Math.PI, TAU), 0.04, { z: 0.04 });
    const c = [
      [x - R * 1.12, y + leg + H - 0.04],
      [x + R * 1.12, y + leg + H - 0.04],
      [x + 0.06, y + leg + H + 0.85 * s],
    ];
    p.fill(c, I.red, { z: 0.06 });
    p.fill(
      [
        [x + R * 0.35, y + leg + H - 0.04],
        [x + R * 1.12, y + leg + H - 0.04],
        [x + 0.06, y + leg + H + 0.85 * s],
      ],
      [1, 1, 0, 0.55],
      { z: 0.07 },
    );
    p.edges(c, 0.055, { z: 0.08 });
  };
  const aerial = (x, y, z, h) => {
    seg([x, y, z], [x, y + h, z], 0.045);
    for (let i = 0; i < 4; i++) {
      const w = 0.75 - i * 0.13,
        k = y + h * (0.97 - i * 0.13);
      seg([x - w, k, z], [x + w, k + 0.02, z], 0.028);
    }
    seg([x, y + h * 0.5, z], [x + 0.8, y, z - 0.3], 0.015);
  };
  const wire = (a, b, sag = 0.8, w = 0.022) => {
    const n = 14,
      q = Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        return [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)];
      });
    for (let i = 0; i < n; i += 7) {
      const s = q.slice(i, i + 8);
      p.on([0, 0, 0], [1, 0, 0], [0, 1, 0]);
      const z0 = s[0][2],
        z1 = s.at(-1)[2];
      if (Math.abs(z0 - z1) < 0.01) {
        p.front(z0);
        p.line(
          s.map((v) => [v[0], v[1]]),
          w,
          { smooth: true, z: 0, a: 1, b: 1, bow: 0 },
        );
      } else for (let k = 0; k < s.length - 1; k++) seg(s[k], s[k + 1], w, { a: 1, b: 1, over: 0, bow: 0 });
    }
  };
  const pot = (x, y, z, s = 1) => {
    p.front(z);
    const q = [
      [x - 0.16 * s, y],
      [x + 0.16 * s, y],
      [x + 0.22 * s, y + 0.36 * s],
      [x - 0.22 * s, y + 0.36 * s],
    ];
    p.fill(q, I.coral);
    p.edges(q, 0.035);
    for (let i = 0; i < 6; i++) {
      const a = (i - 2.5) * 0.34 + (r() - 0.5) * 0.2,
        l = (0.5 + r() * 0.45) * s,
        e = [x + Math.sin(a) * l, y + 0.36 * s + Math.cos(a) * l];
      const m = [x + Math.sin(a) * l * 0.5 - 0.09, y + 0.36 * s + Math.cos(a) * l * 0.5],
        m2 = [m[0] + 0.18, m[1] + 0.02];
      p.fill([[x, y + 0.34 * s], m2, e, m], I.leaf, { z: 0.01 });
      p.line([[x, y + 0.34 * s], m, e], 0.025, { smooth: true });
      p.line([[x, y + 0.34 * s], m2, e], 0.035, { smooth: true });
    }
  };

  // a house front with everything on it
  const house = (x, w, y0, h, z, d, o = {}) => {
    const wall = o.wall || pick(WALLS),
      top = o.roof || pick(ROOFS),
      y1 = y0 + h,
      fine = o.fine ?? 1;
    block(x, y0, z, w, h, d, wall, o.side || shade(wall), o.flat || I.lilac, 0.055 * fine);
    p.front(z);
    cuts.length = 0;
    if (o.cuts) cuts.push(...o.cuts);
    if (o.plain) return y1;
    const rows = Math.max(1, Math.floor((h - 0.9) / 2.7)),
      cols = Math.max(1, Math.round((w - 0.8) / 2.3)),
      gx = w / cols,
      k = o.pane || pick(['sash', 'shut', 'box', 'sash']),
      sc = pick([I.blue, I.leaf, I.red, I.pink, I.violet]);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = x + gx * (i + 0.5),
          b = y1 - 2.35 - j * 2.7;
        if (b < y0 + 0.2 || o.skip?.(a, b)) continue;
        const lit = o.lit && r() < o.lit;
        pane(a - 0.5, b, 1, 1.5, lit ? 'lit' : k === 'box' && r() < 0.5 ? 'sash' : k, sc, fine);
      }
    if (fine > 0.6) bricks(x + 0.1, y0, x + w - 0.1, y1 - 0.6, Math.round(w * h * 0.16));
    p.fill(box(x - 0.14, y1 - 0.36, x + w + 0.14, y1 + 0.02), I.paper, { z: 0.12 });
    p.line(
      [
        [x - 0.16, y1 - 0.36],
        [x + w + 0.16, y1 - 0.36],
      ],
      0.07 * fine,
      { z: 0.14 },
    );
    p.line(
      [
        [x - 0.16, y1],
        [x + w + 0.16, y1],
      ],
      0.045 * fine,
      { z: 0.14 },
    );
    for (let a = x; a < x + w; a += 0.5)
      p.line(
        [
          [a + 0.1, y1 - 0.34],
          [a + 0.1, y1 - 0.12],
        ],
        0.03,
        { z: 0.14, step: 1 },
      );
    shadow(
      [
        [x, y1 - 0.36],
        [x + w, y1 - 0.36],
        [x + w, y1 - 0.72],
        [x, y1 - 0.72],
      ],
      0.015,
      0.6,
    );
    if (fine === 1 && d > 5)
      for (const s of [1, -1]) {
        cuts.length = 0;
        s > 0 ? p.right(x + w) : p.left(x);
        const e0 = s > 0 ? -z : z - d;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < 3; i++) {
            const b = y1 - 2.35 - j * 2.7;
            if (b < y0 + 0.2 || r() < 0.22) continue;
            pane(
              e0 + 0.85 + i * 2.8,
              b,
              1,
              1.5,
              o.lit && r() < o.lit ? 'lit' : r() < 0.4 ? 'shut' : 'sash',
              sc,
            );
          }
        p.line(
          [
            [e0, y1 - 0.36],
            [e0 + d, y1 - 0.36],
          ],
          0.06,
          { z: 0.02 },
        );
        bricks(e0 + 0.2, y0 + 1, e0 + d - 0.2, y1 - 0.6, Math.round(d * h * 0.12));
        p.front(z);
      }
    if (o.gable) {
      const g = o.gable,
        e = 0.35,
        A = [x - e, y1, z + e],
        up = [0, g, -d / 2],
        len = Math.hypot(g, d / 2 + e);
      p.on(A, [1, 0, 0], [0, g / len, -(d / 2 + e) / len]);
      const W = w + e * 2;
      p.fill(box(0, 0, W, len), top);
      p.edges(box(0, 0, W, len), 0.06 * fine);
      for (let v = 0.35; v < len - 0.1; v += 0.36)
        for (let a = 0.1 + (Math.round(v / 0.36) % 2) * 0.22; a < W - 0.4; a += 0.44)
          if (r() < (o.tiles ?? 0.6))
            p.line(
              [
                [a, v],
                [a + 0.11, v - 0.09],
                [a + 0.31, v - 0.09],
                [a + 0.42, v],
              ],
              0.026,
              { smooth: true, step: 0.3 },
            );
      p.right(x + w).fill(
        [
          [-z, y1],
          [-z + d, y1],
          [-z + d / 2, y1 + g],
        ],
        shade(wall),
      );
      p.left(x).fill(
        [
          [z - d, y1],
          [z, y1],
          [z - d / 2, y1 + g],
        ],
        shade(wall),
      );
      p.front(z);
      return y1 + g;
    }
    const q = 0.42;
    block(x, y1, z, w, q, 0.22, I.paper, shade(I.paper), I.paper, 0.045 * fine);
    block(x, y1, z, 0.22, q, d, I.paper, shade(I.paper), I.paper, 0.03);
    block(x + w - 0.22, y1, z, 0.22, q, d, I.paper, shade(I.paper), I.paper, 0.03);
    return y1;
  };

  // --- the far town: colour alone, no line at all
  for (const [z, y, c, hh, n] of [
    [-88, -6, [0, 0.1, 0.16, 0.16], 26, 1],
    [-62, -6, [0.1, 0.22, 0.1, 0.1], 19, 2],
  ]) {
    p.front(z);
    let x = -70;
    while (x < 340) {
      const w = 5 + r() * 8,
        h = hh * (0.45 + 0.55 * r());
      const q =
        r() < 0.45
          ? [
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x + w / 2, y + h + 2 + r() * 4],
              [x, y + h],
            ]
          : [
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x + w * 0.7, y + h],
              [x + w * 0.7, y + h + 1.4],
              [x + w * 0.5, y + h + 1.4],
              [x + w * 0.5, y + h],
              [x, y + h],
            ];
      p.fill(q, tint(c, 0.8 + 0.5 * r()));
      x += w * (0.9 + r() * 0.5);
    }
  }
  // --- two rows of houses behind the street
  let x = -44;
  while (x < 318) {
    const w = 6 + r() * 5,
      h = 7 + r() * 6,
      g = r() < 0.6 ? 1.6 + r() * 2 : 0;
    house(x, w, -4, h, -34 - r() * 4, 7, {
      wall: tint(pick(WALLS), 0.55),
      roof: tint(pick(ROOFS), 0.6),
      gable: g,
      fine: 0.45,
      tiles: 0.12,
      pane: 'sash',
    });
    x += w + r() * 1.6;
  }
  const near = (a, b) => X.some((c, i) => c > a - 11 && c < b + 11 && i !== 1);
  x = -36;
  while (x < 306) {
    const w = 6 + r() * 5,
      low = near(x, x + w),
      h = low ? 3 + r() * 3.4 : 5 + r() * 6,
      g = r() < 0.65 ? 1.8 + r() * 1.8 : 0,
      z = -15 - r() * 3,
      y = house(x, w, -3, h, z, 7, { gable: g, fine: 0.75, tiles: 0.4, wall: pick(WALLS) });
    if (r() < 0.7) chimney(x + w * (0.2 + r() * 0.5), y - (g ? 0.8 : 0), z - 3.6, 1.5 + r());
    if (r() < 0.3 && !g) tank(x + w * 0.5, y, z - 3.4, 0.9);
    if (r() < 0.4) aerial(x + w * 0.8, y - (g ? 0.6 : 0), z - 3.4, 2.4);
    x += w + r() * 2;
  }

  // --- the roofs the chase runs over
  const roof = (x0, w, y, o = {}) => {
    house(x0, w, -5, y + 5, 0, 9, { ...o });
    plats.push([x0, x0 + w, y, -1.3]);
  };
  const S0 = tall ? [-9, 18, 3.2] : [-17, 34, 1.9];
  roof(...S0, { wall: I.ice, flat: I.lilac, pane: tall ? 'box' : 'shut' });
  for (const [a, w, y, o] of [
    [-42, 11, 3.4, {}],
    [-30, 12, 1.2, { gable: 0 }],
    [18.5, 9, 3.2, {}],
    [28.8, 8, 5.2, { wall: I.sun }],
    [38, 9, 3.8, { wall: I.blush }],
  ])
    roof(a, w, y, o);
  chimney(20, 3.2, -3.4, 1.8);
  tank(24.4, 3.2, -4.6, 1.1);
  aerial(31, 5.2, -3, 3);
  chimney(33.6, 5.2, -4, 2);
  pot(29.6, 5.6, -0.9);
  pot(40.4, 4.2, -0.8);
  pot(41.2, 4.2, -0.9, 0.8);
  aerial(44.6, 3.8, -3.6, 2.6);
  chimney(-26, 1.2, -4, 2);
  tank(-36, 3.4, -4.4);

  // --- stop 0: the name, as high as a house
  const gap = tall ? 0.17 : 0.3,
    D = tall ? 0.8 : 1.15,
    name = (words.name || 'PRANAV GARG').toUpperCase().split(' '),
    rows = (
      band != null
        ? [[band, 3, 6]]
        : tall
          ? [
              [name[0], 11.75, 4.3],
              [name[1] || '', 5.8, 5.3],
            ]
          : [
              [name[0], 8.9, 4.6],
              [name[1] || '', 3.0, 5.25],
            ]
    )
      .filter((q) => q[0])
      .map(([s, y, h]) => {
        const full = band != null ? s.length * 4.4 : tall ? 9.15 : 22.4,
          one = [...s].reduce((q, c) => q + letter(c, h, 1).w, 0);
        return [s, -full / 2 - (tall ? 0.12 : 0.2), y, h, (full - gap * (s.length - 1)) / one];
      });
  const cut = (c, x, y, h, sx, face, side, kind) => {
    const g = letter(c, h, sx),
      t = things.add(x + g.w / 2, y + h * 0.5, 0, { kind, c, w: g.w, h, x0: x, y0: y });
    p.o = t.id;
    const S = g.shape.map((s) => s.map(([a, b]) => [a + x, b + y])),
      back = tall ? [0.3, -0.26, -D] : [0.42, -0.36, -D];
    p.front(0).fill(
      S[0],
      (q) => {
        const k = clamp((q[1] - y) / h);
        return [mix(1, 0.62, k), mix(0.6, 1, k), 0, 0];
      },
      { holes: S.slice(1), loose: 0.95, step: 0.55, strings: 3 },
    );
    S.forEach((s, k) => {
      const n = s.length,
        O = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        const a = s[i],
          b = s[(i + 1) % n],
          c0 = s[(i + n - 1) % n],
          A = [a[0], a[1], 0],
          B = [b[0], b[1], 0],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          f = (dx * back[1] - dy * back[0]) * (k ? 1 : 1),
          under = dx < 0 ? 0 : 1;
        quad(
          A,
          B,
          [a[0] + back[0], a[1] + back[1], back[2]],
          dy > Math.abs(dx) || under ? side[1] : side[0],
          { loose: 0.3 },
        );
        const tn = Math.abs(
          Math.atan2(
            Math.sin(Math.atan2(dy, dx) - Math.atan2(a[1] - c0[1], a[0] - c0[0])),
            Math.cos(Math.atan2(dy, dx) - Math.atan2(a[1] - c0[1], a[0] - c0[0])),
          ),
        );
        if (tn > 0.45 && !inside(S, a[0] + back[0] * 0.16, a[1] + back[1] * 0.16))
          seg(A, [a[0] + back[0], a[1] + back[1], back[2]], 0.055, { over: 0, a: 0.8, b: 0.6 });
      }
      p.on([back[0], back[1], back[2]], [1, 0, 0], [0, 1, 0]).outline(s, 0.055, { z: 0 });
      p.front(0).outline(s, tall ? 0.085 : 0.105, { z: 0.03 });
    });
    p.o = 0;
    return t;
  };
  for (const [s, x0, y, h, sx] of rows) {
    let a = x0;
    const wid = [...s].reduce((q, c) => q + letter(c, h, sx).w + gap, -gap); // the scaffold they stand on
    for (const k of [-0.12, -1.35]) {
      p.front(k - D * 0.2);
      p.line(
        [
          [x0 - 0.7, y - 0.12],
          [x0 + wid + 0.7, y - 0.1],
        ],
        0.11,
      );
      p.line(
        [
          [x0 - 0.7, y - 0.34],
          [x0 + wid + 0.7, y - 0.32],
        ],
        0.05,
      );
    }
    for (let q = x0 - 0.4; q < x0 + wid + 0.6; q += 0.62)
      p.front(-0.5).line(
        [
          [q, y - 0.34],
          [q + 0.3, y - 0.12],
        ],
        0.03,
      );
    const y0 = !rows[1] || s === rows[1][0] ? S0[2] : rows[1][2] + rows[1][3] * 0.2;
    p.front(-2.2);
    for (let q = 0; q <= 5; q++) {
      const c = x0 + (wid * q) / 5;
      p.line(
        [
          [c, y0],
          [c, y + h * 0.8],
        ],
        0.075,
      );
      if (q) {
        const b = x0 + (wid * (q - 1)) / 5;
        for (let m = y0; m < y + h * 0.7; m += 2.6) {
          p.line(
            [
              [b, m],
              [c, m + 2.5],
            ],
            0.03,
          );
          p.line(
            [
              [c, m + 0.1],
              [b, m + 2.5],
            ],
            0.03,
          );
          p.line(
            [
              [b, m],
              [c, m],
            ],
            0.045,
          );
        }
      }
    }
    [...s].forEach((c) => {
      const t = cut(
        c,
        a,
        y,
        h,
        sx,
        I.red,
        [
          [0.1, 0.25, 1, 0.55],
          [0, 0.7, 1, 1],
        ],
        'letter',
      );
      sets.letters.push(t);
      a += t.w + gap;
    });
  }
  for (const t of sets.letters) {
    p.front(-3.4);
    p.o = 0;
  }
  if (!tall) {
    pot(-15.4, 2.3, -0.8, 1.2);
    pot(-14.5, 2.3, -0.9);
    chimney(13.8, 1.9, -5, 2.4, 1.2);
    aerial(-14.2, 1.9, -5, 5);
  }

  // --- stop 1: the market. A wall of shops, awnings to bounce on, three signs that say something
  const m = X[1],
    M = tall ? [-7, 14] : [-15, 30],
    ay = 2.5;
  roof(m + M[0], M[1], tall ? 19.6 : 12.3, {
    wall: I.cream,
    skip: (a, b) =>
      tall
        ? b < 20 && Math.abs(a - m) < 6
        : (b < 8 && Math.abs(a - m) < 12) || (a < m - 1.2 && b < 12) || b < 4.4,
  });
  p.front(0);
  const J = tall ? [-4.5, 14.9, 4.5, 18.6] : [-11, 8.05, -1.6, 11.3];
  {
    const [a, b, c, d] = J,
      q = box(m + a, b, m + c, d);
    p.fill(q, I.paper, { z: 0.3 });
    p.edges(q, 0.09, { z: 0.32 });
    p.edges(box(m + a + 0.16, b + 0.16, m + c - 0.16, d - 0.16), 0.035, { z: 0.32 });
    quad([m + a, b, 0.3], [m + c, b, 0.3], [m + a, b, 0], I.violet);
    shadow(
      q.map(([x, y]) => [x + 0.5, y - 0.42]),
      0.02,
      0.5,
    );
    boards.job = {
      stop: 1,
      em: tall ? 19 : 20,
      c: [
        [m + a + 0.5, d - 0.4, 0.33],
        [m + c - 0.5, d - 0.4, 0.33],
        [m + c - 0.5, b + 0.4, 0.33],
        [m + a + 0.5, b + 0.4, 0.33],
      ],
    };
    if (!tall)
      shadow(
        [
          [m - 3, -0.6],
          [m + 15, -0.6],
          [m + 15, 9.6],
          [m + 12.6, 9.6],
          [m + 12.6, 11],
          [m + 11.4, 11],
          [m + 11.4, 9.1],
          [m + 7.6, 7.6],
          [m + 6.5, 8.7],
          [m + 5.2, 6.6],
          [m - 3, 3.5],
        ],
        0.017,
        0.3,
      );
  }
  const signs = tall
      ? [
          [-4.35, 11.35, 8.7, 2.95],
          [-4.35, 7.95, 8.7, 2.95],
          [-4.35, 4.55, 8.7, 2.95],
        ]
      : [
          [-10.9, 5.2, 6.7, 2.65],
          [-3.5, 5.05, 6.9, 2.75],
          [4.2, 5.3, 6.6, 2.65],
        ],
    sc = [I.sun, [0, 0.3, 0, 0], [0.3, 0, 0.3, 0]];
  signs.forEach(([a, y, w, h], i) => {
    const t = things.add(m + a + w / 2, y + h + 0.5, 1.2, { kind: 'sign', w, h }),
      x0 = m + a;
    p.o = 0;
    for (const k of [0.18, 0.82]) seg([x0 + w * k, y + h + 0.62, 0], [x0 + w * k, y + h + 0.62, 1.35], 0.07);
    p.o = t.id;
    for (const k of [0.18, 0.82]) {
      p.front(1.2);
      p.line(
        [
          [x0 + w * k, y + h + 0.6],
          [x0 + w * k, y + h],
        ],
        0.05,
      );
    }
    const q = [
      [x0, y + 0.1],
      [x0 + 0.1, y],
      [x0 + w - 0.1, y + 0.03],
      [x0 + w, y + 0.14],
      [x0 + w - 0.02, y + h - 0.1],
      [x0 + w - 0.12, y + h],
      [x0 + 0.12, y + h + 0.02],
      [x0 + 0.02, y + h - 0.12],
    ];
    p.front(1.2).fill(q, sc[i], { step: 0.8, loose: 0.8, strings: 3 });
    p.outline(q, 0.085);
    p.edges(box(x0 + 0.16, y + 0.16, x0 + w - 0.16, y + h - 0.16), 0.03);
    quad([x0, y, 1.2], [x0 + w, y, 1.2], [x0, y, 1.05], [0, 0, 0.6, 1]);
    p.o = 0;
    p.front(0.02);
    shadow(
      [
        [x0 + 0.5, y - 0.45],
        [x0 + w + 0.5, y - 0.45],
        [x0 + w + 0.5, y + h - 0.4],
        [x0 + 0.5, y + h - 0.4],
      ],
      0.0,
      0.5,
    );
    t.board = boards['talk' + i] = {
      stop: 1,
      em: tall ? 21 : 17.5,
      t,
      c: [
        [x0 + 0.34, y + h - 0.3, 1.23],
        [x0 + w - 0.34, y + h - 0.3, 1.23],
        [x0 + w - 0.34, y + 0.28, 1.23],
        [x0 + 0.34, y + 0.28, 1.23],
      ],
    };
    sets[`sign${i}`] = t;
  });
  // shops under them
  const shop = (a, w, c1, c2, goods) => {
    const z1 = 2.6,
      x0 = m + a;
    p.front(0);
    p.fill(box(x0 + 0.1, -0.6, x0 + w - 0.1, 2.3), [0, 0.1, 0.5, 0.8], { z: 0.01 });
    p.fill(box(x0 + 0.1, 0.9, x0 + w - 0.1, 2.3), N, { black: 0.97, only: 4, z: 0.015 });
    p.edges(box(x0 + 0.1, -0.6, x0 + w - 0.1, 2.3), 0.06);
    const t = things.add(x0 + w / 2, 3.1, 0, { kind: 'awning', x0, x1: x0 + w, soft: 1.25 });
    sets.awnings.push(t);
    p.o = t.id;
    const n = Math.round(w / 0.8),
      sw = w / n,
      B = [0, -0.75, z1],
      bl = Math.hypot(0.75, z1);
    p.on([x0, 3.15, 0], [1, 0, 0], [0, -0.75 / bl, z1 / bl]);
    for (let i = 0; i < n; i++) {
      p.fill(box(i * sw, 0, (i + 1) * sw, bl), i % 2 ? c1 : c2, { loose: 0.5, strings: i % 2 ? 2 : 0 });
      p.line(
        [
          [i * sw, 0],
          [i * sw, bl],
        ],
        0.03,
        { z: -0.02 },
      );
    }
    p.edges(box(0, 0, w, bl), 0.06, { z: -0.02 });
    p.front(z1);
    for (let i = 0; i < n; i++) {
      const q = [
        [x0 + i * sw, 2.4],
        [x0 + (i + 1) * sw, 2.4],
        ...ring(x0 + (i + 0.5) * sw, 2.06, sw / 2, 0.2, 7, 0, -Math.PI),
      ];
      p.fill(q, i % 2 ? c1 : c2, { loose: 0.8 });
      p.line(ring(x0 + (i + 0.5) * sw, 2.06, sw / 2, 0.2, 8, 0, -Math.PI), 0.05);
      p.line(
        [
          [x0 + i * sw, 2.4],
          [x0 + i * sw, 2.05],
        ],
        0.035,
      );
    }
    p.line(
      [
        [x0, 2.4],
        [x0 + w, 2.4],
      ],
      0.06,
    );
    p.o = 0;
    seg([x0 + 0.1, 2.35, z1 - 0.1], [x0 + 0.1, -0.6, z1 - 0.1], 0.06);
    seg([x0 + w - 0.1, 2.35, z1 - 0.1], [x0 + w - 0.1, -0.6, z1 - 0.1], 0.06);
    p.front(0);
    shadow(box(x0, 1.1, x0 + w, 2.9), 0.02, 0.55);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < Math.floor((w - 0.5) / 1.15); i++) {
        const cx = x0 + 0.35 + i * 1.15,
          cy = -0.45 + j * 0.62,
          cz = 2.2 - j * 0.7;
        block(cx, cy, cz, 1.05, 0.42, 0.6, I.sand, shade(I.sand), I.violet, 0.04);
        p.front(cz);
        p.line(
          [
            [cx, cy + 0.2],
            [cx + 1.05, cy + 0.2],
          ],
          0.025,
        );
        const g = goods[(i + j * 2) % goods.length];
        for (let k = 0; k < 9; k++) {
          const gx = cx + 0.13 + (k % 5) * 0.2 + (k > 4 ? 0.1 : 0),
            gy = cy + 0.48 + (k > 4 ? 0.15 : 0);
          p.front(cz - 0.15 - (k > 4 ? 0.05 : 0)).fill(ring(gx, gy, 0.115, 0.11, 10), g, { z: k * 0.002 });
          p.line(ring(gx, gy, 0.115, 0.11, 9, -2.6, 1.6), 0.03, { z: 0.03 });
        }
      }
  };
  if (tall) {
    shop(-6.6, 4.3, I.pink, I.paper, [I.red, I.leaf, I.amber]);
    shop(-2.1, 4.2, I.blue, I.paper, [I.amber, I.pink]);
    shop(2.3, 4.3, I.sun, I.pink, [I.leaf, I.violet]);
  } else {
    shop(-14.6, 5.4, I.blue, I.paper, [I.amber, I.leaf]);
    shop(-8.7, 5.6, I.pink, I.paper, [I.red, I.leaf, I.amber]);
    shop(-2.6, 5.6, I.sun, I.pink, [I.violet, I.amber]);
    shop(3.5, 5.6, I.blue, I.sun, [I.pink, I.leaf]);
    shop(9.6, 5.2, I.red, I.paper, [I.leaf, I.sun]);
  }
  p.top(-0.6).fill(box(m - 24, -14, m + 24, 2), I.sand);
  p.fill(box(m - 24, -14, m + 24, -3.4), I.lilac, { z: 0.01 });
  for (let i = 0; i < 46; i++) {
    const a = m - 14 + r() * 28,
      b = -3.6 - r() * 5;
    p.line(
      [
        [a, b],
        [a + 0.5 + r(), b + 0.02],
      ],
      0.03,
    );
    if (r() < 0.6)
      p.line(
        [
          [a + 0.2, b],
          [a + 0.25, b - 0.4],
        ],
        0.025,
      );
  }
  wire([m - 13, 4.2, 4.6], [m + 13, 4.4, 4.6], 0.7);
  // people. One of them reads the paper and nothing whatever puts him out of register
  const person = (x, y, z, s, o) => {
    const still = o.still ? 1 : 0,
      t = still ? null : things.add(x, y, z, { kind: 'folk', y0: y, soft: 1.2 });
    if (t) sets.folk.push(t);
    p.o = t ? t.id : 0;
    const f = (q, c, k = {}) =>
        p.fill(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          c,
          { still, loose: t ? 0.7 : 0, ...k },
        ),
      l = (q, w, k = {}) =>
        p.line(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          w,
          k,
        ),
      e = (q, w = 0.05, k) =>
        p.outline(
          q.map(([a, b]) => [x + a * s, y + b * s]),
          w,
          k,
        );
    p.front(z);
    for (const a of [-0.16, 0.14]) {
      const q = [
        [a - 0.09, 0],
        [a + 0.1, 0],
        [a + 0.09, 0.7],
        [a - 0.08, 0.7],
      ];
      f(q, o.legs || I.violet, { z: -0.02 });
      e(q, 0.035, { z: -0.01 });
      f(
        [
          [a - 0.11, -0.05],
          [a + 0.24, -0.05],
          [a + 0.2, 0.07],
          [a - 0.09, 0.08],
        ],
        N,
        { black: 1, z: 0 },
      );
    }
    const coat = [
      [-0.42, 0.55],
      [0.44, 0.53],
      [0.36, 1.1],
      [0.3, 1.55],
      [0.14, 1.68],
      [-0.14, 1.68],
      [-0.3, 1.53],
      [-0.34, 1.1],
    ];
    f(coat, o.coat, { z: 0.02, strings: t ? 3 : 0 });
    f(
      [
        [0.1, 0.54],
        [0.44, 0.53],
        [0.36, 1.1],
        [0.3, 1.55],
        [0.14, 1.66],
      ],
      [0, 0, 0, 0.7],
      { only: 3, z: 0.025 },
    );
    e(coat, 0.05, { z: 0.035 });
    l(
      [
        [0, 0.56],
        [0.01, 1.3],
        [0, 1.62],
      ],
      0.03,
      { z: 0.04 },
    );
    f(ring(0.02, 1.9, 0.2, 0.23, 16), o.skin || [0.35, 0.22, 0, 0], { z: 0.05 });
    l(ring(0.02, 1.9, 0.2, 0.23, 16, -0.4, 5.4), 0.04, { z: 0.06 });
    if (o.beard)
      f(
        [
          [-0.16, 1.86],
          [0.22, 1.86],
          [0.14, 1.62],
          [0.02, 1.52],
          [-0.1, 1.62],
        ],
        N,
        { z: 0.06, black: 0.0 },
      );
    l(
      [
        [0.1, 1.93],
        [0.12, 1.9],
      ],
      0.05,
      { z: 0.07 },
    );
    l(
      [
        [0.2, 1.9],
        [0.27, 1.84],
        [0.2, 1.82],
      ],
      0.03,
      { z: 0.07 },
    );
    if (o.hat === 'cap') {
      const q = [
        [-0.24, 1.98],
        [0.38, 1.98],
        [0.32, 2.05],
        [0.2, 2.12],
        [0.12, 2.22],
        [-0.14, 2.22],
        [-0.23, 2.1],
      ];
      f(q, o.hc || I.blue, { z: 0.08 });
      e(q, 0.04, { z: 0.09 });
    } else if (o.hat === 'brim') {
      const q = [
        [-0.42, 2.0],
        [0.46, 2.02],
        [0.44, 2.08],
        [0.2, 2.1],
        [0.16, 2.36],
        [-0.14, 2.38],
        [-0.2, 2.1],
        [-0.42, 2.07],
      ];
      f(q, o.hc || I.coral, { z: 0.08 });
      e(q, 0.045, { z: 0.09 });
    } else {
      const q = [...ring(0.0, 1.98, 0.27, 0.24, 12, -0.1, Math.PI + 0.5), [-0.26, 1.72], [-0.12, 1.86]];
      f(q, N, { black: 1, z: 0.045 });
    }
    if (o.paper) {
      const q = [
        [0.0, 0.98],
        [0.86, 1.02],
        [0.88, 1.62],
        [0.02, 1.58],
      ];
      f(q, I.paper, { z: 0.1 });
      e(q, 0.045, { z: 0.12 });
      l(
        [
          [0.44, 1.0],
          [0.45, 1.6],
        ],
        0.03,
        { z: 0.12 },
      );
      for (let i = 0; i < 6; i++)
        for (const a of [0.07, 0.5])
          l(
            [
              [a, 1.08 + i * 0.08],
              [a + 0.3, 1.085 + i * 0.08],
            ],
            0.018,
            { z: 0.12 },
          );
      l(
        [
          [-0.3, 1.5],
          [-0.1, 1.2],
          [0.1, 1.22],
        ],
        0.05,
        { z: 0.13 },
      );
    } else if (o.basket) {
      l(
        [
          [0.28, 1.5],
          [0.46, 1.2],
          [0.42, 0.98],
        ],
        0.05,
        { z: 0.07 },
      );
      const q = [
        [0.2, 0.62],
        [0.72, 0.62],
        [0.8, 0.94],
        [0.12, 0.94],
      ];
      f(q, I.amber, { z: 0.1 });
      e(q, 0.045, { z: 0.12 });
      for (let i = 1; i < 5; i++)
        l(
          [
            [0.16 + i * 0.12, 0.64],
            [0.12 + i * 0.14, 0.92],
          ],
          0.02,
          { z: 0.12 },
        );
      f(ring(0.34, 1.0, 0.12, 0.11, 9), I.red, { z: 0.09 });
      f(ring(0.54, 1.02, 0.13, 0.12, 9), I.leaf, { z: 0.09 });
      l(ring(0.46, 0.9, 0.26, 0.5, 12, 0.2, 2.94), 0.035, { z: 0.09 });
    } else {
      l(
        [
          [-0.3, 1.5],
          [-0.5, 1.18],
          [-0.44, 0.86],
        ],
        0.055,
        { z: 0.07 },
      );
      l(
        [
          [0.3, 1.5],
          [0.52, 1.26],
          [0.66, 1.5],
        ],
        0.055,
        { z: 0.07 },
      );
    }
    p.o = 0;
    return t;
  };
  const fy = -0.6;
  if (tall) {
    person(m - 3.6, fy, 4.4, 1.05, {
      coat: I.blue,
      hat: 'cap',
      paper: 1,
      still: 1,
      legs: I.violet,
      beard: 1,
    });
    person(m + 0.2, fy, 3.6, 1, { coat: I.red, hat: 'brim', hc: I.sun, basket: 1, legs: I.paper });
    person(m + 3.4, fy, 4, 0.95, { coat: I.leaf, hat: 0 });
  } else {
    person(m - 9.6, fy, 5, 1.15, { coat: I.blue, hat: 'cap', paper: 1, still: 1, legs: I.violet, beard: 1 });
    person(m - 4.8, fy, 3.6, 1.05, { coat: I.red, hat: 'brim', hc: I.sun, basket: 1, legs: I.paper });
    person(m + 1, fy, 4.2, 1.08, { coat: I.leaf, hat: 0, legs: I.blue });
    person(m + 6.4, fy, 3.8, 1, { coat: I.sun, hat: 'cap', hc: I.pink, basket: 1 });
    person(m + 10.6, fy, 5, 1.12, { coat: I.pink, hat: 'brim', hc: I.blue });
  }

  // --- between: more roofs, up to the railway
  for (const [a, w, y, o] of [
    [79, 8, 8.6, {}],
    [88, 9, 6.2, { wall: I.amber }],
    [98.4, 9, 4.6, { wall: I.ice }],
  ])
    roof(a, w, y, o);
  if (tall) {
    roof(m + 8, 8, 10, {});
    roof(m - 16, 8, 8, {});
  }
  tank(83, 8.6, -4.6, 1);
  chimney(90, 6.2, -3.4, 2);
  aerial(95, 6.2, -3.4, 3);
  chimney(100.4, 4.6, -4, 1.8);
  pot(103.5, 5, -0.8);
  pot(104.4, 5, -0.9, 0.8);

  // --- stop 2: a train on a viaduct, with the studio's name on its side
  const t2 = X[2],
    vy = tall ? 2.6 : 1.7,
    ay2 = vy - 4.35;
  p.front(0.4);
  for (let a = t2 - 26; a < t2 + 36; a += 9) {
    const q = [
      [a, -6],
      [a, vy],
      [a + 9, vy],
      [a + 9, -6],
      [a + 8.1, -6],
      ...ring(a + 4.5, ay2, 3.6, 3.3, 14, 0, Math.PI),
      [a + 0.9, -6],
    ];
    p.fill(q, I.coral);
    p.line(
      [
        [a + 0.9, -6],
        [a + 0.9, ay2],
      ],
      0.06,
    );
    p.line(
      [
        [a + 8.1, -6],
        [a + 8.1, ay2],
      ],
      0.08,
    );
    p.line(ring(a + 4.5, ay2, 3.6, 3.3, 20, 0, Math.PI), 0.09);
    p.line(ring(a + 4.5, ay2, 3.95, 3.65, 20, 0.1, Math.PI - 0.1), 0.035);
    for (let i = 1; i < 12; i++) {
      const t = (Math.PI * i) / 12;
      p.line(
        [
          [a + 4.5 + 3.6 * Math.cos(t), ay2 + 3.3 * Math.sin(t)],
          [a + 4.5 + 3.95 * Math.cos(t), ay2 + 3.65 * Math.sin(t)],
        ],
        0.03,
      );
    }
    bricks(a + 0.1, vy - 0.9, a + 9, vy - 0.3, 16);
  }
  p.fill(box(t2 - 26, vy - 0.34, t2 + 37, vy), I.paper, { z: 0.1 });
  p.line(
    [
      [t2 - 26, vy - 0.34],
      [t2 + 37, vy - 0.34],
    ],
    0.08,
    { z: 0.12 },
  );
  p.line(
    [
      [t2 - 26, vy],
      [t2 + 37, vy],
    ],
    0.06,
    { z: 0.12 },
  );
  p.top(vy).fill(box(t2 - 26, -0.5, t2 + 37, 6), I.lilac);
  const C = tall ? [-4.85, 9.7, 12.3] : [-11, 22, 7.5],
    train = things.add(t2, vy, 0, { kind: 'train', cap: 1.6, soft: 0.8 }),
    cy = vy + 1.15;
  sets.train = train;
  p.o = train.id;
  {
    const [a, w, h] = C,
      x0 = t2 + a,
      x1 = x0 + w,
      y1 = cy + h;
    p.front(0);
    const body = [
      [x0 + 0.3, cy],
      [x1 - 0.3, cy],
      [x1, cy + 0.3],
      [x1, y1 - 0.7],
      [x1 - 0.8, y1],
      [x0 + 0.8, y1],
      [x0, y1 - 0.7],
      [x0, cy + 0.3],
    ];
    p.fill(body, I.paper, { loose: 0.4, step: 1.5, strings: 2 });
    const band = box(x0 + 0.02, cy + 0.3, x1 - 0.02, cy + 0.95);
    p.fill(band, I.red, { z: 0.01, loose: 0.5, strings: 1 });
    p.fill(box(x0 + 0.02, y1 - 1.15, x1 - 0.02, y1 - 0.72), I.blue, { z: 0.01, loose: 0.5, strings: 1 });
    p.outline(body, 0.1, { z: 0.04 });
    for (const y of [cy + 0.3, cy + 0.95, y1 - 1.15, y1 - 0.72])
      p.line(
        [
          [x0, y],
          [x1, y],
        ],
        0.045,
        { z: 0.04 },
      );
    for (let q = x0 + 0.4; q < x1; q += 0.55)
      p.line(
        [
          [q, cy + 0.62],
          [q + 0.03, cy + 0.62],
        ],
        0.05,
        { z: 0.04, a: 1, b: 1 },
      );
    p.right(x1).fill(box(0, cy, 3.4, y1 - 0.3), [0, 0.1, 0.6, 0.9]);
    p.edges(box(0, cy, 3.4, y1 - 0.3), 0.06);
    p.top(y1).fill(box(x0 + 0.8, 0, x1 - 0.8, 3.4), I.violet);
    p.edges(box(x0 + 0.8, 0, x1 - 0.8, 3.4), 0.05);
    p.fill(box(x0 + 0.2, -0.02, x1 - 0.2, 0.3), I.paper, { z: 0.06 });
    p.front(-0.1).fill(box(x0 + 0.8, cy - 0.5, x1 - 0.8, cy), [0, 0.2, 0.6, 1], { black: 0.9 });
    const nw = tall ? 4 : 8;
    for (let i = 0; i < nw; i++) {
      const c =
          x0 + w * (tall ? [0.13, 0.31, 0.69, 0.87] : [0.07, 0.15, 0.25, 0.33, 0.67, 0.75, 0.85, 0.93])[i],
        R = 0.56;
      p.front(0.12).fill(ring(c, vy + R, R, R, 26), I.sky);
      p.line(ring(c, vy + R, R, R, 26), 0.1);
      p.line(ring(c, vy + R, R * 0.7, R * 0.7, 22), 0.03);
      p.fill(ring(c, vy + R, 0.14, 0.14, 10), N, { black: 1, z: 0.02 });
      for (let k = 0; k < 6; k++)
        p.line(
          [
            [c, vy + R],
            [c + Math.cos((k * TAU) / 6 + 0.3) * R * 0.7, vy + R + Math.sin((k * TAU) / 6 + 0.3) * R * 0.7],
          ],
          0.03,
        );
    }
    // the next carriages, cut off by the picture
    for (const q of tall ? [] : [x1 + 1.1, x0 - 23.1]) {
      p.front(0).fill(box(q, cy, q + 22, y1 - 0.4), I.amber);
      p.edges(box(q, cy, q + 22, y1 - 0.4), 0.09);
      for (let i = 0; i < 7; i++) pane(q + 1 + i * 3, cy + 2, 2, 2.4, 'sash', I.blue);
      p.fill(box(q, cy + 0.3, q + 22, cy + 1), I.red, { z: 0.02 });
      p.line(
        [
          [q, cy + 1],
          [q + 22, cy + 1],
        ],
        0.05,
        { z: 0.04 },
      );
    }
    if (!tall)
      for (const q of [x1, x0 - 1.1])
        p.front(-0.4).line(
          [
            [q, cy + 0.5],
            [q + 1.1, cy + 0.5],
          ],
          0.12,
        );
    plats.push([x0 - 2, x1 + 2, y1, -1.3]);
    sets.deck = y1;
    const R = tall ? 1.95 : 2.35,
      ox = tall ? t2 + 2.3 : t2 + 7.4,
      oy = tall ? cy + 3.3 : cy + 3.72;
    if (tall) for (const a of [-4.2, -2.1]) pane(t2 + a, cy + 1.75, 1.6, 2.5, 'sash');
    sets.mark = { x: ox, y: oy, R };
    p.front(0.02).fill(ring(ox, oy, R * 1.12, R * 1.12, 48), I.paper, { z: 0.03 });
    p.fill(ring(ox, oy, R, R, 48), [1, 0.72, 0, 0], { z: 0.05, loose: 0.6, strings: 4 });
    p.line(ring(ox, oy, R * 1.12, R * 1.12, 48), 0.1, { z: 0.08 });
    p.line(ring(ox, oy, R, R, 48), 0.045, { z: 0.08 });
    boards.studio = {
      stop: 2,
      em: tall ? 20.5 : 28.6,
      t: train,
      c: tall
        ? [
            [t2 - 4.45, y1 - 1.4, 0.1],
            [t2 + 4.5, y1 - 1.4, 0.1],
            [t2 + 4.5, cy + 5.7, 0.1],
            [t2 - 4.45, cy + 5.7, 0.1],
          ]
        : [
            [x0 + 0.7, y1 - 1.3, 0.1],
            [x0 + 15.2, y1 - 1.3, 0.1],
            [x0 + 15.2, cy + 1.05, 0.1],
            [x0 + 0.7, cy + 1.05, 0.1],
          ],
    };
  }
  p.o = 0;
  // C A T, and later E R: nothing of them shows until the bang
  {
    const word = (words.next || '').match(/\b[A-Z]{5}\b/)?.[0] || 'CATER',
      h = tall ? 1.7 : 2.55,
      g = tall ? 0.14 : 0.22,
      s = tall ? 1 : 1,
      W = h * 1.0,
      x0 = t2 + (tall ? -(W * 5 + g * 4) / 2 : -9.6);
    [...word].forEach((c, i) => {
      const a = x0 + i * (W + g),
        y = sets.deck + 0.02,
        t = things.add(a + W / 2, y + h / 2, 0.05, { kind: 'tile', c, x0: a, w: W, h });
      t.k = 0;
      p.o = t.id;
      const q = box(a, y, a + W, y + h),
        ink = [I.paper, I.red, [0.55, 0, 0.3, 0], I.blue, I.sun][i % 5];
      p.front(0.05).fill(q, ink, { loose: 0.9, step: 0.6, strings: 2 });
      const L = letter(c, h * 0.72, 0.9),
        S = L.shape.map((s) => s.map(([u, v]) => [a + (W - L.w) / 2 + u, y + h * 0.14 + v]));
      p.fill(S[0], c === 'A' ? N : [0.5, 0.6, 1, 0.9], {
        holes: S.slice(1),
        z: 0.02,
        loose: 0.8,
        step: 0.6,
        strings: 4,
      });
      S.forEach((s) => p.outline(s, 0.05, { z: 0.05 }));
      quad([a, y, 0.05], [a, y + h, 0.05], [a, y, -0.5], [0, 0.1, 0.7, 1]);
      quad([a + W, y, 0.05], [a + W, y + h, 0.05], [a + W, y, -0.5], [0, 0.1, 0.7, 1]);
      quad([a, y + h, 0.05], [a + W, y + h, 0.05], [a, y + h, -0.5], I.lilac);
      p.front(0.05).edges(q, 0.09, { z: 0.04 });
      p.o = 0;
      sets.tiles.push(t);
    });
  }

  // --- stop 3: washing day, and the posts hung out to dry
  for (const [a, w, y, o] of [
    [150, 9, 6.4, { wall: I.rose }],
    [160, 9, 8.2, { wall: I.cream }],
    [170, 9, 6.6, { wall: I.ice }],
  ])
    roof(a, w, y, o);
  chimney(153, 6.4, -4, 2);
  tank(164.5, 8.2, -4.6, 1);
  aerial(173, 6.6, -3, 3);
  pot(161, 8.6, -0.8);
  const l3 = X[3];
  if (!tall) {
    roof(l3 - 21, 8, 13.6, { wall: I.sky, pane: 'shut', side: [0, 0, 0.92, 0.3] });
    roof(l3 + 13, 9, 13.2, { wall: I.rose, pane: 'box' });
  } else {
    roof(l3 - 14, 8.6, 17, { wall: I.sky, side: [0, 0, 0.92, 0.3] });
    roof(l3 + 5.4, 9, 17, { wall: I.rose });
  }
  p.front(-9).fill(box(l3 - 30, -8, l3 + 30, 1.2), [0.9, 0, 0.8, 0.4]);
  const GREEN = [I.leaf, [0.95, 0, 0.45, 0], [0.8, 0, 0.85, 0.25], [1, 0, 0.62, 0]],
    clump = (x, y, R, z, c) => {
      const n = 8 + Math.floor(r() * 3),
        P = Array.from({ length: n + 1 }, (_, i) => {
          const a = -0.35 + ((Math.PI + 0.7) * i) / n,
            k = R * (0.9 + 0.2 * r());
          return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k];
        }),
        arcs = P.slice(0, -1).map((A, i) => {
          const B = P[i + 1],
            h = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2,
            f = Math.atan2(A[1] - B[1], A[0] - B[0]);
          return Array.from({ length: 7 }, (_, j) => {
            const e = f + (j / 6) * Math.PI;
            return [(A[0] + B[0]) / 2 + Math.cos(e) * h, (A[1] + B[1]) / 2 + Math.sin(e) * h * 0.9];
          });
        });
      p.front(z).fill([...arcs.flat(), [x - R, y - R * 2.4], [x + R, y - R * 2.4]], c);
      p.fill(
        [
          ...arcs.slice(0, 3).flat(),
          [x + R * 0.25, y + R * 0.2],
          [x + R * 0.45, y - R * 2],
          [x + R, y - R * 2],
        ],
        [0, 0, 0, 0.55],
        { only: 3, z: 0.01 },
      );
      for (const q of arcs) p.line(q, 0.07, { smooth: true, z: 0.02 });
      for (let i = 0; i < 6; i++) {
        const a = x + (r() - 0.5) * R * 1.3,
          b = y + (r() - 0.6) * R * 1.1;
        p.line(
          [
            [a, b + 0.1],
            [a + 0.12, b],
            [a + 0.26, b + 0.1],
          ],
          0.04,
          { smooth: true, z: 0.02 },
        );
      }
    };
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 11; i++)
      clump(
        l3 - 15 + i * 3 + (j % 2) * 1.5 + r(),
        1.2 - j * 1.75 + r() * 0.5,
        1.35 + r() * 0.5,
        -8.8 + j * 0.7,
        GREEN[Math.floor(r() * 4)],
      );
  const LINES = tall ? [17.3, 14.75, 12.15, 9.55, 6.95, 4.35] : [12.5, 7.35];
  sets.lines = LINES.map((y) => {
    const a = tall ? l3 - 5.4 : l3 - 13,
      b = tall ? l3 + 5.4 : l3 + 13,
      sag = tall ? 0.16 : 0.5;
    wire([a, y, 1], [b, y, 1], sag, 0.05);
    for (const q of [a, b]) {
      p.front(1);
      p.line(ring(q, y, 0.16, 0.16, 10), 0.06);
      seg([q, y, 1], [q, y + 0.1, -0.2], 0.06);
    }
    return {
      a,
      b,
      y,
      sag,
      at: (x) => {
        const t = clamp((x - a) / (b - a));
        return y - sag * 4 * t * (1 - t);
      },
    };
  });
  plats.push([l3 - 13, l3 + 13, LINES[0] - (tall ? 0.1 : 0.3), 1]);
  const peg = (x, y) => {
    p.front(1.06);
    const q = box(x - 0.05, y - 0.24, x + 0.05, y + 0.14);
    p.fill(q, I.amber, { z: 0.02 });
    p.edges(q, 0.03, { z: 0.03 });
  };
  const sheet = (name, x, li, w, h, ink, em, stripe) => {
    const L = sets.lines[li],
      y = L.at(x + w / 2),
      t = things.add(x + w / 2, y, 1.02, { kind: 'sheet', w, h, soft: 0.8 });
    p.o = t.id;
    const y0 = y - h,
      edge = [],
      n = 8;
    for (let i = 0; i <= n; i++)
      edge.push([x + (w * i) / n, L.at(x + (w * i) / n) - 0.02 - (i % 4 === 2 ? 0.06 : 0)]);
    const bot = Array.from({ length: n + 1 }, (_, i) => [
        x + w * (1 - i / n) + (i === 0 ? 0.06 : i === n ? -0.05 : 0),
        y0 + 0.1 * Math.sin(i * 1.9 + x),
      ]),
      q = [...edge.reverse(), ...bot.reverse()];
    p.front(1.02).fill(q, ink, { step: 0.6, loose: 1, strings: 3 });
    if (stripe)
      for (const k of [0.32, 0.52])
        p.fill(box(x, y0 + k, x + w, y0 + k + 0.1), stripe, { z: 0.01, loose: 1 });
    p.outline(q, 0.07);
    const q0 = tall ? 0.42 : 1;
    for (const k of tall ? [0.09, 0.93] : [0.12, 0.5, 0.88]) {
      const a = x + w * k;
      p.line(
        [
          [a, y - 0.3 * q0],
          [a + 0.06, y - 0.7 * q0],
          [a - 0.02, y - 1.1 * q0],
        ],
        0.03,
        { smooth: true },
      );
      p.line(
        [
          [a + 0.1, y - 0.3 * q0],
          [a + 0.2, y - 0.55 * q0],
        ],
        0.025,
      );
    }
    p.line(
      [
        [x + w * 0.3, y0 + 0.16 * q0],
        [x + w * 0.32, y0 + 0.5 * q0],
      ],
      0.03,
    );
    p.line(
      [
        [x + w * 0.72, y0 + 0.12],
        [x + w * 0.7, y0 + 0.6 * q0],
      ],
      0.03,
    );
    for (const k of [0.06, 0.94]) peg(x + w * k, L.at(x + w * k));
    p.o = 0;
    if (name)
      t.board = boards[name] = {
        stop: 3,
        em,
        t,
        c: [
          [x + 0.36, y - 0.5, 1.05],
          [x + w - 0.36, y - 0.5, 1.05],
          [x + w - 0.36, y0 + (stripe ? 0.7 : 0.3), 1.05],
          [x + 0.36, y0 + (stripe ? 0.7 : 0.3), 1.05],
        ],
      };
    sets.sheets.push(t);
    return t;
  };
  const cloth = (kind, x, li, c) => {
    const L = sets.lines[li],
      y = L.at(x),
      t = things.add(x, y, 1.02, { kind: 'sheet', w: 1.6, h: 1.8, soft: 1 });
    p.o = t.id;
    const S = {
      shirt: [
        [-0.5, 0],
        [-0.2, -0.08],
        [0.2, -0.08],
        [0.5, 0],
        [1.0, -0.5],
        [0.76, -0.8],
        [0.5, -0.56],
        [0.54, -1.7],
        [-0.52, -1.68],
        [-0.5, -0.56],
        [-0.78, -0.8],
        [-1.0, -0.48],
      ],
      pants: [
        [-0.42, 0],
        [0.42, 0],
        [0.56, -1.9],
        [0.14, -1.92],
        [0, -0.62],
        [-0.16, -1.92],
        [-0.56, -1.88],
      ],
      sock: [
        [-0.16, 0],
        [0.16, 0],
        [0.16, -0.6],
        [0.5, -0.78],
        [0.5, -1.0],
        [0.0, -1.0],
        [-0.16, -0.8],
      ],
    }[kind].map(([a, b]) => [x + a, y + b]);
    p.front(1.02).fill(S, c, { step: 0.4, loose: 1, strings: 2 });
    p.outline(S, 0.06);
    if (kind === 'shirt') {
      p.line(
        [
          [x, y - 0.1],
          [x + 0.02, y - 1.66],
        ],
        0.03,
      );
      for (let i = 1; i < 5; i++)
        p.line(
          [
            [x + 0.05, y - i * 0.34],
            [x + 0.09, y - i * 0.34],
          ],
          0.05,
          { a: 1, b: 1 },
        );
      p.line(
        [
          [x + 0.16, y - 0.6],
          [x + 0.4, y - 0.6],
        ],
        0.025,
      );
    }
    peg(x - (kind === 'sock' ? 0 : 0.32), y);
    if (kind !== 'sock') peg(x + 0.32, y);
    p.o = 0;
    sets.sheets.push(t);
  };
  if (tall) {
    sheet('head3', l3 - 4.5, 0, 4.6, 2.0, I.sun, 9);
    sheet('all3', l3 + 0.9, 0, 3.6, 1.8, I.paper, 8.5);
    [0, 1, 2, 3, 4].forEach((i) =>
      sheet(
        'post' + i,
        l3 - 4.5,
        i + 1,
        9,
        2.12,
        [I.paper, [0, 0.22, 0, 0], [0, 0, 0.22, 0], I.paper, [0.4, 0, 0, 0]][i],
        22,
        null,
      ),
    );
  } else {
    sheet('head3', l3 - 11.6, 0, 4.6, 2.6, I.sun, 9);
    sheet('post0', l3 - 6.4, 0, 6.6, 3.5, I.paper, 17, I.pink);
    cloth('shirt', l3 + 1.8, 0, I.pink);
    cloth('sock', l3 + 3.3, 0, I.leaf);
    sheet('post1', l3 + 4.2, 0, 6.6, 3.3, [0, 0, 0.22, 0], 17);
    cloth('pants', l3 + 11.6, 0, I.blue);
    sheet('post2', l3 - 11.8, 1, 7, 3.7, [0, 0.22, 0, 0], 18);
    sheet('post3', l3 - 4.3, 1, 6.7, 3.6, I.paper, 17, I.blue);
    sheet('post4', l3 + 2.9, 1, 5.9, 3.3, [0.4, 0, 0, 0], 15);
    sheet('all3', l3 + 9.2, 1, 3.1, 2.2, I.paper, 7.5);
  }

  // --- stop 4: the last roof. Night, everything calm, everything in register
  for (const [a, w, y, o] of [
    [218, 9, 8, { wall: I.coral }],
    [228, 9, 6, { wall: I.ice }],
    [238, 8.4, 7.6, { wall: I.cream }],
  ])
    roof(a, w, y, { ...o, lit: 0.4 });
  chimney(222, 8, -4, 2);
  aerial(231, 6, -3.4, 3);
  chimney(241, 7.6, -4, 2.2);
  const e = X[4],
    E = tall ? [-8, 16, 9.6] : [-14, 28, 7.6];
  roof(e + E[0], E[1], E[2], {
    wall: I.rose,
    skip: () => true,
    flat: I.lilac,
    cuts: [
      [e + (tall ? -5.2 : -12), 0.4, e + (tall ? 5.2 : 12), 8.8],
      [e - 14, 1, e - 11, 4],
      [e + 11, 2.4, e + 14, 5],
    ],
  });
  sets.end = E[2];
  roof(e - (tall ? 17 : 23.6), 9, 5.4, { lit: 0.5 });
  roof(e + (tall ? 8.4 : 14.6), 10, 6, { lit: 0.5, wall: I.ice });
  chimney(e + (tall ? 4.6 : 9.4), E[2], -3.6, 2.2, 1.3);
  chimney(e - (tall ? 6 : 11.4), E[2], -4.4, 1.8);
  pot(e + (tall ? 3.4 : 7.6), E[2] + 0.42, -0.7, 1.1);
  pot(e - (tall ? 3.8 : 9), E[2] + 0.42, -0.7, 1.2);
  aerial(e + (tall ? 5.6 : 12.6), E[2], -3, 3.4);
  const wins = tall
    ? [
        [-4.5, 5.1, 4.2, 3.1],
        [0.3, 5.1, 4.2, 3.1],
        [-4.5, 1.2, 4.2, 3.1],
        [0.3, 1.2, 4.2, 3.1],
      ]
    : [
        [-11.2, 2.7, 5, 3.4],
        [-5.5, 2.7, 5, 3.4],
        [0.4, 2.7, 5, 3.4],
        [6.1, 2.7, 5, 3.4],
      ];
  wins.forEach(([a, y, w, h], i) => {
    p.front(0);
    const x0 = e + a,
      q = box(x0, y, x0 + w, y + h);
    p.lit = 1;
    p.fill(q, I.sun, { z: 0.14 });
    p.lit = 0;
    p.edges(q, 0.09, { z: 0.16 });
    p.edges(box(x0 - 0.22, y - 0.22, x0 + w + 0.22, y + h + 0.22), 0.05, { z: 0.04 });
    p.fill(box(x0 - 0.4, y - 0.42, x0 + w + 0.4, y - 0.18), I.paper, { z: 0.2 });
    p.edges(box(x0 - 0.4, y - 0.42, x0 + w + 0.4, y - 0.18), 0.06, { z: 0.22 });
    for (const s of [0, 1]) {
      const c = s ? x0 + w : x0,
        d = s ? -0.86 : 0.86,
        g = [
          [c, y + h],
          [c + d * w * 0.24, y + h],
          [c + d * w * 0.16, y + h * 0.55],
          [c + d * w * 0.05, y + h * 0.2],
          [c, y + h * 0.1],
        ];
      p.lit = 1;
      p.fill(g, I.pink, { z: 0.15 });
      p.lit = 0;
      p.line([g[1], g[2], g[3], g[4]], 0.05, { smooth: true, z: 0.17 });
      p.line(
        [
          [c + d * w * 0.12, y + h],
          [c + d * w * 0.08, y + h * 0.5],
        ],
        0.03,
        { z: 0.17 },
      );
    }
    boards['link' + i] = {
      stop: 4,
      em: 4.55,
      c: [
        [x0 + w * 0.17, y + h - 0.5, 0.06],
        [x0 + w * 0.83, y + h - 0.5, 0.06],
        [x0 + w * 0.83, y + 0.2, 0.06],
        [x0 + w * 0.17, y + 0.2, 0.06],
      ],
    };
  });
  for (const [a, y] of tall
    ? []
    : [
        [-13, 1.8],
        [12.4, 3],
      ]) {
    p.front(0);
    pane(e + a - 0.5, y, 1.1, 1.7, 'sash');
  }
  {
    const R = tall ? 5.1 : 5.5,
      mx = e + (tall ? 0.1 : -5.4),
      my = tall ? 14.1 : 12.7;
    sets.moon = [mx, my, R];
    p.front(-11).fill(ring(mx, my, R, R, 60), N, { z: 0, still: 1 });
    p.lit = 0;
    p.line(ring(mx, my, R, R, 60), 0.07);
    for (const [a, b, c] of [
      [1.0, 2.35, 0.2],
      [2.25, -0.3, 0.3],
      [-2.1, -0.75, 0.36],
      [-1.3, 2.3, 0.2],
      [1.2, -1.2, 0.2],
      [-2.45, 0.5, 0.16],
    ])
      p.line(ring(mx + (a * R) / 2.9, my + (b * R) / 2.9, c, c * 0.9, 12, 0.4, 4.2), 0.045);
    boards.moon = {
      stop: 4,
      em: 6.4,
      c: [
        [mx - R * 0.8, my + R * 0.62, -10.9],
        [mx + R * 0.8, my + R * 0.62, -10.9],
        [mx + R * 0.8, my + R * 0.02, -10.9],
        [mx - R * 0.8, my + R * 0.02, -10.9],
      ],
    };
  }
  for (const [a, w, y, o] of [
    [286, 10, 7, {}],
    [298, 10, 5, {}],
  ])
    roof(a, w, y, { ...o, lit: 0.4 });

  // --- things that stand between us and the street, solid black
  const post = (x, z, h) => {
    p.front(z);
    const q = [
      [x - 0.16, -8],
      [x + 0.16, -8],
      [x + 0.09, h],
      [x - 0.09, h],
    ];
    p.fill(q, N, { black: 1 });
    p.fill(
      [
        [x - 0.5, h + 0.3],
        [x + 0.5, h + 0.3],
        [x + 0.36, h + 1.1],
        [x - 0.36, h + 1.1],
      ],
      I.sun,
      { z: 0.01 },
    );
    p.edges(
      [
        [x - 0.5, h + 0.3],
        [x + 0.5, h + 0.3],
        [x + 0.36, h + 1.1],
        [x - 0.36, h + 1.1],
      ],
      0.08,
      { z: 0.03 },
    );
    p.fill(
      [
        [x - 0.56, h + 1.1],
        [x + 0.56, h + 1.1],
        [x, h + 1.6],
      ],
      N,
      { black: 1, z: 0.02 },
    );
    p.fill(box(x - 0.3, h, x + 0.3, h + 0.3), N, { black: 1 });
  };
  for (const [a, z, h] of [
    [27, 9, 6.6],
    [44, 10, 6],
    [82, 9, 9],
    [96, 11, 8.4],
    [155, 10, 8.6],
    [172, 9, 9.6],
    [225, 10, 9.6],
    [240, 9, 9],
  ])
    post(a, z, h);
  for (const [a, b, y, z] of [
    [24, 48, 9.5, 8],
    [78, 104, 12, 9],
    [150, 176, 12, 8],
    [216, 246, 12, 9],
  ]) {
    wire([a, y, z], [b, y + 0.6, z], 1.5, 0.06);
    wire([a, y - 0.7, z], [b, y - 0.1, z], 1.4, 0.05);
  }

  // --- pigeons
  const bird = (x, y, z, s = 1) => {
    const t = things.add(x, y, z, { kind: 'bird', x, y, z, soft: 0.62, cap: 7, home: [x, y, z] });
    birds.push(t);
    p.o = t.id;
    const d = r() < 0.5 ? -1 : 1,
      q = [
        [-0.42, 0.16],
        [-0.1, 0.1],
        [0.16, 0.16],
        [0.27, 0.36],
        [0.24, 0.52],
        [0.12, 0.56],
        [0.03, 0.46],
        [-0.12, 0.34],
        [-0.44, 0.24],
      ].map(([a, b]) => [x + a * d * s, y + b * s]);
    p.front(z).fill(q, pick([I.blue, [0, 0.2, 0.5, 0.3], I.violet, I.sky]), { loose: 0.4, strings: 3 });
    p.line(q, 0.045, { smooth: true, shut: true });
    p.line(
      [
        [x + 0.24 * d * s, y + 0.48 * s],
        [x + 0.36 * d * s, y + 0.44 * s],
      ],
      0.05,
    );
    p.line(
      [
        [x - 0.25 * d * s, y + 0.27 * s],
        [x + 0.05 * d * s, y + 0.22 * s],
      ],
      0.03,
    );
    p.line(
      [
        [x + 0.02 * d, y + 0.12 * s],
        [x + 0.02 * d, y],
      ],
      0.03,
    );
    p.line(
      [
        [x + 0.1 * d, y + 0.12 * s],
        [x + 0.1 * d, y],
      ],
      0.03,
    );
    p.o = 0;
  };
  const L0 = sets.letters;
  for (const i of tall ? [0, 3, 5] : [0, 2, 3, 5, 9])
    if (L0[i])
      bird(L0[i].x0 + L0[i].w * (0.35 + 0.3 * r()), L0[i].y0 + L0[i].h * 1.0, -0.2, tall ? 0.8 : 1.1);
  for (const [a, y] of [
    [21, 3.65],
    [23, 3.65],
    [30.6, 5.65],
    [32, 5.65],
    [42.6, 4.25],
    [80.4, 9.05],
    [92, 6.65],
    [102, 5.05],
    [152, 6.85],
    [166.4, 8.65],
    [220, 8.45],
    [233, 6.45],
    [235, 6.45],
  ])
    bird(a, y, -0.1);
  for (const a of tall ? [-2.6, 1.6] : [-6.4, -5.2, 4.6])
    bird(m + a, tall ? 18.65 : 11.35 + (a > 0 ? 1.4 : 0), 0.1);
  return { pen: p, plats: plats.sort((a, b) => a[0] - b[0]), boards, birds, ...sets, I };
}
export { I as INKS, shade };
