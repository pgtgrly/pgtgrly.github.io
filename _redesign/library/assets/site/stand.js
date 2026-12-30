/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you stand at each stop, and the way you walk from one to the next.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { mix, smooth } from './kit/shape.js';
import { DOOR } from './hall.js';
import { place } from './pics.js';
import { BAY, YT, TX } from './light.js';
import { still, V, rad } from './main.js';
import { cam, narrow, name, mid, ans } from './room.js';
import { ptr } from './pointing.js';

/* ---------- where you stand ---------- */
export const look2 = (p, t, fov) => {
    const x = t[0] - p[0],
      y = t[1] - p[1],
      z = t[2] - p[2];
    return [...p, Math.atan2(x, -z) / rad, Math.atan2(y, Math.hypot(x, z)) / rad, fov];
  },
  E = new T.Euler(0, 0, 0, 'YXZ'),
  q0 = new T.Quaternion(),
  q1 = new T.Quaternion(),
  p1 = V(),
  p2 = V(),
  p3 = V();
// far enough back to have the whole name in view; where the far wall is in the way, a wider lens instead
const front = () => {
    const F = state.tall ? 58 : 50,
      k = 2 * Math.tan((F * Math.PI) / 360),
      need = name.span * (narrow ? 1.045 : 1.1),
      z = Math.max(
        state.tall ? 11 : 9.4,
        need / ((k * state.W) / state.H),
        state.tall ? 0 : 5.2 / (k * Math.max(0.3, (state.H - 285) / state.H)),
      ),
      far = 13.9;
    return z <= far ? [z, F] : [far, (Math.atan(((k / 2) * z) / far) * 360) / Math.PI];
  },
  tip = (z, F) => {
    const f = 1 - (72 + state.H - 205) / state.H;
    return Math.atan(1.12 / z) - Math.atan(f * Math.tan((F * Math.PI) / 360));
  };
// stand at p and widen the lens until a piece of wall fits between the menu and the search box
function fit(p, wall, x0, y0, x1, y1) {
  const c = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ].map((q) => place(wall, ...q)),
    m = place(wall, (x0 + x1) / 2, (y0 + y1) / 2),
    o = look2(p, m.toArray(), 50),
    top = 1 - (2 * (state.tall ? 54 : 66)) / state.H,
    bot = 1 - (2 * (state.tall ? 82 : 104)) / state.H;
  let T0 = 0.5;
  for (let i = 0; i < 8; i++) {
    q0.setFromEuler(E.set(o[4] * rad, -o[3] * rad, 0)).invert();
    let up = 0,
      dn = 0,
      l = 0,
      r = 0;
    for (const v of c) {
      p1.copy(v)
        .sub(p2.set(...p))
        .applyQuaternion(q0);
      const z = -p1.z;
      up = Math.max(up, p1.y / z);
      dn = Math.max(dn, -p1.y / z);
      r = Math.max(r, p1.x / z);
      l = Math.max(l, -p1.x / z);
    }
    T0 = Math.max((up + dn) / (top + bot), (l + r) / 2 / ((state.W / state.H) * 0.985));
    o[3] += ((r - l) / 2 / rad) * 0.8;
    o[4] += (((up - dn) / 2 - (T0 * (top - bot)) / 2) / rad) * 0.8;
  }
  o[5] = Math.min(92, (Math.atan(T0) * 2) / rad);
  return o;
}
// On a phone a wall is as wide as the screen. Where the window is too low
// for all of it, leave out the floor, and never the picture.
const low = (x0, x1, y1) => Math.max(0.5, y1 - (state.H - 136) / Math.min(72, (0.985 * state.W) / (x1 - x0)));
export let poses = [];
export function plot() {
  const [z, F] = front();
  poses = [
    [mid, state.tall ? 3.3 : 2.35, z, 0, state.tall ? 2.4 : tip(z, F) / rad, F],
    state.tall
      ? fit([2.2, 7.7, 1.2], 'S', -8.12, low(-8.12, -2.7, YT), -2.7, YT)
      : fit([5, 4.55, 1.1], 'S', -9.4, 0.65, -0.6, 8.45),
    state.tall
      ? fit([11.5, 5, 7.5], 'E', 4.42, low(4.42, 9.98, YT + 0.1), 9.98, YT + 0.1)
      : fit([11.8, 4.6, 7.5], 'E', 0.1, 0.35, 14.3, YT + 0.15),
    state.tall
      ? [TX, 1.4, 16.9, 180, 55, 88]
      : [TX, 1.4, 16.3, 180, 55, Math.max(74, Math.min(92, (74 * 1.6) / (state.W / state.H)))],
    state.tall
      ? fit([11.4, 6.9, 9.2], 'N', 10.3, low(10.3, 16, YT), 16, YT)
      : fit([12.2, 7.2, 9.4], 'N', 9.5, 0.8, 21.6, YT),
    [(DOOR + 0.5) * BAY, 1.95, state.tall ? 4.7 : 4.3, 0, state.tall ? 9 : 7, state.tall ? 56 : 50],
    state.tall
      ? fit([-7.2, 5, 1.6], 'S', 4.5, low(4.5, 9.9, YT), 9.9, YT)
      : fit([-7.2, 4.9, 1.6], 'S', 0.8, 0.5, 13.6, YT),
  ];
}
export const VIA = [
    [[-9.6, 5.3, 8.2, 88, -1, 66]],
    [[-1.2, 6.7, 5.6, 106, -3, 66]],
    [
      [11.4, 4, 5.6, 124, 0, 66],
      [18.7, 2.4, 12.9, 168, 16, 68],
    ],
    [
      [18.9, 2.6, 11.2, 172, 16, 66],
      [15, 4.6, 10.4, 78, 2, 62],
    ],
    [[17, 4.6, 7.6, 18, -4, 54]],
  ],
  ease = (f) => f * f * f * (f * (f * 6 - 15) + 10);
