/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the four places have in common: the lie of the land, grass, reeds and far lights. y is the way you look, x is to your right, z is up from your eye.
import { MAT, TAU, rng, mix, smooth, fbm, unit, sub, add, cross, rgb } from '../make.js';

export const RAD = Math.PI / 180,
  at = (az, r) => [Math.sin(az * RAD) * r, Math.cos(az * RAD) * r];

// land as rings round the eye, fine where it is near. h gives the height, look gives colour and how much bare rock shows
export function ground(
  m,
  h,
  look,
  { r0 = 0.35, r1 = 26000, water = null, fine = 1, from = -Math.PI, to = Math.PI } = {},
) {
  m.mat = MAT.turf;
  m.sway = 0;
  const part = (a, b, rings, W) => {
      const id = [];
      for (let j = 0; j <= rings; j++) {
        const r = a * (b / a) ** (j / rings),
          row = [];
        for (let i = 0; i <= W; i++) {
          const t = from + ((to - from) * i) / W,
            x = Math.sin(t) * r,
            y = Math.cos(t) * r,
            z = h(x, y),
            e = r * 0.012 + 0.03,
            n = unit([h(x - e, y) - h(x + e, y), h(x, y - e) - h(x, y + e), 2 * e]),
            [c, rock, ao] = look(x, y, z, n, r);
          row.push([m.put([x, y, z], n, ao, c, 0, rock), z]);
        }
        id.push(row);
        if (j)
          for (let i = 0; i < W; i++) {
            const q = [id[j - 1][i], id[j - 1][i + 1], row[i + 1], row[i]];
            if (water != null && q.every((v) => v[1] < water - 0.02)) continue;
            m.quad(...q.map((v) => v[0]));
          }
      }
    },
    W = (q) => Math.round((q * fine * (to - from)) / TAU);
  part(r0, 42, Math.round(54 * fine), W(300));
  part(42, r1, Math.round(84 * fine), W(880));
}
// blades of grass, thick near the eye: where, how tall, which way, how bent
export function grass(
  h,
  n,
  { seed = 3, r0 = 0.5, r1 = 30, tall = 0.3, keep = () => 1, from = -Math.PI, to = Math.PI, k = 16 } = {},
) {
  const r = rng(seed),
    L = Array.from({ length: k }, () => []);
  for (let i = 0; i < n * 3 && L.n !== n; i++) {
    const q = r0 * (r1 / r0) ** (r() ** 0.82),
      t = from + (to - from) * r(),
      x = Math.sin(t) * q,
      y = Math.cos(t) * q,
      w = keep(x, y, q),
      c = fbm(x * 0.9 + 40, y * 0.9 + 40, seed, 3);
    if (w <= 0 || r() > w * smooth(0.28, 0.55, c) * 1.25 + 0.12) continue;
    const s = tall * (0.45 + r() * 0.8) * (0.55 + c * 0.9) * w * mix(0.55, 1, smooth(0.4, 2.4, q));
    L[Math.floor((t / TAU + 1) * k) % k].push([x, y, h(x, y) - 0.03, s, r(), r(), r(), c]);
    L.n = (L.n || 0) + 1;
  }
  const b = new ArrayBuffer((L.n || 0) * 20),
    f = new Float32Array(b),
    u = new Uint8Array(b),
    cut = [0];
  let i = 0;
  for (const l of L) {
    for (const g of l) {
      f.set(g.slice(0, 4), i * 5);
      u.set([g[4] * 255, g[5] * 255, g[6] * 255, g[7] * 255], i * 20 + 16);
      i++;
    }
    cut.push(i);
  }
  return { v: b, at: cut, n: i };
}
export class Lights {
  constructor() {
    this.a = [];
  }
  add(p, s, c, v = [0, 0], tw = 0) {
    this.a.push([p, s, rgb(c), v, tw]);
    return this;
  }
  bytes() {
    const b = new ArrayBuffer(this.a.length * 28),
      f = new Float32Array(b),
      u = new Uint8Array(b);
    this.a.forEach(([p, s, c, v, tw], i) => {
      f.set([...p, s, ...v], i * 7);
      u.set([...c, tw * 255], i * 28 + 24);
    });
    return { v: b, n: this.a.length };
  }
}
// a dry stem with a feathered head, close enough to touch
export function plume(
  m,
  x,
  y,
  z,
  h,
  { lean = [0.1, 0], r, col = '#8f9a68', head = '#c9b98a', n = 44, fat = 1 },
) {
  const P = [],
    q = 7;
  for (let i = 0; i <= q; i++) {
    const t = i / q;
    P.push([x + lean[0] * h * t * t, y + lean[1] * h * t * t, z + h * t * (1 - 0.12 * t)]);
  }
  m.mat = MAT.leaf;
  m.seed = r();
  const c = rgb(col),
    d = rgb(head);
  for (let i = 0; i < q; i++) {
    const a = P[i],
      b = P[i + 1],
      w = 0.0026 * fat * (1 - (i / q) * 0.5),
      s = [w, 0, 0],
      sw = (t) => (t / q) ** 1.6 * 0.8;
    m.quad(
      m.put(sub(a, s), [0, -1, 0.3], 0.7, c, sw(i)),
      m.put(add(a, s), [0, -1, 0.3], 0.7, c, sw(i)),
      m.put(add(b, s), [0, -1, 0.3], 0.9, c, sw(i + 1)),
      m.put(sub(b, s), [0, -1, 0.3], 0.9, c, sw(i + 1)),
    );
  }
  for (let i = 0; i < n; i++) {
    const t = 0.66 + (0.34 * i) / n,
      j = Math.min(q - 1, Math.floor(t * q)),
      p = add(P[j], sub(P[j + 1], P[j]), t * q - j),
      a = i * 2.4,
      D = unit([Math.cos(a) * 0.42 + lean[0], Math.sin(a) * 0.42 + lean[1], 1]),
      l = h * 0.05 * Math.sin(Math.PI * (0.15 + (0.8 * i) / n)) * (0.8 + r() * 0.5);
    m.leaf(p, D, unit(cross(D, [0, 1, 0])), l + 0.012, 0.0032 * fat, [0, -0.6, 0.8], 0.95, d, t ** 1.6 * 0.8);
  }
  for (let i = 0; i < 3; i++) {
    const p = P[1 + i],
      a = r() * TAU,
      D = unit([Math.cos(a) * 0.7, Math.sin(a) * 0.4, 0.8]);
    m.leaf(p, D, unit(cross(D, [0, 1, 0])), h * 0.34, 0.006 * fat, [0, -0.6, 0.8], 0.7, c, 0.3);
  }
}
export const bands = (h, r, list) => {
  let z = 0;
  for (const [az, d, top, w, p = 2.4] of list) {
    const [x, y] = at(az, d),
      q = Math.hypot(h[0] - x, h[1] - y) / w;
    z = Math.max(z, top * Math.exp(-(q ** p)));
  }
  return z;
};
