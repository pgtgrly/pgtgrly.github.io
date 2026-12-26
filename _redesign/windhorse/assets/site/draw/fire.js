/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fire, jewels and the sun: whatever gives light.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { arc, lift, spline, swell } from '../paint/brush.js';

const TAU = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v));

/* one tongue of flame: a round belly, a neck that bends one way and a tip that flicks back the other.
   a: where it points; way: which side it curls to */
export function tongue(
  B,
  x,
  y,
  long,
  fat,
  a,
  way,
  { hot = P.orpiment, cool = P.cinnabar, line = 0.014, t = 0, lines = 3 } = {},
) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const wag = 0.09 * Math.sin(t * 5 + x * 7 + y * 3);
  const at = (u, v) => [x + c * u * long - s * v * fat * way, y + s * u * long + c * v * fat * way];
  const out = spline(
    [
      at(0, -0.62),
      at(0.18, -0.98),
      at(0.42, -0.7),
      at(0.62, -0.05 + wag),
      at(0.82, 0.62 + wag * 2),
      at(1, 0.2 + wag * 3),
    ],
    { n: 6 },
  );
  const back = spline(
    [
      at(1, 0.2 + wag * 3),
      at(0.8, 1.02 + wag * 2),
      at(0.56, 0.98 + wag),
      at(0.34, 0.92),
      at(0.14, 0.9),
      at(0, 0.6),
    ],
    { n: 6 },
  );
  const loop = [...out, ...back.slice(1)];
  B.flat(loop, (u, v) => {
    const k = ((u - x) * c + (v - y) * s) / long;
    return mix(hot, cool, clamp(k * 1.5 - 0.1));
  });
  for (let i = 1; i <= lines; i++) {
    const f = i / (lines + 1);
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const [p, q] = [
        out[Math.floor((k / 10) * (out.length - 1) * 0.86)],
        back[Math.floor((1 - (k / 10) * 0.86) * (back.length - 1))],
      ];
      pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
    }
    B.gold(pts, swell(line * 0.55, 0.05));
  }
  B.ink(loop, swell(line, 0.4), P.lac);
}
// flames round something: tongues from the back to the front, leaning out from the middle
export function flames(
  B,
  x,
  y,
  r,
  { n = 9, seed = 1, t = 0, from = -Math.PI * 1.06, to = Math.PI * 0.06, line = 0.014, rise = 1 } = {},
) {
  const R = rng(seed);
  const list = Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    const a = from + (to - from) * k;
    const up = 1 - Math.abs(k - 0.5) * 1.1;
    return { a, k, long: r * (0.62 + 0.75 * up * rise) * (0.85 + R() * 0.3), way: k < 0.5 ? 1 : -1, up };
  }).sort((p, q) => q.up - p.up);
  for (const f of list) {
    const a = f.a * 0.62 + -Math.PI * 0.5 * 0.38 * (f.a < 0 ? 1 : 1);
    tongue(B, x + Math.cos(f.a) * r * 0.5, y + Math.sin(f.a) * r * 0.5, f.long, r * 0.3, a, f.way, {
      t,
      line,
    });
  }
}

// a jewel: a drop of light with bands of colour inside it. The horse carries three
export function jewel(B, x, y, r, colour = P.azurite, { line = 0.014, light = P.pale } = {}) {
  const shape = (k) =>
    spline(
      [
        [0, -1.32],
        [0.36, -0.86],
        [0.86, -0.28],
        [0.92, 0.36],
        [0.5, 0.86],
        [0, 0.98],
        [-0.5, 0.86],
        [-0.92, 0.36],
        [-0.86, -0.28],
        [-0.36, -0.86],
      ].map(([u, v]) => [x + u * r * k, y + v * r * k + r * (1 - k) * 0.35]),
      { closed: true, n: 5 },
    );
  const edge = shape(1);
  B.flat(edge, colour);
  B.flat(shape(0.74), mix(colour, light, 0.45));
  B.flat(shape(0.48), mix(colour, light, 0.85));
  B.dots([...edge, edge[0]], r * 0.5, P.indigo, 0.45, { side: 1 });
  B.gold(shape(0.74), line * 0.6, { closed: true });
  B.gold(shape(0.48), line * 0.45, { closed: true });
  B.disc(x - r * 0.3, y - r * 0.2, r * 0.13, P.chalk, { n: 9 });
  B.ink(edge, line, P.lac, { closed: true });
}

// the sun: a plate of gold inside a red ring
export function sun(B, x, y, r, { line = 0.02 } = {}) {
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU;
    const long = i % 2 ? 0.62 : 0.42;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      const w = i % 2 ? Math.sin(f * 9) * 0.03 * r : 0;
      pts.push([
        x + Math.cos(a) * r * (1.16 + long * f) - Math.sin(a) * w,
        y + Math.sin(a) * r * (1.16 + long * f) + Math.cos(a) * w,
      ]);
    }
    B.gold(pts, lift(line * 0.75, 0.05));
  }
  B.disc(x, y, r * 1.13, P.cinnabar, { n: 60 });
  B.dots(arc(x, y, r * 1.13, 0, TAU, 60), r * 0.16, P.lac, 0.7, { side: 1 });
  B.ink(arc(x, y, r * 1.13, 0, TAU, 60).slice(0, -1), line, P.lac, { closed: true });
  B.leaf(arc(x, y, r, 0, TAU, 60).slice(0, -1));
  B.ink(arc(x, y, r, 0, TAU, 60).slice(0, -1), line * 0.8, P.lac, { closed: true });
}

// a bow of five colours. from, to: angles
export function rainbow(B, x, y, r, wide, { from = -Math.PI, to = 0, line = 0.012 } = {}) {
  const band = [P.cinnabar, P.minium, P.orpiment, P.leaf, P.sky, P.azurite];
  const w = wide / band.length;
  band.forEach((c, i) => {
    const line2 = arc(x, y, r - w * (i + 0.5), from, to, 60);
    B.ink(line2, w * 0.56, c, { strong: 0.92 });
  });
  for (let i = 0; i <= band.length; i++)
    B.gold(arc(x, y, r - w * i, from, to, 60), line * (i % band.length ? 0.6 : 1.2));
}
