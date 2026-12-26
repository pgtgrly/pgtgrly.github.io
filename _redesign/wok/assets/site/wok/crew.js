/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as this stall made them: enamelled tin, like the mugs and bowls it is eaten from, chipped where they have been knocked about.
// Botch is a round orange tin with pan handles for ears; Fetch is a white one with a teal rim, a spout for a nose and a bent wire for a tail.
import * as T from '../kit/three.min.js';
import { Puppet, ROBOT_POSES, FETCH_POSES, towards } from '../kit/mascot.js';
import { V, at, ball, box, can, paint, pipe, ring, turn } from '../kit/geo.js';
import { thing, ware } from './ware.js';

const ORANGE = '#d94f12',
  EMBER = '#ff7a24',
  RIM = '#20120d',
  IVORY = '#efe6d2',
  TEAL = '#0d5f5c',
  STEEL = '#b9b4a8',
  SCREEN = '#0a0d10',
  EYES = '#ffe9c0',
  BAMBOO = '#b98a4a';
const both = (f) => [f(-1), f(1)].flat();
const tin = (g, tone) => paint(g, tone, 0.13, 0); // glassy enamel
const rim = (g) => paint(g, RIM, 0.2, 0);
const steel = (g) => paint(g, STEEL, 0.25, 0.9);
const glow = (g) => paint(g, EYES, 0.4, 0, 2.2);
const eyes = (gap, w, h) => ({
  open: both((s) => glow(at(box(w, h, 0.02, 0.01), s * gap, 0, 0))),
  happy: both((s) =>
    [-1, 1].map((k) =>
      glow(at(box(w * 1.3, w * 0.45, 0.02, 0.01), s * gap + k * w * 0.42, 0, 0, 0, 0, k * -0.75)),
    ),
  ),
  shut: both((s) => glow(at(box(w * 1.6, w * 0.4, 0.02, 0.01), s * gap, 0, 0))),
});

// enamel all over, but for the lit eyes
const dress = (eye) => {
  const tin_ = ware(eye, 'enamel'),
    light = ware(eye, 'plain');
  return (g, name, role) => thing(g, role === 'glow' ? light : tin_);
};
// what the kit's poses leave out: waiting for food
const BOTCH = {
  ...ROBOT_POSES,
  // chopsticks up in one hand, mug in the other
  wait: (t) => ({
    ...ROBOT_POSES.mug(t),
    armL: [-0.75, 0, -0.32],
    foreL: [-1.0 + Math.sin(t * 5) * 0.08, 0, 0.1],
    head: [0, 0, Math.sin(t * 0.9) * 0.05],
  }),
  eat: (t) => ({
    ...ROBOT_POSES.mug(t),
    cup: false,
    armL: [-0.9, 0, 0.1],
    foreL: [-1.25 + Math.sin(t * 3.2) * 0.35, 0, 0.3],
    head: [0.14 + Math.sin(t * 3.2) * 0.06, 0, 0],
    armR: [-0.5, 0, 0.25],
    foreR: [-0.7, 0, -0.2],
    eyes: 'happy',
  }),
};
const FETCH = {
  ...FETCH_POSES,
  watch: (t) => ({ ...FETCH_POSES.sit(t), tail: [0, 0, Math.sin(t * 9) * 0.55] }),
  leap: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [-0.75, 0, 0],
    legFL: [-1.1],
    legFR: [-0.9],
    legBL: [0.8],
    legBR: [0.95],
    head: [-0.35, 0, 0],
    lift: 0,
    eyes: 'happy',
  }),
};

