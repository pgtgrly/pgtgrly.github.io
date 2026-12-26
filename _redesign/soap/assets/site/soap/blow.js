/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Blowing: what the pointer is aimed at, and the bubble that grows out of it.
import { V } from '../kit/geo.js';
import { it } from './state.js';
import { cam, foam, any, say } from './stage.js';
import { near } from './letters.js';
import { frames } from './hung.js';
import { TUB, POOL, waterAt } from './house.js';
import * as T from '../kit/three.min.js';

/* ---- blowing ---- */
// the camera's own axes, and a ray through any point of the page
export const fwd = V(0, 0, -1);
export const right = V(1, 0, 0);
export const over = V(0, 1, 0);
export const A = V();
export const ray = (x, yy) =>
  V((x / it.W) * 2 - 1, 1 - (yy / it.H) * 2, 0.5)
    .unproject(cam)
    .sub(cam.position)
    .normalize();
export const reach = (x, yy, far) => {
  const d = ray(x, yy);
  return d.multiplyScalar(far / d.dot(fwd)).add(cam.position);
};
export const mouse = { x: -1e4, y: -1e4, v: V(), d: V(0, 0, -1), on: 0, s: 0 };
it.blow = null;
it.focus = 3000;
export function onName(d) {
  if (!it.N?.g.visible) return null;
  it.N.inv.copy(it.N.g.matrixWorld).invert();
  const o = V().copy(cam.position).applyMatrix4(it.N.inv),
    e = V().copy(d).add(cam.position).applyMatrix4(it.N.inv).sub(o),
    k = -o.z / e.z;
  return k > 0 ? o.addScaledVector(e, k) : null;
}
function target(x, yy) {
  const D = cam.position,
    d = ray(x, yy),
    l = onName(d),
    i = l && it.shown < 0.7 ? near(l) : -1;
  if (i >= 0)
    return {
      p: V().copy(l).setZ(0).applyMatrix4(it.N.g.matrixWorld),
      i,
      l,
      o: D.clone(),
      d,
      max: it.N.L[i].hw * it.N.k * (it.N.small ? 2.5 : 2.2),
    };
  let best = null,
    bd = 40;
  for (const f of frames) {
    if (!f.g.visible || !f.on) continue;
    for (const k of f.skins)
      if (k.mesh.visible)
        for (let j = 0; j < k.n; j++) {
          if (k.held[j]) continue;
          A.set(k.p[j * 3], k.p[j * 3 + 1] + k.mesh.position.y, k.p[j * 3 + 2]).applyMatrix4(f.g.matrixWorld);
          const s = A.clone().sub(D),
            z = s.dot(d),
            e = s.addScaledVector(d, -z).length();
          if (e < bd) {
            bd = e;
            best = { p: A.clone(), f, o: D.clone(), d, max: f.s * 0.17 };
          }
        }
  }
  if (best) return best;
  for (const wy of [TUB.water, POOL.water])
    if (d.y < -0.02) {
      const k = (wy - D.y) / d.y,
        p = d.clone().multiplyScalar(k).add(D);
      if (waterAt(p.x, p.z) === wy) return { p, o: D.clone(), d: V(0, -1, 0), max: 100, wet: 1 };
    }
  return null;
}
export function begin(x, yy, auto) {
  const g = target(x, yy);
  if (!g) return false;
  g.r = 6;
  g.t = 0;
  g.auto = auto || 0;
  if (g.f) g.f.inv ??= new T.Matrix4();
  g.b = foam.add(g.p.x, g.p.y, g.p.z, 6, { held: true, alone: true, life: 20 + any() * 12 });
  it.blow = g;
  say.blow(true);
  return true;
}
export function end() {
  if (!it.blow) return;
  const g = it.blow,
    b = g.b;
  it.blow = null;
  say.blow(false);
  it.N.flow.u.push.value.z = 0;
  if (!b || foam.list.indexOf(b) < 0) return;
  b.held = false;
  b.R = b.r;
  if (b.r < 18) {
    foam.list.splice(foam.list.indexOf(b), 1);
    return;
  }
  b.v
    .copy(fwd)
    .multiplyScalar(-190)
    .addScaledVector(right, (any() - 0.5) * 80);
  b.v.y += 50 + any() * 50;
  setTimeout(() => {
    b.alone = false;
  }, 900);
  foam.kick(b, 0.24, any() - 0.5, 1);
  say.free(b.r / 2);
  town(b);
}
export function town(b) {
  if (it.turned) b.square = true;
  if (it.minis > 0) {
    b.bomb = 1;
  }
}
export function blowing(dt) {
  const g = it.blow;
  if (!g) return;
  g.t += dt;
  const b = g.b;
  if (foam.list.indexOf(b) < 0) {
    it.blow = null;
    return;
  }
  const k = 1 - Math.exp(-g.t * 1.15);
  g.r = Math.max(6, g.max * (g.auto || 1) * k * 1.12);
  b.r = b.R = g.r;
  b.p.copy(g.p).addScaledVector(g.d, -g.r * 0.5 * k);
  b.age = 0;
  b.amp = Math.sin(g.t * 11) * 0.05;
  if (g.i != null) {
    if (!it.N.L[g.i].on || it.N.L[g.i].hole[2] >= 0) {
      end();
      return;
    }
    const l = g.l,
      f = it.N.flow;
    f.u.push.value.set(
      (l.x + it.N.fw / 2) / it.N.fw,
      (l.y + it.N.fh / 2) / it.N.fh,
      2600 * Math.min(1, g.t * 2),
    );
    f.u.reach.value = (it.N.L[g.i].hw / it.N.fw) * it.N.gw;
  }
  if (g.t > 2.3 || (g.auto && g.t > 0.9)) end();
}
