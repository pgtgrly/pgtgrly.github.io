/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paths of light round a hole of mass 1 (its edge is at r = 2), for one place to stand.
// A path obeys u'' = 3u^2 - u with u = 1/r. It is followed once per camera position, for every angle at once; the shader then looks up
// where a ray cuts the disc, meets a thing, or leaves for the sky. The camera falls freely or holds still, and that is in here too,
// so the same picture carries on through the edge.
import { clamp } from '../kit/shape.js';

const PI = Math.PI;
const BC = 3 * Math.sqrt(3); // rays that would pass closer than this never come out again
export const ANGLES = 512;
export const STEPS = 192;
export const FAR = 3.4 * PI; // how far round the hole a path is followed
const SHELL = 58; // the big words stand on a shell this far out, and end on a second one behind it

/* hover 0: falling freely from far away. 1: holding still */
export function paths(r0, hover, out) {
  const A = out?.A || new Float32Array(ANGLES * 4);
  const U = out?.U || new Float32Array(ANGLES * STEPS);
  const beta = Math.sqrt(2 / r0);
  const w = r0 > 2 ? hover * beta : 0;
  const k = r0 * r0 + BC * BC * beta * beta;
  const root = Math.sqrt(Math.max(0, r0 * r0 * (r0 * r0 - BC * BC * (1 - beta * beta))));
  const c = clamp((BC * BC * beta + (r0 > 3 ? 1 : -1) * root) / k, -1, 1);
  const edge = Math.acos(clamp((c - w) / (1 - w * c), -1, 1));
  const L = { r0, hover, beta, w, edge, A, U, gamma: 1 / Math.sqrt(1 - w * w) };
  for (let i = 0; i < ANGLES; i++) {
    const cos = Math.cos(clamp(angleAt(L, i), 1e-4, PI - 1e-4));
    const cr = (cos + w) / (1 + w * cos);
    follow(L, i, 1 / r0, (cr - beta) / r0 / Math.sqrt(Math.max(1e-12, 1 - cr * cr)));
  }
  return L;
}

// the angles lie close together near the edge of the black, where the light turns most
export const angleAt = (L, i) => {
  const x = (i / (ANGLES - 1)) * 2 - 1;
  return x < 0 ? L.edge * (1 + x * x * x) : L.edge + (PI - L.edge) * x * x * x;
};

/* one ray, stepped round the hole: how close it is at every step, where it crosses the two shells, where it leaves */
function follow({ A, U }, i, u, v) {
  const dp = FAR / (STEPS - 1);
  const pull = (u) => 3 * u * u - u;
  const near = 1 / SHELL;
  const next = 1 / (SHELL * 1.05);
  let end = 0;
  let shell = 0;
  let behind = 0;
  U[i] = u;
  for (let j = 1; j < STEPS; j++) {
    if (!end) {
      const a1 = pull(u);
      const a2 = pull(u + (v * dp) / 2);
      const v2 = v + (a1 * dp) / 2;
      const a3 = pull(u + (v2 * dp) / 2);
      const v3 = v + (a2 * dp) / 2;
      const a4 = pull(u + v3 * dp);
      const nu = u + (dp / 6) * (v + 2 * v2 + 2 * v3 + v + a3 * dp);
      const nv = v + (dp / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      if ((nv > 0 && nu > 0.3334) || !(nu < 1e6)) end = -1;
      else {
        const when = (at) => (j - 1 + (u - at) / (u - nu)) * dp;
        if (nu < near && u >= near) shell = when(near);
        if (nu < next && u >= next) behind = when(next);
        if (nu <= 0) end = when(0);
        else {
          u = nu;
          v = nv;
        }
      }
    }
    U[j * ANGLES + i] = end < 0 ? 1 : end ? 0 : u;
  }
  A.set([end > 0 ? end : FAR, shell || FAR, behind || FAR, end > 0 ? 1 : 0], i * 4);
}

/* the other way round: at what angle from the hole a thing is seen that stands r out and `turn` round from you.
   At a fixed turn, a ray aimed further from the hole is further out. */
export function seenAt(L, r, turn) {
  const row = clamp((turn / FAR) * (STEPS - 1), 0, STEPS - 1.001);
  const j = Math.floor(row);
  const f = row - j;
  const at = (i) => {
    const a = L.U[j * ANGLES + i];
    const b = L.U[(j + 1) * ANGLES + i];
    return a + (b - a) * f;
  };
  let lo = 0;
  let hi = ANGLES - 1;
  const want = 1 / r;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (at(mid) > want) lo = mid;
    else hi = mid;
  }
  const a = at(lo);
  const b = at(hi);
  return angleAt(L, lo + clamp((a - want) / (a - b || 1)));
}
