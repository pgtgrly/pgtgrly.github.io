/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The strip along the bottom: a plate of iron with a well for the menu, a window for Botch, and a rack for the key cards. */
import { R, LT } from './pal.js';
import { Relief } from './tex.js';
export const WIN = 58; // how wide Botch's window is
export function bar(W, h, { face = W >> 1 } = {}) {
  const P = new Relief(W, h, 'rust', 0.42),
    a = face - WIN / 2;
  P.noise(0.3, 14, 4).noise(0.14, 4, 9).grain(0.1);
  P.box(0, 0, W, h, { z: 2, bev: 2 });
  P.scratch((W / 8) | 0, 10, 'steel', 0.7); // before the wells are cut, so that the words in them stand on clean glass
  const well = (x, w) => {
    if (w < 20) return;
    P.box(x - 3, 4, w + 6, h - 8, { z: 1.2, bev: 1, ramp: 'steel', tone: 0.42 }).hole(x, 7, w, h - 14, {
      z: 2.4,
      ramp: 'violet',
      tone: 0.2,
    });
    P.rivets(
      [
        [x - 7, 8],
        [x - 7, h - 8],
        [x + w + 7, 8],
        [x + w + 7, h - 8],
      ],
      2.2,
      { ramp: 'steel', tone: 0.6 },
    );
  };
  const left = [16, a - 36],
    right = face < W / 2 - 1 ? [a + WIN + 15, W - a - WIN - 25] : [a + WIN + 20, W - a - WIN - 36]; // on a phone every column counts
  well(...left);
  well(...right);
  P.box(a - 5, 0, WIN + 10, h, { z: 2, bev: 2, ramp: 'gold', tone: 0.4 }).hole(a, 3, WIN, h - 3, {
    z: 3,
    ramp: 'violet',
    tone: 0.12,
  });
  P.rivets(
    [
      [a - 2.5, 5],
      [a - 2.5, h - 5],
      [a + WIN + 2.5, 5],
      [a + WIN + 2.5, h - 5],
    ],
    1.4,
    { ramp: 'gold', tone: 0.7 },
  );
  P.runs((W / 40) | 0, 3, h * 0.6, 'violet', 0.14, { w: 2 }).dirt(0.5);
  const t = P.cut({ wrap: false }); // the window has a sky of its own: small dark lines, like a screen that is switched off
  for (let x = a + 1; x < a + WIN - 1; x++)
    for (let y = 5; y < h; y++)
      t.d[x * h + y] =
        R.toxic + 1 + (y & 1 ? 1 : 0) + (Math.abs(x - face) < 24 - Math.abs(y - h * 0.6) * 0.5 ? 1 : 0);
  return { ...t, ox: 0, oy: 0, left, right, face };
}
/* every face he can pull: looks left, ahead, right; blink, wince, glad; with 0 to 3 cracks */
export const LOOKS = [0, 1, 2, 3].flatMap((k) =>
  [
    ['ahead', {}],
    ['left', { look: 1 }],
    ['right', { look: -1 }],
    ['blink', { mood: 'blink' }],
    ['wince', { mood: 'wince' }],
    ['glad', { mood: 'glad' }],
  ].map(([n, p]) => [n + k, { ...p, cracks: k }]),
);
export const portrait = (h) => ({ up: 0.03, size: h / 42, w: WIN, h: h + 12, ox: WIN / 2 - 2, oy: h + 2 });
/* the spark: the studio's asterisk, turning. Five stubby arms, white in the middle */
export function spark(r, turn = 0, soft = 0) {
  const n = Math.ceil(r + 2) * 2 + 1,
    c = n / 2,
    d = new Uint8Array(n * n);
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++) {
      const X = x + 0.5 - c,
        Y = y + 0.5 - c,
        q = Math.hypot(X, Y) / r;
      let m = q < 0.28 ? 1 : 0;
      for (let i = 0; i < 5; i++) {
        const a = turn + i * Math.PI * 0.4,
          u = X * Math.cos(a) + Y * Math.sin(a),
          v = Math.abs(Y * Math.cos(a) - X * Math.sin(a));
        if (u > 0 && u < r * 0.94 && v < r * (0.13 + (u / r) * 0.1)) m = Math.max(m, 1.05 - (u / r) * 0.62);
      }
      if (m) d[x * n + y] = m > 0.82 ? LT.white : m > 0.66 ? LT.cream : m > 0.5 ? LT.amber : LT.orange;
      else if (soft && q < 1.1 && (x ^ y) & 1) d[x * n + y] = R.fire + 9;
    }
  return { w: n, h: n, ox: c, oy: c, d };
}