export function makeBotch(eye) {
  const p = new Puppet(BOTCH, { seed: 3, dress: dress(eye) });
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      tin(
        turn(
          [
            [0.2, -0.02],
            [0.33, 0.02],
            [0.37, 0.16],
            [0.36, 0.52],
            [0.3, 0.62],
            [0.17, 0.65],
          ],
          40,
        ),
        ORANGE,
      ),
      rim(at(ring(0.335, 0.022, 40, 8), 0, 0.03, 0, Math.PI / 2)),
      tin(at(ball(1, 26, 18), 0, 0.31, 0.16, 0, 0, 0, [0.25, 0.25, 0.235]), IVORY),
      steel(at(can(0.13, 0.16, 0.12, 24), 0, 0.68, 0)),
    ],
  );
  // the head: a wide round tin lying on its back, lid towards us; the lid is the screen
  p.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      tin(at(box(1.24, 0.96, 0.92, 0.36, 7), 0, 0.48, 0), ORANGE),
      rim(at(box(1.06, 0.8, 0.12, 0.26, 7), 0, 0.48, 0.42)),
      paint(at(box(0.98, 0.72, 0.13, 0.24, 7), 0, 0.48, 0.44), SCREEN, 0.4, 0),
      ...both((s) => [
        // ears: the two loops you would lift a pot by
        steel(at(can(0.085, 0.085, 0.12, 18), s * 0.62, 0.48, -0.02, 0, 0, Math.PI / 2)),
        rim(at(ring(0.17, 0.045, 28, 10), s * 0.74, 0.48, -0.02, 0, 0, 0)),
      ]),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.19, 0.115, 0.29)))
    p.add(name, 'head', [0, 0.5, 0.515], pieces, 'glow');
  p.add(
    'antenna',
    'head',
    [-0.3, 0.92, -0.08],
    [
      steel(pipe([V(0, 0, 0), V(-0.02, 0.2, 0), V(-0.1, 0.38, 0)], 0.026, 8, 12)),
      tin(at(box(0.17, 0.17, 0.17, 0.04, 3), -0.12, 0.46, 0), EMBER),
      paint(at(box(0.09, 0.09, 0.09, 0.02, 2), -0.12, 0.5, 0.05), '#ffb15e', 0.3, 0, 0.8),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.38, 0.48, 0],
      [
        tin(at(new T.CapsuleGeometry(0.075, 0.17, 6, 14), 0, -0.13, 0), ORANGE),
        steel(at(ball(0.082, 14, 10), 0, -0.27, 0)),
      ],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.27, 0],
      [
        tin(at(new T.CapsuleGeometry(0.07, 0.13, 6, 14), 0, -0.12, 0), ORANGE),
        tin(at(ball(0.115, 18, 12), 0, -0.27, 0.01), IVORY),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.18, 0.02, 0],
      [
        steel(at(can(0.08, 0.08, 0.2, 16), 0, -0.12, 0)),
        tin(at(box(0.29, 0.2, 0.4, 0.09, 4), 0, -0.3, 0.06), ORANGE),
        rim(at(box(0.3, 0.05, 0.41, 0.024, 2), 0, -0.385, 0.06)),
      ],
    );
  }
  // the coffee, in the same tin as he is
  p.add(
    'mug',
    'foreR',
    [0, -0.28, 0.1],
    [
      tin(
        at(
          turn(
            [
              [0, -0.13],
              [0.15, -0.13],
              [0.165, 0.14],
              [0.145, 0.14],
              [0.13, -0.1],
              [0, -0.1],
            ],
            30,
          ),
          0,
          0.03,
          0.12,
        ),
        IVORY,
      ),
      rim(at(ring(0.158, 0.014, 30, 8), 0, 0.17, 0.12, Math.PI / 2)),
      paint(at(can(0.143, 0.143, 0.01, 26), 0, 0.12, 0.12), '#1c0b04', 0.05),
      tin(at(ring(0.08, 0.024, 22, 8), 0.19, 0.03, 0.12), IVORY),
    ],
  );
  p.add(
    'sticks',
    'foreL',
    [0, -0.27, 0.02],
    both((s) => paint(at(can(0.018, 0.012, 1.0, 8), s * 0.035, 0.02, 0.3, 1.45, s * 0.05, 0), BAMBOO, 0.4)),
  );
  return p.pose('wait', { snap: true });
}

