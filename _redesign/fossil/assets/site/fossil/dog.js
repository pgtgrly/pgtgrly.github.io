/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch: a dog of bones, found in the wrong layer, with verdigris ears and a string of carnelian round his neck.
// On a dig full of bones he is the happiest dog there is.
import * as T from '../kit/three.min.js';
import { V, at, ball, blob, box, can, paint, pipe } from '../kit/geo.js';
import { TAU, fbm, smax, smin } from '../kit/shape.js';
import { FETCH_POSES, Puppet } from '../kit/mascot.js';
import { K, long, rib, vertebra } from './bones.js';
import { eyes } from './botch.js';
import { fine } from './state.js';

const BONE = '#f6ead0';
const TEAL = '#13857b';
const DEEP = '#0b5f5b';
const BEAD = '#ff6a1c';
const SLATE = '#0b1013';
const PI = Math.PI;

const both = (f) => [-1, 1].flatMap(f);
const bone = (g, c = BONE) => paint(g, c, K.bone, 0.22);
const copper = (g, c = TEAL) => paint(g, c, K.enamel, 0.35);
const brick = (x, y, z, a, b, c, r) => {
  const [p, q, s] = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r];
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};

const POSES = {
  ...FETCH_POSES,
  // both paws, as fast as they go
  dig: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [0.36, 0, Math.sin(t * 13) * 0.05],
    head: [0.35 + Math.sin(t * 26) * 0.05, 0, 0],
    legFL: [-1.0 + Math.sin(t * 26) * 0.75, 0, 0],
    legFR: [-1.0 - Math.sin(t * 26) * 0.75, 0, 0],
    legBL: [-0.36, 0, 0],
    legBR: [-0.36, 0, 0],
    tail: [0.2, 0, Math.sin(t * 17) * 0.8],
    lift: -0.05,
    eyes: 'happy',
  }),
  hide: (t) => ({ ...FETCH_POSES.sleep(t), head: [0.35, 0, 0], eyes: 'shut' }),
  scold: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [-0.16, 0, 0],
    head: [-0.3 + Math.sin(t * 22) * 0.12, 0, 0],
    tail: [0, 0, Math.sin(t * 16) * 0.7],
  }),
};

const skull = () =>
  blob(
    (x, y, z) => {
      const X = Math.abs(x);
      let d = brick(x, y - 0.27, z, 0.33, 0.29, 0.27, 0.2);
      d = smin(d, brick(x, y - 0.1, z - 0.36, 0.19, 0.12, 0.23, 0.1), 0.09);
      d = smin(d, Math.hypot(X - 0.27, y - 0.16, z - 0.17) - 0.08, 0.08);
      d += (fbm(x * 4, y * 4, z * 4, 3) - 0.1) * 0.02;
      return smax(d, -brick(x, y - 0.32, z - 0.31, 0.25, 0.165, 0.09, 0.08), 0.02);
    },
    [-0.42, -0.1, -0.36],
    [0.42, 0.64, 0.66],
    fine(0.027),
  );
const hips = () =>
  blob(
    (x, y, z) => {
      const X = Math.abs(x);
      let d = Math.hypot((X - 0.15) / 0.5, y / 1.1, z / 1.15) * 0.5 - 0.09;
      d = smin(d, Math.hypot(x * 0.6, y - 0.04, z) - 0.09, 0.08);
      return smax(d, -(Math.hypot(X - 0.2, y + 0.12, z + 0.02) - 0.07), 0.04);
    },
    [-0.4, -0.32, -0.34],
    [0.4, 0.32, 0.34],
    fine(0.028),
  );

