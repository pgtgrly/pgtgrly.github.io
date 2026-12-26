/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room itself: walls, ceiling, floor, skirting and two windows.
import { clamp, mix } from '../kit/shape.js';
import { at, ball, can, geo, sheet, paint } from '../kit/geo.js';
import { HW, HT, ZB, ZF, WIN } from '../light.js';
import { between, flat } from './blocks.js';

export function shell({ things, room, WHITE, BRASS }) {
  room(
    'wall',
    flat(
      sheet(104, 64, (u, v) => [mix(-HW, HW, u), v * HT, ZB]),
      [0, 0, 1],
    ),
  );
  {
    const g = things.room.wall[0],
      p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
  }
  const side = (sg, holes) => {
    const zs = [ZB, ZF, ...holes.flatMap((w) => [w.z0, w.z1])].sort((a, b) => a - b),
      ys = [0, HT, ...(holes.length ? [holes[0].y0, holes[0].y1] : [])].sort((a, b) => a - b),
      cuts = (L, m) =>
        L.slice(1)
          .flatMap((b, i) => {
            const n = Math.max(1, Math.round((b - L[i]) / m));
            return Array.from({ length: n }, (_, k) => mix(L[i], b, k / n));
          })
          .concat(L.at(-1)),
      Z = cuts(zs, 0.075),
      Y = cuts(ys, 0.06),
      P = [],
      N = [],
      U = [],
      I = [];
    for (const y of Y)
      for (const z of Z) {
        P.push(sg * HW, y, z);
        N.push(-sg, 0, 0);
        U.push(sg * (HW + z - ZB), y);
      }
    for (let j = 0; j < Y.length - 1; j++)
      for (let i = 0; i < Z.length - 1; i++) {
        const z = (Z[i] + Z[i + 1]) / 2,
          y = (Y[j] + Y[j + 1]) / 2;
        if (holes.some((w) => z > w.z0 && z < w.z1 && y > w.y0 && y < w.y1)) continue;
        const s = j * Z.length + i,
          n = Z.length;
        sg < 0
          ? I.push(s, s + n, s + 1, s + 1, s + n, s + n + 1)
          : I.push(s, s + 1, s + n, s + 1, s + n + 1, s + n);
      }
    return geo(P, N, I, U);
  };
  room('wall', side(-1, WIN));
  room('wall', side(1, []));
  room(
    'ceil',
    flat(
      sheet(56, 70, (u, v) => [mix(-HW, HW, u), HT, mix(ZB, ZF, v)]),
      [0, -1, 0],
    ),
  );
  {
    const g = flat(
        sheet(96, 116, (u, v) => [mix(-HW, HW, u), 0, mix(ZB, ZF, v)]),
        [0, 1, 0],
      ),
      p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
    room('floor', g);
  }
  // skirting, and the moulding under the ceiling
  for (const [y, h, d] of [
    [0, 0.13, 0.018],
    [HT - 0.075, 0.075, 0.055],
  ]) {
    const p = (g, c = WHITE) => room('plain', paint(g, c, 0.45));
    p(between(-HW, HW, y, y + h, ZB, ZB + d, 0.006, 0.1));
    p(between(-HW, -HW + d, y, y + h, ZB, ZF, 0.006, 0.1));
    p(between(HW - d, HW, y, y + h, ZB, ZF, 0.006, 0.1));
  }
  for (const w of WIN) {
    const X = -HW,
      o = 0.16,
      p = (g) => room('plain', paint(g, WHITE, 0.4)),
      y0 = w.y0,
      y1 = w.y1,
      z0 = w.z0,
      z1 = w.z1;
    p(between(X - o, X + 0.022, y0 - 0.07, y0, z0 - 0.08, z1 + 0.08, 0.006));
    p(between(X - o, X + 0.022, y1, y1 + 0.08, z0 - 0.08, z1 + 0.08, 0.006));
    p(between(X - o, X + 0.022, y0, y1, z0 - 0.08, z0, 0.006));
    p(between(X - o, X + 0.022, y0, y1, z1, z1 + 0.08, 0.006));
    p(between(X - 0.05, X + 0.07, y0 - 0.03, y0 + 0.005, z0 - 0.13, z1 + 0.13, 0.01)); // sill
    for (const f of [1 / 4, 3 / 4])
      p(between(X - 0.11, X - 0.08, y0, y1, mix(z0, z1, f) - 0.013, mix(z0, z1, f) + 0.013, 0.004));
    for (const f of [1 / 3, 2 / 3])
      p(between(X - 0.11, X - 0.08, mix(y0, y1, f) - 0.014, mix(y0, y1, f) + 0.014, z0, z1, 0.004));
    p(between(X - 0.12, X - 0.07, y0, y1, (z0 + z1) / 2 - 0.022, (z0 + z1) / 2 + 0.022, 0.004));
    const rod = can(0.013, 0.013, z1 - z0 + 1.0, 12, false);
    room(
      'gloss',
      paint(
        at(rod, X + 0.1, y1 + 0.16, clamp((z0 + z1) / 2, ZB + (z1 - z0 + 1) / 2 + 0.02, 9), Math.PI / 2),
        BRASS,
        0.3,
        1,
      ),
    );
    for (const s of [-1, 1])
      room(
        'gloss',
        paint(
          at(
            ball(0.026, 16, 12),
            X + 0.1,
            y1 + 0.16,
            clamp((z0 + z1) / 2, ZB + (z1 - z0 + 1) / 2 + 0.02, 9) + (s * (z1 - z0 + 1.0)) / 2,
          ),
          BRASS,
          0.3,
          1,
        ),
      );
  }
}
