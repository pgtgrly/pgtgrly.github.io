/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, the way this library would have made them. He is a card catalogue with a carriage clock for a head;
// the dog is two volumes, half bound in green leather, with a ribbon for a collar and a book to carry.
import { V, at, ball, box, can, pipe, ring, turn } from './kit/geo.js';
import { Puppet, FETCH_POSES, ROBOT_POSES } from './kit/mascot.js';
import { BRASS, DARK, p, solid } from './timber.js';

const WALNUT = '#6b3519',
  PANEL = '#7d4322',
  GLASS = '#0b0d0c',
  IVORY = '#f1e0bd',
  VELLUM = '#e9d3a6',
  LEATHER = '#1d5148',
  RIBBON = '#d0701f',
  FLAME = '#ffbe72';
const both = (f) => [f(-1), f(1)].flat();
const brass = (g) => p(g, BRASS, 0.24, 1, 3),
  wood = (g, c = WALNUT) => p(g, c, 0.34, 0, 1),
  plain = (g, c, rough = 0.6) => p(g, c, rough, 0, 3),
  flame = (g) => p(g, FLAME, 0.5, 0, 2);

const POSES = {
  ...ROBOT_POSES,
  // the lamplighter's pole held upright beside him, and then put to the fuse
  pole: (t) => ({
    ...ROBOT_POSES.stand(t),
    armR: [-0.55, 0, 0.3],
    foreR: [-0.95],
    pole: [1.45, 0, -0.3],
    out: true,
  }),
  light: (t) => ({
    ...ROBOT_POSES.stand(t),
    armR: [-2.2, 0, 0.12],
    foreR: [-0.2],
    armL: [-0.3, 0, -0.7],
    pole: [1.75 + Math.sin(t * 5) * 0.02, 0, -0.1 + Math.sin(t * 3.1) * 0.02],
    head: [-0.35, 0, 0],
    out: true,
  }),
  duck: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-2.5, 0, 0.5],
    armR: [-2.5, 0, -0.5],
    foreL: [-0.9],
    foreR: [-0.9],
    head: [0.4, 0, 0],
    lift: -0.05,
    eyes: 'shut',
  }),
};
class Clerk extends Puppet {
  tick(dt, live) {
    super.tick(dt, live);
    const want = this.poses[this.now](this.t);
    this.joints.pole.visible = !!want.out;
    // the dial on his front keeps time
    this.joints.hand.rotation.z = -this.t * 0.4;
    return this;
  }
}

