/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, built as a small marble run. A funnel for a hat, two chutes where his stomach would be, and a spout at his side.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, pipe, ring, turn } from '../kit/geo.js';
import { Puppet, ROBOT_POSES } from '../kit/mascot.js';
import { brass, glow, ink, maple, orange, pale, timber, walnut } from './wood.js';

const both = (f) => [f(-1), f(1)].flat();
const cup = (r) =>
  turn(
    [
      [0, -r],
      [r * 0.6, -r * 0.86],
      [r, -r * 0.2],
      [r * 1.04, r * 0.1],
      [r * 0.9, r * 0.1],
      [r * 0.84, -r * 0.2],
      [0, -r * 0.8],
    ],
    22,
  );
const coil = (long, r = 0.045, turns = 5, wire = 0.014) =>
  pipe(
    Array.from({ length: turns * 10 + 1 }, (_, i) => {
      const k = i / (turns * 10),
        a = k * turns * TAU;
      return V(Math.cos(a) * r, k * long, Math.sin(a) * r);
    }),
    wire,
    6,
    turns * 14,
  );

const POSES = {
  ...ROBOT_POSES,
  // arms crossed over the hat, eyes shut
  brace: (t) => ({
    ...ROBOT_POSES.stand(t),
    body: [0.1, 0, Math.sin(t * 31) * 0.015],
    head: [0.3, 0, 0],
    armL: [-0.3, 0, -2.5],
    armR: [-0.3, 0, 2.5],
    foreL: [0, 0, 1.2],
    foreR: [0, 0, -1.2],
    lift: -0.08,
    eyes: 'shut',
  }),
  // both cups held up beside the hat, ready for a marble
  catch: (t) => ({
    ...ROBOT_POSES.stand(t),
    head: [-0.12, 0, Math.sin(t * 3) * 0.03],
    armL: [-0.4, 0, -2.15],
    armR: [-0.4, 0, 2.15],
    foreL: [0, 0, 0.25],
    foreR: [0, 0, -0.25],
    eyes: 'happy',
  }),
};

// The way through him, as [seconds, x, y] in the space of his body: round the funnel, down his neck, along two chutes, out at the side
export const THROUGH = [
  [0, 0.1, 2.02],
  [0.35, 0.1, 1.86],
  [0.55, 0.08, 1.12],
  [0.7, 0.12, 0.9],
  [1.15, -0.33, 0.74],
  [1.32, -0.34, 0.5],
  [1.95, 0.56, 0.3],
  [2.15, 0.98, 0.19],
  [2.3, 1.16, -0.2],
];
export const HAT = V(0.1, 0.86, 0); // the mouth of the funnel, in the space of his head