export function makeFetch(eye) {
  const p = new Puppet(FETCH, { seed: 5, dress: dress(eye) });
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      tin(
        at(
          turn(
            [
              [0.02, -0.52],
              [0.2, -0.5],
              [0.27, -0.3],
              [0.28, 0.1],
              [0.24, 0.4],
              [0.17, 0.52],
              [0.02, 0.54],
            ],
            34,
          ),
          0,
          0,
          0,
          Math.PI / 2,
        ),
        IVORY,
      ),
      rim(at(ring(0.275, 0.018, 34, 8), 0, 0, -0.3)),
      tin(
        at(
          turn(
            [
              [0.262, -0.36],
              [0.292, -0.3],
              [0.296, 0.02],
              [0.284, 0.06],
            ],
            34,
          ),
          0,
          0,
          0,
          Math.PI / 2,
        ),
        TEAL,
      ),
      tin(at(can(0.14, 0.18, 0.26, 22), 0, 0.17, 0.48, 0.75), IVORY),
      tin(at(ring(0.165, 0.04, 28, 10), 0, 0.2, 0.52, Math.PI / 2 + 0.75), EMBER),
      ...both((s) => [
        tin(at(box(0.05, 0.2, 0.07, 0.015), s * 0.285, -0.02, -0.16), EMBER),
        tin(at(box(0.05, 0.07, 0.2, 0.015), s * 0.285, -0.02, -0.16), EMBER),
      ]),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      tin(at(box(0.6, 0.54, 0.5, 0.21, 6), 0, 0.24, 0.04), IVORY),
      paint(at(box(0.48, 0.29, 0.1, 0.12, 5), 0, 0.29, 0.265), SCREEN, 0.4, 0),
      // the nose is a spout
      tin(at(can(0.095, 0.16, 0.34, 22), 0, 0.06, 0.4, Math.PI / 2), IVORY),
      rim(at(ring(0.095, 0.02, 22, 8), 0, 0.06, 0.57)),
      paint(at(ball(0.082, 16, 10), 0, 0.06, 0.56), '#14100e', 0.15),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.115, 0.07, 0.16)))
    p.add(name, 'head', [0, 0.3, 0.32], pieces, 'glow');
  p.add(
    'ear',
    'head',
    [0, 0.42, -0.02],
    [
      tin(at(box(0.07, 0.42, 0.25, 0.035, 3), -0.34, -0.16, -0.03, 0, 0, -0.16), TEAL),
      tin(at(box(0.07, 0.34, 0.22, 0.035, 3), 0.33, 0.12, -0.03, 0, 0, -0.3), IVORY),
    ],
  );
  p.add(
    'antenna',
    'head',
    [0.1, 0.5, 0],
    [
      steel(at(can(0.018, 0.018, 0.16, 10), 0, 0.07, 0)),
      tin(at(box(0.11, 0.11, 0.11, 0.026, 3), 0, 0.19, 0), EMBER),
    ],
  );
  p.add(
    'tail',
    'body',
    [0, 0.12, -0.5],
    [
      steel(pipe([V(0, 0, 0), V(0, 0.12, -0.16), V(0, 0.34, -0.2), V(0, 0.52, -0.32)], 0.024, 8, 18)),
      tin(at(box(0.11, 0.13, 0.11, 0.03, 3), 0, 0.56, -0.33), IVORY),
    ],
  );
  for (const [end, z] of [
    ['F', 0.34],
    ['B', -0.32],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.18, -0.12, z],
        [
          steel(at(ball(0.085, 16, 10), 0, 0, 0)),
          tin(at(can(0.055, 0.05, 0.4, 14), 0, -0.22, 0), IVORY),
          tin(at(box(0.16, 0.11, 0.24, 0.045, 3), 0, -0.445, 0.05), TEAL),
        ],
      );
  return p.pose('watch', { snap: true });
}
export { towards };
