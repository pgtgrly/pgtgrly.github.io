/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, built as a pull-along dog on four wheels, with a spring for a tail. His string came off long ago.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, join, mesh, pipe, ring, turn } from '../kit/geo.js';
import { FETCH_POSES, Puppet } from '../kit/mascot.js';
import { brass, glow, ink, maple, orange, pale, red, teal, timber, walnut } from './wood.js';

export const WHEEL = 0.19; // how big his wheels are
const both = (f) => [f(-1), f(1)].flat();

const POSES = {
  ...FETCH_POSES,
  // on his wheels the legs stay still, and the rest of him rattles
  roll: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [Math.sin(t * 23) * 0.018, 0, 0],
    head: [-0.05 + Math.sin(t * 19) * 0.03, 0, 0],
    ear: [-0.5 + Math.sin(t * 17) * 0.12],
    tail: [-0.35 + Math.sin(t * 13) * 0.16, 0, Math.sin(t * 11) * 0.3],
    lift: Math.abs(Math.sin(t * 21)) * 0.012,
  }),
  carry: (t) => ({ ...POSES.roll(t), jaw: [0.34], head: [-0.14, 0, 0], eyes: 'happy' }),
  // head down, then up: that is how the marble gets into the hat
  dip: (t) => ({ ...FETCH_POSES.stand(t), jaw: [0.4], head: [0.42, 0, 0], body: [0.12, 0, 0] }),
  fling: (t) => ({
    ...FETCH_POSES.stand(t),
    jaw: [0.6],
    head: [-0.85, 0, 0],
    body: [-0.2, 0, 0],
    tail: [0, 0, Math.sin(t * 16) * 0.7],
    eyes: 'happy',
  }),
  wag: (t) => ({
    ...FETCH_POSES.stand(t),
    tail: [0, 0, Math.sin(t * 13) * 0.75],
    head: [-0.1, 0, Math.sin(t * 2.1) * 0.12],
    lift: Math.abs(Math.sin(t * 6.5)) * 0.03,
    eyes: 'happy',
  }),
  cower: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [0.1, 0, Math.sin(t * 33) * 0.015],
    head: [0.55, 0, 0],
    ear: [0.35],
    tail: [1.1, 0, 0],
    lift: -0.05,
    eyes: 'shut',
  }),
};

const barrel = () =>
  at(
    turn(
      [
        [0, -0.6],
        [0.2, -0.59],
        [0.28, -0.52],
        [0.3, -0.36],
        [0.25, -0.24],
        [0.25, 0.2],
        [0.31, 0.32],
        [0.31, 0.5],
        [0.22, 0.6],
        [0, 0.61],
      ],
      36,
    ),
    0,
    0,
    0,
    Math.PI / 2,
  );
function wheel() {
  const x = Math.PI / 2,
    spot = (i) => {
      const a = (i / 5) * TAU;
      return both((s) =>
        pale(at(can(0.03, 0.03, 0.02, 10), s * 0.052, Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0, 0, x)),
      );
    };
  return join([
    teal(at(can(WHEEL, WHEEL, 0.1, 30), 0, 0, 0, 0, 0, x)),
    walnut(at(ring(WHEEL - 0.004, 0.02, 34, 8), 0, 0, 0, 0, x)),
    brass(at(can(0.05, 0.05, 0.14, 16), 0, 0, 0, 0, 0, x)),
    ...[0, 1, 2, 3, 4].flatMap(spot),
  ]);
}

