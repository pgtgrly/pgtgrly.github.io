/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paper as triangles: a folded model with all its layers, or the sheet lying loose. Nine numbers a corner: its place, which way it faces,
// where on the sheet it is, and what it is (0 paper, 1 a cut edge, 2 a folded edge, and 3 and 5 for the sparks of bang.js).
import { pose } from './bake.js';
import { clamp, mix } from './page.js';

const GAP = 0.0034, // between two layers
  EDGE = 0.0016; // half as thick as the paper is
export const NUMBERS = 9;

export class Mesh {
  constructor(corners) {
    this.data = new Float32Array(NUMBERS * corners);
    this.n = 0;
  }
  put(x, y, z, a, b, c, u, v, k) {
    const { data } = this;
    let o = this.n++ * NUMBERS;
    data[o++] = x;
    data[o++] = y;
    data[o++] = z;
    data[o++] = a;
    data[o++] = b;
    data[o++] = c;
    data[o++] = u;
    data[o++] = v;
    data[o] = k;
  }
}
const scratch = new Map();
// a model, t of the way through step k. amp: how far its loose parts are moved
export function folded(mesh, m, k, t, amp) {
  const n = m.loops.length;
  let S = scratch.get(m);
  if (!S) {
    S = {
      X: new Float32Array(m.V.length * 3),
      N: new Float32Array(n * 3),
      O: new Float32Array(n),
      W: new Map(),
    };
    m.loops.forEach((l, i) => l.forEach((v) => S.W.set(i * 4096 + v, [0, 0, 0])));
    scratch.set(m, S);
    if (scratch.size > 9) scratch.delete(scratch.keys().next().value);
  }
  const { X, N, O } = S;
  pose(m, k, t, amp, X);
  mesh.n = 0;
  const u = clamp(t),
    gap = GAP * (m.path[k] ? 1 + 1.6 * Math.sin(Math.PI * u) : 1);
  for (let i = 0; i < n; i++) {
    const l = m.loops[i];
    let a = 0,
      b = 0,
      c = 0;
    for (let j = 0; j < l.length; j++) {
      const p = l[j] * 3,
        r = l[(j + 1) % l.length] * 3;
      a += (X[p + 1] - X[r + 1]) * (X[p + 2] + X[r + 2]);
      b += (X[p + 2] - X[r + 2]) * (X[p] + X[r]);
      c += (X[p] - X[r]) * (X[p + 1] + X[r + 1]);
    }
    const d = Math.hypot(a, b, c) || 1;
    N[i * 3] = a / d;
    N[i * 3 + 1] = b / d;
    N[i * 3 + 2] = c / d;
    O[i] = mix(m.sign[k][i] * m.lev[k][i], m.sign[k + 1][i] * m.lev[k + 1][i], u) * gap;
    for (const v of l) {
      const w = S.W.get(i * 4096 + v);
      w[0] = N[i * 3];
      w[1] = N[i * 3 + 1];
      w[2] = N[i * 3 + 2];
      w[3] = 0;
    }
  }
  // layers meet along a gentle crease; a crease sharper than that still meets, but is lit as two faces
  for (const [i, a, b, j] of m.joins) {
    const dot = j >= 0 ? N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] : 0;
    if (dot > 0.68)
      for (const v of [a, b])
        for (const [f, g] of [
          [i, j],
          [j, i],
        ]) {
          const w = S.W.get(f * 4096 + v);
          if (dot < 0.9) w[3] = 1;
          w[0] += N[g * 3];
          w[1] += N[g * 3 + 1];
          w[2] += N[g * 3 + 2];
        }
  }
  const at = (i, v, e, w, kind) => {
    const p = v * 3,
      o = O[i] + e,
      r = S.W.get(i * 4096 + v),
      d = o / (Math.hypot(r[0], r[1], r[2]) || 1);
    mesh.put(
      X[p] + r[0] * d,
      X[p + 1] + r[1] * d,
      X[p + 2] + r[2] * d,
      w[0],
      w[1],
      w[2],
      m.V[v][0],
      m.V[v][1],
      kind,
    );
  };
  for (let i = 0; i < n; i++) {
    const l = m.loops[i],
      own = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]],
      w = l.map((v) => {
        const q = S.W.get(i * 4096 + v);
        return q[3] ? own : q;
      });
    for (let j = 1; j + 1 < l.length; j++) {
      at(i, l[0], 0, w[0], 0);
      at(i, l[j], 0, w[j], 0);
      at(i, l[j + 1], 0, w[j + 1], 0);
    }
  }
  for (const [i, a, b, j] of m.joins) {
    const p = a * 3,
      r = b * 3,
      ex = X[r] - X[p],
      ey = X[r + 1] - X[p + 1],
      ez = X[r + 2] - X[p + 2],
      nx = N[i * 3],
      ny = N[i * 3 + 1],
      nz = N[i * 3 + 2],
      w = [ey * nz - ez * ny, ez * nx - ex * nz, ex * ny - ey * nx];
    if (j < 0) {
      at(i, a, -EDGE, w, 1);
      at(i, b, -EDGE, w, 1);
      at(i, b, EDGE, w, 1);
      at(i, a, -EDGE, w, 1);
      at(i, b, EDGE, w, 1);
      at(i, a, EDGE, w, 1);
    } else if (Math.abs(O[i] - O[j]) > 1e-6 || nx * N[j * 3] + ny * N[j * 3 + 1] + nz * N[j * 3 + 2] < 0.68) {
      const dx = nx * O[i] - N[j * 3] * O[j],
        dy = ny * O[i] - N[j * 3 + 1] * O[j],
        dz = nz * O[i] - N[j * 3 + 2] * O[j];
      w[0] = ey * dz - ez * dy;
      w[1] = ez * dx - ex * dz;
      w[2] = ex * dy - ey * dx;
      at(j, a, 0, w, 2);
      at(j, b, 0, w, 2);
      at(i, b, 0, w, 2);
      at(j, a, 0, w, 2);
      at(i, b, 0, w, 2);
      at(i, a, 0, w, 2);
    }
  }
}
// the sheet when it is not folded: it bends, and its corners curl
const G = 56, // squares along each side
  gp = new Float32Array((G + 1) * (G + 1) * 3),
  gn = new Float32Array(gp.length);