function drawers() {
  const out = [];
  for (const y of [0.02, 0.17])
    for (const s of [-1, 1])
      out.push(
        wood(at(box(0.32, 0.125, 0.03, 0.012, 2), s * 0.175, y, 0.262), PANEL),
        brass(at(box(0.13, 0.045, 0.014, 0.006), s * 0.175, y + 0.022, 0.281)),
        plain(at(box(0.1, 0.026, 0.006), s * 0.175, y + 0.024, 0.288), IVORY),
        brass(at(ball(0.017, 10, 8), s * 0.175, y - 0.034, 0.284)),
      );
  return out;
}
// the three ways his eyes can be
function faces(b) {
  const eye = (f) => both((s) => flame(f(s)));
  b.add(
    'open',
    'head',
    [0, 0.5, 0.415],
    eye((s) => at(box(0.13, 0.32, 0.03, 0.062, 4), s * 0.2, 0, 0)),
    'glow',
  );
  b.add(
    'happy',
    'head',
    [0, 0.52, 0.415],
    both((s) =>
      [-1, 1].map((k) => flame(at(box(0.17, 0.06, 0.02, 0.01), s * 0.2 + k * 0.055, 0, 0, 0, 0, k * -0.75))),
    ),
    'glow',
  );
  b.add(
    'shut',
    'head',
    [0, 0.47, 0.415],
    eye((s) => at(box(0.21, 0.045, 0.02, 0.01), s * 0.2, 0, 0)),
    'glow',
  );
}
function limbs(b) {
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    b.add(
      'arm' + side,
      'body',
      [s * 0.44, 0.47, 0],
      [
        wood(
          at(
            turn(
              [
                [0.05, 0],
                [0.075, -0.05],
                [0.05, -0.1],
                [0.085, -0.19],
                [0.05, -0.26],
              ].reverse(),
              16,
            ),
          ),
        ),
        brass(at(ball(0.075, 14, 10), 0, -0.28, 0)),
      ],
    );
    b.add(
      'fore' + side,
      'arm' + side,
      [0, -0.28, 0],
      [
        wood(
          at(
            turn(
              [
                [0.05, -0.22],
                [0.078, -0.14],
                [0.05, -0.06],
                [0.05, 0],
              ],
              16,
            ),
          ),
        ),
        brass(at(ball(0.11, 18, 12), 0, -0.28, 0.01)),
      ],
    );
    b.add(
      'leg' + side,
      'body',
      [s * 0.2, -0.04, 0],
      [
        brass(at(can(0.06, 0.05, 0.18, 14), 0, -0.1, 0)),
        wood(at(box(0.3, 0.16, 0.42, 0.06, 3), 0, -0.26, 0.06)),
        brass(at(box(0.32, 0.05, 0.44, 0.02, 2), 0, -0.355, 0.06)),
      ],
    );
  }
}
export function botch(mat = solid()) {
  const b = new Clerk(POSES, { mat, seed: 1 });
  b.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      wood(at(box(0.74, 0.7, 0.5, 0.05, 3), 0, 0.29, 0)),
      wood(at(box(0.8, 0.05, 0.56, 0.02, 2), 0, -0.05, 0), DARK),
      wood(at(box(0.8, 0.05, 0.56, 0.02, 2), 0, 0.63, 0), DARK),
      ...drawers(),
      // his tummy is a clock face
      plain(at(can(0.165, 0.165, 0.03, 36), 0, 0.43, 0.262, Math.PI / 2), IVORY, 0.4),
      brass(at(ring(0.172, 0.022, 36, 10), 0, 0.43, 0.27)),
      ...[...Array(12)].map((_, i) =>
        plain(
          at(
            box(i % 3 ? 0.008 : 0.014, i % 3 ? 0.02 : 0.034, 0.006),
            Math.sin((i / 6) * Math.PI) * 0.128,
            0.43 + Math.cos((i / 6) * Math.PI) * 0.128,
            0.28,
            0,
            0,
            (-i / 6) * Math.PI,
          ),
          '#1a0d07',
        ),
      ),
      plain(at(box(0.014, 0.075, 0.006), 0.022, 0.452, 0.283, 0, 0, -0.8), '#1a0d07'),
      brass(at(can(0.12, 0.15, 0.1, 24), 0, 0.69, 0)),
      ...both((s) => brass(at(ball(0.1, 18, 12), s * 0.4, 0.47, 0))),
    ],
  );
  b.add('hand', 'body', [0, 0.43, 0.286], [plain(at(box(0.01, 0.11, 0.005), 0, 0.048, 0), '#1a0d07')]);
  b.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      // a carriage clock: four pillars, a floor and a roof, and dark glass all round
      plain(at(box(1.06, 0.72, 0.82, 0.03, 2), 0, 0.47, 0), GLASS, 0.08),
      ...both((s) =>
        [-1, 1].flatMap((k) => [
          brass(
            at(
              turn(
                [
                  [0.06, 0],
                  [0.06, 0.05],
                  [0.036, 0.08],
                  [0.04, 0.36],
                  [0.036, 0.64],
                  [0.06, 0.67],
                  [0.06, 0.72],
                ],
                14,
              ),
              s * 0.53,
              0.11,
              k * 0.41,
            ),
          ),
        ]),
      ),
      brass(at(box(1.2, 0.09, 0.96, 0.035, 3), 0, 0.075, 0)),
      brass(at(box(1.2, 0.09, 0.96, 0.035, 3), 0, 0.865, 0)),
      brass(at(box(1.02, 0.05, 0.78, 0.024, 2), 0, 0.93, 0)),
      brass(at(box(0.9, 0.022, 0.016, 0.006), 0, 0.19, 0.425)),
      // the keys that wind him up
      ...both((s) => [
        brass(at(can(0.035, 0.035, 0.12, 12), s * 0.64, 0.47, 0, 0, 0, Math.PI / 2)),
        brass(at(ring(0.1, 0.034, 24, 10), s * 0.72, 0.58, 0, 0.35, 0, 0)),
        brass(at(ring(0.1, 0.034, 24, 10), s * 0.72, 0.36, 0, 0.35, 0, 0)),
      ]),
    ],
  );
  faces(b);
  b.add(
    'antenna',
    'head',
    [-0.32, 0.94, -0.06],
    [
      brass(pipe([V(0, 0, 0), V(-0.02, 0.2, 0), V(-0.1, 0.4, 0)], 0.028, 8, 12)),
      brass(at(ball(0.05, 12, 8), 0, 0.01, 0)),
      flame(at(box(0.15, 0.15, 0.15, 0.03, 3), -0.12, 0.48, 0)),
      ...[0.4, 0.56].map((y) => brass(at(box(0.19, 0.03, 0.19, 0.01), -0.12, y, 0))),
    ],
  );
  limbs(b);
  // a pole with a hook and a small flame, for lamps out of reach
  b.add(
    'pole',
    'foreR',
    [0, -0.3, 0.02],
    [
      wood(at(can(0.022, 0.026, 4.4, 10), 0, 1.5, 0), PANEL),
      brass(at(can(0.034, 0.03, 0.3, 10), 0, 3.75, 0)),
      brass(pipe([V(0, 3.7, 0), V(0.12, 3.8, 0), V(0.14, 3.94, 0)], 0.016, 6, 10)),
      flame(at(ball(0.07, 12, 10), 0, 3.98, 0, 0, 0, 0, [1, 1.9, 1])),
    ],
  );
  return b.tick(0);
}