export function fetch() {
  const p = new Puppet(POSES, { mat: timber(), seed: 5 });
  p.add(
    'body',
    null,
    [0, 0.72, 0],
    [
      maple(barrel()),
      teal(at(can(0.262, 0.262, 0.3, 36), 0, 0, -0.02, Math.PI / 2)),
      ...[-0.18, 0.14].map((z) => orange(at(can(0.27, 0.27, 0.05, 36), 0, 0, z, Math.PI / 2))),
      walnut(at(can(0.13, 0.16, 0.36, 22), 0, 0.27, 0.42, 0.5)),
      red(at(ring(0.165, 0.045, 30, 10), 0, 0.3, 0.44, Math.PI / 2 + 0.5)),
      brass(at(ball(0.055, 14, 10), 0, 0.17, 0.62)),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.4, 0.5],
    [
      maple(at(box(0.6, 0.56, 0.54, 0.17, 5), 0, 0.27, 0.04)),
      teal(at(box(0.5, 0.12, 0.44, 0.055, 3), 0, 0.53, 0.02)),
      brass(at(box(0.5, 0.3, 0.06, 0.04, 3), 0, 0.34, 0.295)),
      ink(at(box(0.44, 0.24, 0.06, 0.035, 3), 0, 0.34, 0.31)),
      pale(at(box(0.36, 0.17, 0.38, 0.075, 4), 0, 0.13, 0.43)),
      ink(at(ball(0.07, 16, 12), 0, 0.2, 0.62)),
    ],
  );
  p.add('jaw', 'head', [0, 0.05, 0.24], [pale(at(box(0.31, 0.06, 0.36, 0.025, 2), 0, -0.02, 0.17))]);
  const eyes = (name, y, pieces) => p.add(name, 'head', [0, y, 0.35], pieces.map(glow), 'glow');
  const pill = (w, h, x, turned = 0) => at(box(w, h, 0.02, 0.01), x, 0, 0, 0, 0, turned);
  eyes(
    'open',
    0.35,
    both((s) => at(new T.CapsuleGeometry(0.034, 0.075, 5, 12), s * 0.11, 0, 0, 0, 0, 0, [1, 1, 0.3])),
  );
  eyes(
    'happy',
    0.36,
    both((s) => [-1, 1].map((k) => pill(0.088, 0.034, s * 0.11 + k * 0.029, k * -0.75))),
  );
  eyes(
    'shut',
    0.33,
    both((s) => pill(0.11, 0.03, s * 0.11)),
  );
  p.add(
    'ear',
    'head',
    [0, 0.47, -0.04],
    [
      ...both((s) => teal(at(box(0.075, 0.44, 0.25, 0.035, 3), s * 0.345, -0.17, 0, 0, 0, s * 0.13))),
      ...both((s) => brass(at(ball(0.035, 12, 8), s * 0.37, 0.0, 0.0))),
    ],
  );
  p.add(
    'antenna',
    'head',
    [0.13, 0.57, -0.06],
    [brass(at(can(0.016, 0.016, 0.2, 8), 0, 0.1, 0)), red(at(ball(0.065, 16, 12), 0, 0.24, 0))],
  );
  const spring = Array.from({ length: 56 }, (_, i) => {
    const k = i / 55,
      a = k * 6 * TAU,
      r = 0.075 - k * 0.025;
    return V(Math.cos(a) * r, k * 0.5 + Math.sin(a) * r * 0.45, -0.06 - k * 0.3 + Math.sin(a) * r * 0.8);
  });
  p.add(
    'tail',
    'body',
    [0, 0.14, -0.54],
    [brass(pipe(spring, 0.017, 6, 110)), teal(at(ball(0.085, 18, 12), 0, 0.56, -0.38))],
  );
  p.wheels = [];
  for (const [end, z] of [
    ['F', 0.42],
    ['B', -0.42],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ]) {
      const leg = p.add(
        'leg' + end + side,
        'body',
        [s * 0.2, -0.16, z],
        [walnut(at(can(0.06, 0.05, 0.4, 14), 0, -0.18, 0)), brass(at(ball(0.07, 14, 10), 0, 0, 0))],
      );
      const round = mesh(wheel(), p.mat);
      round.position.set(s * 0.1, WHEEL - 0.72 + 0.16, 0);
      leg.add(round);
      p.wheels.push(round);
    }
  // what he has in his mouth
  p.mouth = new T.Object3D();
  p.mouth.position.set(0, 0.05, 0.6);
  p.joints.head.add(p.mouth);
  return p.tick(0);
}