export function makeFetch(mat) {
  const p = new Puppet(POSES, { mat, seed: 5 });
  const back = (z) => 0.17 + 0.05 * Math.sin((z + 0.5) * PI);
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      ...Array.from({ length: 9 }, (_, i) => {
        const z = -0.46 + i * 0.106;
        return bone(at(vertebra(fine(0.078)), 0, back(z), z, -PI / 2, 0, 0, 0.135));
      }),
      ...Array.from({ length: 6 }, (_, i) => {
        const z = 0.38 - i * 0.098;
        const w = 0.27 - 0.012 * (i - 1.5) ** 2;
        const y = back(z);
        return both((s) => [
          bone(
            rib(
              [
                [s * 0.05, y, z],
                [s * w * 0.8, y - 0.03, z - 0.02],
                [s * w * 1.05, y - 0.2, z - 0.02],
                [s * w * 0.8, y - 0.38, z + 0.02],
                [s * 0.05, y - 0.46 + i * 0.03, z + 0.05],
              ],
              0.036,
              16,
              6,
            ),
          ),
        ]);
      }).flat(),
      bone(at(box(0.1, 0.05, 0.56, 0.024, 3), 0, -0.24, 0.2, -0.12)),
      bone(at(hips(), 0, 0.08, -0.36)),
      // shoulder blades and hip plates, gone green like old copper
      ...both((s) => [
        copper(at(ball(0.18, 18, 12), s * 0.25, 0.1, 0.3, 0.3, 0, 0, [0.22, 1.25, 0.72])),
        copper(at(box(0.05, 0.25, 0.085, 0.02), s * 0.3, 0.06, -0.36)),
        copper(at(box(0.05, 0.085, 0.25, 0.02), s * 0.3, 0.06, -0.36)),
      ]),
      bone(at(vertebra(fine(0.078)), 0, 0.26, 0.5, -0.6, 0, 0, 0.13)),
      ...Array.from({ length: 13 }, (_, i) => {
        const a = (i / 13) * TAU;
        return paint(
          at(ball(0.062, 10, 8), Math.cos(a) * 0.2, 0.2 + Math.sin(a) * 0.12, 0.53 - Math.sin(a) * 0.14),
          i % 4 ? BEAD : '#ffd9a0',
          K.plain,
          0.8,
        );
      }),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      bone(skull()),
      paint(at(box(0.5, 0.33, 0.05, 0.02, 3), 0, 0.32, 0.235), SLATE, K.plain, 0.95),
      paint(at(ball(0.075, 14, 10), 0, 0.17, 0.585, 0, 0, 0, [1.15, 0.8, 0.7]), '#1a1512', K.plain, 0.7),
      // a jaw, and the teeth for a good bone
      bone(at(box(0.3, 0.05, 0.36, 0.024, 3), 0, -0.07, 0.38, 0.05)),
      ...both((s) =>
        [0, 1, 2, 3].map((i) =>
          paint(
            at(
              new T.ConeGeometry(0.022, i ? 0.06 : 0.1, 6),
              s * (0.165 - (i ? 0 : 0.03)),
              -0.01,
              0.56 - i * 0.08,
              PI,
            ),
            '#fffaf0',
            K.plain,
            0.6,
          ),
        ),
      ),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.115, 0.08, 0.175)))
    p.add(name, 'head', [0, 0.325, 0.272], pieces, 'glow');
  p.add(
    'ear',
    'head',
    [0, 0.48, -0.03],
    both((s) => [
      copper(at(ball(0.2, 18, 12), s * 0.37, -0.15, 0, 0, 0, s * 0.22, [0.26, 1.15, 0.72])),
      copper(at(ball(0.1, 14, 10), s * 0.28, 0.03, 0, 0, 0, s * -0.6, [1, 0.6, 1]), DEEP),
    ]),
  );
  p.add(
    'antenna',
    'head',
    [0.12, 0.54, -0.04],
    [
      bone(at(can(0.022, 0.028, 0.18, 9), 0, 0.08, 0)),
      paint(at(box(0.14, 0.14, 0.14, 0.035, 3), 0, 0.21, 0, 0, 0.4, 0), BEAD, K.amber, 0.95, 0.3),
    ],
  );
  const wire = [V(0, 0, 0), V(0, 0.16, -0.15), V(0.02, 0.26, -0.07), V(0, 0.54, -0.18)];
  const bend = new T.CatmullRomCurve3(wire);
  p.add(
    'tail',
    'body',
    [0, 0.17, -0.5],
    [
      ...Array.from({ length: 9 }, (_, i) => {
        const o = bend.getPointAt(0.04 + i * 0.105);
        return bone(at(ball(0.052 - i * 0.0022, 9, 7), o.x, o.y, o.z, i, i, 0, [1.15, 0.8, 1.05]));
      }),
      copper(pipe(wire, 0.02, 6, 20), DEEP),
      paint(at(ball(0.07, 12, 10), 0, 0.57, -0.185), '#fff8e6', K.plain, 0.4),
    ],
  );
  for (const [name, x, z] of [
    ['legFL', -0.19, 0.34],
    ['legFR', 0.19, 0.34],
    ['legBL', -0.2, -0.34],
    ['legBR', 0.2, -0.34],
  ])
    p.add(
      name,
      'body',
      [x, -0.08, z],
      [
        bone(at(long(0.24, 0.062, 20 + z * 9 + x * 5, fine(0.022)), 0, 0, 0, 0.12, 0, PI)),
        bone(at(long(0.2, 0.05, 31 + z * 9 + x * 5, fine(0.02)), 0, -0.23, 0.0, -0.1, 0, PI)),
        ...[-1, 0, 1].map((i) =>
          bone(
            at(ball(0.062, 12, 9), i * 0.06, -0.485, 0.06 - Math.abs(i) * 0.02, 0, 0, 0, [0.85, 0.8, 1.7]),
          ),
        ),
      ],
    );
  return p;
}
