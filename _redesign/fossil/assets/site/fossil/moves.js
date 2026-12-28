/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things to be done a little later, and shells that hop when you touch them.
import { dig } from './state.js';
import { say } from './sound.js';
import { loose, over, PI, onGround, lying } from './stage.js';
import { puff, strike } from './hands.js';
import { clamp, smooth, TAU } from '../kit/shape.js';

/* ---- things that move by themselves ---- */
const hops = [];
export const todo = [];
// A new excavation owns a fresh set of shells. A delayed landing must
// never put a discarded mesh back on the ground.
export function clearMoves() {
  todo.length = hops.length = 0;
}
export const later = (s, f) => todo.push([s, f]);
dig.lost = false;
export function hop(m, far = 1) {
  if (m.busy) return;
  m.busy = true;
  m.t0 = 0;
  m.p0 = m.position.clone();
  m.r0 = m.rotation.z;
  loose.add(m);
  m.material = over;
  hops.push(m);
  m.far = far;
  dig.lost = true;
  say.knock(m.i || 0);
  puff(m.position.x, -m.position.y, 6, 90);
}
export function hopping(dt) {
  for (let i = hops.length - 1; i >= 0; i--) {
    const m = hops[i];
    m.t0 += dt;
    const k = clamp(m.t0 / 1.05),
      w = m.t0 > 1.05 ? Math.exp(-(m.t0 - 1.05) * 6) : 1;
    m.position.z =
      m.p0.z + Math.sin(PI * k) * 95 * m.far + (k === 1 ? Math.abs(Math.sin((m.t0 - 1.05) * 16)) * 9 * w : 0);
    m.rotation.z = m.r0 + smooth(0, 1, k) * TAU * (m.i % 2 ? -1 : 1);
    const s = 1 + Math.sin(PI * k) * 0.2;
    m.scale.setScalar(s);
    if (k === 1 && !m.hit) {
      m.hit = 1;
      strike(2, m.position.x, -m.position.y, 0, 1, m.R * 1.35, 0.55);
      puff(m.position.x, -m.position.y, 9, 150);
      say.step(0.8);
    }
    if (m.t0 > 1.7) {
      m.hit = 0;
      m.busy = false;
      m.position.copy(m.p0);
      m.rotation.z = m.r0;
      m.scale.setScalar(1);
      m.material = onGround;
      lying.add(m);
      hops.splice(i, 1);
      dig.lost = true;
    }
  }
}