const at = (u) => {
  const i = Math.min(4, Math.floor(u)),
    s = ease(u - i),
    K = [poses[i], ...VIA[i], poses[i + 1]],
    m = K.length - 1,
    x = Math.min(m - 1e-6, s * m),
    j = Math.floor(x),
    t = x - j,
    a = K[Math.max(0, j - 1)],
    b = K[j],
    c = K[j + 1],
    d = K[Math.min(m, j + 2)];
  return b.map((v, k) => {
    const ta = j ? (c[k] - a[k]) / 2 : c[k] - v,
      tb = j < m - 1 ? (d[k] - v) / 2 : c[k] - v,
      t2 = t * t,
      t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * ta + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * tb;
  });
};

export function pose(o) {
  cam.position.set(o[0], o[1], o[2]);
  cam.quaternion.setFromEuler(E.set(o[4] * rad, -o[3] * rad, 0));
  cam.fov = o[5];
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
}
export function stand() {
  const p = at(state.u),
    jolt = state.bangAt >= 0 && !still ? Math.exp(-(state.time - state.bangAt) * 3) : 0;
  E.set(
    (Math.sin(state.time * 61) * jolt * 1.3 + p[4] - ptr.sy * 0.8) * rad,
    (Math.sin(state.time * 47) * jolt * 1.1 - p[3] - ptr.sx * 1.5) * rad,
    0,
  );
  q0.setFromEuler(E);
  p1.set(p[0], p[1] - ptr.sy * 0.1 + (still ? 0 : Math.sin(state.time * 0.5) * 0.015), p[2]);
  p3.set(ptr.sx * 0.22, 0, 0).applyQuaternion(q0);
  p1.add(p3);
  let f = p[5];
  if (ans.k > 0) {
    const a = poses[6],
      s = ease(ans.k),
      i = Math.round(state.u);
    p1.copy(bez(i, s, p1.clone(), a));
    q1.setFromEuler(E.set((a[4] - ptr.sy * 0.8) * rad, (-a[3] - ptr.sx * 1.5) * rad, 0));
    q0.slerp(q1, smooth(i === 3 ? 0.15 : 0, 0.95, s));
    f = mix(f, a[5], s);
  }
  cam.position.copy(p1);
  cam.quaternion.copy(q0);
  cam.fov = f;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
}
const bez = (i, s, p, a) => {
  const L =
    i === 3
      ? [p, V(TX - 0.2, 1.2, 14.6), V(8, 6, 6), V(...a)]
      : i === 5
        ? [p, V(16, 5, 9), V(4, 5.6, 6), V(...a)]
        : [p, V(mix(p.x, a[0], 0.4), 5.4, 7), V(mix(p.x, a[0], 0.75), 5.6, 5), V(...a)];
  for (let n = 3; n > 0; n--) for (let j = 0; j < n; j++) L[j].lerp(L[j + 1], s);
  return L[0];
};