export const CORNER = [
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 0],
];
export function sheet(mesh, bend, curls, time) {
  const f = (x, y) => {
    let z =
        bend.a * (x * bend.x + y * bend.y) ** 2 +
        bend.w * (Math.sin(x * 3.1 + time * 1.7) + Math.sin(y * 2.7 - time * 1.3 + x)) * 0.5,
      px = x,
      py = y;
    for (let i = 0; i < 4; i++) {
      const c = curls[i];
      if (c < 0.001) continue;
      const d = CORNER[i],
        r = (i === 3 ? 0.085 : 0.2) / c,
        s0 = i === 3 ? 0.74 : 0.6,
        s = x * d[0] + y * d[1] - s0;
      if (s > 0) {
        const h = s / r,
          g = r * Math.sin(h) - s;
        px += d[0] * g;
        py += d[1] * g;
        z += r * (1 - Math.cos(h));
      }
    }
    return [px, py, z];
  };
  const id = (i, j) => (j * (G + 1) + i) * 3,
    uv = (i, j) => {
      const s = i / G - 0.5,
        t = j / G - 0.5;
      return [s - t, s + t];
    };
  for (let j = 0; j <= G; j++)
    for (let i = 0; i <= G; i++) {
      const p = f(...uv(i, j)),
        o = id(i, j);
      gp[o] = p[0];
      gp[o + 1] = p[1];
      gp[o + 2] = p[2];
    }
  for (let j = 0; j <= G; j++)
    for (let i = 0; i <= G; i++) {
      const a = id(Math.max(0, i - 1), j),
        b = id(Math.min(G, i + 1), j),
        c = id(i, Math.max(0, j - 1)),
        d = id(i, Math.min(G, j + 1)),
        o = id(i, j),
        ux = gp[b] - gp[a],
        uy = gp[b + 1] - gp[a + 1],
        uz = gp[b + 2] - gp[a + 2],
        vx = gp[d] - gp[c],
        vy = gp[d + 1] - gp[c + 1],
        vz = gp[d + 2] - gp[c + 2],
        x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx,
        l = Math.hypot(x, y, z) || 1;
      gn[o] = x / l;
      gn[o + 1] = y / l;
      gn[o + 2] = z / l;
    }
  mesh.n = 0;
  const at = (i, j, e, k) => {
    const o = id(i, j),
      [u, v] = uv(i, j);
    mesh.put(
      gp[o] + gn[o] * e,
      gp[o + 1] + gn[o + 1] * e,
      gp[o + 2] + gn[o + 2] * e,
      gn[o],
      gn[o + 1],
      gn[o + 2],
      u,
      v,
      k,
    );
  };
  for (let j = 0; j < G; j++)
    for (let i = 0; i < G; i++) {
      at(i, j, 0, 0);
      at(i + 1, j, 0, 0);
      at(i + 1, j + 1, 0, 0);
      at(i, j, 0, 0);
      at(i + 1, j + 1, 0, 0);
      at(i, j + 1, 0, 0);
    }
  const rim = (a, b) => {
    at(...a, -EDGE, 1);
    at(...b, -EDGE, 1);
    at(...b, EDGE, 1);
    at(...a, -EDGE, 1);
    at(...b, EDGE, 1);
    at(...a, EDGE, 1);
  };
  for (let i = 0; i < G; i++) {
    rim([i, 0], [i + 1, 0]);
    rim([i + 1, G], [i, G]);
    rim([G, i], [G, i + 1]);
    rim([0, i + 1], [0, i]);
  }
}
