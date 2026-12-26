/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Roman capitals the way they are cut in stone: a brush lays the thick and thin strokes, a chisel follows with a V. Drawn here by code, then turned into depths.
import { geo } from './kit/geo.js';
import { mix, noise } from './kit/shape.js';

const T = 0.158,
  t = 0.084; // a thick stroke and a thin one, in letter heights
// a foot or a head: the stroke spreads into a serif. dir is 1 for a foot, -1 for a head
const serif = (x, cx, y, w, dir, l = 0.075, b = 0.13, side = 0) => {
  const a = cx - w / 2,
    c = cx + w / 2,
    L = side > 0 ? 0 : l,
    R = side < 0 ? 0 : l;
  x.beginPath();
  x.moveTo(a, y + dir * b);
  x.quadraticCurveTo(a, y + dir * 0.024, a - L, y + dir * 0.012);
  x.lineTo(a - L, y);
  x.lineTo(c + R, y);
  x.lineTo(c + R, y + dir * 0.012);
  x.quadraticCurveTo(c, y + dir * 0.024, c, y + dir * b);
  x.fill();
};
const poly = (x, ...p) => {
  x.beginPath();
  p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
  x.fill();
};
const stem = (x, cx, w = T, y0 = 0, y1 = 1, a = 0, b = 0) => {
  poly(
    x,
    [cx - w / 2, y0],
    [cx - (w / 2) * 0.94, (y0 + y1) / 2],
    [cx - w / 2, y1],
    [cx + w / 2, y1],
    [cx + (w / 2) * 0.94, (y0 + y1) / 2],
    [cx + w / 2, y0],
  );
  serif(x, cx, y0, w, 1, 0.075, 0.13, a);
  serif(x, cx, y1, w, -1, 0.075, 0.13, b);
};
const bowl = (x, x0, y0, y1, w, thick = T) => {
  const m = (y0 + y1) / 2,
    r = (y1 - y0) / 2,
    k = r * 0.56,
    X = x0 + w,
    s = X - r * 1.02;
  x.beginPath();
  x.moveTo(x0, y1);
  x.lineTo(s, y1);
  x.bezierCurveTo(s + k, y1, X, m + k, X, m);
  x.bezierCurveTo(X, m - k, s + k, y0, s, y0);
  x.lineTo(x0, y0);
  x.lineTo(x0, y0 + t);
  x.lineTo(s, y0 + t);
  x.bezierCurveTo(s + k * 0.72, y0 + t, X - thick, m - k * 0.8, X - thick, m);
  x.bezierCurveTo(X - thick, m + k * 0.8, s + k * 0.72, y1 - t, s, y1 - t);
  x.lineTo(x0, y1 - t);
  x.fill();
};
const slant = (x, x0, y0, x1, y1, w) => {
  const dx = w / 2 / Math.sin(Math.atan2(Math.abs(y1 - y0), Math.abs(x1 - x0)));
  poly(x, [x0 - dx, y0], [x1 - dx, y1], [x1 + dx, y1], [x0 + dx, y0]);
};
const ring = (x, cx, cy, rx, ry, thick = T, turn = -0.16) => {
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, 0, 0, 7);
  x.ellipse(cx, cy, rx - thick, ry - t * 0.92, turn, 0, 7, true);
  x.fill('evenodd');
};
export const CAP = {
  P: [
    0.63,
    (x) => {
      stem(x, 0.15);
      bowl(x, 0.15, 0.45, 1, 0.47);
    },
  ],
  R: [
    0.8,
    (x) => {
      stem(x, 0.15);
      bowl(x, 0.15, 0.48, 1, 0.45);
      x.beginPath();
      x.moveTo(0.27, 0.5);
      x.lineTo(0.42, 0.52);
      x.quadraticCurveTo(0.6, 0.22, 0.74, 0.07);
      x.quadraticCurveTo(0.8, 0.012, 0.87, 0.012);
      x.lineTo(0.87, 0);
      x.lineTo(0.7, -0.005);
      x.quadraticCurveTo(0.62, 0.02, 0.54, 0.14);
      x.fill();
    },
  ],
  A: [
    0.8,
    (x) => {
      slant(x, 0.115, 0, 0.385, 1.0, t);
      slant(x, 0.665, 0, 0.372, 1.02, T);
      serif(x, 0.115, 0, t, 1, 0.07, 0.1);
      serif(x, 0.665, 0, T * 1.02, 1, 0.07, 0.1);
      poly(x, [0.2, 0.315], [0.2, 0.375], [0.6, 0.375], [0.6, 0.315]);
    },
  ],
  N: [
    0.86,
    (x) => {
      slant(x, 0.72, 0.0, 0.13, 1, T);
      poly(x, [0.655, 0.0], [0.79, 0.0], [0.752, -0.02]);
      stem(x, 0.14, t, 0, 1, 0, -1);
      stem(x, 0.755, t, 0.0, 1, 0, 0);
      poly(x, [0.02, 1], [0.2, 1], [0.14, 0.9]);
      x.clearRect(0.8, -0.05, 0.1, 0.12);
      poly(x, [0.72, 0.3], [0.79, 0.3], [0.786, 0], [0.72, 0]);
    },
  ],
  V: [
    0.78,
    (x) => {
      slant(x, 0.385, 0, 0.115, 1, T);
      slant(x, 0.405, 0.0, 0.665, 1, t);
      poly(x, [0.33, 0.02], [0.46, 0.02], [0.4, -0.02]);
      serif(x, 0.115, 1, T * 1.02, -1, 0.07, 0.1);
      serif(x, 0.665, 1, t, -1, 0.07, 0.1);
    },
  ],
  G: [
    0.93,
    (x) => {
      ring(x, 0.5, 0.5, 0.46, 0.515);
      x.clearRect(0.7, 0.36, 0.4, 0.47);
      x.beginPath();
      x.moveTo(0.83, 0.985);
      x.lineTo(0.845, 0.985);
      x.lineTo(0.845, 0.72);
      x.lineTo(0.828, 0.72);
      x.quadraticCurveTo(0.8, 0.84, 0.69, 0.905);
      x.lineTo(0.7, 0.97);
      x.quadraticCurveTo(0.8, 0.93, 0.83, 0.985);
      x.fill();
      poly(x, [0.7, 0.045], [0.7, 0.46], [0.825, 0.46], [0.825, 0.1], [0.77, 0.055]);
      serif(x, 0.7625, 0.46, 0.125, -1);
    },
  ],
  B: [
    0.68,
    (x) => {
      stem(x, 0.15);
      bowl(x, 0.15, 0.52, 1, 0.42);
      bowl(x, 0.15, 0, 0.555, 0.49);
    },
  ],
  L: [
    0.62,
    (x) => {
      stem(x, 0.15);
      poly(x, [0.15, 0], [0.15, t], [0.5, t], [0.57, 0.2], [0.59, 0.2], [0.575, 0]);
    },
  ],
  O: [1.0, (x) => ring(x, 0.5, 0.5, 0.47, 0.515)],
  4: [
    0.72,
    (x) => {
      slant(x, 0.1, 0.3, 0.47, 1, t);
      poly(x, [0.04, 0.27], [0.04, 0.335], [0.68, 0.335], [0.68, 0.27]);
      poly(x, [0.42, 1], [0.545, 1], [0.545, 0], [0.42, 0]);
      serif(x, 0.4825, 0, T, 1);
    },
  ],
  0: [0.78, (x) => ring(x, 0.39, 0.5, 0.36, 0.515)],
  ' ': [0.42, () => {}],
};
const KERN = {
  AV: -0.12,
  VA: -0.12,
  PR: 0.02,
  RA: -0.03,
  AN: 0.01,
  GA: -0.01,
  NA: 0.01,
  AR: 0.02,
  RG: 0.0,
  V: 0,
  LO: -0.02,
};
export const measure = (s, gap = 0.1) =>
  [...s].reduce((a, c, i) => a + CAP[c][0] + (i ? gap + (KERN[s[i - 1] + c] || 0) : 0), 0);
