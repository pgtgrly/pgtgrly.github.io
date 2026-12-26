/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one curve everything here is built from: it leans back like the side of a grand piano, winds up, and ends in a drop.
// Lamp posts, brackets, roots, ferns, fringes, wires' ends and the letters all use it.
export const TAU = Math.PI * 2;

// points [x, y, width] from `x, y`, setting off at `angle` (radians, y down). `turn` is 1 or -1, `wind` how many times it goes round
export const hook = (
  x,
  y,
  angle,
  size,
  turn = 1,
  { wind = 1.15, lean = 0.42, thin = 0.3, tight = 2.6 } = {},
) => {
  const n = Math.max(24, Math.round(size * 42));
  const out = [[x, y, 1]];
  for (let i = 1; i <= n; i++) {
    const s = i / n;
    const back = lean * Math.sin(Math.min(1, s / 0.5) * Math.PI);
    const a = angle + turn * (wind * TAU * s ** tight - back);
    const step = (size / n) * (1.35 - 0.95 * s);
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    out.push([x, y, 1 - (1 - thin) * s ** 0.8]);
  }
  return out;
};

// a path put together from pieces, handed back as closely set points
const STEP = 0.04;
export class Trace {
  constructor(x, y) {
    this.p = [[x, y]];
  }
  get last() {
    return this.p.at(-1);
  }
  run(n, f) {
    for (let i = 1; i <= n; i++) this.p.push(f(i / n));
    return this;
  }
  to(x, y) {
    const [a, b] = this.last;
    const n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / STEP));
    return this.run(n, (t) => [a + (x - a) * t, b + (y - b) * t]);
  }
  by(dx, dy) {
    return this.to(this.last[0] + dx, this.last[1] + dy);
  }
  bend(cx, cy, x, y) {
    const [a, b] = this.last;
    const n = Math.max(3, Math.round((Math.hypot(cx - a, cy - b) + Math.hypot(x - cx, y - cy)) / STEP));
    return this.run(n, (t) => {
      const u = 1 - t;
      return [u * u * a + 2 * u * t * cx + t * t * x, u * u * b + 2 * u * t * cy + t * t * y];
    });
  }
  curve(cx, cy, dx, dy, x, y) {
    const [a, b] = this.last;
    const long = Math.hypot(cx - a, cy - b) + Math.hypot(dx - cx, dy - cy) + Math.hypot(x - dx, y - dy);
    return this.run(Math.max(4, Math.round(long / STEP)), (t) => {
      const u = 1 - t;
      const [k, l, m, o] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [k * a + l * cx + m * dx + o * x, k * b + l * cy + m * dy + o * y];
    });
  }
  // round a centre, angles in degrees
  arc(cx, cy, rx, ry, from, till) {
    const n = Math.max(4, Math.round((Math.abs(till - from) / 360) * TAU * Math.max(rx, ry) * (1 / STEP)));
    return this.run(n, (t) => {
      const a = ((from + (till - from) * t) * Math.PI) / 180;
      return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
  }
}
export const trace = (x, y) => new Trace(x, y);
export const ring = (cx, cy, rx, ry = rx) => trace(cx + rx, cy).arc(cx, cy, rx, ry, 0, 360).p;
export const box = (x, y, w, h) =>
  trace(x, y)
    .to(x + w, y)
    .to(x + w, y + h)
    .to(x, y + h)
    .to(x, y).p;

// a smooth line through a few points
export const through = (pts, closed = false) => {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / STEP));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const f = (q) =>
        0.5 *
        (2 * b[q] +
          (c[q] - a[q]) * t +
          (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
          (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push([...pts.at(-1)]);
  return out;
};
