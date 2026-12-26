/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shapes the wall is made of, and the grain that is on everything.
import { rng } from '../kit/shape.js';

/* a card: one thin box, its lower edge on the hinge. The face comes first and the back last, so that either can be left out */
export function card() {
  const out = [];
  const quad = (n, a, b, c, d) => {
    for (const p of [a, b, c, a, c, d]) out.push(...p, ...n);
  };
  const X = 0.5;
  const Z = 0.5;
  quad([0, 0, 1], [-X, 0, Z], [X, 0, Z], [X, 1, Z], [-X, 1, Z]);
  quad([0, 1, 0], [-X, 1, Z], [X, 1, Z], [X, 1, -Z], [-X, 1, -Z]);
  quad([0, -1, 0], [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]);
  quad([1, 0, 0], [X, 0, Z], [X, 0, -Z], [X, 1, -Z], [X, 1, Z]);
  quad([-1, 0, 0], [-X, 0, -Z], [-X, 0, Z], [-X, 1, Z], [-X, 1, -Z]);
  quad([0, 0, -1], [X, 0, -Z], [-X, 0, -Z], [-X, 1, -Z], [X, 1, -Z]);
  return new Float32Array(out);
}

/* the back of a module: cards round an axle, two side plates, a motor, a lamp. Eight numbers a corner: place, normal, part, angle */
export function drum() {
  const out = [];
  const quad = (n, part, angle, p, q, r, s) => {
    for (const v of [p, q, r, p, r, s]) out.push(...v, ...n, part, angle);
  };
  for (let i = 0; i < 10; i++)
    quad([0, 0, 1], 0, (i / 10) * 6.2832, [-0.44, 0.1, 0], [0.44, 0.1, 0], [0.44, 0.55, 0], [-0.44, 0.55, 0]);
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const rim = (k) => [s * 0.455, Math.cos((k / 8) * 6.2832) * 0.46, Math.sin((k / 8) * 6.2832) * 0.46];
      for (const v of [[s * 0.455, 0, 0], rim(i), rim(i + 1)]) out.push(...v, s, 0, 0, 1, 0);
    }
  const box = (x0, y0, z0, x1, y1, z1) => {
    quad([0, 0, -1], 2, 0, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    quad([0, 1, 0], 2, 0, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    quad([1, 0, 0], 2, 0, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    quad([-1, 0, 0], 2, 0, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  };
  box(-0.44, -0.56, -1.9, -0.02, -0.3, -1.42);
  box(-0.5, -0.62, -1.98, 0.5, -0.55, -1.72);
  for (const [a, b, top] of [
    [0.38, 0.27, -0.42],
    [0.18, 0.11, -0.46],
  ])
    quad([0, 0, -1], 3, 0, [a, -0.53, -1.99], [b, -0.53, -1.99], [b, top, -1.99], [a, top, -1.99]);
  return new Float32Array(out);
}

/* four sorts of cloudy noise in one square, side by side with itself */
export function grain(n = 256) {
  const out = new Uint8Array(n * n * 4);
  const R = rng(7);
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(n * n);
    let strength = 0.5;
    for (const m of c === 1 ? [8, 64, 128, 256] : [8, 16, 32, 64]) {
      const v = Array.from({ length: m * m }, R);
      const at = (p, q) => v[(p % m) + (q % m) * m];
      for (let i = 0; i < n * n; i++) {
        const X = ((i % n) * m) / n;
        const Y = (Math.floor(i / n) * m) / n;
        const [a, b] = [Math.floor(X), Math.floor(Y)];
        const u = (X - a) ** 2 * (3 - 2 * (X - a));
        const w = (Y - b) ** 2 * (3 - 2 * (Y - b));
        const top = at(a, b) * (1 - u) + at(a + 1, b) * u;
        const low = at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u;
        f[i] += strength * (top * (1 - w) + low * w);
      }
      strength *= 0.55;
    }
    f.forEach((v, i) => (out[i * 4 + c] = Math.max(0, Math.min(255, ((v - 0.5) * 1.5 + 0.5) * 255))));
  }
  return out;
}
