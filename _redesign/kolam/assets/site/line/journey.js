/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far the line should be, and where the eye is, on the way from one place to the next.

// how far it should have got, and what the eye follows, on the way from one place to the next
import { phone } from '../stage.js';
import { WAY, LAST } from '../way.js';
import { live } from '../live.js';
import { clamp, mix, ease } from '../page.js';
import { line, find } from './line.js';
export function legs() {
  let at = 1;
  WAY.forEach((n, j) => {
    n.end = 0;
    const next = WAY[j + 1];
    if (!next || !live.plan.done) return;
    const L = [];
    if (n.id !== 'all')
      while (at < live.plan.parts.length) {
        const p = live.plan.parts[at++];
        L.push(p);
        if (p.id === next.id || p.id === 'rim') break;
      }
    n.legs = L;
    n.focus = null;
    if (!L.length) return;
    const top = L.at(-1),
      way = L.slice(0, -1),
      sum = way.reduce((a, p) => a + (p.chain ? 1.5 + p.len0 : 7), 0),
      t0 = 0.03,
      t1 = n.id === 'writing' ? 0.3 : 0.47;
    let t = t0;
    for (const p of way) {
      p.t0 = t;
      t += ((p.chain ? 1.5 + p.len0 : 7) / sum) * (t1 - t0);
      p.t1 = t;
    }
    top.t0 = t1;
    top.t1 = n.id === 'writing' ? 0.97 : 0.985;
    const P = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120,
        p = way.find((p) => t < p.t1) || way.at(-1);
      if (p.chain) {
        const q = p.base(clamp((t - p.t0) / (p.t1 - p.t0)) * p.len0);
        P.push([q[0] * live.U, q[1] * live.U]);
      } else {
        /* over the hand, more or less, while it goes round the pattern */ const k = Math.round(
          clamp((t - p.t0) / (p.t1 - p.t0)) * (p.pts.length - 1),
        );
        P.push([mix(p.cx * live.U, p.m[k * 2], 0.8), mix(p.cz * live.U, p.m[k * 2 + 1], 0.8)]);
      }
    }
    P.forEach((q, i) => {
      const p = way.find((p) => i / 120 < p.t1) || way.at(-1),
        I = live.plan.parts.indexOf(p),
        C = [live.plan.parts[I - 1], p, live.plan.parts[I + 1]].filter((p) => p.g && p.id !== 'name');
      let b = null,
        m = 1e9;
      for (const p of C) {
        const d = Math.hypot(p.cx * live.U - q[0], p.cz * live.U - q[1]);
        if (d < m) {
          m = d;
          b = p;
        }
      }
      const k = Math.min(m * 0.5, 2.3 * live.U) / (m || 1);
      q[0] += (b.cx * live.U - q[0]) * k;
      q[1] += (b.cz * live.U - q[1]) * k;
    });
    n.focus = P.map((_, i) => {
      let x = 0,
        z = 0,
        k = 0;
      for (let j = -13; j <= 13; j++) {
        const q = P[clamp(i + j, 0, 120)],
          g = 1 - Math.abs(j) / 14;
        x += q[0] * g;
        z += q[1] * g;
        k += g;
      }
      return [x / k, z / k];
    });
  });
  WAY[0].from = live.plan.parts[1].m0 + live.plan.parts[1].len * 0.62;
}
export function wanted(j, t) {
  const n = WAY[j];
  if (!live.plan.done) return line.len;
  if (!n.legs?.length) return j ? line.len : 0;
  let m = n.legs[0].m0;
  for (const p of n.legs) m = p.m0 + p.len * clamp((t - p.t0) / (p.t1 - p.t0));
  if (n.legs.length > 1)
    for (const p of n.legs) if (t >= p.t0) m = p.m0 + p.len * clamp((t - p.t0) / (p.t1 - p.t0));
  return j ? m : Math.max(m, WAY[0].from);
}
/* where the eye is */
const frameOf = (id) => {
  const c = live.plan.cells[id];
  if (c) return { x: c.x * live.U, z: c.z * live.U, w: c.w * live.U };
  if (id === 'end') return live.home;
  const [ex, ez] = live.plan.half,
    a = live.W / live.H;
  return { x: 0, z: 0, w: Math.max(2 * (ez + 2.3) * live.U, (2 * (ex + 2.3) * live.U) / a) * a };
};
export const where = (u) => {
  let j = 0;
  while (j < LAST - 1 && u >= WAY[j + 1].u - 1e-6) j++;
  const n = WAY[j],
    m = WAY[j + 1];
  return u >= 6 - 1e-6 ? [LAST - 1, 1] : [j, clamp((u - n.u) / (m.u - n.u))];
};
export function look1(j, t, o) {
  const n = WAY[j],
    a = frameOf(n.id),
    b = frameOf(WAY[j + 1].id);
  if (!n.focus) {
    const k = ease(0, 1, t);
    o.x = mix(a.x, b.x, k);
    o.z = mix(a.z, b.z, k);
    o.w = Math.exp(mix(Math.log(a.w), Math.log(b.w), k));
    o.low = o.turn = 0;
    return;
  }
  const rise = n.id === 'writing',
    q = t * 120,
    i = Math.min(119, q | 0),
    f = [0, 1].map((k) => mix(n.focus[i][k], n.focus[i + 1][k], q - i)),
    k0 = ease(0, rise ? 0.13 : 0.24, t),
    k1 = rise ? ease(0.2, 0.94, t) : ease(0.52, 0.92, t),
    near = live.plan.FW * live.U * (phone() ? 0.98 : 0.6);
  o.x = mix(mix(a.x, f[0], k0), b.x, k1);
  o.z = mix(mix(a.z, f[1], k0), b.z, k1);
  o.w = Math.exp(mix(mix(Math.log(a.w), Math.log(near), k0), Math.log(b.w), k1));
  o.low = k0 * (1 - (rise ? ease(0.24, 0.72, t) : k1));
  const d = n.focus[Math.min(120, i + 12)][0] - n.focus[Math.max(0, i - 12)][0];
  o.turn =
    (0.4 *
      clamp(f[0] / (live.plan.cells.work.x * live.U), -1, 1) *
      mix(0.35, 1, ease(-live.plan.NH * live.U * 0.6, 0, f[1])) -
      clamp(d / (live.U * 8), -1, 1) * 0.22) *
    o.low;
  // wherever the flour is falling, it falls in the picture
  {
    const q = near2(wanted(j, t)),
      h = (o.w * live.H) / live.W,
      X = o.w * 0.27,
      A = h * (phone() ? -0.14 : 0.42), // on a phone, low in the picture: what is above it is already drawn
      B = h * 0.3,
      dx = q[0] - o.x,
      dz = q[1] - o.z,
      k = Math.min(1, o.low * 1.4);
    o.x += (dx - clamp(dx, -X, X)) * k;
    o.z += (dz - clamp(dz, -A, B)) * k;
  }
}
// about where the line has got to at a certain length, without every little turn of it
function near2(m) {
  const p = live.plan.parts.find((p) => m <= p.m1) || live.plan.parts.at(-1);
  let x = 0,
    z = 0;
  for (let i = -4; i <= 4; i++) {
    const j = find(p.geo.L, clamp(m - p.m0 + i * live.U * 1.6, 0, p.len));
    x += p.m[j * 2];
    z += p.m[j * 2 + 1];
  }
  return [x / 9, z / 9];
}
