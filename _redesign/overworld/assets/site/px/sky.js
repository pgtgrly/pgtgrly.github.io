/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is far away: air painted line by line, clouds, islands on the horizon, and the sea.
import { Px, rng, clamp, hex, blend } from './px.js';

export const rows = (stops, n) =>
  Array.from({ length: n }, (_, y) => {
    const k = y / Math.max(1, n - 1);
    let i = 0;
    while (i < stops.length - 2 && k > stops[i + 1][0]) i++;
    const [a, A] = stops[i],
      [b, B] = stops[i + 1];
    return blend(A, B, clamp((k - a) / (b - a)));
  });
export const stops = (s) =>
  s.split(' ').map((q) => {
    const [k, h] = q.split(':');
    return [+k, hex('#' + h)];
  });

/* a cloud: many round heads, each lit on its own, on a flat foot. C goes from shade to light */
export function cloud(w, h, C, seed, { heads = 1, foot = 0.3 } = {}) {
  const p = new Px(w, h),
    R = rng(seed),
    B = [],
    n = Math.round((w / 7) * heads);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      e = Math.sin(u * Math.PI),
      top = h * (1 - e ** 0.8 * (0.55 + R() * 0.45)),
      r = 5 + e * h * 0.2 * (0.6 + R() * 0.8);
    for (let y = h - 2; y > top; y -= r * (0.7 + R() * 0.4))
      B.push([w * (0.06 + u * 0.88) + (R() - 0.5) * 7, Math.max(y, r + 1), r * (0.75 + 0.4 * R())]);
  }
  B.sort((a, b) => a[1] - b[1]);
  const Z = new Float32Array(w * h).fill(-1e9);
  for (const [cx, cy, r] of B)
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        if (x < 1 || y < 1 || x >= w - 1 || y >= h) continue;
        const u = (x + 0.5 - cx) / r,
          v = (y + 0.5 - cy) / r,
          q = u * u + v * v;
        if (q >= 1) continue;
        const z = Math.sqrt(1 - q) * r + cy * 0.55;
        if (z <= Z[y * w + x]) continue;
        Z[y * w + x] = z;
        const l = -u * 0.5 - v * 0.75 + Math.sqrt(1 - q) * 0.35,
          t = (l * 0.5 + 0.5) * 0.62 + (1 - y / h) * 0.46 - (y > h * (1 - foot * 0.5) ? 0.2 : 0);
        p.set(x, y, C[clamp(Math.floor(t * C.length), 0, C.length - 1)]);
      }
  return p;
}

/* an island far off: a skyline with a light side, a dark side and a pale foot in the haze */
export function isle(w, h, C, seed, { peaks = 3, snow = null, trees = 0 } = {}) {
  const p = new Px(w, h),
    R = rng(seed),
    P = Array.from({ length: peaks }, (_, i) => ({
      x: w * (((i + 0.5) / peaks) * 0.7 + 0.15 + (R() - 0.5) * 0.1),
      h: h * (0.5 + R() * 0.5) * (peaks > 1 ? 1 - (Math.abs(i + 0.5 - peaks / 2) / peaks) * 0.7 : 1),
      q: w * (0.22 + R() * 0.16),
    })),
    top = new Float32Array(w),
    who = new Int8Array(w);
  for (let x = 0; x < w; x++) {
    const e = Math.sqrt(clamp(1 - (((x + 0.5) / w) * 2 - 1) ** 2));
    let m = e * h * 0.22,
      k = -1;
    P.forEach((a, i) => {
      const d = Math.abs(x - a.x) / a.q,
        v =
          a.h * clamp(1 - d) ** 0.85 * e +
          (Math.sin(x * 0.9 + i) + Math.sin(x * 0.37 + seed)) * 0.8 * (d < 1 ? 1 : 0);
      if (v > m) {
        m = v;
        k = i;
      }
    });
    top[x] = m;
    who[x] = k;
  }
  for (let x = 0; x < w; x++)
    for (let y = Math.max(0, Math.round(h - top[x])); y < h; y++) {
      const d = y - (h - top[x]),
        a = P[who[x]],
        side = a
          ? x - a.x + 2.4 * Math.sin(y * 0.55 + seed) + 1.6 * Math.sin(y * 0.21)
          : Math.sin(x * 0.3) * 6,
        lit = side < 0;
      let c = d < 1.2 ? 4 : lit ? 3 : 2;
      if (d > 5 && lit && Math.sin(x * 0.8 + y * 0.5) > 0.75) c = 2;
      if (d > 5 && !lit && Math.sin(x * 0.7 - y * 0.6) > 0.7) c = 1;
      if (y > h - 4) c = Math.max(0, c - 1);
      let q = C[c];
      if (snow && a && h - y > a.h * 0.62 + 2.4 * Math.sin(x * 1.1)) q = snow[lit ? 2 : d < 2 ? 1 : 0];
      p.set(x, y, q);
    }
  for (let i = 0; i < trees; i++) {
    const x = Math.round(w * (0.12 + 0.76 * R())),
      y = Math.round(h - top[x]);
    p.ball(x, y - 1, 2 + R() * 1.5, 2.4 + R() * 1.5, [C[1], C[2], C[3], C[4]]);
  }
  return p;
}

/* the sea from the horizon (row y0) to the bottom of the picture, with marks that grow as they come nearer */
export function sea(p, y0, C, t, { sun = -1, cam = 0, spark = hex('#ffffff') } = {}) {
  const n = p.h - y0,
    G = rows(C, n);
  for (let y = y0; y < p.h; y++) p.row(y, G[y - y0]);
  for (let y = y0 + 1; y < p.h; y++) {
    const k = (y - y0) / n,
      step = 2 + Math.floor(k * 5);
    if ((y - y0) % step && k > 0.08) continue;
    const R = rng(y * 7 + 1),
      m = Math.ceil(p.w / (14 + k * 46)) + 1,
      L = 2 + k * 13,
      c = G[Math.max(0, y - y0 - Math.round(n * 0.2))],
      d = G[Math.min(n - 1, y - y0 + Math.round(n * 0.16))];
    for (let i = 0; i < m; i++) {
      const a = R(),
        s = R(),
        x = Math.round(
          ((((a * p.w * 1.3 + i * 40 + t * (2 + k * 9) * (s < 0.5 ? 1 : -0.6) - cam * (0.1 + k * 0.9)) %
            (p.w * 1.3)) +
            p.w * 1.3) %
            (p.w * 1.3)) -
            p.w * 0.15,
        ),
        w = Math.round(L * (0.5 + s) * (0.7 + 0.3 * Math.sin(t * 1.7 + a * 40)));
      if (w < 1) continue;
      const col = s < 0.62 ? c : d;
      p.rect(x, y, w, 1, col);
      if (k > 0.35 && w > 6 && s < 0.62) {
        p.rect(x - 2, y - 1, 2, 1, col);
        p.rect(x + w, y - 1, 2, 1, col);
      }
      if (sun >= 0 && Math.abs(x - sun) < 14 + k * 50 && s > 0.35)
        p.rect(x, y, Math.max(1, w >> 1), 1, spark);
    }
  }
  return G;
}
