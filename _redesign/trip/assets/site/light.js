/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light in the room, worked out once: sun through two windows, thrown from wall to floor to ceiling until it settles. It is kept with the room at rest, so when the room bends, the light stays where it was.
import * as T from './kit/three.min.js';
import { rng, TAU } from './kit/shape.js';
import { half } from './type.js';
export const HW = 2.3,
  HT = 2.85,
  ZB = -2.4,
  ZF = 3.4,
  SUN = [1, -0.235, -0.85].map((v, i, a) => v / Math.hypot(...a));
export const WIN = [
  { z0: -2, z1: -0.6, y0: 0.72, y1: 2.3 },
  { z0: 0.2, z1: 1.5, y0: 0.72, y1: 2.3 },
];
const NX = 15,
  NY = 10,
  NZ = 18;
export function bounce(boxes, rays = 128) {
  const n = NX * NY * NZ,
    r = rng(5),
    U = new Float32Array(rays * 3),
    B = new Float64Array(boxes.length * 6);
  boxes.forEach((b, i) => {
    B.set(b.min, i * 6);
    B.set(b.max, i * 6 + 3);
  });
  for (let i = 0; i < rays; i++) {
    const y = 1 - (2 * (i + 0.5)) / rays,
      a = i * 2.39996,
      s = Math.sqrt(1 - y * y);
    U[i * 3] = Math.cos(a) * s;
    U[i * 3 + 1] = y;
    U[i * 3 + 2] = Math.sin(a) * s;
  }
  // the nearest thing a ray meets among the furniture
  let hitB = -1,
    hitN = 0;
  const cast = (x, y, z, dx, dy, dz, far) => {
    let best = far;
    hitB = -1;
    const ix = 1 / (dx || 1e-9),
      iy = 1 / (dy || 1e-9),
      iz = 1 / (dz || 1e-9);
    for (let b = 0, o = 0; b < boxes.length; b++, o += 6) {
      let a = (B[o] - x) * ix,
        c = (B[o + 3] - x) * ix,
        t0 = a < c ? a : c,
        t1 = a < c ? c : a,
        ax = 0;
      a = (B[o + 1] - y) * iy;
      c = (B[o + 4] - y) * iy;
      let l = a < c ? a : c,
        h = a < c ? c : a;
      if (l > t0) {
        t0 = l;
        ax = 1;
      }
      if (h < t1) t1 = h;
      if (t0 > t1) continue;
      a = (B[o + 2] - z) * iz;
      c = (B[o + 5] - z) * iz;
      l = a < c ? a : c;
      h = a < c ? c : a;
      if (l > t0) {
        t0 = l;
        ax = 2;
      }
      if (h < t1) t1 = h;
      if (t0 > t1 || t0 < 1e-3 || t0 >= best) continue;
      best = t0;
      hitB = b;
      hitN = ax;
    }
    return best;
  };
  const inWin = (y, z) => WIN.some((w) => z > w.z0 && z < w.z1 && y > w.y0 && y < w.y1),
    bx = -SUN[0],
    by = -SUN[1],
    bz = -SUN[2],
    sunAt = (x, y, z) => {
      const t = (-HW - x) / bx;
      if (t < 0 || !inWin(y + by * t, z + bz * t)) return 0;
      cast(x, y, z, bx, by, bz, t - 0.01);
      return hitB < 0 ? 1 : boxes[hitB].t || 0;
    };
  const WALL = [0.6, 0.62, 0.47],
    FLOOR = [0.4, 0.23, 0.11],
    CEIL = [0.82, 0.79, 0.7],
    cell = (v, lo, hi, N) => {
      const i = Math.floor(((v - lo) / (hi - lo)) * N);
      return i < 0 ? 0 : i >= N ? N - 1 : i;
    };
  // follow every ray once, remember where it landed, then let the light go round three times
  const m = n * rays,
    D = new Float32Array(m * 3),
    E = new Float32Array(m * 3),
    C = new Float32Array(m * 3),
    at = new Int32Array(m),
    side = new Int8Array(m);
  let q = 0;
  for (let k = 0; k < NZ; k++)
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const x = -HW + ((i + 0.5) / NX) * 2 * HW,
          y = ((j + 0.5) / NY) * HT,
          z = ZB + ((k + 0.5) / NZ) * (ZF - ZB),
          a = r() * TAU,
          ca = Math.cos(a),
          sa = Math.sin(a);
        for (let u = 0; u < rays; u++, q++) {
          const dx = U[u * 3] * ca - U[u * 3 + 2] * sa,
            dy = U[u * 3 + 1],
            dz = U[u * 3] * sa + U[u * 3 + 2] * ca,
            tx = ((dx > 0 ? HW : -HW) - x) / (dx || 1e-9),
            ty = ((dy > 0 ? HT : 0) - y) / (dy || 1e-9),
            tz = ((dz > 0 ? ZF : ZB) - z) / (dz || 1e-9);
          let t = Math.min(tx, ty, tz),
            ax = t === tx ? 0 : t === ty ? 1 : 2;
          const o = q * 3;
          D[o] = dx;
          D[o + 1] = dy;
          D[o + 2] = dz;
          const tb = cast(x, y, z, dx, dy, dz, t),
            b = hitB;
          if (b >= 0) {
            t = tb;
            ax = hitN;
          }
          const hx = x + dx * t,
            hy = y + dy * t,
            hz = z + dz * t;
          if (b < 0 && ax === 0 && dx < 0 && inWin(hy, hz)) {
            const g = Math.max(0, dy);
            E[o] = 2.6 + g;
            E[o + 1] = 3.1 + g * 1.2;
            E[o + 2] = 3.5 + g * 1.7;
            at[q] = -1;
            continue;
          }
          const c = b >= 0 ? boxes[b].c || FLOOR : ax === 1 ? (dy < 0 ? FLOOR : CEIL) : WALL,
            dd = ax === 0 ? dx : ax === 1 ? dy : dz,
            sg = dd > 0 ? -1 : 1,
            nx = ax === 0 ? sg : 0,
            ny = ax === 1 ? sg : 0,
            nz = ax === 2 ? sg : 0,
            cs = nx * bx + ny * by + nz * bz,
            s = cs > 0 ? (sunAt(hx + nx * 0.02, hy + ny * 0.02, hz + nz * 0.02) * cs) / Math.PI : 0;
          C[o] = c[0];
          C[o + 1] = c[1];
          C[o + 2] = c[2];
          E[o] = c[0] * 15 * s;
          E[o + 1] = c[1] * 13.2 * s;
          E[o + 2] = c[2] * 10.2 * s;
          side[q] = (ax + 1) * sg;
          at[q] =
            (cell(hz + nz * 0.1, ZB, ZF, NZ) * NY + cell(hy + ny * 0.1, 0, HT, NY)) * NX +
            cell(hx + nx * 0.1, -HW, HW, NX);
        }
      }
  let sh = null;
  const w = (4 * Math.PI) / rays,
    A = (0.282095 * 0.886227 * w) / Math.PI,
    K = (0.488603 * 1.023328 * w) / Math.PI;
  for (let pass = 0; pass < 4; pass++) {
    const S = new Float32Array(n * 12);
    for (let i = 0, q = 0; i < n; i++)
      for (let u = 0; u < rays; u++, q++) {
        const o = q * 3,
          h = at[q] * 12,
          ax = side[q],
          a = ax < 0 ? -ax : ax,
          sg = ax < 0 ? -1 : 1;
        for (let m = 0; m < 3; m++) {
          let L = E[o + m];
          if (sh && h >= 0) {
            const e = sh[h + m * 4] + sh[h + m * 4 + a] * sg;
            if (e > 0) L += C[o + m] * e;
          }
          const v = i * 12 + m * 4;
          S[v] += L * A;
          S[v + 1] += L * K * D[o];
          S[v + 2] += L * K * D[o + 1];
          S[v + 3] += L * K * D[o + 2];
        }
      }
    sh = S;
  }
  // smooth it a little: a few hundred rays a point leave specks
  return [0, 1, 2].map((m) => {
    const d = new Uint16Array(n * 4);
    for (let k = 0, q = 0; k < NZ; k++)
      for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++, q++)
          for (let c = 0; c < 4; c++) {
            let s = 0,
              w = 0;
            for (const [a, b, e] of [
              [0, 0, 0],
              [1, 0, 0],
              [-1, 0, 0],
              [0, 1, 0],
              [0, -1, 0],
              [0, 0, 1],
              [0, 0, -1],
            ]) {
              const x = i + a,
                y = j + b,
                z = k + e;
              if (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ) continue;
              const g = a || b || e ? 0.35 : 1;
              s += g * sh[((z * NY + y) * NX + x) * 12 + m * 4 + c];
              w += g;
            }
            d[q * 4 + c] = half(s / w);
          }
    const t = new T.Data3DTexture(d, NX, NY, NZ);
    t.type = T.HalfFloatType;
    t.format = T.RGBAFormat;
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
  });
}
