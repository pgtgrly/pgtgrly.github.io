/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, cut into the wall. For every point of the wall this holds how far it is inside a stroke, and a V-shaped cut goes exactly that deep.
import { shape, span, step, has, GL } from './font.js';
import './gl.js';
import { body, font, loaded } from './faces.js';
await loaded;
export function carve(lines, height, lead = 1.42, half = 0.92, sx = 1) {
  const k = height / 10,
    W = Math.max(...lines.map((l) => wide(l, half, sx))) * k,
    pad = 0.35,
    H = height * (1 + lead * (lines.length - 1)),
    w = W + half * 2.6 * k + pad * 2,
    h = H + pad * 2,
    res = Math.min(150, 2560 / w),
    cw = Math.ceil(w * res),
    ch = Math.ceil(h * res),
    c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff';
  const strokes = [];
  lines.forEach((l, j) => {
    const y0 = pad + j * height * lead;
    if (!has(l)) {
      x.font = font(height * 1.35 * res, 700, body);
      x.textBaseline = 'alphabetic';
      x.textAlign = 'center';
      x.fillText(l, cw / 2, (y0 + height) * res);
      return;
    }
    let X = (w - wide(l, half, sx) * k) / 2;
    [...l].forEach((g, i) => {
      if (g !== ' ')
        for (const poly of shape(g, half, sx)) {
          x.beginPath();
          poly.forEach(([a, b], q) => x[q ? 'lineTo' : 'moveTo']((X + a * k) * res, (y0 + b * k) * res));
          x.closePath();
          x.fill();
          strokes.push(poly.map(([a, b]) => [X + a * k, h - (y0 + b * k)]));
        }
      X += ((GL[g] || GL[' '])[0] * sx + (i < l.length - 1 ? step(l, i, half) : 0)) * k;
    });
  });
  return { w, h, cw, ch, data: far(x.getImageData(0, 0, cw, ch).data, cw, ch, 1 / res), strokes, canvas: c };
}
const wide = (l, half, sx = 1) => (has(l) ? span(l, half, sx) : l.length * 9 * sx);
// how far every pixel is from the edge of the letters, worked out one row and then one column at a time
function far(px, w, h, unit) {
  const F = 1e9,
    d = new Float32Array(w * h),
    f = new Float32Array(Math.max(w, h)),
    z = new Float32Array(f.length + 1),
    v = new Int32Array(f.length);
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3] / 255;
    d[i] = a > 0.99 ? F : a < 0.01 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  const run = (o, s, n) => {
    let k = 0;
    v[0] = 0;
    z[0] = -F;
    z[1] = F;
    for (let q = 0; q < n; q++) f[q] = d[o + q * s];
    for (let q = 1; q < n; q++) {
      let t;
      do {
        const r = v[k];
        t = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (t <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = t;
      z[k + 1] = F;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k];
      d[o + q * s] = f[r] + (q - r) * (q - r);
    }
  };
  for (let i = 0; i < w; i++) run(i, w, h);
  for (let j = 0; j < h; j++) run(j * w, 1, w);
  const out = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) out[(h - 1 - j) * w + i] = Math.sqrt(d[j * w + i]) * unit;
  return out;
}
// how far inside a letter a point of the wall is, counted from the letters' own corner
export const inside = (c) => (x, y) => {
  const X = (x / c.w) * c.cw - 0.5,
    Y = (y / c.h) * c.ch - 0.5,
    i = Math.floor(X),
    j = Math.floor(Y);
  if (i < 0 || j < 0 || i >= c.cw - 1 || j >= c.ch - 1) return 0;
  const u = X - i,
    v = Y - j,
    k = j * c.cw + i,
    d = c.data;
  return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + c.cw] * (1 - u) + d[k + c.cw + 1] * u) * v;
};
// the same letters in pencil: an outline gone over twice, and short strokes that run down each side of the cut to the bottom
export function drawName(mk, c, at, deep = 0.84) {
  const sd = inside(c),
    r = mk.r,
    P = (x, y, z = 0) => [at[0] + x, at[1] + y, -z * deep];
  for (const poly of c.strokes) {
    const n = poly.length;
    let was = null;
    for (let i = 0; i < n; i++) {
      const a = poly[i],
        b = poly[(i + 1) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-4) continue;
      const m = Math.ceil(l / 0.22);
      for (let k = 0; k < m; k++) {
        const u = k / m,
          v = (k + 1) / m,
          p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u],
          q = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v],
          M = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (sd(...M) > 0.03) continue;
        const o = ((l / m) * 0.18) / (l / m),
          e = [(q[0] - p[0]) * o, (q[1] - p[1]) * o];
        for (let g = 0; g < 2; g++) {
          const j = () => (r() - 0.5) * (g ? 0.022 : 0.008);
          if (g && r() < 0.4) continue;
          mk.line(
            P(p[0] - e[0] + j(), p[1] - e[1] + j()),
            P(M[0] + j(), M[1] + j()),
            P(q[0] + e[0] + j(), q[1] + e[1] + j()),
            [0, 0, 1],
            { wide: g ? 1.2 : 2.5, kind: 1 },
          );
        }
      }
      const g = Math.max(1, Math.round(l / 0.042));
      for (let k = 0; k < g; k++) {
        const u = (k + 0.5) / g,
          x = a[0] + (b[0] - a[0]) * u,
          y = a[1] + (b[1] - a[1]) * u;
        if (sd(x, y) > 0.03) {
          was = null;
          continue;
        }
        let X = x,
          Y = y,
          s = 0,
          gx = 0,
          gy = 0;
        const e = 0.012;
        for (let t = 0; t < 40; t++) {
          const dx = sd(X + e, Y) - sd(X - e, Y),
            dy = sd(X, Y + e) - sd(X, Y - e),
            q = Math.hypot(dx, dy);
          if (q < e * 1.2 && t > 2) break;
          if (t < 4) {
            gx = dx / (q || 1);
            gy = dy / (q || 1);
          }
          X += (dx / (q || 1)) * 0.012;
          Y += (dy / (q || 1)) * 0.012;
          const z = sd(X, Y);
          if (z <= s && t > 4) break;
          s = Math.max(s, z);
        }
        if (s < 0.04) {
          was = null;
          continue;
        }
        const N = [gx * deep, gy * deep, 1],
          l0 = Math.hypot(...N);
        N.forEach((v, i) => (N[i] = v / l0));
        const jx = (r() - 0.5) * 0.02,
          jy = (r() - 0.5) * 0.02,
          tone = Math.min(1, 0.52 - (N[0] * -0.557 + N[1] * 0.659) * 1.15);
        mk.line(P(x, y, 0.003), P((x + X) / 2 + jx, (y + Y) / 2 + jy, s * 0.5), P(X, Y, s * 0.985), N, {
          wide: 1.5,
          kind: 3,
          tone,
        });
        if (tone > 0.55)
          mk.line(
            P(x + jx * 2 - gy * 0.02, y + jy * 2 + gx * 0.02, 0.003),
            P((x + X) / 2 + jy - gy * 0.02, (y + Y) / 2 + jx + gx * 0.02, s * 0.5),
            P(X, Y, s * 0.9),
            N,
            { wide: 1.3, kind: 3, tone },
          );
        const z = [X, Y, s];
        if (was && Math.hypot(was[0] - X, was[1] - Y) < 0.14)
          mk.line(
            P(...was.slice(0, 2), was[2] * 0.98),
            P((was[0] + X) / 2, (was[1] + Y) / 2, (was[2] + s) * 0.49),
            P(X, Y, s * 0.98),
            [0, 0, 1],
            { wide: 1.3, kind: 3, tone: 0.5 },
          );
        was = z;
      }
    }
  }
}
// and in paint: strokes that follow the letters, kept inside them
export function paintName(mk, c, at, col, size = 0.3) {
  const sd = inside(c),
    r = mk.r;
  for (let L = 0; L < 2; L++)
    for (let y = 0; y < c.h; y += size * (L ? 0.5 : 0.38))
      for (let x = 0; x < c.w; x += size * (L ? 0.5 : 0.38)) {
        const X = x + (r() - 0.5) * size * 0.5,
          Y = y + (r() - 0.5) * size * 0.5,
          s = sd(X, Y);
        if (s < 0.03 || (L && r() < 0.5)) continue;
        const e = 0.02,
          gx = sd(X + e, Y) - sd(X - e, Y),
          gy = sd(X, Y + e) - sd(X, Y - e),
          q = Math.hypot(gx, gy) || 1,
          lit = gy / q;
        mk.dab(
          [at[0] + X, at[1] + Y, 0.004],
          [-gy / q, gx / q, 0],
          [0, 0, 1],
          size * (1.1 + r() * 0.8),
          size * (0.24 + r() * 0.16),
          lit < -0.35 ? col[0] : lit > 0.35 ? col[2] : col[1],
          { mat: 16, layer: 2 + L },
        );
      }
}
