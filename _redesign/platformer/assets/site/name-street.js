/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground they stand on, and what grows round them, hangs off them and flies over them.
import { TAU } from './kit/shape.js';
import { LINE, GREY, GOLD, GREEN } from './pen.js';

const { sin, cos, abs, hypot } = Math;

export function street({ tall, L, art, z, PX, letters, top, mid, base, rx }) {
  // the ground, and what grows round the houses
  const a3 = art(z, 4);
  a3.speed = 90;
  a3.clock = 0.2;

  for (const y of [0, -0.05])
    a3.rule(PX[0] + 0.9, base + y - 0.02, PX[1] - 0.05, base + y, {
      w: 0.07,
      wob: 0.05,
      step: 0.7,
      press: 1.1,
    });
  a3.hatch(
    [PX[0] + 0.9, base - 0.55, PX[1] - 0.1, base - 0.05],
    (u, v) => 0.55 + 0.4 * sin(u * 2.1) - (base - v) * 0.7,
    { angle: 0.75, gap: 0.16, w: 0.05, min: 0.12 },
  );
  const tuft = (X, Y, k = 1) => {
    for (let i = -2; i < 3; i++)
      a3.line(
        [
          [X + i * 0.06, Y],
          [X + i * 0.09 + 0.02, Y + 0.2 * k],
          [X + i * 0.16 + 0.05, Y + (0.42 - abs(i) * 0.07) * k],
        ],
        { w: 0.045, ink: i % 2 ? GREY : GREEN },
      );
  };
  for (const [a, b] of tall
    ? [
        [-6.7, base],
        [6.4, base],
        [-3.1, mid],
      ]
    : [
        [-12.4, base],
        [4.4, base],
        [8.9, base],
        [12.1, base],
        [-3.6, mid],
        [2.1, top],
      ])
    tuft(a, b);
  const A2 = letters[2],
    P1 = letters[0],
    R1 = letters[1],
    N1 = letters[3],
    A1 = letters[4],
    V1 = letters[5],
    G1 = letters[6],
    A3 = letters[7],
    R2 = letters[8],
    G2 = letters[9];
  // a window and a door, chimney smoke, a washing line, a flag
  {
    const t = tall ? 0.7 : 1;
    for (const l of [P1, R1]) {
      const h0 = l.p[1],
        cx = (h0[0][0] + h0[1][0]) / 2;
      a3.rule(cx, h0[0][1], cx, h0[4][1], { w: 0.045 });
      a3.rule(h0[0][0], (h0[0][1] + h0[4][1]) / 2, h0[3][0], (h0[0][1] + h0[4][1]) / 2, { w: 0.045 });
    }
    const dw = 0.36 * t;
    a3.poly(
      [
        [N1.x + 0.24 * t, N1.y],
        [N1.x + 0.24 * t + dw * 1.5, N1.y],
        [N1.x + 0.24 * t + dw * 1.5, N1.y + 1.25 * t],
        [N1.x + 0.24 * t, N1.y + 1.25 * t],
      ],
      { w: 0.05 },
    );
    a3.dot(N1.x + 0.24 * t + dw * 1.2, N1.y + 0.6 * t, 0.045);
    const fl = [A2.x + A2.w / 2, A2.y + A2.h];
    z.flag = [fl[0] + (tall ? 0 : 0.0), fl[1]];
    a3.rule(fl[0], fl[1], fl[0], fl[1] + (tall ? 1.5 : 1.35), { w: 0.07 });
  }
  // sun, cloud and birds up in the margins, a tree at the end of the street
  if (!tall) {
    a3.ring(10.0, 0.3, 0.52, { w: 0.06, ink: GOLD });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.1;
      a3.rule(
        10.0 + cos(a) * 0.7,
        0.3 + sin(a) * 0.7,
        10.0 + cos(a) * (i % 2 ? 0.95 : 1.12),
        0.3 + sin(a) * (i % 2 ? 0.95 : 1.12),
        { w: 0.055, ink: GOLD },
      );
    }
    a3.hatch([9.4, -0.3, 10.6, 0.9], (u, v) => (hypot(u - 10, v - 0.3) < 0.48 ? 0.7 : 0), {
      angle: 0.7,
      gap: 0.1,
      w: 0.06,
      ink: GOLD,
      kind: LINE,
    });
  }
  // ropes and a ladder tie the two streets together
  const ladder = (X, y0, y1, w = 0.3) => {
    for (const s of [-1, 1]) a3.rule(X + s * w, y0, X + s * w * 0.96, y1 + 0.35, { w: 0.06, wob: 0.04 });
    for (let y = y0 + 0.3; y < y1 + 0.1; y += 0.42) a3.rule(X - w, y, X + w, y + 0.03, { w: 0.05 });
    L.ladders.push({ x: X, y0, y1, zone: z });
  };
  const LX = tall ? -6.86 : -12.35;
  ladder(LX, mid - (tall ? 0 : 0), top, tall ? 0.22 : 0.3);
  const RX = tall ? 6.52 : rx + 0.62;
  return { a3, A2, P1, R1, N1, A1, V1, G1, A3, R2, G2, LX, RX };
}