// draw lines of capitals on a canvas. x0, base and size are in the canvas's own units, y going down
export function carve(x, s, x0, base, size, gap = 0.1) {
  let u = 0;
  [...s].forEach((c, i) => {
    if (i) u += gap + (KERN[s[i - 1] + c] || 0);
    x.save();
    x.translate(x0 + u * size, base);
    x.scale(size, -size);
    CAP[c][1](x);
    x.restore();
    u += CAP[c][0];
  });
}

// how deep the chisel went at every point: distance to the nearest edge of the letter
function depths(px, W, H, on) {
  const INF = 1e9,
    f = new Float32Array(W * H),
    n = Math.max(W, H),
    v = new Int32Array(n),
    z = new Float32Array(n + 1),
    d = new Float32Array(n),
    q = new Float32Array(n);
  for (let i = 0; i < W * H; i++) {
    const a = px[i * 4 + 3] / 255;
    f[i] = a > 0.5 ? INF : a > 0.02 ? a * a : 0;
  }
  const line = (get, set, m) => {
    for (let i = 0; i < m; i++) q[i] = get(i);
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let i = 1; i < m; i++) {
      let s;
      do {
        const p = v[k];
        s = (q[i] + i * i - (q[p] + p * p)) / (2 * i - 2 * p);
      } while (s <= z[k] && --k >= 0);
      k++;
      v[k] = i;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let i = 0; i < m; i++) {
      while (z[k + 1] < i) k++;
      d[i] = (i - v[k]) ** 2 + q[v[k]];
    }
    for (let i = 0; i < m; i++) set(i, d[i]);
  };
  for (let x = 0; x < W; x++)
    line(
      (i) => f[i * W + x],
      (i, b) => (f[i * W + x] = b),
      H,
    );
  for (let y = 0; y < H; y++)
    line(
      (i) => f[y * W + i],
      (i, b) => (f[y * W + i] = b),
      W,
    );
  for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(f[i]);
  return f;
}

