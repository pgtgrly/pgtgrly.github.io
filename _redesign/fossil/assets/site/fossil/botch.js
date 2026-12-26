/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, put together from what was lying about: fired clay for the head, an ammonite for a tummy, scallops for ears, bones for
// arms and two trilobites for shoes. Every piece can come off, and does.
import * as T from '../kit/three.min.js';
import { V, at, ball, blob, box, can, paint, pipe, ring } from '../kit/geo.js';
import { fbm, smax, smin } from '../kit/shape.js';
import { Puppet, ROBOT_POSES } from '../kit/mascot.js';
import { K, ammonite, lampshell, long, trilobite, vertebra } from './bones.js';
import { fine } from './state.js';

const CLAY = '#e2662a';
const DEEP = '#a8431a';
const BONE = '#efe2c4';
const SLATE = '#0b1013';
const EYES = '#dff7ea';
const AMBER = '#ff8a1c';
const PI = Math.PI;

const both = (f) => [-1, 1].flatMap(f);
const brick = (x, y, z, a, b, c, r) => {
  const [p, q, s] = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r];
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
const lit = (g, c = EYES, k = 0.75) => paint(g, c, K.plain, 0.5, k);

export const eyes = (gap, w, h) => ({
  open: both((s) => lit(at(box(w, h, 0.03, 0.012), s * gap, 0, 0))),
  happy: both((s) =>
    [-1, 1].map((k) =>
      lit(at(box(w * 1.3, w * 0.42, 0.03, 0.01), s * gap + k * w * 0.4, 0, 0, 0, 0, k * -0.75)),
    ),
  ),
  shut: both((s) => lit(at(box(w * 1.7, w * 0.36, 0.03, 0.01), s * gap, 0, 0))),
});

/* ---- what he does ---- */
const hit = (t) => {
  // two careful taps, a look, and two more
  const k = (t * 1.5) % 4;
  return k < 2 ? Math.max(0, Math.sin(k * TAPS)) : 0;
};
const TAPS = PI * 1.0;
const POSES = {
  ...ROBOT_POSES,
  tap: (t) => ({
    ...ROBOT_POSES.stand(t),
    body: [0.1, 0, 0.06],
    armL: [-0.45, 0, -0.35],
    foreL: [-0.8, 0, 0.3],
    armR: [-1.0 - hit(t) * 0.75, 0, -0.5],
    foreR: [-0.55 - hit(t) * 0.7, 0, -0.35],
    head: [0.12, 0, (t * 1.5) % 4 > 2.4 ? 0.12 : 0],
  }),
  brace: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-0.5, 0, -2.5],
    armR: [-0.5, 0, 2.5],
    foreL: [0, 0, 1.2],
    foreR: [0, 0, -1.2],
    head: [0.15, 0, Math.sin(t * 40) * 0.03],
    lift: -0.07,
    eyes: 'shut',
  }),
};
export const tapped = (t) => hit(t);

function headOf() {
  const f = (x, y, z) => {
    let d = brick(x, y - 0.47, z, 0.63, 0.48, 0.44, 0.27);
    d += (fbm(x * 3.1, y * 3.1, z * 3.1, 3) - 0.1) * 0.03;
    d = smax(d, -brick(x, y - 0.47, z - 0.5, 0.46, 0.33, 0.13, 0.12), 0.03);
    // he has been dropped before
    d = smax(d, -(Math.hypot(x - 0.52, y - 1.02, z - 0.34) - 0.19), 0.02);
    d = smax(d, -(Math.hypot(x + 0.66, y - 0.12, z - 0.4) - 0.13), 0.02);
    return d;
  };
  return blob(f, [-0.72, -0.1, -0.54], [0.72, 1.04, 0.54], fine(0.034));
}
const trunk = () =>
  blob(
    (x, y, z) => {
      let d = brick(x, y - 0.3, z, 0.36, 0.33, 0.29, 0.22);
      d = smin(d, Math.hypot(x, (y - 0.6) * 1.6, z) - 0.16, 0.1);
      return d + (fbm(x * 4, y * 4, z * 4, 3) - 0.1) * 0.03;
    },
    [-0.44, -0.1, -0.38],
    [0.44, 0.76, 0.38],
    fine(0.034),
  );
const boneOf = (len, r, seed) => at(long(len, r, seed, fine(r / 3.2)), 0, 0, 0, 0, 0, PI);

