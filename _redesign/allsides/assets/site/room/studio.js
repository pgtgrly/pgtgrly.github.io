/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s corner: the bomb, Botch, Fetch and the letter blocks.
import { clamp, smin, smax, ball, egg, bone } from '../kit/shape.js';
import { GLYPH } from '../kit/strokes.js';
import { S, Thing } from './thing.js';

/* ---- the studio's own ---- */
export function bomb(at, s, yaw) {
  const o = new Thing('bomb', 1, 5),
    cx = [0.55, 0.83],
    st = [1.42, 1.8];
  o.shape(
    (x, y, z) => {
      let d = ball(x, y, z, 0, 0, 0, 1);
      const a = x * cx[0] + y * cx[1],
        r = Math.hypot(x - a * cx[0], y - a * cx[1], z);
      d = Math.min(d, smax(r - 0.36, Math.abs(a - 1.08) - 0.2, 0.05));
      return Math.min(
        d,
        bone(x, y, z, 0.68, 1.03, 0, 0.94, 1.44, 0, 0.1, 0.085),
        bone(x, y, z, 0.94, 1.44, 0, 1.24, 1.6, 0, 0.085, 0.08),
        bone(x, y, z, 1.24, 1.6, 0, st[0], st[1], 0, 0.08, 0.07),
      );
    },
    [-1.1, -1.1, -1.1],
    [1.6, 1.95, 1.1],
    0.047,
    (x, y, z) => {
      if (x * cx[0] + y * cx[1] > 1.34) return [0.72, 0.6, 0.42, 0];
      const k = [
        [0.62, 0.5],
        [0.5, 0.36],
        [0.66, 0.3],
        [0.52, 0.12],
        [0.6, 0.06],
        [0.44, -0.1],
      ].map(([u, v]) => [Math.sin(u * 1.1) * Math.cos(v), Math.sin(v), Math.cos(u * 1.1) * Math.cos(v)]);
      for (let i = 0; i < 5; i++)
        if (bone(x, y, z, ...k[i], ...k[i + 1], 0.035, 0.035) < 0.01) return [0.96, 0.94, 0.9, 0];
      return [0.045, 0.048, 0.058, S.ebony];
    },
  );
  o.shape(
    (x, y, z) => {
      x -= st[0];
      y -= st[1];
      let d = 9;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        d = Math.min(
          d,
          bone(
            x,
            y,
            z,
            -Math.cos(a) * 0.3,
            -Math.sin(a) * 0.3,
            0,
            Math.cos(a) * 0.3,
            Math.sin(a) * 0.3,
            0,
            0.075,
            0.075,
          ),
        );
      }
      return d;
    },
    [st[0] - 0.45, st[1] - 0.45, -0.15],
    [st[0] + 0.45, st[1] + 0.45, 0.15],
    0.05,
    () => [1, 0.5, 0.16, S.light],
  );
  return o.turn(at, yaw, 0, 0, s);
}
// Something put together from pieces: each one a distance and a colour. A spot on it has the colour of the piece it is nearest to
const slab = (x, y, z, a, b, c, r) => {
  const X = Math.abs(x) - a + r,
    Y = Math.abs(y) - b + r,
    Z = Math.abs(z) - c + r;
  return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r;
};
function pieces(name, list, [lo, hi], cell) {
  const o = new Thing(name, 1, 4);
  o.shape(
    (x, y, z) => {
      let d = 9;
      for (const [f] of list) d = Math.min(d, f(x, y, z, Math.abs(x)));
      return d;
    },
    lo,
    hi,
    cell,
    (x, y, z) => {
      let d = 9,
        c = null;
      for (const [f, q] of list) {
        const e = f(x, y, z, Math.abs(x));
        if (e < d) {
          d = e;
          c = q;
        }
      }
      return typeof c === 'function' ? c(x, y, z) : c;
    },
  );
  return o;
}
// a face: a pale edge, a dark screen, two bars of light
const face = (shell, pale, w, h, y0) => (x, y, z) => {
  const Y = y - y0,
    m = Math.abs(x);
  if (z < 0.08 || m > w || Math.abs(Y) > h) return shell;
  if (m > w * 0.88 || Math.abs(Y) > h * 0.84) return pale;
  return Math.abs(m - w * 0.42) < w * 0.12 && Math.abs(Y) < h * 0.46
    ? [0.75, 1, 0.8, S.light]
    : [0.02, 0.025, 0.04, S.ebony];
};
export function botch(at, s, yaw) {
  const shell = [0.9, 0.44, 0.13, 0],
    pale = [1, 0.7, 0.36, 0],
    dark = [0.5, 0.22, 0.09, 0],
    lamp = [0.75, 1, 0.8, S.light];
  return pieces(
    'crew',
    [
      [
        (x, y, z) => slab(x, y - 0.31, z, 0.21, 0.165, 0.165, 0.085),
        (x, y, z) => (z > 0.1 && Math.hypot(x / 0.12, (y - 0.31) / 0.12) < 1 ? [1, 0.82, 0.52, 0] : shell),
      ],
      [(x, y, z) => slab(x, y - 0.75, z - 0.01, 0.37, 0.28, 0.27, 0.11), face(shell, pale, 0.29, 0.2, 0.75)],
      [(x, y, z, m) => egg(m, y, z, 0.39, 0.74, 0, 0.055, 0.11, 0.11), dark],
      [(x, y, z, m) => bone(m, y, z, 0.11, 0.07, 0, 0.11, 0.2, 0, 0.055, 0.055), dark],
      [(x, y, z, m) => slab(m - 0.12, y - 0.05, z - 0.04, 0.095, 0.055, 0.135, 0.045), shell],
      [(x, y, z) => bone(x, y, z, 0.21, 0.42, 0, 0.4, 0.56, 0.04, 0.052, 0.05), dark],
      [(x, y, z) => bone(x, y, z, -0.21, 0.42, 0, -0.31, 0.22, 0.03, 0.052, 0.05), dark],
      [(x, y, z) => Math.hypot(x - 0.45, y - 0.61, z - 0.05) - 0.078, pale],
      [(x, y, z) => Math.hypot(x + 0.33, y - 0.18, z - 0.04) - 0.078, pale],
      [(x, y, z) => bone(x, y, z, -0.12, 1.0, 0, -0.17, 1.13, 0, 0.024, 0.022), dark],
      [(x, y, z) => slab(x + 0.175, y - 1.17, z, 0.052, 0.052, 0.052, 0.014), lamp],
    ],
    [
      [-0.55, -0.06, -0.36],
      [0.58, 1.28, 0.38],
    ],
    0.0235,
  ).turn(at, yaw, 0, 0, s);
}
export function dog(at, s, yaw) {
  const shell = [0.76, 0.77, 0.66, 0],
    pale = [0.96, 0.93, 0.8, 0],
    coat = [0.1, 0.32, 0.34, 0],
    red = [0.9, 0.42, 0.12, 0];
  return pieces(
    'crew',
    [
      [
        (x, y, z) =>
          smin(
            egg(x, y, z, 0, 0.24, -0.1, 0.17, 0.2, 0.2),
            bone(x, y, z, 0, 0.28, -0.02, 0, 0.5, 0.08, 0.115, 0.115),
            0.1,
          ),
        coat,
      ],
      [(x, y, z, m) => bone(m, y, z, 0.09, 0.44, 0.12, 0.1, 0.05, 0.2, 0.048, 0.048), shell],
      [(x, y, z, m) => slab(m - 0.1, y - 0.035, z - 0.24, 0.06, 0.04, 0.09, 0.03), pale],
      [(x, y, z, m) => bone(m, y, z, 0.15, 0.05, -0.16, 0.16, 0.05, 0.06, 0.055, 0.055), shell],
      [(x, y, z) => Math.max(Math.hypot(x, z - 0.09) - 0.14, Math.abs(y - 0.575) - 0.036), red],
      [(x, y, z) => slab(x, y - 0.8, z - 0.1, 0.2, 0.165, 0.18, 0.07), face(shell, pale, 0.15, 0.1, 0.815)],
      [(x, y, z) => slab(x, y - 0.725, z - 0.32, 0.085, 0.058, 0.1, 0.04), pale],
      [(x, y, z) => egg(x, y, z, 0, 0.765, 0.42, 0.04, 0.032, 0.032), coat],
      [(x, y, z, m) => slab(m - 0.215, y - 0.75, z - 0.03, 0.034, 0.13, 0.07, 0.025), coat],
      [(x, y, z) => bone(x, y, z, 0, 0.14, -0.26, 0.05, 0.3, -0.42, 0.03, 0.028), coat],
      [(x, y, z) => bone(x, y, z, 0.05, 0.3, -0.42, 0.1, 0.52, -0.4, 0.028, 0.045), [0.75, 1, 0.8, 0]],
    ],
    [
      [-0.32, -0.06, -0.54],
      [0.32, 1.05, 0.5],
    ],
    0.0225,
  ).turn(at, yaw, 0, 0, s);
}
export function tile(l, at, c, s, yaw) {
  const G = GLYPH[l],
    w = G[0],
    seg = [];
  for (const q of G[1]) for (let i = 1; i < q.length; i++) seg.push([q[i - 1], q[i]]);
  const line = (x, y) => {
      let m = 9;
      for (const [a, b] of seg) {
        const ax = (a[0] - w / 2) * 0.56,
          ay = (a[1] - 0.5) * 0.56,
          dx = (b[0] - a[0]) * 0.56,
          dy = (b[1] - a[1]) * 0.56,
          t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
        m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
      }
      return m;
    },
    o = new Thing('tile', 1, 6),
    bx = (x, y, z) => {
      const X = Math.abs(x) - 0.4,
        Y = Math.abs(y) - 0.4,
        Z = Math.abs(z) - 0.08;
      return (
        Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - 0.1
      );
    };
  o.shape(
    (x, y, z) => Math.min(bx(x, y, z), smax(line(x, y) - 0.065, Math.abs(z - 0.17) - 0.035, 0.02)),
    [-0.56, -0.56, -0.24],
    [0.56, 0.56, 0.28],
    0.036,
    (x, y, z) => [...c, S.tile, z > 0.06 ? line(x, y) * 3 : 1],
  );
  return o.turn(at, yaw, 0, 0, s);
}
