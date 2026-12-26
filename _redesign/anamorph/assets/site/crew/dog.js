/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's dog, put together from things that hang in the hall: a bread bin, two fish for ears, pencils in small boots for legs, a tyre for a collar, and a light bulb on its tail.
import { FETCH_POSES, Puppet } from '../kit/mascot.js';
import { V, at, ball, box, pipe } from '../kit/geo.js';
import { drawer } from '../things/drawer.js';
import { house } from '../things/house.js';
import { kitchen } from '../things/kitchen.js';
import { DIP, both, dipped, faces, glowing, plain } from './dips.js';

const { orange, amber, black, ivory, teal } = DIP;
const { stand, bow, trot } = FETCH_POSES;

// two fish, two threads: each ear has a joint of its own
const ears = (poses) =>
  Object.fromEntries(
    Object.entries(poses).map(([name, pose]) => [
      name,
      (t) => {
        const { ear, ...rest } = pose(t);
        return { ...rest, earL: ear, earR: ear };
      },
    ]),
  );
const POSES = ears({
  ...FETCH_POSES,
  // the bang is coming: down, and ears over the eyes
  brace: (t) => ({ ...bow(t), tail: [-0.9, 0, 0], ear: [0.5], head: [0.1, 0, 0], eyes: 'shut' }),
  watch: (t) => ({
    ...stand(t),
    head: [0, 0, Math.sin(t * 1.3) * 0.12],
    tail: [0, 0, Math.sin(t * 9) * 0.5],
  }),
  hop: (t) => ({
    ...trot(t),
    lift: Math.abs(Math.sin(t * 8)) * 0.24,
    eyes: 'happy',
    tail: [0, 0, Math.sin(t * 20) * 0.7],
  }),
});

export function dog(dress) {
  const p = new Puppet(POSES, { dress, seed: 2 });
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      plain(box(0.54, 0.46, 1.02, 0.2, 5), ivory),
      ...[-0.32, -0.16, 0, 0.16].map((z) =>
        plain(at(box(0.56, 0.4, 0.03, 0.14, 4), 0, 0.045, z), ivory, 0.5),
      ),
      plain(at(box(0.565, 0.04, 0.9, 0.015, 2), 0, -0.08, 0), black),
      plain(at(ball(0.05, 14, 10), 0, 0.25, 0.08), orange),
      // the four-way pad
      ...both((s) => [
        plain(at(box(0.05, 0.22, 0.075, 0.015), s * 0.275, 0.06, -0.3), black),
        plain(at(box(0.05, 0.075, 0.22, 0.015), s * 0.275, 0.06, -0.3), black),
      ]).flat(),
      dipped(house.tyre(), orange, [0.5, 0.5, 0.14], [0, 0.2, 0.52], [-0.75, 0, 0]),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.32, 0.6],
    [
      plain(at(box(0.62, 0.56, 0.5, 0.17, 5), 0, 0.24, 0.04), ivory),
      plain(at(box(0.5, 0.31, 0.06, 0.04, 3), 0, 0.31, 0.275), black, 0.14),
      dipped(house.mug(), ivory, [0.36, 0.3, 0.26], [0, 0.07, 0.4], [Math.PI / 2, 0, Math.PI / 2]),
      dipped(drawer.dice(), black, [0.15, 0.12, 0.12], [0, 0.14, 0.56]),
    ],
  );
  faces(p, 0.325, 0.325, 0.12, 0.075, 0.17);
  for (const [ear, s] of [
    ['earL', -1],
    ['earR', 1],
  ])
    p.add(
      ear,
      'head',
      [s * 0.35, 0.46, 0],
      [dipped(house.fish(), teal, [0.1, 0.46, 0.25], [0, -0.17, -0.06], [0, Math.PI / 2, s * 0.1])],
    );
  p.add(
    'antenna',
    'head',
    [0.1, 0.5, 0],
    [
      dipped(kitchen.fork(), ivory, [0.09, 0.26, 0.03], [0, 0.1, 0]),
      dipped(drawer.dice(), orange, [0.13, 0.13, 0.13], [0, 0.27, 0], [0.1, 0.6, 0]),
    ],
  );
  p.add(
    'tail',
    'body',
    [0, 0.14, -0.48],
    [
      plain(pipe([V(0, 0, 0), V(0, 0.1, -0.2), V(0, 0.3, -0.28), V(0, 0.46, -0.3)], 0.026, 8, 16), black),
      dipped(drawer.bulb(), black, [0.09, 0.11, 0.09], [0, 0.5, -0.3]),
    ],
  );
  p.add('lamp', 'tail', [0, 0.62, -0.3], [glowing(ball(0.085, 16, 12))], 'glow');
  for (const [end, z] of [
    ['F', 0.36],
    ['B', -0.34],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.19, -0.1, z],
        [
          plain(ball(0.1, 16, 10), black),
          dipped(kitchen.pencil(), amber, [0.14, 0.4, 0.14], [0, -0.17, 0]),
          dipped(house.boot(), teal, [0.2, 0.3, 0.34], [0, -0.37, 0.04], [0, -Math.PI / 2, 0]),
        ],
      );
  return p;
}