const DOG = {
  ...FETCH_POSES,
  // paws on the ladder, pushing
  push: (t) => {
    const s = Math.sin(t * 9);
    return {
      ...FETCH_POSES.stand(t),
      body: [-0.95, 0, 0],
      head: [0.55, 0, 0],
      legFL: [-0.7],
      legFR: [-0.7],
      legBL: [0.95 + s * 0.4],
      legBR: [0.95 - s * 0.4],
      tail: [0, 0, s * 0.5],
      lift: 0.12,
    };
  },
};
// a book lying on its face: boards, pages, a round back with bands
function volume(w, h, d, { cloth = VELLUM, back = LEATHER, bands = 4 } = {}) {
  const out = [
    plain(at(box(w * 0.86, h * 0.84, d * 0.95, 0.01), 0, -h * 0.05, 0), IVORY, 0.85),
    ...both((s) => plain(at(box(0.045, h, d, 0.016, 2), s * w * 0.46, 0, 0), cloth, 0.5)),
    // the spine is his back, and the corners are leather too
    plain(at(can(w * 0.5, w * 0.5, d, 26), 0, h * 0.36, 0, Math.PI / 2, 0, 0, [1, 1, 1]), back, 0.42),
    ...both((s) =>
      plain(at(box(0.05, h * 0.34, d * 1.004, 0.016, 2), s * w * 0.462, h * 0.36, 0), back, 0.42),
    ),
  ];
  for (let i = 0; i < bands; i++) {
    const z = ((i + 0.5) / bands - 0.5) * d * 0.94;
    out.push(brass(at(can(w * 0.515, w * 0.515, 0.03, 26), 0, h * 0.36, z, Math.PI / 2)));
  }
  return out;
}
export function fetch(mat = solid()) {
  const d = new Puppet(DOG, { mat, seed: 2 });
  d.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      ...volume(0.5, 0.44, 1.02),
      plain(at(can(0.13, 0.16, 0.22, 20), 0, 0.17, 0.5, 0.75), LEATHER, 0.45),
      plain(at(ring(0.17, 0.05, 26, 10), 0, 0.2, 0.53, Math.PI / 2 + 0.75), RIBBON, 0.5),
      brass(at(ball(0.05, 12, 10), 0, 0.09, 0.68)),
      // the plus on his hip, in gilt
      ...both((s) => [
        brass(at(box(0.02, 0.2, 0.065, 0.006), s * 0.256, -0.04, -0.26)),
        brass(at(box(0.02, 0.065, 0.2, 0.006), s * 0.256, -0.04, -0.26)),
      ]),
    ],
  );
  d.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      ...volume(0.58, 0.5, 0.48, { bands: 2 }).map((g) => g.translate(0, 0.22, 0.03)),
      plain(at(box(0.5, 0.3, 0.05, 0.025, 3), 0, 0.29, 0.275), GLASS, 0.08),
      brass(at(box(0.55, 0.35, 0.03, 0.02, 2), 0, 0.29, 0.262)),
      plain(at(box(0.36, 0.18, 0.34, 0.06, 4), 0, 0.05, 0.38), VELLUM, 0.5),
      plain(at(box(0.3, 0.05, 0.28, 0.02, 2), 0, -0.06, 0.36), LEATHER, 0.5),
      plain(at(box(0.13, 0.09, 0.09, 0.035, 3), 0, 0.15, 0.54), '#1a0d07', 0.3),
    ],
  );
  d.add(
    'open',
    'head',
    [0, 0.3, 0.305],
    both((s) => flame(at(box(0.075, 0.17, 0.02, 0.034, 3), s * 0.11, 0, 0))),
    'glow',
  );
  d.add(
    'happy',
    'head',
    [0, 0.31, 0.305],
    both((s) =>
      [-1, 1].map((k) =>
        flame(at(box(0.09, 0.038, 0.02, 0.01), s * 0.11 + k * 0.028, 0, 0, 0, 0, k * -0.75)),
      ),
    ),
    'glow',
  );
  d.add(
    'shut',
    'head',
    [0, 0.28, 0.305],
    both((s) => flame(at(box(0.11, 0.03, 0.02, 0.01), s * 0.11, 0, 0))),
    'glow',
  );
  // one ear has come loose, as bindings do
  d.add(
    'ear',
    'head',
    [0, 0.44, -0.02],
    [
      plain(at(box(0.05, 0.42, 0.26, 0.022, 3), 0.33, -0.16, -0.02, 0, 0, 0.14), LEATHER, 0.45),
      plain(at(box(0.05, 0.2, 0.24, 0.022, 3), -0.29, 0.12, -0.02, 0, 0, 0.12), LEATHER, 0.45),
    ],
  );
  d.add(
    'antenna',
    'head',
    [0.1, 0.62, 0],
    [brass(at(can(0.02, 0.02, 0.16, 10), 0, 0.06, 0)), flame(at(box(0.1, 0.1, 0.1, 0.02, 2), 0, 0.17, 0))],
  );
  d.add(
    'tail',
    'body',
    [0, 0.16, -0.5],
    [
      brass(pipe([V(0, 0, 0), V(0, 0.12, -0.2), V(0, 0.34, -0.3), V(0, 0.52, -0.34)], 0.032, 8, 18)),
      plain(at(ball(0.075, 14, 10), 0, 0.56, -0.35), IVORY, 0.35),
    ],
  );
  for (const [end, z] of [
    ['F', 0.36],
    ['B', -0.34],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      d.add(
        'leg' + end + side,
        'body',
        [s * 0.19, -0.1, z],
        [
          brass(at(ball(0.085, 16, 10), 0, -0.06, 0)),
          wood(at(can(0.055, 0.042, 0.36, 14), 0, -0.24, 0)),
          plain(at(box(0.17, 0.11, 0.25, 0.045, 3), 0, -0.465, 0.05), VELLUM, 0.5),
        ],
      );
  // what he has been sent for
  d.add(
    'load',
    'head',
    [0, -0.035, 0.52],
    [
      plain(at(box(0.62, 0.11, 0.3, 0.012, 2), 0, 0, 0), '#7a1d1a', 0.45),
      plain(at(box(0.585, 0.08, 0.3, 0.004), 0.004, 0, 0.012), IVORY, 0.85),
      ...both((s) => brass(at(box(0.02, 0.114, 0.302, 0.006), s * 0.18, 0, 0))),
    ],
  );
  return d.tick(0);
}
