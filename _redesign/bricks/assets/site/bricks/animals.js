/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small animals, a tree and a flower: a handful of bricks each. An animal is a thing of its own, so it can hop.
import {
  B11,
  B12,
  B22,
  B24,
  BROWN,
  GREEN,
  H,
  KIND,
  LIME,
  ORANGE,
  P11,
  P12,
  PINK,
  PL,
  R11,
  RED,
  TAN,
  TYPES,
  WHITE,
  fill,
  qy,
} from './pieces.js';

const ANIMAL = {
  mouse: (c) => [
    [B22, c, 0, 0, 0],
    [B22, c, 0, H, 0.3, 0, KIND.face],
    [R11, PINK, -0.5, H * 2, 0.5],
    [R11, PINK, 1.5, H * 2, 0.5],
    [P12, PINK, 0.5, 0, -2, 1],
  ],
  duck: (c) => [
    [B22, c, 0, 0, 0],
    [B12, c, 0, 0, -1],
    [B11, c, 0.5, H, -1.2],
    [B22, c, 0, H, 0.4, 0, KIND.face],
    [P12, ORANGE, 0, H + 0.1, 2.4],
  ],
  pig: (c) => [
    [P11, c, 0, 0, -1],
    [P11, c, 1, 0, -1],
    [P11, c, 0, 0, 1],
    [P11, c, 1, 0, 1],
    [B24, c, 0, PL, -2, 1],
    [B22, c, 0, PL + H * 0.6, 1.4, 0, KIND.face],
    [P12, RED, 0, PL + H * 0.9, 3.4],
    [P11, c, 0, PL + H * 1.6, 1.8],
    [P11, c, 1, PL + H * 1.6, 1.8],
  ],
  rabbit: (c) => [
    [B22, c, 0, 0, 0],
    [B22, c, 0, H, 0.3, 0, KIND.face],
    [B11, c, 0, H * 2, 0.3],
    [B11, c, 1, H * 2, 0.3],
    [P11, PINK, 0, H * 3, 0.3],
    [P11, PINK, 1, H * 3, 0.3],
    [P11, WHITE, 0.5, 0.2, -1],
  ],
  frog: (c) => [
    [B24, c, -1, 0, 0],
    [B22, c, 0, H, 0.3, 0, KIND.face],
    [P11, WHITE, 0, H * 2, 1.2],
    [P11, WHITE, 1, H * 2, 1.2],
  ],
  owl: (c) => [
    [P12, ORANGE, 0, 0, 1],
    [B22, c, 0, PL, 0],
    [B12, TAN, 0, PL, 1.12],
    [B22, c, 0, PL + H, 0.2, 0, KIND.face],
    [P11, ORANGE, 0.5, PL + H * 1.1, 2.2],
    [P11, c, 0, PL + H * 2, 0.2],
    [P11, c, 1, PL + H * 2, 0.2],
  ],
};
export function animal(
  out,
  kind,
  c,
  x,
  y,
  z,
  yaw = 0,
  { hop = 0.5, beat = 2.4, ph = x * 1.7 + z, turn = 0.25 } = {},
) {
  const g = out.group([x, y, z], (t, s, o) => {
    const k = t * beat + ph,
      b = Math.max(0, Math.sin(k)) * smoothGate(k),
      j = s.jump * (0.6 + 0.4 * Math.sin(ph * 9));
    o.y = b * hop + j * 2.6;
    o.ry = Math.sin(t * 0.7 + ph) * turn;
    o.rz = Math.sin(k * 2) * 0.05 * b;
  });
  const co = Math.cos(yaw),
    si = Math.sin(yaw),
    q0 = qy(yaw);
  for (const [t, col, a, b, d, r = 0, k = 0] of ANIMAL[kind](c)) {
    const [w, dd, h] = TYPES[t],
      X = a + (r % 2 ? dd : w) / 2 - 1,
      Z = d + (r % 2 ? w : dd) / 2 - 1;
    out.s.push({
      t,
      c: col,
      x: x + X * co + Z * si,
      y: y + b + h / 2,
      z: z - X * si + Z * co,
      q: r % 2 ? qy(yaw + Math.PI / 2) : q0,
      g,
      k,
    });
  }
  return g;
}
const smoothGate = (k) => (Math.sin(k * 0.23) > 0.2 ? 1 : 0);
export function treeAt(out, x, z, s = 1, c = GREEN) {
  fill(out, [x, x + 2], [0, 3], [z, z + 2], () => BROWN);
  fill(
    out,
    [x - 5, x + 7],
    [0, Math.round(8 * s)],
    [z - 5, z + 7],
    (X, Y, Z) => {
      const h = 8 * s * H,
        k = Math.hypot(X - x - 1, Z - z - 1, (Y - h * 0.45) * 0.95);
      return k < 4.4 * s + 0.5 * Math.sin(X * 2 + Y)
        ? Math.sin(X * 3.1 + Z * 2.3 + Y) > 0.55
          ? LIME
          : c
        : 0;
    },
    { base: 3 * H, seed: x + z },
  );
}
export const flower = (out, x, z, c) => {
  out.put(P11, GREEN, x, 0, z);
  out.put(R11, c, x, PL, z);
};