/* The front of a stone ledge with words cut into it. w wide, h high, top edge at y = 0, facing +z. lines: [{ s, size, y }], y is the middle of the letters */
export function slab({ w, h, lines, cell = 0.02, chips = 1, seed = 3, deep = 1 }) {
  const nx = Math.round(w / cell),
    ny = Math.round(h / cell),
    k = 3,
    c = document.createElement('canvas');
  c.width = nx * k;
  c.height = ny * k;
  const x = c.getContext('2d', { willReadFrequently: true });
  const s = k / cell;
  x.fillStyle = '#fff';
  for (const l of lines)
    carve(
      x,
      l.s,
      c.width / 2 - (measure(l.s, l.gap) * l.size * s) / 2,
      (-l.y + l.size / 2) * s,
      l.size * s,
      l.gap,
    );
  const D = depths(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height),
    at = (i, j) => {
      let a = 0,
        b = 0;
      for (let v = 0; v < k; v++)
        for (let u = 0; u < k; u++) {
          const X = i * k + u - 1,
            Y = j * k + v - 1;
          if (X >= 0 && Y >= 0 && X < c.width && Y < c.height) {
            a += D[Y * c.width + X];
            b++;
          }
        }
      return b ? a / b / s : 0;
    };
  const P = new Float32Array((nx + 1) * (ny + 1) * 3),
    C = new Float32Array(P.length),
    I = new Uint32Array(nx * ny * 6);
  let o = 0;
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const X = i * cell - w / 2,
        Y = -j * cell,
        d = at(i, j),
        m =
          noise(X * 1.1 + seed, Y * 1.1, 4) * 0.5 +
          noise(X * 4 + seed, Y * 4, 9) * 0.3 +
          noise(X * 13, Y * 13, seed) * 0.2,
        e = -Y,
        chip = Math.max(
          0,
          0.05 +
            0.11 * Math.max(0, noise(X * 1.7 + seed * 3, 0, 1)) * chips +
            0.04 * noise(X * 6, 1, seed) -
            e,
        ),
        pit = Math.max(0, noise(X * 9, Y * 9, 21 + seed) - 0.62) * 0.09;
      const z = -Math.min(d * 1.35 * deep, 0.5) + m * 0.02 - chip * 1.1 - pit;
      P.set([X, Y, z], o);
      const q = 1 + m * 0.24 - pit * 4,
        k = Math.min(1, d / 0.035);
      C.set([mix(0.74 * q, 0.2, k), mix(0.655 * q, 0.085, k), mix(0.52 * q, 0.04, k)], o);
      o += 3;
    }
  o = 0;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      I[o++] = a;
      I[o++] = b;
      I[o++] = a + 1;
      I[o++] = a + 1;
      I[o++] = b;
      I[o++] = b + 1;
    }
  const g = geo(P, null, I);
  return { g, C };
}
