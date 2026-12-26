/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pen, and the bits that many drawings share: eyes, mouths, legs.
import { rng, TAU } from '../kit/shape.js';

// a pen on a canvas. mode 'ink' draws white lines and rubs out what a shape covers; mode 'body' fills everything a drawing covers
export function pen(x, seed, f, mode = 'ink', lw = 0.058, on = '#fff', off = '#000') {
  const b = rng(seed * 31 + f * 7 + 5),
    j = 0.011,
    w = (a) => {
      x.lineWidth = lw * (a || 1) + (mode === 'body' ? 0.07 : 0);
    };
  x.lineCap = x.lineJoin = 'round';
  x.strokeStyle = on;
  const shake = (p) => p.map((q) => [q[0] + (b() - 0.5) * 2 * j, q[1] + (b() - 0.5) * 2 * j]);
  const end = (o) => {
    if (o.f) {
      x.fillStyle = mode === 'body' || o.f === 2 ? on : off;
      x.fill();
    }
    if (o.w !== 0) {
      w(o.w);
      x.stroke();
    }
  };
  const P = {
    f,
    m: f ? 1 : -1,
    l(p, o = {}) {
      p = shake(p);
      x.beginPath();
      p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q));
      if (o.c) x.closePath();
      end(o);
    },
    s(p, o = {}) {
      p = shake(p);
      const n = p.length,
        mid = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      x.beginPath();
      if (o.c) {
        x.moveTo(...mid(p[n - 1], p[0]));
        for (let i = 0; i < n; i++) x.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n]));
        x.closePath();
      } else {
        x.moveTo(...p[0]);
        for (let i = 1; i < n - 1; i++)
          x.quadraticCurveTo(...p[i], ...(i === n - 2 ? p[n - 1] : mid(p[i], p[i + 1])));
        if (n === 2) x.lineTo(...p[1]);
      }
      end(o);
    },
    e(cx, cy, rx, ry = rx, o = {}) {
      const a0 = o.a ?? b() * TAU,
        a1 = o.z ?? a0 + TAU + 0.12,
        n = 22,
        t = o.t || 0,
        k = b() * 9,
        pts = Array.from({ length: n + 1 }, (_, i) => {
          const a = a0 + ((a1 - a0) * i) / n,
            g = 1 + 0.022 * Math.sin(a * 2 + k) + 0.012 * Math.sin(a * 5 + k),
            u = Math.cos(a) * rx * g,
            v = Math.sin(a) * ry * g;
          return [cx + u * Math.cos(t) - v * Math.sin(t), cy + u * Math.sin(t) + v * Math.cos(t)];
        });
      x.beginPath();
      pts.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q));
      end({ f: o.a === undefined ? 1 : 0, ...o });
    },
    d(cx, cy, r = 0.05) {
      x.beginPath();
      x.arc(cx, cy, r, 0, TAU);
      x.fillStyle = on;
      x.fill();
    },
    // hatching inside a shape already on the paper: short parallel lines
    h(x0, y0, x1, y1, n, dx = 0.12, dy = -0.12) {
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          a = x0 + (x1 - x0) * t,
          c = y0 + (y1 - y0) * t;
        P.l(
          [
            [a, c],
            [a + dx, c + dy],
          ],
          { w: 0.7 },
        );
      }
    },
  };
  return P;
}
export const eyes = (p, r, x, y, g, s = 0.06) => {
  const k = (r.eye ??= Math.floor(r() * 7)),
    shut = p.f && r.blink;
  for (const q of [-1, 1]) {
    const u = x + q * g;
    if (shut || k === 0)
      p.s([
        [u - s, y],
        [u, y + s * 0.9],
        [u + s, y],
      ]);
    else if (k === 1 || k === 2) p.d(u, y, s * 0.8);
    else if (k === 3) {
      p.e(u, y, s * 1.35, s * 1.35);
      p.d(u + s * 0.3, y + s * 0.2, s * 0.6);
    } else if (k === 4) {
      p.e(u, y, s * 1.7, s * 1.7);
      p.d(u, y, s * 0.5);
    } else if (k === 5) {
      p.l([
        [u - s, y - s],
        [u + s, y + s],
      ]);
      p.l([
        [u + s, y - s],
        [u - s, y + s],
      ]);
    } else
      p.l([
        [u, y - s],
        [u, y + s],
      ]);
  }
  if (k === 4)
    p.l([
      [x - g + s * 1.7, y],
      [x + g - s * 1.7, y],
    ]);
};
export const mouth = (p, r, x, y, w = 0.14) => {
  const k = (r.mo ??= Math.floor(r() * 6));
  if (k < 2)
    p.s([
      [x - w, y],
      [x, y + w * 0.8],
      [x + w, y],
    ]);
  else if (k === 2) p.e(x, y + w * 0.2, w * 0.35, w * 0.45);
  else if (k === 3)
    p.l([
      [x - w * 0.8, y],
      [x + w * 0.8, y],
    ]);
  else if (k === 4) {
    p.s([
      [x - w, y],
      [x - w * 0.5, y + w * 0.5],
      [x, y],
    ]);
    p.s([
      [x, y],
      [x + w * 0.5, y + w * 0.5],
      [x + w, y],
    ]);
  } else {
    p.s(
      [
        [x - w, y],
        [x, y + w * 1.5],
        [x + w, y],
      ],
      { f: 2 },
    );
    p.l([
      [x - w, y],
      [x + w, y],
    ]);
  }
};
export const legs = (p, x, y, g, l, n = 2, m = p.m) => {
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * g,
      k = (i % 2 ? m : -m) * 0.05;
    p.l([
      [u, y],
      [u + k, y + l],
      [u + k + 0.09, y + l],
    ]);
  }
};
export const fl = (r, a, b) => a + r() * (b - a),
  it = (r, a, b) => Math.floor(fl(r, a, b + 1));
export const poly = (n, cx, cy, a, b, t = -Math.PI / 2) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const q = t + (i * Math.PI) / n,
      R = i % 2 ? b : a;
    return [cx + Math.cos(q) * R, cy + Math.sin(q) * R];
  });
