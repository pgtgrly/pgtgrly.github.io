/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third stop: a train on a viaduct, with the studio’s name on its side and the game’s letters in it.
import { ring, box, letter } from './pen.js';
import { passengers } from './crew.js';
import { TAU } from '../kit/shape.js';
import { X } from './town.js';
import { N, I } from './inks.js';

export function railway({ things, tall, words, p, plats, boards, sets, quad, pane, bricks }) {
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
    const R = tall ? 1.78 : 2.35,
      ox = tall ? t2 + 2.3 : t2 + 7.4,
      oy = tall ? cy + 2.78 : cy + 3.72;
    passengers(p, tall ? [t2 - 4.35, cy + 1.6, 1.75, 2.3, 2.1] : [x0 + 10.85, cy + 1.2, 1.95, 2.15, 2.35]);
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
            [t2 - 4.45, y1 - 1.16, 0.1],
            [t2 + 4.5, y1 - 1.16, 0.1],
            [t2 + 4.5, cy + 4.91, 0.1],
            [t2 - 4.45, cy + 4.91, 0.1],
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
  // the word game's letters, the late ones last: nothing of them shows until the bang
  {
    const row = words.tiles || [],
      few = Math.min(1, 5 / Math.max(1, row.length)),
      h = (tall ? 1.7 : 2.55) * few,
      g = (tall ? 0.14 : 0.22) * few,
      W = h * 1.0,
      x0 = t2 + (tall ? -(W * row.length + g * (row.length - 1)) / 2 : -9.6);
    row.forEach(({ letter: c, late }, i) => {
      const a = x0 + i * (W + g),
        y = sets.deck + 0.02,
        t = things.add(a + W / 2, y + h / 2, 0.05, { kind: 'tile', c, late, x0: a, w: W, h });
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
}
