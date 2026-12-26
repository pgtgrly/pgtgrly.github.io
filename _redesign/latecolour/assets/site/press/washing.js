/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth stop: washing day, and the posts hung out to dry.
import { ring, box } from './pen.js';
import { clamp } from '../kit/shape.js';
import { X } from './town.js';
import { I } from './inks.js';

export function washing({
  things,
  tall,
  p,
  r,
  plats,
  boards,
  sets,
  seg,
  chimney,
  tank,
  aerial,
  wire,
  pot,
  roof,
}) {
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
}
