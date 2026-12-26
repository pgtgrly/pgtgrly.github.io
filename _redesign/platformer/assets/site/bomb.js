/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb on the badge, shaded in with a pencil round the crack and up to the star.
import { clamp, mix } from './kit/shape.js';
import { LINE } from './pen.js';
const { sin, cos, abs, min, hypot, PI } = Math;

const TURN = 0.985; // which way the neck points
export function bomb({ art, z, X, Y, u, top }) {
  const B = [X - 3.5 * u, Y - 4 * u],
    br = 16.6 * u,
    star = [X + 15 * u, Y + 16.5 * u],
    crack = [
      [8.3, -5.8],
      [5.4, -2.6],
      [2.0, -2.3],
      [-0.3, 1.4],
      [-2.2, 1.8],
    ].map(([a, b]) => [X + a * u, Y - b * u]),
    nearCrack = (x, y) => {
      let m = 9;
      for (let i = 0; i < 4; i++) {
        const [a, b] = crack[i],
          [c, d] = crack[i + 1],
          k = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2));
        m = min(m, hypot(x - a - (c - a) * k, y - b - (d - b) * k) - mix(0.95, 0.25, (i + k) / 4) * u);
      }
      return m;
    };
  const d = art(z, 5, top + 0.005);
  d.speed = 60;
  const inB = (x, y) => hypot(x - B[0], y - B[1]) < br - 0.03 && nearCrack(x, y) > 0.03,
    sheen = (x, y) => {
      const a = Math.atan2(y - B[1], x - B[0]),
        d = hypot(x - B[0], y - B[1]) / br;
      return d > 0.62 && d < 0.82 && a > 1.75 && a < 2.75 ? 1 : 0;
    };
  d.ring(B[0], B[1], br, { w: 0.11, press: 1.5 });
  d.ring(B[0], B[1], br - 0.05, { w: 0.1, press: 1.4 });
  for (const [a, g] of [
    [0.75, 0.058],
    [2.3, 0.07],
    [1.5, 0.1],
  ])
    d.hatch(
      [B[0] - br, B[1] - br, B[0] + br, B[1] + br],
      (x, y) => (inB(x, y) ? (sheen(x, y) ? (a < 1 ? 0.35 : 0) : 1) : 0),
      { angle: a, gap: g, w: 0.09, step: 0.05, kind: LINE, min: 0.1 },
    );
  {
    const a = 0.985,
      c = cos(a),
      s = sin(a),
      o = (n, m) => [B[0] + c * n - s * m, B[1] + s * n + c * m],
      w = 5.4 * u;
    d.hatch(
      [B[0], B[1], B[0] + 6, B[1] + 6],
      (x, y) => {
        const n = (x - B[0]) * c + (y - B[1]) * s,
          m = -(x - B[0]) * s + (y - B[1]) * c;
        return n > br - 0.25 && n < br + 4.4 * u && abs(m) < w ? 1 : 0;
      },
      { angle: 0.2, gap: 0.055, w: 0.09, kind: LINE },
    );
    d.poly([o(br - 0.1, -w), o(br + 4.4 * u, -w), o(br + 4.4 * u, w), o(br - 0.1, w)], {
      w: 0.08,
      press: 1.4,
    });
    const f = o(br + 4.4 * u, 0);
    d.line(
      [
        [f[0], f[1]],
        [f[0] + 0.15, f[1] + 0.42],
        [f[0] + 0.52, f[1] + 0.5],
        [star[0] - 0.35, star[1] + 0.05],
      ],
      { w: 0.3, press: 1.6, taper: 0 },
    );
  }
  // the crown to walk on, and the cap on the neck
  const neck = br + 4.4 * u,
    crown = Array.from({ length: 16 }, (_, i) => {
      const a = PI * (0.86 - (0.56 * i) / 15);
      return [B[0] + cos(a) * br, B[1] + sin(a) * br];
    }),
    cap = [B[0] + cos(TURN) * neck, B[1] + sin(TURN) * neck];
  return { d, B, br, star, crown, cap };
}
