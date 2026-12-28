/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of one animal: its points, how each is lit and coloured, which points are next to which, and where the hairs root.
// There is no flat texture anywhere, so there are no seams.
import { clamp, rng } from '../kit/shape.js';
import { carve, tube, roundTube } from './net.js';
import { sides } from './plain.js';

export const NEAR = 6; // neighbours kept for each point
const { hypot, sqrt, max, min, floor } = Math;

// Part of an animal can be carved twice as fine (`fine: { at, r }`): a face. The two nets are cut along whole blocks.
function mesh(F, f, cell) {
  if (F.tube) return { ...tube(F.tube), first: Infinity, dist: null };
  const near = F.fine,
    lo = F.lo;
  if (!near) {
    const m = carve(f, lo, F.hi, cell, F.keep);
    return { ...m, first: m.P.length / 3, dist: null };
  }
  const side = 4 * cell,
    g = (v, i) => lo[i] + (floor((v - lo[i]) / side) + 0.5) * side - near.at[i],
    dist = (x, y, z) => hypot(g(x, 0), g(y, 1), g(z, 2)),
    keep = F.keep || (() => true),
    rough = carve(f, lo, F.hi, cell, (x, y, z) => keep(x, y, z) && dist(x, y, z) > near.r - side * 1.8),
    m = near.r + side,
    a = [0, 1, 2].map((i) => lo[i] + max(0, floor((near.at[i] - m - lo[i]) / side)) * side),
    b = near.at.map((v, i) => min(F.hi[i], v + m)),
    fine = carve(f, a, b, cell / 2, (x, y, z) => keep(x, y, z) && dist(x, y, z) <= near.r),
    first = rough.P.length / 3,
    P = new Float32Array(rough.P.length + fine.P.length),
    I = new Uint32Array(rough.I.length + fine.I.length);
  P.set(rough.P);
  P.set(fine.P, rough.P.length);
  I.set(rough.I);
  for (let i = 0; i < fine.I.length; i++) I[rough.I.length + i] = fine.I[i] + first;
  return { P, I, first, dist };
}

// which way each point faces, how deep in a fold it sits, and what the animal's own paint says about it
function shade(F, f, cell, { P, first }) {
  const N = P.length / 3,
    S = {
      nor: new Int8Array(N * 4),
      ao: new Uint8Array(N),
      base: new Uint8Array(N * 4),
      wts: new Uint8Array(N * 4),
      mk: new Uint8Array(N),
      cs: new Float32Array(N), // how fast things spread here
      hair: new Float32Array(N),
      comb: new Float32Array(N * 3),
      nn: new Float32Array(N * 3),
      most: 0,
    },
    o = { c: [0, 0, 0], rough: 0.6, mask: 1, scale: 1, hair: 0, comb: [0, -1, 0], w: [0, 0, 0, 0] };
  for (let i = 0; i < N; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      coarse = !(i >= first),
      e = cell * 0.7 * (coarse ? 1 : 0.55),
      a = f(x + e, y - e, z - e),
      b = f(x - e, y - e, z + e),
      c = f(x - e, y + e, z - e),
      d = f(x + e, y + e, z + e);
    let X = a - b - c + d,
      Y = -a - b + c + d,
      Z = -a + b - c + d;
    const l = sqrt(X * X + Y * Y + Z * Z) || 1;
    X /= l;
    Y /= l;
    Z /= l;
    S.nn.set([X, Y, Z], i * 3);
    S.nor.set([X * 127, Y * 127, Z * 127], i * 4);
    let s = 0;
    for (let k = 1; k < 5; k++) {
      const r = (F.ao * k * k) / 16;
      s += clamp(1 - f(x + X * r, y + Y * r, z + Z * r) / r) / (k + 0.5);
    }
    S.ao[i] = 255 * clamp(1 - s * 0.82);
    o.mask = o.scale = 1;
    o.hair = 0;
    o.rough = 0.6;
    o.w[0] = o.w[1] = o.w[2] = o.w[3] = 0;
    F.paint(x, y, z, X, Y, Z, o);
    for (let k = 0; k < 3; k++) {
      S.base[i * 4 + k] = 255 * sqrt(clamp(o.c[k]));
      S.comb[i * 3 + k] = o.comb[k];
    }
    S.base[i * 4 + 3] = 255 * o.rough;
    for (let k = 0; k < 4; k++) S.wts[i * 4 + k] = 255 * clamp(o.w[k]);
    S.mk[i] = 255 * clamp(o.mask);
    S.hair[i] = o.hair;
    S.cs[i] = o.scale * (coarse ? 1 : 4);
    if (S.cs[i] > S.most) S.most = S.cs[i];
  }
  return S;
}

// who is next to whom. A place without a neighbour holds the point itself
function links({ P, I }) {
  const N = P.length / 3,
    deg = new Uint8Array(N),
    nb = N <= 65536 ? new Uint16Array(N * NEAR) : new Uint32Array(N * NEAR);
  for (let i = 0; i < N; i++) nb.fill(i, i * NEAR, (i + 1) * NEAR);
  const link = (a, b) => {
    for (let k = 0; k < deg[a]; k++) if (nb[a * NEAR + k] === b) return;
    if (a !== b && deg[a] < NEAR) nb[a * NEAR + deg[a]++] = b;
  };
  for (let t = 0; t < I.length; t += 6) {
    const [a, b, c, , e, g] = I.subarray(t, t + 6),
      r = e === c ? [a, b, c, g] : [a, c, b, e];
    for (let k = 0; k < 4; k++) {
      link(r[k], r[(k + 1) & 3]);
      link(r[(k + 1) & 3], r[k]);
    }
  }
  return { nb, deg };
}

