/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cut stones. They are true solids, kept as lists of planes, so that light can be followed through them.
import { TAU } from '../tools.js';

/* cut stones: an outline, a flat table on top, a sloping crown, a narrow girdle and a point underneath */
function stone(edges, { crown = 0.62, table = 0.34, girdle = 0.07, keel = 0.78, pit = 0.66, turn = 0 } = {}) {
  // edges: [angle, distance]
  const P = [[0, 0, 1, table]];
  for (const [a, d] of edges) {
    const c = Math.cos(a),
      s = Math.sin(a);
    P.push([c, s, 0, d]);
    const u = Math.cos(crown),
      v = Math.sin(crown),
      e = (a0, d0, q, w, sgn) => [Math.cos(a0) * w, Math.sin(a0) * w, sgn * q, d0 * w + girdle * q];
    P.push(e(a, d, u, v, 1));
    P.push(e(a + turn, d * (turn ? 1.03 : 1), Math.cos(keel), Math.sin(keel), -1));
  }
  if (pit) P.push([0, 0, -1, pit]);
  return P;
}
const reg = (n, r = 0.92, o = 0) => Array.from({ length: n }, (_, i) => [(i / n) * TAU + o, r]);
const prism = () => {
  const P = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    P.push([0, Math.cos(a), Math.sin(a), 0.34]);
    for (const s of [-1, 1]) {
      const k = 0.62;
      P.push([s * Math.sin(k), Math.cos(a) * Math.cos(k), Math.sin(a) * Math.cos(k), Math.sin(k) * 0.98]);
    }
  }
  return P;
};
export const GEMS = [
  stone(reg(8), { turn: Math.PI / 8, crown: 0.6, keel: 0.75 }), // round
  stone(
    [
      [0, 0.92],
      [TAU / 4, 0.62],
      [TAU / 2, 0.92],
      [TAU * 0.75, 0.62],
      ...[1, 3, 5, 7].map((i) => [(i * TAU) / 8 + (i % 4 === 1 ? -0.12 : 0.12), 0.98]),
    ],
    { crown: 0.7, keel: 0.8, table: 0.3, pit: 0.46 },
  ), // long, with its corners cut
  stone([...reg(3, 0.56, TAU / 12), ...reg(3, 0.84, TAU / 12 + TAU / 6)], {
    crown: 0.58,
    keel: 0.74,
    table: 0.3,
  }), // three sided
  stone(reg(4, 0.72, TAU / 8), { crown: 0.56, keel: 0.8, table: 0.3, pit: 0.72, turn: 0 }), // square
  stone(reg(6, 0.86), { turn: 0, crown: 0.66, keel: 0.7, table: 0.3, pit: 0.5 }), // six sided
  stone(
    [
      [0.62, 0.64],
      [-0.62, 0.64],
      [Math.PI - 0.62, 0.64],
      [Math.PI + 0.62, 0.64],
      [TAU / 4, 0.52],
      [-TAU / 4, 0.52],
    ].map(([a, d]) => [a + TAU / 4, d]),
    { crown: 0.62, keel: 0.76, table: 0.28 },
  ), // a leaf
  prism(), // rough quartz
];
export const TINT = {
  ruby: [0.93, 0.02, 0.07],
  sapphire: [0.02, 0.1, 0.92],
  emerald: [0.01, 0.66, 0.2],
  amethyst: [0.52, 0.06, 0.86],
  topaz: [1, 0.55, 0.03],
  aqua: [0.05, 0.72, 0.9],
  rose: [1, 0.12, 0.46],
  clear: [0.93, 0.95, 1],
  lime: [0.55, 0.9, 0.05],
  orange: [1, 0.26, 0.02],
};
