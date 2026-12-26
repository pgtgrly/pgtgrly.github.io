/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lamps. One catches when the line comes by, and they go out again one after another when it gets light.
import { Many, diya, painted, Flames, mesh, tall, WICKS } from './things.js';
import { time, scene, lamps, solids, view, F, near } from '../stage.js';
import { live } from '../live.js';
import { WAY } from '../way.js';
import { ease, quiet, still } from '../page.js';
import { line, BEAM } from '../line/line.js';
import { sound } from '../voice.js';
import { smoke, fall } from './falling.js';
import { LAMPS, THINGS } from './floor.js';
import { pools, beams } from './pools.js';

/* lamps. One catches when the line comes by, and they go out again one after another when it gets light */
const diyas = new Many(diya(), painted({ vary: 0.14 }), 110);
const flames = new Flames(130, time);
export const stand = mesh(tall(), painted({}));
scene.add(diyas.mesh, flames.mesh, stand);
export function lamp(
  x,
  z,
  { r = 0.05, turn = 0, lit = 1, kind = 'clay', power = 1, at = null, by = null } = {},
) {
  const id = lamps.length,
    l = { x, z, r, turn, k: 0, want: 0, start: lit, at, by, kind, seed: (id * 0.37) % 1, power };
  lamps.push(l);
  solids.push(kind === 'clay' ? [x, r * 0.2, z, r * 0.9] : [x, 0.015, z, r * 0.28]);
  return l;
}
export const tipOf = (l) =>
  l.kind === 'clay'
    ? [l.x + Math.sin(l.turn) * 1.24 * l.r, 0.55 * l.r, l.z + Math.cos(l.turn) * 1.24 * l.r]
    : [l.x, l.r * 0.86, l.z];
function when(l) {
  let best = 1e9,
    m = 0;
  for (const p of live.plan.parts)
    if (p.geo)
      for (let i = 0; i < p.geo.n; i += 6) {
        const d = Math.hypot(p.m[i * 2] - l.x, p.m[i * 2 + 1] - l.z);
        if (d < best) {
          best = d;
          m = p.m0 + p.geo.L[i];
        }
      }
  for (const p of live.plan.parts)
    if (p.m0 < m)
      for (let i = 0; i < p.geo.n; i += 6)
        if (p.m0 + p.geo.L[i] < m && Math.hypot(p.m[i * 2] - l.x, p.m[i * 2 + 1] - l.z) < best + 0.16)
          return p.m0 + p.geo.L[i];
  return m;
}
// somebody walks ahead and lights them: a good way before the line comes by, and round the next stop as soon as it sets out
function early(l) {
  let m = Math.max(0, when(l) - 20 * live.U);
  WAY.forEach((n, j) => {
    const c = live.plan.cells[WAY[j + 1]?.id];
    if (
      n.legs?.length &&
      c &&
      Math.abs(l.x - c.x * live.U) < c.w * live.U * 0.56 &&
      Math.abs(l.z - c.z * live.U) < c.h * live.U * 0.56
    )
      m = Math.min(m, n.legs[0].m0 + 0.1 + l.seed * 0.6);
  });
  return m;
}
export function drawLamps(dt) {
  diyas.clear();
  flames.begin();
  let asked = 0;
  const list = [],
    reach = view.w * (0.62 + view.low * 1.7),
    late = ease(0.7, 0.84, live.morning);
  for (const l of lamps) {
    if (!l.start && !l.told && live.us > 5.5) {
      l.start = 1;
      l.by = 0;
    }
    if (l.start && !l.told) {
      if (l.at != null) {
        l.at -= dt;
        if (l.at <= 0 || quiet) l.told = 1;
      } else if (live.plan.done && (l.by != null || quiet || asked++ < 3)) {
        l.by ??= early(l);
        if (line.drawn >= l.by - 0.02) l.told = 1;
      }
      if (l.told) {
        l.want = 1;
        sound.play('light');
        if (quiet) l.k = 1;
      }
    }
    if (l.told === 1 && l.want && live.morning > 0.74 + l.seed * 0.13) {
      l.want = 0;
      l.told = 3;
      if (quiet) l.k = 0;
      else smoke(l);
    } else if (l.told === 3 && live.morning < 0.7) {
      l.want = l.told = 1;
      if (quiet) l.k = 1;
    }
    l.k += (l.want - l.k) * (still ? 1 : Math.min(1, dt * (l.want ? 3 : 9)));
    if (Math.hypot(l.x - view.x, l.z - view.z) > reach + 0.4) continue;
    const fl =
        0.9 + 0.1 * Math.sin(time.value * 9.7 + l.seed * 50) * Math.sin(time.value * 6.1 + l.seed * 90),
      t = tipOf(l),
      dim = (1 - late * 0.85) * (l.by == null || l.by > 0 ? 1 : 1 + 1.2 * ease(5.6, 5.85, live.us));
    if (l.kind === 'clay') {
      diyas.put(l.x, 0, l.z, 0, l.turn, 0, l.r);
      flames.add(...t, l.r * 1.25, l.k, l.seed);
      list.push([t[0], t[1] + 0.035, t[2], l.k * fl * 0.115 * l.power * dim, l]);
    } else {
      const h = l.r;
      for (const [i, q] of WICKS.entries())
        flames.add(l.x + q[0] * h, q[1] * h, l.z + q[2] * h, h * 0.15, l.k, (l.seed + i * 0.19) % 1);
      list.push([l.x, h * 0.92, l.z + 0.02, l.k * fl * 0.42 * l.power * dim, l]);
    }
  }
  diyas.done();
  flames.end();
  if (live.spark) list.push(live.spark);
  const lit = fall.u.uK.value * view.low * (1 - late);
  if (lit > 0.02) {
    const a = fall.u.uAt.value;
    list.push([a.x, 0.075, a.z + 0.01, 0.07 * lit * (0.92 + 0.08 * Math.sin(time.value * 23))]);
  }
  const by = (l) => Math.hypot(l[0] - view.x, l[2] - view.z) / (l[3] + 0.02);
  list.sort((p, q) => by(p) - by(q));
  for (let i = 0; i < LAMPS; i++) {
    const l = list[i];
    l
      ? F.uLp.value[i].set(
          l[0],
          l[1],
          l[2],
          l[3] * (l[4] ? (l[4].near = Math.min(1, (l[4].near ?? 0) + (still || quiet ? 1 : dt * 4))) : 1),
        )
      : F.uLp.value[i].set(0, 1, 0, 0);
  }
  pools.begin();
  for (let i = 0; i < list.length; i++) {
    const l = list[i],
      q = l[4];
    if (!q) continue;
    if (i >= LAMPS) q.near = Math.max(0, (q.near ?? 0) - (still || quiet ? 1 : dt * 4));
    if (q.near < 1) pools.add(l[0], l[2], l[3] * (1 - q.near) * 0.62);
  }
  pools.end();
  beams.set(BEAM * (1 - ease(0.62, 0.78, live.morning)));
  for (let i = 0; i < near.length; i++) {
    const l = list[i];
    near[i].intensity = l ? l[3] * 1.5 : 0;
    if (l) near[i].position.set(l[0], l[1] + 0.02, l[2]);
  }
  live.lights = list;
  const far = (s) => Math.hypot(s[0] - view.x, s[2] - view.z) - s[3] * 2,
    sol = solids
      .filter((s) => far(s) < reach)
      .concat(live.movers || [])
      .sort((a, b) => far(a) - far(b));
  for (let i = 0; i < THINGS; i++) sol[i] ? F.uTh.value[i].set(...sol[i]) : F.uTh.value[i].set(0, 0, 0, 0);
}
