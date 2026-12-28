/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the light should look like: for a box of any shape, how much of it lands at each point (d) and of what colour (c).
import { lay } from './glyphs.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ss = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const cell = (x, y) => {
  const a = Math.floor(x),
    b = Math.floor(y);
  let p = 9,
    q = 9;
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const d = Math.hypot(
        a + i + 0.15 + 0.7 * hash(a + i, b + j) - x,
        b + j + 0.15 + 0.7 * hash(a + i + 57, b + j + 9) - y,
      );
      if (d < p) {
        q = p;
        p = d;
      } else if (d < q) q = d;
    }
  return q - p;
};
const LAMP = [1, 0.74, 0.43],
  GOLD = [1, 0.6, 0.16],
  WHITE = [0.86, 0.95, 1],
  ORANGE = [1, 0.17, 0.012],
  IVORY = [1, 0.86, 0.62];

/* pictures. u and v run from -1 to 1 down the box; each gives [how much light, what colour] */
const on = (v, e = 0.012) => ss(e, -e, v),
  disc = (x, y, a, b, r) => Math.hypot(x - a, y - b) - r,
  seg = (x, y, a, b, c, d, r) => {
    const u = c - a,
      v = d - b,
      k = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v));
    return Math.hypot(x - a - u * k, y - b - v * k) - r;
  },
  rim = (v) => Math.exp(-(((v + 0.02) / 0.016) ** 2));
const spark = (x, y, a, b, s) =>
  Math.min(
    ...[0, 60, 120].map((d) => {
      const g = (d * Math.PI) / 180,
        c = Math.cos(g) * s,
        q = Math.sin(g) * s;
      return seg(x, y, a - q, b - c, a + q, b + c, s * 0.235);
    }),
  );
// the studio's mark: light everywhere but in the bomb. (The crack in it is too fine for this: see `crack` in figures.js)
function mark(x, y) {
  const s = 0.92,
    u = x / s,
    v = y / s,
    k = (a) => a / 32 - 1;
  const ring = Math.max(disc(u, v, 0, 0, 0.985), -disc(u, v, 0, 0, 0.8)),
    orange = disc(u, v, 0, 0, 0.785),
    bomb = Math.min(
      disc(u, v, k(28.5), k(36.4), 13 / 32),
      seg(u, v, k(35), k(24.5), k(39.5), k(17.5), 0.16),
      seg(u, v, k(39.8), k(18), k(43), k(14.6), 0.055),
      seg(u, v, k(43), k(14.6), k(46.6), k(14.6), 0.055),
    ),
    sp = spark(u, v, k(47), k(15.5), 0.25),
    halo = sp - 0.04;
  const b = Math.min(bomb, halo);
  let g = 0,
    c = null;
  g += on(ring) * 0.44 * (1 - on(b - 0.02)) + rim(ring) * 0.3 * (1 - on(b - 0.02));
  if (ring < 0.01) c = IVORY;
  const o = on(Math.max(orange, -b + 0.02));
  g += o * 0.95 + rim(orange) * 0.25 * o;
  if (o > 0.02) c = ORANGE;
  g += on(sp) * 1.0;
  if (sp < 0.012) c = IVORY;
  if (bomb < 0 && sp > 0) g -= 0.05;
  return [g, c];
}
// a star, for a page about nothing in particular
function star(x, y) {
  const v = spark(x, y, 0, 0, 0.74);
  return [on(v) * 1.1 + rim(v) * 0.5, IVORY];
}
// an app's own mark, on a disc like the studio's. `ink` is a small square picture of it, side by side bytes
function emblem(x, y, { ink, side }) {
  const v = disc(x, y, 0, 0, 0.95),
    ring = Math.max(v, -disc(x, y, 0, 0, 0.89)),
    a = clamp((x / 1.51 + 0.5) * side - 0.5, 0, side - 1.01),
    b = clamp((y / 1.51 + 0.5) * side - 0.5, 0, side - 1.01),
    i = Math.floor(a),
    j = Math.floor(b),
    at = (p, q) => ink[(j + q) * side + i + p] / 255,
    k = mixed(mixed(at(0, 0), at(1, 0), a - i), mixed(at(0, 1), at(1, 1), a - i), b - j);
  if (Math.abs(x) < 0.755 && Math.abs(y) < 0.755 && k > 0.03) return [0.16 + k * 0.8, IVORY];
  if (ring < 0.01) return [on(ring) * 0.6 + rim(ring) * 0.3, IVORY];
  return [on(v) * 0.16, ORANGE];
}
const mixed = (a, b, k) => a + (b - a) * k;

