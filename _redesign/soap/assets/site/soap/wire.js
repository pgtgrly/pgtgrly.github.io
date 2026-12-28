/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters bent out of wire. Each one is a loop around a fat rounded stroke, so a film can hang inside it.
import * as T from '../kit/three.min.js';
import { write } from '../kit/strokes.js';
import { clamp, TAU } from '../kit/shape.js';
import { geo } from '../kit/geo.js';

const arc = (cx, cy, rx, ry, a, b, n = 14) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n;
      return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
    }),
  Q = Math.PI / 2;
// the middle line of each letter, in a box w by h, w and h already less the stroke
const LINE = {
  P: (w, h) => {
    const m = h * 0.43,
      r = (h - m) / 2;
    return [
      [
        [0, 0],
        [0, h],
      ],
      [
        [0, h],
        [Math.max(0, w - r * 1.05), h],
        ...arc(Math.max(0, w - r * 1.05), h - r, Math.min(w, r * 1.05), r, Q, -Q),
        [0, m],
      ],
    ];
  },
  R: (w, h) => {
    const m = h * 0.45,
      r = (h - m) / 2,
      x = Math.max(0, w - r * 1.1);
    return [
      [
        [0, 0],
        [0, h],
      ],
      [[0, h], [x, h], ...arc(x, h - r, Math.min(w, r * 1.05), r, Q, -Q), [0, m]],
      [
        [w * 0.42, m],
        [w, 0],
      ],
    ];
  },
  A: (w, h) => [
    [
      [0, 0],
      [w / 2, h],
      [w, 0],
    ],
    [
      [w * 0.15, h * 0.27],
      [w * 0.85, h * 0.27],
    ],
  ],
  N: (w, h) => [
    [
      [0, 0],
      [0, h],
      [w, 0],
      [w, h],
    ],
  ],
  V: (w, h) => [
    [
      [0, h],
      [w / 2, 0],
      [w, h],
    ],
  ],
  G: (w, h) => {
    const R = h / 2;
    return [[...arc(w / 2, R, w / 2, R, 0.99, TAU - 0.4, 30), [w, h * 0.43], [w * 0.39, h * 0.43]]];
  },
};

const seg = (px, py, a, b) => {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    t = clamp(((px - a[0]) * x + (py - a[1]) * y) / (x * x + y * y || 1));
  return Math.hypot(px - a[0] - x * t, py - a[1] - y * t);
};
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

function stroke(ch, w, h) {
  if (LINE[ch]) return LINE[ch](w, h);
  const text = write(ch, { gap: 0.44 }),
    k = Math.min(h, w / text.box.w);
  return text.strokes.map((s) => s.map(([x, y]) => [x * k + w * 0.5, (y + 0.5) * h]));
}
// words: rows of letters set to one width. Everything in pixels, y up, middle at 0,0
export function sign(rows, width, tall, gap, half = 0.112) {
  const out = [];
  let y = 0;
  const made = rows.map((word, i) => {
    const n = word.length,
      a = tall[i],
      g = 0.15,
      h = Math.min(width * 0.42, width / (n * a + (n - 1) * g * Math.min(1, a * 1.3))),
      w = n === 1 ? width : h * a,
      hw = h * half * Math.min(1, 0.55 + a * 0.56);
    return { word, h, w, hw, g: (width - n * w) / Math.max(1, n - 1) };
  });
  const H = made.length ? made.reduce((s, m) => s + m.h, 0) + gap * (rows.length - 1) : width * 0.2;
  y = H / 2;
  made.forEach((m, row) => {
    [...m.word].forEach((ch, i) => {
      const hw = m.hw / ch.length,
        x0 = -width / 2 + i * (m.w + m.g),
        y0 = y - m.h,
        L = stroke(ch, m.w - 2 * hw, m.h - 2 * hw).map((s) => s.map(([a, b]) => [a + x0 + hw, b + y0 + hw])),
        k = hw * 0.35;
      out.push({
        ch,
        row,
        x0,
        x1: x0 + m.w,
        y0,
        y1: y,
        hw,
        d: (px, py) => {
          let d = 1e9;
          for (const s of L) {
            let e = 1e9;
            for (let j = 1; j < s.length; j++) e = Math.min(e, seg(px, py, s[j - 1], s[j]));
            d = d > 1e8 ? e : smin(d, e, k);
          }
          return d - hw;
        },
      });
    });
    y -= m.h + gap;
  });
  return { letters: out, width, height: H, rows: made };
}