// where a fine net meets a coarse one, each copies the other, so the reaction does not notice
function sew(F, cell, { P, first, dist }, deg, S) {
  const side = 4 * cell,
    r = F.fine.r,
    N = P.length / 3,
    grid = new Map(),
    K = (x, y, z) => floor(x / side) + floor(y / side) * 4096 + floor(z / side) * 16777216,
    at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]],
    edge = [],
    to = [],
    from = [];
  for (let i = 0; i < N; i++) {
    if (Math.abs(dist(...at(i)) - r) > side * 2.6) continue;
    const k = K(...at(i));
    (grid.get(k) || grid.set(k, []).get(k)).push(i);
    edge.push(i);
  }
  for (const i of edge) {
    const [x, y, z] = at(i),
      coarse = i < first;
    if (coarse ? dist(x, y, z) > r : deg[i] > 3) continue;
    let b = -1,
      best = (cell * 1.6) ** 2;
    for (let n = 0; n < 27; n++)
      for (const j of grid.get(
        K(x + ((n % 3) - 1) * side, y + ((floor(n / 3) % 3) - 1) * side, z + (floor(n / 9) - 1) * side),
      ) || []) {
        if (j < first === coarse) continue;
        const q = (P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2;
        if (q < best) {
          best = q;
          b = j;
        }
      }
    if (b < 0) continue;
    to.push(i);
    from.push(b);
    if (coarse) {
      S.hair[i] = 0;
      for (let c = 0; c < 3; c++) P[i * 3 + c] -= S.nn[i * 3 + c] * 0.012;
    }
  }
  return { to: new Uint32Array(to), from: new Uint32Array(from) };
}

// hair: one root in every few points, combed along the coat
function comb(F, quality, { P, first }, { nb, deg }, S) {
  const N = P.length / 3,
    R = rng(5),
    list = [];
  let tot = 0;
  for (let i = 0; i < N; i++) if (S.hair[i] > 0) tot++;
  const rate = Math.round(F.hairs * quality) / tot;
  for (let i = 0; i < N; i++) {
    if (S.hair[i] <= 0) continue;
    let n = rate * (i < first ? 1 : 0.5) * (F.dense ? F.dense(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : 1);
    while (R() < n) {
      list.push(i);
      n--;
    }
  }
  // in no order, so that fewer can be drawn without thinning one place
  for (let i = list.length; i-- > 1;) {
    const j = (R() * (i + 1)) | 0;
    [list[i], list[j]] = [list[j], list[i]];
  }
  const n = list.length,
    hp = new Float32Array(n * 4),
    hn = new Int8Array(n * 4),
    hd = new Int8Array(n * 4),
    hc = new Uint8Array(n * 4),
    hw = new Uint8Array(n * 4);
  for (let k = 0; k < n; k++) {
    const i = list[k],
      a = nb[i * NEAR + ((R() * deg[i]) | 0)],
      t = R() * 0.9;
    for (let c = 0; c < 3; c++) hp[k * 4 + c] = P[i * 3 + c] * (1 - t) + P[a * 3 + c] * t;
    hp[k * 4 + 3] = S.hair[i] * (0.65 + 0.6 * R());
    const m = S.nn.subarray(i * 3, i * 3 + 3),
      g = S.comb.subarray(i * 3, i * 3 + 3),
      d = g[0] * m[0] + g[1] * m[1] + g[2] * m[2],
      flat = [0, 1, 2].map((c) => g[c] - m[c] * d),
      l = hypot(...flat) || 1;
    for (let c = 0; c < 3; c++) {
      hd[k * 4 + c] = clamp(flat[c] / l + (R() - 0.5) * 0.5, -1, 1) * 127;
      hn[k * 4 + c] = m[c] * 127;
    }
    hd[k * 4 + 3] = R() * 127;
    hn[k * 4 + 3] = S.ao[i] >> 1;
    for (let c = 0; c < 4; c++) {
      hc[k * 4 + c] = S.base[i * 4 + c];
      hw[k * 4 + c] = S.wts[i * 4 + c];
    }
    hc[k * 4 + 3] = S.mk[i];
  }
  return { roots: Uint32Array.from(list), hp, hn, hd, hc, hw };
}

export function skin(F, quality) {
  const f = F.f || roundTube(F.tube),
    cell = F.cell / sqrt(quality),
    M = mesh(F, f, cell),
    S = shade(F, f, cell, M),
    L = links(M),
    seam = F.fine ? sew(F, cell, M, L.deg, S) : null,
    { roots = null, ...hair } = F.hairs ? comb(F, quality, M, L, S) : {},
    { I, seen } = sides(M, S, cell, !!F.hairs);
  return {
    N: M.P.length / 3,
    P: M.P,
    // Once the renderer has the full normals, only this front-facing
    // test is used when lettering and pictures move on the skin.
    facing: Uint8Array.from({ length: M.P.length / 3 }, (_, i) => +(S.nn[i * 3 + 2] >= 0.05)),
    degree: L.deg,
    nb: L.nb,
    cs: S.cs,
    most: S.most,
    cell,
    seam,
    roots,
    // what the page needs to draw it
    seen,
    parts: { P: M.P, I, nor: S.nor, ao: S.ao, base: S.base, wts: S.wts, mk: S.mk, ...hair },
  };
}
