/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lamps, flowers and the prints of bare feet all along the way, wherever there is room for them.
import { on, places, part } from '../line/place.js';
import { live } from '../live.js';
import { phone, lamps } from '../stage.js';
import { lamp } from '../floor/lamps.js';
import { R, flower, strew } from '../floor/flowers.js';
import { TAU } from '../floor/things.js';

export function along() {
  const sayAt = on('name').box('.say'),
    studio = on('studio').box('.say'),
    U = live.U,
    small = phone(),
    taken = [];
  for (const p of live.plan.parts)
    for (const d of p.D || p.dots.map((d) => [d[0] * U, d[1] * U])) taken.push(d);
  const free = (x, z, r) =>
    taken.every((d) => Math.hypot(d[0] - x, d[1] - z) > r) &&
    lamps.every((l) => Math.hypot(l.x - x, l.z - z) > r * 1.6) &&
    places.every(
      (p) =>
        p.id === 'end' ||
        ['name', 'sw', 'nw', 'ne'].includes(p.id) ||
        Math.abs(x - p.x) > p.w * 0.49 ||
        Math.abs(z - p.y) > p.h * 0.49,
    ) &&
    (Math.abs(x) > sayAt.w / 2 + 0.02 || Math.abs(z - sayAt.z) > sayAt.h / 2 + 0.03);
  const bare = (x, z) =>
    (Math.abs(x - studio.x) > studio.w / 2 + 0.04 || Math.abs(z - studio.z) > studio.h / 2 + 0.05) &&
    taken.every((d) => Math.hypot(d[0] - x, d[1] - z) > U * 0.86) &&
    lamps.every((l) => Math.hypot(l.x - x, l.z - z) > l.r * 1.5 + 0.02) &&
    places.every(
      (p) =>
        p.id === 'end' ||
        ['name', 'sw', 'nw', 'ne'].includes(p.id) ||
        Math.abs(x - p.x) > p.w * 0.42 ||
        Math.abs(z - p.y) > p.h * 0.42,
    ) &&
    (Math.abs(x) > sayAt.w / 2 + 0.05 || Math.abs(z - sayAt.z) > sayAt.h / 2 + 0.05);
  const set = (x, z, r, k) => {
    if (!free(x, z, U * 1.15)) return false;
    lamp(x, z, { turn: R() * TAU, r });
    if (R() < k) {
      const a = R() * TAU,
        d = r * 2.1,
        fx = x + Math.cos(a) * d,
        fz = z + Math.sin(a) * d;
      if (free(fx, fz, U * 0.8)) flower(fx, fz, r * 0.56);
      strew(x, z, 12, r * 1.5);
    }
    return true;
  };
  for (const p of live.plan.parts)
    if (p.chain) {
      const L = p.len0,
        rim = p.id === 'rim',
        every = rim ? 17 : 7.5,
        n = Math.max(1, Math.round(L / every));
      for (let i = 0; i < n; i++) {
        const q = p.base(((i + 0.5) / n) * L);
        for (const k of rim ? [-2.4] : [2.2, -2.2, 3])
          if (set((q[0] - q[3] * k) * U, (q[1] + q[2] * k) * U, small ? 0.03 : 0.043, 0.7)) break;
      }
      // whoever pours it goes along beside it, on whichever side there is room to put a foot down
      const size = small ? 0.62 : 0.92,
        step = rim ? (small ? 0.22 : 0.31) : small ? 0.16 : 0.24,
        c = small ? 0.032 : 0.05,
        m = Math.max(2, Math.floor((L * U) / step));
      p.steps = [];
      for (const out of rim ? [1.75] : [1.9, -1.9, 2.3, -2.3, 2.8, -2.8, 3.4, -3.4, 4, -4, 4.8, -4.8]) {
        const S = [];
        for (let i = 0; i <= m; i++) {
          const s = (i / m) * L,
            q = p.base(s),
            t = i % 2 ? 1 : -1,
            x = (q[0] + q[3] * out) * U - q[3] * t * c,
            z = (q[1] - q[2] * out) * U + q[2] * t * c;
          if ([-0.075, 0, 0.085].every((v) => bare(x + q[2] * v * size, z + q[3] * v * size)))
            S.push({
              s: (s * U * p.len) / (L * U),
              x,
              z,
              d: Math.atan2(q[3], q[2]) + t * 0.1,
              left: t < 0,
            });
        }
        if (S.length > p.steps.length + (p.steps.length ? 1 : 0)) p.steps = S;
      }
      if (p.steps.length < 2) p.steps = [];
      p.step = 0;
    }
  // and to and fro across the bare stone between the name and what lies round it
  const { NW, NH } = live.plan,
    size = small ? 0.62 : 0.92,
    step = small ? 0.17 : 0.27,
    c = small ? 0.032 : 0.05;
  for (const [id, x0, z0, x1, z1] of [
    ['to s1', NW / 2 + 0.3, -NH * 0.46, NW / 2 + 0.2, NH * 0.5],
    ['to s5', -NW / 2 - 0.3, NH * 0.5, -NW / 2 - 0.2, -NH * 0.46],
    ['to s3', NW * 0.46, NH / 2 + 0.1, -NW * 0.46, NH / 2 - 0.1],
    ['to s7', -NW * 0.46, -NH / 2 - 0.1, NW * 0.46, -NH / 2 + 0.1],
  ]) {
    const p = part(id),
      dx = x1 - x0,
      dz = z1 - z0,
      l = Math.hypot(dx, dz),
      ux = dx / l,
      uz = dz / l,
      n = Math.floor((l * U) / step);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n,
        t = i % 2 ? 1 : -1,
        x = (x0 + dx * k) * U - uz * t * c,
        z = (z0 + dz * k) * U + ux * t * c;
      if ([-0.075, 0, 0.085].every((v) => bare(x + ux * v * size, z + uz * v * size)))
        p.steps.push({ s: k * p.len, x, z, d: Math.atan2(uz, ux) + t * 0.1, left: t < 0 });
    }
    p.steps.sort((a, b) => a.s - b.s);
  }
}
