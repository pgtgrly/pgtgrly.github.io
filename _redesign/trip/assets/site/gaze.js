/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What someone looks at. It gets stranger, and calms when they look away.
import { state } from './state.js';
import { mix, smooth } from './kit/shape.js';
import { HW, HT, ZB, ZF } from './light.js';
import { U } from './skin.js';
import { V } from './page.js';
import { tr, cam, B } from './stage.js';
import { NOW } from './moods.js';
import { P1 } from './camera.js';

/* what someone looks at */
export const hot = U.uHot.value,
  eye = { on: false, t: -99, p: V(), x: 0.5, y: 0.5, name: '' };
export const RAY = V(),
  N3 = V();
export function seen(cx, cy) {
  N3.set((cx / state.W) * 2 - 1, 1 - (cy / state.H) * 2, 0.5)
    .unproject(cam)
    .sub(cam.position)
    .normalize();
  const o = cam.position,
    d = N3;
  let t = 1e9,
    name = 'wall';
  const pl = [
    [(d.x > 0 ? HW : -HW) - o.x, d.x],
    [(d.y > 0 ? HT : 0) - o.y, d.y],
    [(d.z > 0 ? ZF : ZB) - o.z, d.z],
  ];
  pl.forEach(([a, b], i) => {
    const k = a / (b || 1e-6);
    if (k > 0 && k < t) {
      t = k;
      name = i === 1 ? (d.y > 0 ? 'ceiling' : 'floor') : i === 0 && d.x > 0 ? 'right' : 'wall';
    }
  });
  for (const b of B.boxes) {
    let t0 = 0,
      t1 = t;
    for (let k = 0; k < 3; k++) {
      const v = d.getComponent(k) || 1e-6,
        p = o.getComponent(k);
      let a = (b.min[k] - p) / v,
        c = (b.max[k] - p) / v;
      if (a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a);
      t1 = Math.min(t1, c);
    }
    if (t0 < t1 && t0 > 0.01) {
      t = t0;
      name = b.name;
    }
  }
  RAY.copy(o).addScaledVector(d, t);
  if (
    name === 'right' &&
    Math.abs(HW + RAY.z - ZB - B.plan.picture[0]) < 0.5 &&
    Math.abs(RAY.y - B.plan.picture[1]) < 0.36
  )
    name = 'picture';
  return name;
}
let slot = 0;
export function gaze(dt) {
  const looking = eye.on || state.time - eye.t < 2.6;
  let p = eye.p,
    want = looking ? 1 : 0,
    r = 1.6;
  if (!looking && state.live && !state.calm) {
    p = P1.set(Math.sin(state.time * 0.11) * 1.5, 1.5 + 0.8 * Math.sin(state.time * 0.17 + 1), ZB + 0.02);
    want = 0.42 * smooth(3, 9, state.time);
    r = 3;
  }
  if (hot[slot].w > 0.02 && Math.hypot(hot[slot].x - p.x, hot[slot].y - p.y, hot[slot].z - p.z) > 0.7) {
    let b = 0;
    for (let i = 1; i < 4; i++) if (hot[i].w < hot[b].w) b = i;
    slot = b;
    hot[slot].x = p.x;
    hot[slot].y = p.y;
    hot[slot].z = p.z;
    if (hot[slot].w > 0.3) hot[slot].w = 0.3;
  } else {
    const k = 1 - Math.exp(-dt * 5),
      h = hot[slot];
    if (h.w < 0.02) {
      h.x = p.x;
      h.y = p.y;
      h.z = p.z;
    }
    h.x = mix(h.x, p.x, k);
    h.y = mix(h.y, p.y, k);
    h.z = mix(h.z, p.z, k);
  }
  for (let i = 0; i < 4; i++) {
    const to = i === slot ? want * mix(0.85, 0.1, state.calmK) * (NOW.end ? 0.8 : 1) : 0;
    hot[i].w += (to - hot[i].w) * (1 - Math.exp(-dt / (to > hot[i].w ? r : 1.9)));
  }
  tr.u.uAt.value.x += (eye.x - tr.u.uAt.value.x) * (1 - Math.exp(-dt * 3));
  tr.u.uAt.value.y += (1 - eye.y - tr.u.uAt.value.y) * (1 - Math.exp(-dt * 3));
}
