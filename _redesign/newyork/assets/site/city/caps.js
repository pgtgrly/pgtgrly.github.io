/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big letters of the sign: capitals cut like an old playbill, with a line down the middle of each stroke for the bulbs.
import * as T from '../kit/three.min.js';
const e = (cx, cy, rx, ry, a, b, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180,
      c = Math.cos(t),
      s = Math.sin(t),
      k = 0.86;
    return [cx + rx * Math.sign(c) * Math.abs(c) ** k, cy + ry * Math.sign(s) * Math.abs(s) ** k];
  });
const S = 0.25,
  bowl = (y0, y1, x0, r, w) => [[x0, y0], ...e(x0, (y0 + y1) / 2, r, (y1 - y0) / 2, -90, 90, 18), [x0, y1]];
export const CAPS = {
  P: {
    w: 0.7,
    o: [[0, 0], [S, 0], [S, 0.34], ...bowl(0.34, 1, 0.36, 0.34), [0, 1]],
    h: [[S, 0.55], ...bowl(0.55, 0.79, 0.36, 0.11), [S, 0.79]].reverse(),
    c: [
      [
        [0.125, 0.08],
        [0.125, 0.895],
      ],
      [[0.125, 0.895], ...bowl(0.445, 0.895, 0.36, 0.225).reverse(), [0.125, 0.445]],
    ],
  },
  R: {
    w: 0.76,
    o: [
      [0, 0],
      [S, 0],
      [S, 0.34],
      [0.3, 0.34],
      [0.46, 0],
      [0.76, 0],
      [0.57, 0.39],
      ...e(0.36, 0.67, 0.35, 0.33, -52, 90, 18),
      [0, 1],
    ],
    h: [[S, 0.55], ...bowl(0.55, 0.79, 0.36, 0.11), [S, 0.79]].reverse(),
    c: [
      [
        [0.125, 0.08],
        [0.125, 0.895],
      ],
      [[0.125, 0.895], ...bowl(0.445, 0.895, 0.36, 0.225).reverse(), [0.125, 0.445]],
      [
        [0.4, 0.4],
        [0.585, 0.08],
      ],
    ],
  },
  A: {
    w: 0.84,
    o: [
      [0, 0],
      [0.255, 0],
      [0.3, 0.19],
      [0.54, 0.19],
      [0.585, 0],
      [0.84, 0],
      [0.575, 1],
      [0.265, 1],
    ],
    h: [
      [0.345, 0.39],
      [0.42, 0.72],
      [0.495, 0.39],
    ],
    c: [
      [
        [0.145, 0.08],
        [0.42, 0.93],
        [0.695, 0.08],
      ],
      [
        [0.25, 0.29],
        [0.59, 0.29],
      ],
    ],
  },
  N: {
    w: 0.78,
    o: [
      [0, 0],
      [S, 0],
      [S, 0.56],
      [0.53, 0],
      [0.78, 0],
      [0.78, 1],
      [0.53, 1],
      [0.53, 0.44],
      [S, 1],
      [0, 1],
    ],
    c: [
      [
        [0.125, 0.08],
        [0.125, 0.92],
        [0.655, 0.08],
        [0.655, 0.92],
      ],
    ],
  },
  B: {
    w: 0.74,
    o: [
      [0, 0],
      ...e(0.36, 0.27, 0.38, 0.27, -90, 58, 16),
      ...e(0.36, 0.755, 0.345, 0.245, -62, 90, 16),
      [0, 1],
    ],
    hs: [
      [[S, 0.19], ...bowl(0.19, 0.4, 0.36, 0.13), [S, 0.4]].reverse(),
      [[S, 0.61], ...bowl(0.61, 0.81, 0.35, 0.11), [S, 0.81]].reverse(),
    ],
    c: [
      [
        [0.125, 0.08],
        [0.125, 0.91],
      ],
      [[0.125, 0.905], ...bowl(0.51, 0.905, 0.36, 0.23).reverse()],
      [[0.125, 0.5], ...bowl(0.1, 0.5, 0.36, 0.255).reverse(), [0.125, 0.1]],
    ],
  },
  L: {
    w: 0.66,
    o: [
      [0, 0],
      [0.66, 0],
      [0.66, 0.22],
      [S, 0.22],
      [S, 1],
      [0, 1],
    ],
    c: [
      [
        [0.125, 0.92],
        [0.125, 0.11],
        [0.6, 0.11],
      ],
    ],
  },
  O: {
    w: 0.86,
    o: e(0.43, 0.5, 0.43, 0.5, 0, 351, 40),
    hs: [e(0.43, 0.5, 0.18, 0.29, 351, 0, 32)],
    c: [e(0.43, 0.5, 0.305, 0.395, 0, 352, 40)],
  },
  0: {
    w: 0.72,
    o: e(0.36, 0.5, 0.36, 0.5, 0, 351, 40),
    hs: [e(0.36, 0.5, 0.115, 0.29, 351, 0, 32)],
    c: [e(0.36, 0.5, 0.238, 0.395, 0, 352, 40)],
  },
  4: {
    w: 0.8,
    o: [
      [0.43, 0],
      [0.68, 0],
      [0.68, 0.2],
      [0.8, 0.2],
      [0.8, 0.41],
      [0.68, 0.41],
      [0.68, 1],
      [0.4, 1],
      [0, 0.4],
      [0, 0.2],
      [0.43, 0.2],
    ],
    hs: [
      [
        [0.21, 0.41],
        [0.43, 0.74],
        [0.43, 0.41],
      ],
    ],
    c: [
      [
        [0.73, 0.305],
        [0.09, 0.305],
        [0.09, 0.37],
        [0.48, 0.93],
      ],
      [
        [0.555, 0.08],
        [0.555, 0.93],
      ],
    ],
  },
  V: {
    w: 0.84,
    o: [
      [0, 1],
      [0.265, 0],
      [0.575, 0],
      [0.84, 1],
      [0.58, 1],
      [0.42, 0.33],
      [0.26, 1],
    ],
    c: [
      [
        [0.135, 0.92],
        [0.42, 0.08],
        [0.705, 0.92],
      ],
    ],
  },
  G: {
    w: 0.82,
    o: [
      ...e(0.41, 0.5, 0.41, 0.5, 30, 312, 44),
      [0.82, 0.1],
      [0.82, 0.56],
      [0.43, 0.56],
      [0.43, 0.37],
      [0.57, 0.37],
      [0.57, 0.25],
      ...e(0.41, 0.5, 0.17, 0.29, -48, -318, 30),
    ],
    c: [[...e(0.41, 0.5, 0.29, 0.395, 40, 318, 40), [0.695, 0.2], [0.695, 0.465], [0.5, 0.465]]],
  },
};
// lay a word out: its letters as solid shapes, and where the bulbs go. x is the middle, y the underside
export function sign(word, x, y, z, H, depth, step, sq = 1) {
  // sq: how narrow the letters are
  const L = [...word],
    gap = 0.055,
    W = L.reduce((a, c) => a + CAPS[c].w, 0) + gap * (L.length - 1),
    faces = [],
    dots = [],
    mids = [];
  let at = -W / 2;
  L.forEach((c, k) => {
    const g = CAPS[c],
      v = (p) => p.map((q) => new T.Vector2((at + q[0]) * H + x, q[1] * H + y)),
      s = new T.Shape(v(g.o));
    for (const h of g.hs || (g.h ? [g.h] : [])) s.holes.push(new T.Path(v(h)));
    const G = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
    G.translate(0, 0, z);
    faces.push(G);
    mids.push([(at + g.w / 2) * H + x, y + H / 2, c]);
    for (const l of g.c) {
      const p = l.map((q) => [(at + q[0]) * H + x, q[1] * H + y]);
      let len = 0;
      const D = [0];
      for (let i = 1; i < p.length; i++)
        D.push((len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
      const n = Math.max(1, Math.round(len / step));
      let j = 1;
      for (let i = 0; i <= n; i++) {
        const s = (len * i) / n;
        while (j < p.length - 1 && D[j] < s) j++;
        const f = (s - D[j - 1]) / (D[j] - D[j - 1] || 1),
          X = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f,
          Y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f;
        if (!dots.some((d) => d[3] === k && Math.hypot(d[0] - X, d[1] - Y) < step * 0.55))
          dots.push([X, Y, z + depth + 0.1, k]);
      }
    }
    at += g.w + gap;
  });
  if (sq !== 1) {
    for (const G of faces) G.scale(sq, 1, 1);
    for (const d of dots) d[0] *= sq;
    for (const m of mids) m[0] *= sq;
  }
  return { faces, dots, mids, W: W * H * sq };
}
