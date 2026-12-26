/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pen and brush. Every shape is a list of points; [x, y, 1] is a sharp corner. "wet" makes each drawing a little different from the last, the way hand drawn film is.
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const hash = (a, b = 0, c = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const wet = { k: 0, amp: 0.42, id: 0 };
const jig = (i, j) => {
  const f = i * 0.37,
    k = Math.floor(f),
    t = f - k,
    s = t * t * (3 - 2 * t),
    h = (q) => hash(wet.id * 31 + q, wet.k, j) - 0.5;
  return (h(k) * (1 - s) + h(k + 1) * s) * 2 * wet.amp;
}; // the wobble travels along the line, so edges stay smooth

// a smooth line through points, onto a Path2D
export function curve(p, pts, shut = true, raw = false) {
  const n = pts.length,
    q = raw || !wet.amp ? pts : (wet.id++, pts.map((a, i) => [a[0] + jig(i, 1), a[1] + jig(i, 2), a[2]])),
    at = (i) => (shut ? q[(i + n) % n] : q[clamp(i, 0, n - 1)]);
  p.moveTo(q[0][0], q[0][1]);
  for (let i = 0; i < (shut ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2),
      s = b[2] ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : [(c[0] - a[0]) / 6, (c[1] - a[1]) / 6],
      e = c[2] ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : [(d[0] - b[0]) / 6, (d[1] - b[1]) / 6];
    p.bezierCurveTo(b[0] + s[0], b[1] + s[1], c[0] - e[0], c[1] - e[1], c[0], c[1]);
  }
  if (shut) p.closePath();
  return p;
}
export const shape = (pts, raw) => curve(new Path2D(), pts, true, raw);
// points along a smooth open line, evenly spread in the curve's own time
export function walk(pts, n) {
  const m = pts.length - 1,
    at = (i) => pts[clamp(i, 0, m)],
    out = [];
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * m,
      i = Math.min(m - 1, Math.floor(f)),
      t = f - i,
      a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2),
      g = (j) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    out.push([g(0), g(1)]);
  }
  return out;
}
// a line with a changing width: width(t) is half the thickness at t (0 to 1)
export function limb(p, pts, width, n = 12, { spiky = 0, raw = false, cap = 1 } = {}) {
  const c = walk(pts, n),
    L = [],
    R = [];
  let d0 = [1, 0];
  c.forEach((a, i) => {
    const b = c[Math.max(0, i - 1)],
      e = c[Math.min(n, i + 1)],
      dx = e[0] - b[0],
      dy = e[1] - b[1],
      l = Math.hypot(dx, dy);
    const d = l > 1e-4 ? [dx / l, dy / l] : d0;
    d0 = d;
    const w = width(i / n),
      s = spiky && i && i < n ? (i % 2 ? 1 + spiky : 1 - spiky * 0.25) : 1;
    L.push([a[0] - d[1] * w * s, a[1] + d[0] * w * s, spiky && i % 2 && i < n ? 1 : 0]);
    R.push([a[0] + d[1] * w * s, a[1] - d[0] * w * s, spiky && i % 2 && i < n ? 1 : 0]);
    if (i === 0 && cap) L.unshift([a[0] - d[0] * w, a[1] - d[1] * w]);
    if (i === n && cap) L.push([a[0] + d[0] * Math.max(w, 0.1) * cap, a[1] + d[1] * Math.max(w, 0.1) * cap]);
  });
  return curve(p, [...L, ...R.reverse()], true, raw);
}
// one stroke of the brush: starts fine, swells, ends fine
export const stroke = (p, pts, w, { a = 0.25, b = 0.75, tip = 0.06, n = 10 } = {}) =>
  limb(
    p,
    (wet.id++, pts.map((q, i) => [q[0] + jig(i, 3) * 0.4, q[1] + jig(i, 4) * 0.4])),
    (t) => (w / 2) * (tip + (1 - tip) * Math.min(smooth(0, a, t), 1 - smooth(b, 1, t))),
    n,
    { cap: 0, raw: true },
  );
export const dab = (p, x, y, rx, ry = rx, turn = 0) => {
  const q = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      c = Math.cos(a) * rx,
      s = Math.sin(a) * ry;
    q.push([x + c * Math.cos(turn) - s * Math.sin(turn), y + c * Math.sin(turn) + s * Math.cos(turn)]);
  }
  return curve(p, q);
};
// rows of strokes for shade: from a line of starts, all leaning one way, longest in the middle
export function feather(p, a, b, n, len, lean, w, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5 + (r() - 0.5) * 0.5) / n,
      x = mix(a[0], b[0], t),
      y = mix(a[1], b[1], t),
      l = len * (0.45 + 0.55 * Math.sin(t * Math.PI)) * (0.8 + 0.4 * r());
    limb(
      p,
      [
        [x, y],
        [x + lean[0] * l * 0.5 + (r() - 0.5) * 0.6, y + lean[1] * l * 0.5],
        [x + lean[0] * l, y + lean[1] * l],
      ],
      (q) => (w / 2) * (1 - q) * (0.75 + 0.5 * r()),
      4,
      { cap: 0, raw: true },
    );
  }
  return p;
}
