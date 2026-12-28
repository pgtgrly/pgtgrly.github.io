/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tiny mechanisms on the shop counter. Each is built once in the
// modelling worker. Only their articulated parts move between exposures.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { G, put, clay, roll } from './model.js';

const cream = clay('#fbe8bb', { tone2: '#efc788', gloss: 0.38 }),
  red = clay('#d33825', { tone2: '#eb7a2b', gloss: 0.55 }),
  navy = clay('#142c49', { tone2: '#535585' }),
  gold = clay('#ffc044', { tone2: '#d45710', gloss: 0.7 }),
  water = clay('#2095bd', { tone2: '#68edd1', gloss: 0.88 }),
  jade = clay('#0c756b', { tone2: '#60ba8a' }),
  lilac = clay('#925892', { tone2: '#582872' }),
  coin = clay('#79767a', { tone2: '#40283a', gloss: 0.88 });
const live = { live: true };
const tube = (g, points, r, coat) =>
  put(g, roll(points, r, { bumps: 0.065, steps: 23, sides: 10 }), coat, 0, 0, 0, 0, 0, 0, live);
const hoop = (g, x, y, z, r, t, coat, lean = 0) =>
  put(g, new T.TorusGeometry(r, t, 8, 40), coat, x, y, z, lean, 0, 0, live);
const piece = (g, x, y, z, w, h, d, r, coat, tilt = 0) =>
  put(g, box(w, h, d, r, 3), coat, x, y, z, 0, 0, tilt, live);
function ball(g, x, y, z, r, coat, aspect = 1) {
  const o = put(g, new T.SphereGeometry(r, 18, 12), coat, x, y, z, 0, 0, 0, live);
  o.scale.y = aspect;
  return o;
}
function magnet(g) {
  const pivot = G(g, 0, 0.39, 0, 0, 0, -0.15, 'poles');
  tube(
    pivot,
    [
      [-0.28, -0.05, 0],
      [-0.25, 0.12, 0],
      [-0.16, 0.25, 0],
      [0, 0.29, 0],
      [0.16, 0.25, 0],
      [0.25, 0.12, 0],
      [0.28, -0.05, 0],
    ],
    0.128,
    red,
  );
  for (const sign of [-1, 1]) {
    piece(pivot, sign * 0.28, -0.095, 0, 0.25, 0.245, 0.24, 0.055, sign === 1 ? navy : red);
    piece(pivot, sign * 0.28, -0.238, 0, 0.25, 0.108, 0.25, 0.027, cream);
    ball(pivot, sign * 0.28, -0.082, 0.119, 0.028, gold, 0.88);
    for (let i = 0; i < 3; i++) {
      const q = G(
        g,
        sign * (0.67 + i * 0.205),
        0.09,
        0.08,
        0,
        0,
        sign * i * 0.27,
        'nut' + (i + (sign > 0 ? 3 : 0)),
      );
      hoop(q, 0, 0, 0, 0.066, 0.034, i === 1 ? coin : gold);
      ball(q, 0.041, 0.056, 0.026, 0.017, cream);
    }
  }
}
function orbit(g) {
  const pivot = G(g, 0, 0.423, 0, 0, 0, 0, 'planet');
  ball(pivot, 0, 0, 0, 0.329, lilac, 0.91);
  hoop(pivot, 0, 0, 0, 0.35, 0.032, red, 1.4);
  for (const [x, y, r] of [
    [-0.16, 0.11, 0.066],
    [0.06, -0.145, 0.085],
    [0.194, -0.12, 0.036],
  ]) {
    const z = Math.sqrt(0.32 ** 2 - x * x - y * y);
    ball(pivot, x, y, z, r, gold, 0.68);
  }
  const wheel = G(g, 0, 0.414, 0, 1.22, 0, 0, 'system');
  hoop(wheel, 0, 0, 0, 0.786, 0.023, cream);
  hoop(wheel, 0, 0, 0, 0.68, 0.012, gold);
  ball(wheel, -0.786, 0, 0, 0.129, water);
  ball(wheel, 0.786, 0, 0, 0.174, gold, 0.96);
  hoop(wheel, 0.786, 0, 0, 0.196, 0.021, red, 0.5);
  ball(wheel, -0.58, 0.521, 0, 0.073, red);
  const near = G(g, 0, 0.425, 0, 0, 0, 0, 'moon');
  ball(near, -1.065, 0.032, 0.018, 0.125, jade);
  ball(near, 1.06, -0.07, 0.015, 0.09, cream);
}
function pitcher(g) {
  const jug = G(g, -0.725, 0.445, 0, 0, 0, -0.12, 'jug');
  ball(jug, 0, 0, 0, 0.307, jade, 1.03);
  tube(
    jug,
    [
      [-0.19, 0.14, 0],
      [-0.39, 0.202, 0],
      [-0.474, 0.099, 0],
      [-0.428, -0.09, 0],
      [-0.245, -0.182, 0],
    ],
    0.06,
    jade,
  );
  tube(
    jug,
    [
      [0.21, -0.061, 0],
      [0.331, 0.006, 0],
      [0.39, 0.142, 0],
      [0.54, 0.202, 0],
    ],
    (t) => 0.128 - 0.058 * t,
    jade,
  );
  ball(jug, 0, 0.257, 0, 0.252, cream, 0.31);
  ball(jug, 0, 0.361, 0, 0.079, red, 0.9);
  for (const sign of [-1, 1]) hoop(jug, 0, sign * 0.101, 0, 0.295, 0.02, gold, Math.PI / 2);
  for (const x of [-0.175, 0, 0.175]) ball(jug, x, 0, x ? 0.25 : 0.3, 0.038, cream);
  // A little cup with its own saucer and a rolled lip.
  ball(g, 0.57, 0.06, 0, 0.582, red, 0.103);
  ball(g, 0.57, 0.156, 0, 0.374, cream, 0.52);
  hoop(g, 0.57, 0.263, 0, 0.334, 0.039, red, Math.PI / 2);
  ball(g, 0.57, 0.256, 0, 0.32, water, 0.165);
  hoop(g, 0.94, 0.193, 0, 0.098, 0.04, cream);
  for (let i = 0; i < 7; i++) {
    const drop = G(g, 0, 0, 0, 0, 0, 0, 'drop' + i);
    const r = 0.044 + 0.022 * (i % 3);
    ball(drop, 0, 0, 0, r, water, 1.33);
    ball(drop, -r * 0.25, r * 0.2, r * 0.92, r * 0.31, cream);
  }
}
export function toys(turn, y, stacked, motions) {
  const made = new Set();
  for (const motion of motions) {
    if (!motion || made.has(motion)) continue;
    made.add(motion);
    const g = G(turn, stacked ? -0.1 : 0, y + 0.108, 1.27, 0, 0, 0, 'toy-' + motion);
    // Two pressed ovals make the velvet tray and its gold piping.
    const pad = put(g, new T.CylinderGeometry(1.25, 1.21, 0.081, 44), gold, 0, -0.049, 0, 0, 0, 0, live);
    pad.scale.z = 0.386;
    const inset = put(g, new T.CylinderGeometry(1.195, 1.21, 0.027, 44), navy, 0, -0.011, 0, 0, 0, 0, live);
    inset.scale.z = 0.367;
    if (stacked) g.scale.setScalar(0.92);
    (motion === 'attract' ? magnet : motion === 'orbit' ? orbit : pitcher)(g);
  }
}
