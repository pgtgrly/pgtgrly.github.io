/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a house front is made of: windows, bricks, chimneys, tanks, aerials, pots, wires.
import { ring, box } from './pen.js';
import { mix, TAU } from '../kit/shape.js';
import { N, I, shade, WALLS, ROOFS } from './inks.js';

export function houses({ p, r, pick, shadow, seg, block }) {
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
  return { pane, bricks, chimney, tank, aerial, wire, pot, house };
}