export function makeBotch(mat) {
  const p = new Puppet(POSES, { mat, seed: 3 });
  p.add('body', null, [0, 0.42, 0]);
  p.add(
    'trunk',
    'body',
    [0, 0, 0],
    [
      paint(trunk(), CLAY, K.bone, 0.18),
      paint(
        at(ammonite(0.27, { turns: 2.7, ribs: 26, sides: 10 }), 0.01, 0.29, 0.25),
        '#f0dfba',
        K.shell,
        0.5,
      ),
      ...both((s) => paint(at(ball(0.12, 14, 10), s * 0.36, 0.47, 0), DEEP, K.bone, 0.15)),
    ],
  );
  p.add('head', 'body', [0, 0.7, 0]);
  p.add(
    'skull',
    'head',
    [0, 0, 0],
    [
      paint(headOf(), CLAY, K.bone, 0.2),
      paint(at(box(0.9, 0.64, 0.08, 0.035, 3), 0, 0.47, 0.375), SLATE, K.plain, 0.95),
      // where somebody glued him, with plaster
      ...[
        [V(0.5, 0.86, 0.4), V(0.36, 0.83, 0.455), V(0.3, 0.93, 0.36), V(0.12, 0.95, 0.24)],
        [V(-0.62, 0.3, 0.2), V(-0.56, 0.36, 0.37), V(-0.5, 0.3, 0.42), V(-0.5, 0.12, 0.38)],
      ].map((l) => paint(pipe(l, 0.017, 5, 12), '#f4ecda', K.plain, 0.1)),
      // two scallops, listening
      ...both((s) =>
        paint(
          at(lampshell(0.56), s * 0.77, 0.45, -0.02, 0, s * 0.42, s * -PI * 0.5),
          '#eec08c',
          K.shell,
          0.45,
        ),
      ),
      ...both((s) => paint(at(ball(0.1, 14, 10), s * 0.63, 0.45, 0.02), DEEP, K.bone, 0.15)),
      paint(at(vertebra(fine(0.078)), 0, -0.02, 0, 0, 0, 0, 0.17), BONE, K.bone, 0.2),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.18, 0.12, 0.29)))
    p.add(name, 'skull', [0, 0.48, 0.432], pieces, 'glow');
  // a bent feather of bone, and a lump of amber that keeps a little sun
  p.add(
    'antenna',
    'skull',
    [-0.26, 0.92, -0.02],
    [
      paint(
        pipe([V(0, 0, 0), V(0.03, 0.2, 0), V(-0.1, 0.32, 0), V(-0.09, 0.5, 0)], 0.034, 7, 18),
        BONE,
        K.bone,
        0.2,
      ),
      paint(at(box(0.2, 0.2, 0.2, 0.05, 3), -0.09, 0.58, 0, 0.1, 0.3, 0.14), AMBER, K.amber, 0.95, 0.35),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add('arm' + side, 'body', [s * 0.42, 0.47, 0], [paint(boneOf(0.28, 0.075, 3 + s), BONE, K.bone, 0.2)]);
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.28, 0],
      [
        paint(boneOf(0.2, 0.066, 7 + s), BONE, K.bone, 0.2),
        paint(at(ball(0.13, 18, 12), 0, -0.28, 0.01), CLAY, K.bone, 0.18),
        paint(at(ball(0.058, 10, 8), -s * 0.1, -0.26, 0.07), CLAY, K.bone, 0.18),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.2, 0.03, 0],
      [
        paint(boneOf(0.24, 0.08, 11 + s), BONE, K.bone, 0.2),
        paint(at(ball(0.17, 16, 12), 0, -0.31, 0.02, 0, 0, 0, [1, 0.7, 1.25]), DEEP, K.bone, 0.15),
        paint(at(trilobite(0.34), 0, -0.27, 0.1, -0.85, 0, PI + s * 0.12), CLAY, K.shell, 0.4),
      ],
    );
  }
  p.add(
    'tool',
    'foreR',
    [0, -0.3, 0.05],
    [
      paint(at(can(0.036, 0.045, 0.62, 12), 0, 0, 0.16, PI / 2), '#8a5a2e', K.wood, 0.4),
      paint(at(box(0.1, 0.34, 0.11, 0.025, 2), 0, -0.03, 0.44), '#aab0b3', K.steel, 0.75),
      paint(at(new T.ConeGeometry(0.06, 0.18, 8), 0, 0.2, 0.44), '#aab0b3', K.steel, 0.75),
    ],
  );
  // coffee, in the tin mug every dig has
  p.add(
    'mug',
    'foreR',
    [0, -0.3, 0.14],
    [
      paint(at(can(0.15, 0.14, 0.24, 26), 0, 0.03, 0), '#eef0e6', K.enamel, 0.55),
      paint(at(ring(0.15, 0.014, 30, 8), 0, 0.15, 0, PI / 2), '#24519a', K.plain, 0.5),
      paint(at(can(0.13, 0.13, 0.01, 24), 0, 0.142, 0), '#2a1509', K.plain, 0.8),
      paint(at(ring(0.075, 0.02, 18, 8), 0.19, 0.03, 0), '#eef0e6', K.enamel, 0.55),
    ],
  );
  return p;
}
