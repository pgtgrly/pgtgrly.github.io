/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paving: one patch of eight metres that repeats. The stones are laid out once, and the photograph and the drawing both use that layout.
import { rng, clamp, smooth, mix, add } from './gl.js';
const N = 1024,
  S = 8,
  ROW = 0.16,
  ROWS = 50,
  WAVE = 1.6,
  bend = (x) => 0.3 * Math.abs(Math.sin((Math.PI * x) / WAVE));
export function setts() {
  const r = rng(9),
    rows = [];
  for (let j = 0; j < ROWS; j++) {
    const e = [0];
    let x = 0;
    while (x < S - 0.001) {
      let w = 0.13 + r() * 0.1;
      if (S - x - w < 0.13) w = S - x;
      x += w;
      e.push(Math.min(S, x));
    }
    rows.push({ e, v: e.map(() => r()), o: r() * 0.2, t: e.map(() => (r() - 0.5) * 0.016) });
  }
  return rows;
}
export function settMap(rows) {
  const d = new Uint8Array(N * N * 4),
    px = S / N;
  const nn = rng(4),
    jit = Array.from({ length: 4096 }, () => nn());
  for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * px,
      off = bend(x);
    const at = rows.map((q) => {
      let k = 0;
      const X = (x + q.o) % S;
      while (k < q.e.length - 2 && X > q.e[k + 1]) k++;
      return [k, X];
    });
    for (let j = 0; j < N; j++) {
      const z = ((j + 0.5) * px - off + S * 2) % S,
        w = Math.min(ROWS - 1, (z / ROW) | 0),
        q = rows[w],
        [k, X] = at[w],
        a = q.e[k],
        b = q.e[k + 1],
        cx = (a + b) / 2,
        hx = (b - a) / 2 - 0.009,
        hz = ROW / 2 - 0.009,
        dx = Math.abs(X - cx) - hx + 0.03,
        dz = Math.abs(z - (w + 0.5) * ROW + q.t[k]) - hz + 0.03,
        m =
          Math.min(Math.max(dx, dz), 0) +
          Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) -
          0.03 +
          (jit[((i >> 2) * 31 + (j >> 2) * 17) & 4095] - 0.5) * 0.003,
        h = smooth(0.006, -0.034, m) * (0.82 + 0.18 * q.v[k]),
        o = (j * N + i) * 4;
      d[o] = q.v[k] * 255;
      d[o + 1] = h * 255;
      d[o + 2] = q.v[(k + 1) % q.v.length] * 255;
      d[o + 3] = 255;
    }
  }
  return [d, N];
}
// the same stones in pencil: some whole, some only a corner, most left for the eye to fill in
export function drawSetts(mk, rows, x0, z0, x1, z1, want) {
  const r = mk.r,
    up = [0, 1, 0];
  for (let tz = Math.floor(z0 / S); tz * S < z1; tz++)
    for (let tx = Math.floor(x0 / S); tx * S < x1; tx++)
      rows.forEach((q, j) => {
        for (let k = 0; k < q.e.length - 1; k++) {
          const a = q.e[k] - q.o + tx * S,
            b = q.e[k + 1] - q.o + tx * S,
            m = (a + b) / 2,
            z = j * ROW + tz * S,
            cz = z + bend(m);
          if (m < x0 || m > x1 || cz < z0 || cz > z1) continue;
          const t = want(m, cz + 0.08);
          if (t <= 0) continue;
          const P = (x, v) => [x, 0.004, z + v * ROW + bend(x)],
            g = 0.012,
            d = clamp(1 - t),
            n = () => (r() - 0.5) * 0.012;
          const v = q.v[k];
          if (v < 0.12 + t * 0.7)
            mk.line(P(a + g, 0.92), add(P(m, 0.95), [0, 0, n()]), P(b - g, 0.92), up, {
              wide: 1.25 + v * 0.7,
              dark: d * 0.5,
              tone: 0.5,
            });
          if (v > 0.84 - t * 0.6)
            mk.line(P(b - g, 0.08), add(P(b - g * 0.6, 0.5), [n(), 0, 0]), P(b - g, 0.92), up, {
              wide: 1.1,
              dark: d * 0.5,
              tone: 0.5,
            });
          if (v > 0.92 - t * 0.35)
            mk.line(P(a + g * 2, 0.08), add(P(m, 0.05), [0, 0, n()]), P(b - g, 0.08), up, {
              wide: 0.9,
              dark: d * 0.6,
              tone: 0.5,
            });
          if (v > 0.92 - t * 0.25)
            for (let i = 0; i < 4; i++) {
              const u = mix(a, b, 0.2 + i * 0.2);
              mk.line(P(u, 0.2), P(u + 0.012, 0.5), P(u + 0.02, 0.85), up, {
                wide: 0.9,
                dark: 0.3,
                fine: 0.25,
                tone: 0.55,
              });
            }
        }
      });
}