// what the flow needs to know about every cell
export function shape(S, w, h, pad) {
  const W = S.width + pad * 2,
    H = S.height + pad * 2,
    a = new Float32Array(w * h * 4);
  a.fill(0);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4,
        x = ((i + 0.5) / w) * W - W / 2,
        y = ((j + 0.5) / h) * H - H / 2;
      let d = 1e6,
        k = 0,
        b = 0.5;
      S.letters.forEach((L, n) => {
        if (x < L.x0 - 40 || x > L.x1 + 40 || y < L.y0 - 40 || y > L.y1 + 40) return;
        const e = L.d(x, y);
        if (e < d) {
          d = e;
          k = n;
          b = (y - L.y0) / (L.y1 - L.y0);
        }
      });
      a[o] = (clamp(d, -60, 60) / W) * w;
      a[o + 1] = k / 16;
      a[o + 2] = b;
      a[o + 3] = 1;
    }
  const t = new T.DataTexture(a, w, h, T.RGBAFormat, T.FloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

// walk round the edge of a shape: every loop where the distance is zero
export function loops(L, cell = 3) {
  const x0 = L.x0 - cell * 3,
    y0 = L.y0 - cell * 3,
    nx = Math.ceil((L.x1 - x0) / cell) + 4,
    ny = Math.ceil((L.y1 - y0) / cell) + 4,
    g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = L.d(x0 + i * cell, y0 + j * cell);
  const next = new Map(),
    pt = new Map(),
    key = (i, j, v) => (j * nx + i) * 2 + v,
    cut = (i, j, v) => {
      const k = key(i, j, v);
      if (!pt.has(k)) {
        const a = g[j * nx + i],
          b = v ? g[(j + 1) * nx + i] : g[j * nx + i + 1],
          t = a / (a - b);
        pt.set(k, v ? [x0 + i * cell, y0 + (j + t) * cell] : [x0 + (i + t) * cell, y0 + j * cell]);
      }
      return k;
    };
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = g[j * nx + i] < 0,
        b = g[j * nx + i + 1] < 0,
        c = g[(j + 1) * nx + i + 1] < 0,
        d = g[(j + 1) * nx + i] < 0,
        e = [() => cut(i, j, 0), () => cut(i + 1, j, 1), () => cut(i, j + 1, 0), () => cut(i, j, 1)],
        put = (p, q) => next.set(e[p](), e[q]());
      switch (a | (b << 1) | (c << 2) | (d << 3)) {
        case 1:
          put(0, 3);
          break;
        case 2:
          put(1, 0);
          break;
        case 3:
          put(1, 3);
          break;
        case 4:
          put(2, 1);
          break;
        case 5:
          put(0, 3);
          put(2, 1);
          break;
        case 6:
          put(2, 0);
          break;
        case 7:
          put(2, 3);
          break;
        case 8:
          put(3, 2);
          break;
        case 9:
          put(0, 2);
          break;
        case 10:
          put(1, 0);
          put(3, 2);
          break;
        case 11:
          put(1, 2);
          break;
        case 12:
          put(3, 1);
          break;
        case 13:
          put(0, 1);
          break;
        case 14:
          put(3, 0);
          break;
      }
    }
  const out = [],
    done = new Set();
  for (const s of next.keys()) {
    if (done.has(s)) continue;
    const P = [];
    let k = s;
    while (k !== undefined && !done.has(k)) {
      done.add(k);
      P.push(pt.get(k));
      k = next.get(k);
    }
    if (P.length > 12) out.push(even(P, cell * 1.6));
  }
  return out;
}
const even = (P, step) => {
  let len = 0;
  const n = P.length,
    L = [0];
  for (let i = 0; i < n; i++) {
    const a = P[i],
      b = P[(i + 1) % n];
    len += Math.hypot(a[0] - b[0], a[1] - b[1]);
    L.push(len);
  }
  const m = Math.max(12, Math.round(len / step));
  let j = 0;
  let O = Array.from({ length: m }, (_, i) => {
    const t = (i / m) * len;
    while (L[j + 1] < t) j++;
    const f = (t - L[j]) / (L[j + 1] - L[j] || 1),
      a = P[j],
      b = P[(j + 1) % n];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  });
  for (let q = 0; q < 2; q++)
    O = O.map((p, i) => {
      const a = O[(i + m - 1) % m],
        b = O[(i + 1) % m];
      return [p[0] * 0.5 + (a[0] + b[0]) * 0.25, p[1] * 0.5 + (a[1] + b[1]) * 0.25];
    });
  return O;
};

// a round wire along points. Points are [x, y, z]; closed loops meet themselves
export function wire(P, r, closed = false, sides = 7) {
  const n = P.length,
    pos = [],
    nor = [],
    I = [];
  let up = null;
  const p = (i) => P[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  for (let i = 0; i <= (closed ? n : n - 1); i++) {
    const a = p(i - 1),
      b = p(i + 1),
      c = p(i);
    let t = [b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)];
    const l = Math.hypot(...t) || 1;
    t = t.map((v) => v / l);
    if (!up) up = Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0];
    let d = up[0] * t[0] + up[1] * t[1] + up[2] * t[2],
      u = [up[0] - t[0] * d, up[1] - t[1] * d, up[2] - t[2] * d];
    const m = Math.hypot(...u) || 1;
    u = u.map((v) => v / m);
    up = u;
    const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    for (let j = 0; j < sides; j++) {
      const q = (j / sides) * TAU,
        x = Math.cos(q),
        y = Math.sin(q),
        N = [u[0] * x + w[0] * y, u[1] * x + w[1] * y, u[2] * x + w[2] * y];
      pos.push(c[0] + N[0] * r, c[1] + N[1] * r, (c[2] || 0) + N[2] * r);
      nor.push(...N);
    }
  }
  const rows = pos.length / 3 / sides;
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides),
        c = a + sides,
        d = b + sides;
      I.push(a, b, c, b, d, c);
    }
  return geo(pos, nor, I);
}
