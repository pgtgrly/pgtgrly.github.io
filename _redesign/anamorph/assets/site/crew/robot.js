/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot, put together from things that hang in the hall: a suitcase with a black tray for a face, a kettle with a clock on it that is right, boots, and a mug of coffee.
import { Puppet, ROBOT_POSES } from '../kit/mascot.js';
import { V, at, ball, box, can, pipe, turn } from '../kit/geo.js';
import { drawer } from '../things/drawer.js';
import { house } from '../things/house.js';
import { kitchen } from '../things/kitchen.js';
import { outings } from '../things/outings.js';
import { DIP, both, dipped, faces, glowing, plain } from './dips.js';

const { orange, amber, black, ivory, coffee, pine } = DIP;
const { mug, stand, cheer } = ROBOT_POSES;

/* what he does here that he does nowhere else. His match hand is the one next to the bomb */
const POSES = {
  ...ROBOT_POSES,
  // a mug in one hand, a match in the other
  mug: (t) => ({ ...mug(t), armL: [-0.15, 0, -0.32], foreL: [-0.5, 0, 0] }),
  reach: (t) => ({
    ...stand(t),
    armL: [-0.2, 0, -2.02],
    foreL: [0, 0, -0.16],
    head: [0, -0.4, 0.06],
  }),
  brace: (t) => ({
    ...stand(t),
    armL: [-1.1, 0, -2.35],
    armR: [-1.1, 0, 2.35],
    foreL: [0, 0, 1.1],
    foreR: [0, 0, -1.1],
    head: [0.2, 0, Math.sin(t * 40) * 0.02],
    lift: -0.05,
    eyes: 'shut',
  }),
  cheer: (t) => ({ ...cheer(t), cup: false }),
};

export function robot(dress) {
  const p = new Puppet(POSES, { dress, seed: 1 });
  const kettle = [
    [0, 0],
    [0.27, 0],
    [0.34, 0.05],
    [0.37, 0.2],
    [0.35, 0.38],
    [0.27, 0.54],
    [0.19, 0.6],
    [0.17, 0.63],
    [0, 0.63],
  ];
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      plain(turn(kettle, 40), orange, 0.3),
      plain(
        at(
          turn(
            [
              [0.2, -0.02],
              [0.215, 0],
              [0.2, 0.02],
            ],
            32,
          ),
          0,
          0.6,
          0,
        ),
        black,
      ),
      // the clock on his belly was set when you came in
      ...kitchen.clock().map((g, i) => dipClock(g, i)),
      plain(at(can(0.13, 0.16, 0.12, 24), 0, 0.68, 0), black, 0.3),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      dipped(outings.suitcase(), orange, [1.2, 1.06, 0.66], [0, 0.5, 0]),
      dipped(outings.frame(), ivory, [1.0, 0.72, 0.12], [0, 0.44, 0.33], [0, 0, Math.PI / 2]),
      plain(at(box(0.88, 0.6, 0.05, 0.03, 3), 0, 0.44, 0.375), black, 0.14),
      plain(
        pipe(
          [
            V(-0.11, 0.275, 0.415),
            V(-0.06, 0.247, 0.415),
            V(0, 0.237, 0.415),
            V(0.06, 0.247, 0.415),
            V(0.11, 0.275, 0.415),
          ],
          0.018,
          8,
          10,
        ),
        ivory,
      ),
      ...both((s) => [
        dipped(house.tyre(), black, [0.13, 0.46, 0.46], [s * 0.655, 0.43, 0], [0, Math.PI / 2, 0]),
        plain(at(can(0.16, 0.16, 0.1, 28), s * 0.66, 0.43, 0, 0, 0, Math.PI / 2), amber),
      ]).flat(),
    ],
  );
  faces(p, 0.49, 0.42, 0.2, 0.12, 0.28);
  p.add(
    'antenna',
    'head',
    [-0.36, 0.92, 0.12],
    [
      dipped(kitchen.spoon(), ivory, [0.13, 0.52, 0.06], [0, 0.24, 0]),
      dipped(drawer.dice(), orange, [0.19, 0.19, 0.19], [0, 0.56, 0], [0.1, 0.5, 0]),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.38, 0.46, 0],
      [plain(ball(0.11, 18, 12), black), plain(at(can(0.075, 0.085, 0.27, 18), 0, -0.14, 0), orange)],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.29, 0],
      [
        plain(ball(0.092, 16, 10), black),
        plain(at(can(0.085, 0.07, 0.2, 18), 0, -0.12, 0), orange),
        plain(at(ball(0.13, 20, 14), 0, -0.28, 0.01), ivory),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.19, 0.04, 0],
      [
        dipped(house.boot(), black, [0.24, 0.46, 0.42], [0, -0.23, 0.06], [0, -Math.PI / 2, 0]),
        plain(
          at(
            turn(
              [
                [0.1, -0.02],
                [0.125, 0],
                [0.1, 0.02],
              ],
              20,
            ),
            0,
            0,
            0,
          ),
          orange,
        ),
      ],
    );
  }
  p.add(
    'mug',
    'foreR',
    [0, -0.28, 0.1],
    [
      dipped(house.mug(), ivory, [0.44, 0.33, 0.33], [0.05, 0.03, 0.12]),
      plain(at(can(0.13, 0.13, 0.01, 24), -0.01, 0.13, 0.12), coffee, 0.15),
    ],
  );
  p.add(
    'match',
    'foreL',
    [0, -0.3, 0],
    [
      plain(pipe([V(0, 0.1, 0), V(0, -0.12, 0), V(0, -0.38, 0)], 0.02, 6, 2), pine),
      plain(at(ball(0.036, 10, 8), 0, -0.39, 0), black),
    ],
  );
  p.add('flame', 'match', [0, -0.42, 0], [glowing(ball(1, 14, 12).scale(0.06, 0.12, 0.06))], 'glow');
  return p;
}
// ring, face, twelve marks, two hands and a pin, in the order they were made
const dipClock = (g, i) => {
  const c = i === 0 ? amber : i === 1 ? ivory : black;
  return plain(g.scale(1.3, 1.3, 1.3).rotateX(-0.14).translate(0, 0.27, 0.36), c, 0.4);
};