/* letters */
// the strokes of a picture's words, in the units of its box
function strokes(what, w) {
  if (what.lines) return lay(what.lines, w, what);
  if (!what.word) return null;
  const [x, y, a, b, pad] = what.wordAt;
  return lay([what.word], a / b, { pad }).map((s) =>
    Object.assign(
      s.map(([u, v, r]) => [x + u * b, y + v * b, r * b]),
      { at: s.at },
    ),
  );
}
// how far each point is from the nearest stroke, and whose stroke it is
function distances(st, sd, own, { nx, ny, hx, hy }) {
  for (const s of st)
    for (let i = 0; i + 1 < s.length; i++) {
      const [ax, ay, ar] = s[i],
        [bx, by, br] = s[i + 1],
        R = Math.max(ar, br) + 0.035,
        x0 = Math.max(0, Math.floor((Math.min(ax, bx) - R) / hx)),
        x1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + R) / hx)),
        y0 = Math.max(0, Math.floor((Math.min(ay, by) - R) / hy)),
        y1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) + R) / hy)),
        ux = bx - ax,
        uy = by - ay,
        l = ux * ux + uy * uy || 1e-9;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const px = (x + 0.5) * hx - ax,
            py = (y + 0.5) * hy - ay,
            k = clamp((px * ux + py * uy) / l),
            v = Math.hypot(px - ux * k, py - uy * k) - (ar + (br - ar) * k),
            n = y * nx + x;
          if (v >= sd[n]) continue;
          sd[n] = v;
          own[n] = s.at;
        }
    }
}

// what: { lines, pad, gap } for words alone, { star: [x, y, r] }, or { mark: [x, y, r], word, wordAt: [x, y, w, h, pad], split, emblem, emblemAt }
// for the studio's picture. All in a box w wide and 1 high
export function paint(what, w, nx, ny) {
  const d = new Float32Array(nx * ny),
    c = new Uint8Array(nx * ny * 4),
    hx = w / nx,
    hy = 1 / ny,
    sd = new Float32Array(nx * ny).fill(9),
    own = new Int8Array(nx * ny),
    st = strokes(what, w),
    pictures = [
      what.mark && [what.mark, mark],
      what.star && [what.star, star],
      what.emblem && [what.emblemAt, (u, v) => emblem(u, v, what.emblem)],
    ].filter(Boolean);
  if (st) distances(st, sd, own, { nx, ny, hx, hy });
  let sum = 0;
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const n = y * nx + x,
        X = (x + 0.5) * hx,
        Y = (y + 0.5) * hy,
        web =
          Math.exp(-(cell(X * 5 + 3, Y * 5) ** 2) * 60) * 0.6 +
          Math.exp(-(cell(X * 11, Y * 11 + 7) ** 2) * 40) * 0.4;
      let g = 0.032 + 0.075 * web,
        col = LAMP;
      if (st) {
        const v = sd[n];
        g += ss(0.0045, -0.0045, v) * (0.8 + 0.16 * web) + Math.exp(-(((v + 0.012) / 0.01) ** 2)) * 0.55;
        if (what.split !== undefined) col = own[n] >= what.split ? GOLD : WHITE;
        g += 0.1 * Math.exp(-Math.max(0, v) / 0.02);
      }
      for (const [[px, py, r], picture] of pictures) {
        const u = (X - px) / r,
          v = (Y - py) / r;
        if (Math.abs(u) > 1.12 || Math.abs(v) > 1.12) continue;
        const [more, tint] = picture(u, v);
        g += more;
        if (tint) col = tint;
      }
      d[n] = Math.max(g, 0.012);
      sum += d[n];
      for (let i = 0; i < 3; i++) c[n * 4 + i] = 255 * Math.sqrt(col[i]);
      c[n * 4 + 3] = 255;
    }
  // as much light as there is table, whatever the picture. mean: how much of it the picture itself asked for
  const mean = sum / d.length;
  for (let i = 0; i < d.length; i++) d[i] /= mean;
  return { d, c, mean };
}
