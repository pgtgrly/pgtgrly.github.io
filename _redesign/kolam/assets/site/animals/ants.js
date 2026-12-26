/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ants: out along one line and home along the same one, each with a grain bigger than its head.
import { c3, luck, nibble, limbs, GRAIN } from './limbs.js';
import { V, rng } from '../floor/things.js';
import { live } from '../live.js';
import { mix, quiet, clamp } from '../page.js';
import { Path } from '../kit/geo.js';
import { phone, time } from '../stage.js';
import { hand } from '../stops/hand.js';

const ANT = c3('#1c0f08');
const a = V();
const b = V();
const ants = Array.from({ length: 46 }, (_, i) => ({
  s: luck(),
  v: 0.045 + luck() * 0.02,
  ph: luck() * 9,
  o: (luck() - 0.5) * 0.012,
  back: luck() < 0.5,
}));
let trail = null;
export function march(dt) {
  const s = live.supper;
  if (!s || live.morning < 0.8) return;
  if (!trail || trail.for !== s) {
    const r = rng(5),
      A = [-s.rx - 1.1, s.rz * 0.8],
      B = [-s.rx * 0.72, s.rz * 0.52],
      pts = [];
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      pts.push(V(mix(A[0], B[0], t), 0, mix(A[1], B[1], t) + (i && i < 7 ? (r() - 0.5) * 0.16 : 0)));
    }
    trail = new Path(pts);
    trail.for = s;
  }
  const n = phone() ? 26 : 46,
    m = hand;
  for (let i = 0; i < n; i++) {
    const o = ants[i];
    const L = trail.len;
    if (!quiet) {
      o.s += ((o.back ? -1 : 1) * o.v * dt) / L;
      if (o.s > 1.04) {
        o.back = true;
        o.s = 1.04;
        trail.p(L, a);
        nibble(a.x + 0.012, a.z, 4, 5);
      }
      if (o.s < -0.02) {
        o.back = false;
        o.s = -0.02;
      }
    }
    trail.p(clamp(o.s) * L, a);
    trail.d(clamp(o.s) * L, b);
    const g = o.back ? -1 : 1,
      fx = b.x * g,
      fz = b.z * g,
      w1 = Math.sin(time.value * 2 + o.ph) * 0.004 + o.o + (o.back ? 0.005 : -0.005);
    let x = a.x - b.z * w1,
      z = a.z + b.x * w1;
    const md = Math.hypot(x - m.x, z - m.z);
    if (m.idle < 2 && md < 0.07) {
      x += ((x - m.x) / md) * (0.07 - md) * 0.8;
      z += ((z - m.z) / md) * (0.07 - md) * 0.8;
    }
    const y = 0.0062,
      S = 0.01,
      P = (f, r, u) => V(x + (fx * f - fz * r) * S, y + u * S, z + (fz * f + fx * r) * S);
    limbs.add(P(-1.25, 0, 0.1), P(-0.55, 0, 0.1), 0.42 * S, 0.3 * S, ANT, 0.5);
    limbs.add(P(-0.3, 0, 0.1), P(0.25, 0, 0.1), 0.2 * S, 0.22 * S, ANT, 0.5);
    limbs.add(P(0.62, 0, 0.12), P(0.75, 0, 0.1), 0.31 * S, 0.27 * S, ANT, 0.5);
    const ph = time.value * 15 + o.ph;
    for (const r of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const sw = Math.sin(ph + ((j % 2) ^ (r > 0 ? 1 : 0)) * Math.PI) * 0.28,
          f0 = (j - 1) * 0.3;
        limbs.add(
          P(f0, r * 0.15, 0),
          P(f0 + (j - 1) * 0.5 + sw, r * 0.95, -0.45),
          0.06 * S,
          0.045 * S,
          ANT,
          0.3,
        );
      }
    if (o.back) limbs.add(P(1.15, 0, 0.25), P(1.2, 0.1, 0.25), 0.34 * S, 0.3 * S, GRAIN);
  }
}
