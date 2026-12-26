/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second stop: a wall of shops, awnings to bounce on, and the talks on their signs.
import { ring, box } from './pen.js';
import { X } from './town.js';
import { N, I, shade } from './inks.js';

export function market({ things, tall, p, r, boards, sets, shadow, seg, quad, block, wire, roof }) {
  // --- stop 1: the market. A wall of shops, awnings to bounce on, three signs that say something
  const m = X[1],
    M = tall ? [-7, 14] : [-15, 30];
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
  return { m };
}
