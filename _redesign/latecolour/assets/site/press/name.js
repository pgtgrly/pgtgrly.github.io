/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first stop: the name, as high as a house.
import { letter } from './pen.js';
import { clamp, mix } from '../kit/shape.js';
import { I } from './inks.js';

export function nameStop({
  things,
  tall,
  words,
  band,
  p,
  sets,
  inside,
  seg,
  quad,
  chimney,
  aerial,
  pot,
  S0,
}) {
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
      const n = s.length;
      for (let i = 0; i < n; i++) {
        const a = s[i],
          b = s[(i + 1) % n],
          c0 = s[(i + n - 1) % n],
          A = [a[0], a[1], 0],
          B = [b[0], b[1], 0],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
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
  for (const _ of sets.letters) {
    p.front(-3.4);
    p.o = 0;
  }
  if (!tall) {
    pot(-15.4, 2.3, -0.8, 1.2);
    pot(-14.5, 2.3, -0.9);
    chimney(13.8, 1.9, -5, 2.4, 1.2);
    aerial(-14.2, 1.9, -5, 5);
  }
}
