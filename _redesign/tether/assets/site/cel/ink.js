/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ink and paint, as on a cel: shapes with a living line round them, flat colour inside, one flat shadow colour on the side away from the light.
// Everything is drawn in units, y up; the canvas is scaled before it gets here.
export const INK = '#2a1c22';

/** A smooth curve through points. */
export const curve = (p, closed = true, fine = 7) => {
  const n = p.length;
  const at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < fine; k++) {
      const t = k / fine;
      const f = (j) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
};

export const oval = (x, y, a, b = a, turn = 0, n = 14) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const [u, v] = [Math.cos(t) * a, Math.sin(t) * b];
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });

/** A box with soft corners and slightly swollen sides, as a hand draws it. */
export const pillow = (x, y, w, h, soft = 3.2, n = 26) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const k = (Math.abs(c) ** soft + Math.abs(s) ** soft) ** (-1 / soft);
    return [x + (c * k * w) / 2, y + (s * k * h) / 2];
  });

const trace = (g, p) => {
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
};
export const fill = (g, p, colour) => {
  trace(g, p);
  g.closePath();
  g.fillStyle = colour;
  g.fill();
};

const wob = (i, seed) => Math.sin(i * 0.9 + seed * 12.9) * 0.5 + Math.sin(i * 0.37 + seed * 4.1) * 0.5;

/** A line that swells and thins: heavier underneath and on the shaded side, a little different in every drawing. */
export const line = (g, p, w = 0.02, { closed = false, seed = 0, colour = INK, taper = 1 } = {}) => {
  const n = p.length;
  if (n < 2) return;
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    const a = closed ? p[(i + n - 1) % n] : p[Math.max(0, i - 1)];
    const b = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / l;
    const ny = -(b[0] - a[0]) / l;
    const end = closed ? 1 : 1 - taper * (1 - Math.min(1, (Math.min(i, n - 1 - i) / (n - 1)) * 5));
    const heavy = 0.78 + 0.34 * Math.max(0, closed ? -ny * 0.8 + nx * 0.35 : 0.4) + 0.13 * wob(i, seed);
    const h = (w / 2) * heavy * Math.max(0.12, end);
    left.push([p[i][0] + nx * h, p[i][1] + ny * h]);
    right.push([p[i][0] - nx * h, p[i][1] - ny * h]);
  }
  g.fillStyle = colour;
  g.beginPath();
  left.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (closed) {
    g.closePath();
    right.reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  } else right.reverse().forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill('evenodd');
};

/**
 * A painted shape: base colour, a shadow that is the same shape pushed towards the light and left out, an edge of light, and the line.
 * `shade` is [colour, dx, dy]; `lit` the same for the light edge.
 */
export const paint = (g, shape, { base, shade, lit, w = 0.022, seed = 0, ink = INK, more } = {}) => {
  fill(g, shape, base);
  if (shade || lit || more) {
    g.save();
    trace(g, shape);
    g.closePath();
    g.clip();
    if (shade) outside(g, shape, shade);
    if (lit) outside(g, shape, lit);
    more?.(g);
    g.restore();
  }
  if (w) line(g, shape, w, { closed: true, seed, colour: ink });
};

const outside = (g, shape, [colour, dx, dy]) => {
  g.beginPath();
  g.rect(-9, -9, 18, 18);
  shape.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
  g.closePath();
  g.fillStyle = colour;
  g.fill('evenodd');
};

/** A limb with no elbow, only a bend: from a to b, `bend` to one side, thick `r0` to `r1`. */
export const limb = (a, b, bend, r0, r1 = r0, n = 9) => {
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const at = (t) => [
    (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0],
    (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1],
  ];
  const mid = Array.from({ length: n }, (_, i) => at(i / (n - 1)));
  const [l, r] = [[], []];
  mid.forEach((p, i) => {
    const u = mid[Math.max(0, i - 1)];
    const v = mid[Math.min(n - 1, i + 1)];
    const d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
    const k = r0 + (r1 - r0) * (i / (n - 1));
    l.push([p[0] - ((v[1] - u[1]) / d) * k, p[1] + ((v[0] - u[0]) / d) * k]);
    r.push([p[0] + ((v[1] - u[1]) / d) * k, p[1] - ((v[0] - u[0]) / d) * k]);
  });
  return Object.assign([...l, ...r.reverse()], { mid });
};