export function botch() {
  const p = new Puppet(POSES, { mat: timber(), seed: 3 });
  const plank = (w, h, d, r = 0.03) => box(w, h, d, r, 2);
  p.add(
    'body',
    null,
    [0, 0.36, 0],
    [
      pale(at(plank(1.0, 1.04, 0.07), 0, 0.56, -0.23)),
      orange(at(plank(1.16, 0.11, 0.6, 0.05), 0, 1.1, 0)),
      orange(at(plank(1.16, 0.11, 0.6, 0.05), 0, 0.02, 0)),
      orange(at(plank(0.1, 1.04, 0.56, 0.04), -0.52, 0.56, 0)),
      orange(at(plank(0.1, 0.62, 0.56, 0.04), 0.52, 0.77, 0)),
      // the two chutes, with a lip along the front so nothing falls out of him
      brass(at(plank(0.74, 0.035, 0.3, 0.01), 0.1, 0.62, 0.02, 0, 0, 0.33)),
      brass(at(plank(0.74, 0.07, 0.025, 0.01), 0.1, 0.64, 0.17, 0, 0, 0.33)),
      brass(at(plank(1.2, 0.035, 0.3, 0.01), 0.2, 0.18, 0.02, 0, 0, -0.22)),
      brass(at(plank(1.2, 0.07, 0.025, 0.01), 0.2, 0.2, 0.17, 0, 0, -0.22)),
      brass(at(can(0.17, 0.2, 0.1, 24), 0, 1.19, 0)),
      ...both((s) => brass(at(ball(0.11, 18, 12), s * 0.62, 0.92, 0))),
      ...both((s) => brass(at(can(0.035, 0.035, 0.03, 12), s * 0.47, 1.1, 0.3, Math.PI / 2))),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 1.22, 0],
    [
      orange(at(box(1.08, 0.74, 0.74, 0.17, 5), 0, 0.38, 0)),
      brass(at(box(0.86, 0.54, 0.07, 0.05, 3), 0, 0.38, 0.36)),
      ink(at(box(0.76, 0.44, 0.07, 0.04, 3), 0, 0.38, 0.38)),
      ...both((s) => brass(at(cup(0.19), s * 0.62, 0.38, 0, 0, 0, s * (Math.PI / 2)))),
      ...both((s) => maple(at(can(0.1, 0.1, 0.14, 20), s * 0.56, 0.38, 0, 0, 0, Math.PI / 2))),
      // the hat
      brass(
        at(
          turn(
            [
              [0.13, 0],
              [0.16, 0.1],
              [0.42, 0.36],
              [0.45, 0.37],
              [0.43, 0.4],
              [0.38, 0.37],
              [0.12, 0.12],
              [0.1, 0],
            ],
            40,
          ),
          0.1,
          0.72,
          0,
        ),
      ),
    ],
  );
  const eyes = (name, y, pieces) => p.add(name, 'head', [0, y, 0.425], pieces.map(glow), 'glow');
  const pill = (w, h, x, turned = 0) => at(box(w, h, 0.02, 0.01), x, 0, 0, 0, 0, turned);
  eyes(
    'open',
    0.4,
    both((s) => at(new T.CapsuleGeometry(0.055, 0.12, 5, 12), s * 0.18, 0, 0, 0, 0, 0, [1, 1, 0.3])),
  );
  eyes(
    'happy',
    0.4,
    both((s) => [-1, 1].map((k) => pill(0.14, 0.05, s * 0.18 + k * 0.045, k * -0.75))),
  );
  eyes(
    'shut',
    0.36,
    both((s) => pill(0.18, 0.042, s * 0.18)),
  );
  p.add(
    'antenna',
    'head',
    [-0.37, 0.74, -0.08],
    [
      brass(coil(0.3)),
      orange(at(box(0.17, 0.17, 0.17, 0.04, 3), 0, 0.37, 0)),
      glow(at(box(0.09, 0.09, 0.02, 0.01), 0, 0.37, 0.085)),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.66, 0.92, 0],
      [maple(at(can(0.062, 0.062, 0.3, 14), 0, -0.2, 0)), brass(at(ball(0.085, 16, 10), 0, -0.38, 0))],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.38, 0],
      [maple(at(can(0.055, 0.055, 0.24, 14), 0, -0.18, 0)), brass(at(cup(0.15), 0, -0.42, 0, Math.PI))],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.28, 0, 0],
      [
        brass(at(can(0.055, 0.055, 0.2, 14), 0, -0.1, 0)),
        walnut(
          at(
            turn(
              [
                [0, -0.36],
                [0.23, -0.36],
                [0.235, -0.31],
                [0.17, -0.2],
                [0.07, -0.15],
                [0, -0.15],
              ],
              26,
            ),
            0,
            0,
            0.03,
            0,
            0,
            0,
            [1, 1, 1.25],
          ),
        ),
        brass(at(ring(0.225, 0.018, 28, 8), 0, -0.3, 0.03, Math.PI / 2, 0, 0, [1, 1.0, 1])),
      ],
    );
  }
  return p.tick(0);
}
