/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two as pieces of the collection: Botch the robot in old enamel, Fetch the dog who carries letters on his head. Feet at y = 0, looking along +z
import { Mason, M } from './mason.js';
import { lin } from './halls.js';
import { TAU, unit } from './clay.js';

const FLAT = 0.2, // how much a soft box shines
  GLASS = [0.012, 0.016, 0.03];
// what both are made of. lump: a ball (p = 2) that squares up as p grows
function maker() {
  const b = new Mason();
  const lump = (c, x, y, z, rx, ry, rz, { g = FLAT, p = 2, m = M.plain, seg = 26 } = {}) => {
    b.as(m, c, g);
    const rows = 16,
      id = [];
    for (let i = 0; i <= rows; i++) {
      const a = (i / rows) * Math.PI,
        l = [];
      for (let k = 0; k <= seg; k++) {
        const h = (k / seg) * TAU,
          d = [Math.sin(a) * Math.cos(h), -Math.cos(a), Math.sin(a) * Math.sin(h)],
          s = d.reduce((t, v) => t + Math.abs(v) ** p, 0) ** (-1 / p),
          q = d.map((v) => v * s),
          n = unit(q.map((v, j) => (Math.sign(v) * Math.abs(v) ** (p - 1)) / [rx, ry, rz][j]));
        l.push(b.p(x + q[0] * rx, y + q[1] * ry, z + q[2] * rz, ...n));
      }
      id.push(l);
    }
    for (let i = 0; i < rows; i++)
      for (let k = 0; k < seg; k++) b.quad(id[i][k], id[i + 1][k], id[i + 1][k + 1], id[i][k + 1]);
  };
  const bar = (c, pts, g = FLAT, m = M.plain) => b.as(m, c, g).tube(pts, { seg: 12 });
  return { b, lump, bar };
}
export function botch() {
  const { b, lump, bar } = maker(),
    coat = lin('#c8431b'),
    pale = lin('#ead9b4'),
    dark = lin('#2a2622'),
    brass = lin('#b98a3e'),
    glow = lin('#ffd9a0');
  for (const s of [-1, 1]) {
    bar(dark, [
      [s * 0.12, 0.34, 0, 0.05],
      [s * 0.13, 0.08, 0, 0.05],
    ]);
    lump(coat, s * 0.14, 0.055, 0.04, 0.105, 0.06, 0.15, { p: 3 });
    lump(brass, s * 0.36, 0.86, 0, 0.05, 0.1, 0.1, { p: 3.5, m: M.gilt, g: 0.8 });
  }
  lump(coat, 0, 0.45, 0, 0.23, 0.2, 0.17, { p: 3.4 });
  lump(pale, 0, 0.44, 0.1, 0.13, 0.12, 0.085, { p: 2.6 });
  // one arm up, one round a mug
  bar(dark, [
    [-0.22, 0.52, 0, 0.042],
    [-0.38, 0.56, 0.03, 0.04],
    [-0.43, 0.76, 0.05, 0.04],
  ]);
  lump(coat, -0.44, 0.81, 0.05, 0.07, 0.07, 0.07);
  bar(dark, [
    [0.22, 0.52, 0, 0.042],
    [0.36, 0.42, 0.08, 0.04],
    [0.33, 0.42, 0.22, 0.04],
  ]);
  lump(coat, 0.32, 0.42, 0.25, 0.065, 0.065, 0.065);
  b.as(M.plain, pale, 0.6).lathe(
    [
      [0.001, 0.36],
      [0.075, 0.36],
      [0.08, 0.38],
      [0.08, 0.54],
      [0.068, 0.54],
      [0.066, 0.5],
      [0.001, 0.5],
    ],
    { x: 0.24, z: 0.29, seg: 22 },
  );
  // the head: a set with a dark glass and an aerial that was bent once
  lump(coat, 0, 0.88, 0, 0.35, 0.25, 0.23, { p: 4.5, seg: 40 });
  lump(pale, 0, 0.88, 0.12, 0.29, 0.195, 0.125, { p: 5, seg: 40 });
  lump(GLASS, 0, 0.88, 0.14, 0.255, 0.16, 0.115, { p: 5, g: 1, seg: 40 });
  for (const s of [-1, 1]) lump(glow, s * 0.1, 0.89, 0.25, 0.03, 0.062, 0.014, { p: 3, m: M.lamp, g: 0 });
  bar(
    brass,
    [
      [0.05, 1.1, 0, 0.016],
      [0.07, 1.24, 0, 0.016],
      [0.18, 1.3, 0, 0.016],
    ],
    0.8,
    M.gilt,
  );
  lump(lin('#ff7a2a'), 0.21, 1.32, 0, 0.052, 0.052, 0.052, { p: 3.5, m: M.lamp, g: 0 });
  return b.done();
}
export function fetch() {
  const { b, lump, bar } = maker(),
    pale = lin('#efe3c6'),
    teal = lin('#1f6f78'),
    orange = lin('#d9602a'),
    dark = lin('#2a2622');
  lump(teal, 0, 0.19, -0.12, 0.19, 0.18, 0.2);
  lump(pale, 0, 0.32, 0.0, 0.155, 0.24, 0.15, { p: 2.3 });
  for (const s of [-1, 1]) {
    bar(pale, [
      [s * 0.085, 0.34, 0.09, 0.05],
      [s * 0.09, 0.05, 0.14, 0.046],
    ]);
    lump(teal, s * 0.09, 0.04, 0.17, 0.062, 0.042, 0.085, { p: 2.6 });
    lump(teal, s * 0.17, 0.04, 0.02, 0.06, 0.042, 0.11, { p: 2.6 });
    // soft ears, hung from the corners of the head
    lump(teal, s * 0.265, 0.59, 0.0, 0.045, 0.14, 0.09, { p: 2.8 });
  }
  bar(teal, [
    [0, 0.2, -0.28, 0.03],
    [0.06, 0.32, -0.36, 0.028],
    [0.1, 0.46, -0.34, 0.034],
  ]);
  bar(orange, [
    ...Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * TAU;
      return [Math.cos(a) * 0.145, 0.47, 0.03 + Math.sin(a) * 0.135, 0.026];
    }),
  ]);
  lump(lin('#b98a3e'), 0, 0.425, 0.185, 0.035, 0.035, 0.014, { m: M.gilt, g: 0.9 });
  lump(pale, 0, 0.64, 0.03, 0.235, 0.165, 0.185, { p: 4, seg: 40 });
  lump(GLASS, 0, 0.675, 0.12, 0.185, 0.095, 0.105, { p: 4.5, g: 1, seg: 36 });
  for (const s of [-1, 1])
    lump(lin('#a9f0dc'), s * 0.07, 0.68, 0.222, 0.022, 0.044, 0.012, { p: 3, m: M.lamp, g: 0 });
  lump(pale, 0, 0.555, 0.2, 0.09, 0.058, 0.08);
  lump(dark, 0, 0.585, 0.27, 0.034, 0.026, 0.024, { g: 1 });
  return b.done();
}
