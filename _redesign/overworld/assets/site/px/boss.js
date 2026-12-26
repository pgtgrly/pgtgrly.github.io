/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The round one that runs the workshop: the studio's mark, come alive. It has no face, only a crack, and it talks with that.
import { Px, ramp, hex } from './px.js';
const C = ramp('0c1020 1a2036 2a3350 465680 8c9cc8'),
  K = hex('#0a0c1c'),
  I = hex('#fff4dc'),
  O = hex('#ff9a28'),
  Y = hex('#ffe078'),
  W = hex('#ffffff'),
  N = hex('#e8a45c'),
  n = hex('#a8683c');
const CRACK = [
  [-3, -13],
  [-6, -8],
  [-1, -5],
  [-4, 0],
  [1, 3],
  [-2, 8],
];
/* r: how big. turn: eighths of a turn (it rolls in steps). say: 0 shut, 1 wide open. fuse: how much is left, 0 to 1. t: for the spark */
export function boss(r, { turn = 0, say = 0, fuse = 1, t = 0, lit = true } = {}) {
  const S = r * 2 + 28,
    p = new Px(S, S),
    c = S / 2;
  p.disc(c, c, r + 1, r + 1, K);
  p.ball(c, c, r, r, C, { bands: [-0.12, 0.3, 0.7, 0.93] });
  const a = (turn * Math.PI) / 4,
    cs = Math.cos(a),
    sn = Math.sin(a),
    at = (x, y) => [c + ((x * cs - y * sn) * r) / 14, c + ((x * sn + y * cs) * r) / 14];
  // cap and fuse, on the turning side
  {
    const [x, y] = at(6, -14);
    p.rect(Math.round(x) - 4, Math.round(y) - 3, 8, 6, K)
      .rect(Math.round(x) - 3, Math.round(y) - 2, 6, 4, C[2])
      .rect(Math.round(x) - 3, Math.round(y) - 2, 2, 4, C[3]);
    const L = Math.round(9 * fuse);
    let q = [x, y];
    for (let i = 0; i <= L; i++) {
      q = at(8 + i * 0.9, -16 - Math.sin((i / 9) * 2.2) * 5);
      const [X, Y0] = q.map(Math.round);
      p.rect(X - 1, Y0 - 1, 3, 3, K);
    }
    for (let i = 0; i <= L; i++) {
      const [X, Y0] = at(8 + i * 0.9, -16 - Math.sin((i / 9) * 2.2) * 5).map(Math.round);
      p.set(X, Y0, i & 1 ? N : n);
    }
    if (lit) {
      const [X, Y0] = q.map(Math.round),
        f = Math.floor(t * 12) & 1;
      for (const [u, v] of [
        [0, -1],
        [0, 1],
        [1, 0],
        [-1, 0],
        [0.8, 0.8],
        [-0.8, 0.8],
        [0.8, -0.8],
        [-0.8, -0.8],
      ])
        for (let i = 1; i <= (f ? 4 : 3); i++)
          if (u * v === 0 || i < (f ? 3 : 4))
            p.set(Math.round(X + u * i), Math.round(Y0 + v * i), i > 2 ? O : Y);
      p.rect(X - 1, Y0 - 1, 3, 3, W);
    }
  }
  // the crack
  const P = CRACK.map(([x, y]) => at(x + 3, y * (r > 10 ? 1 : 0.9)));
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i],
      [x1, y1] = P[i + 1],
      w = Math.round((1 + say * 3.2) * (i > 0 && i < 4 ? 1 : 0.6)) + 1;
    for (let j = 0; j < w; j++) p.line(x0 + j - w / 2, y0, x1 + j - w / 2, y1, I);
    if (say > 0.3) for (let j = 1; j < w - 1; j++) p.line(x0 + j - w / 2, y0, x1 + j - w / 2, y1, O);
  }
  return p;
}
