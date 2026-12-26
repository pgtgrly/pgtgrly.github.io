/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the robot, as somebody who sets up dominoes would build him: every part is two plates of plastic pressed together, and his face is a pair of pips.
import { Puppet } from './puppet.js';
import { D, H, W } from '../topple.js';

const [ORANGE, RUST, LIGHT, BELLY, SCREEN, GLOW, STEEL] = [
  '#f08a32',
  '#b4531f',
  '#ffb861',
  '#ffd68c',
  '#10161f',
  '#d6f2d0',
  '#6f8380',
];
const LIT = 4.4;
const ARM = 0.15; // each half of an arm
const both = (f) => (f(-1), f(1));

export function botch() {
  const p = new Puppet();
  p.add('body', null, [0, 0.2, 0], (q) => {
    q.at([0, 0.16, 0], () => q.slab(0.38, 0.33, 0.27, 0.12, 0.05, ORANGE, { back: RUST, split: 0.55 }));
    q.at([0, 0.15, 0.115], () => q.ball(0.125, 0.125, 0.045, BELLY));
    q.at([0, 0.335, 0], () =>
      q.limb(
        [
          [0, -0.02, 0],
          [0, 0.04, 0],
        ],
        0.06,
        STEEL,
      ),
    );
  });
  p.add('head', 'body', [0, 0.35, 0], (q) => {
    q.at([0, 0.24, 0], () =>
      q.slab(0.64, 0.48, 0.37, 0.17, 0.06, ORANGE, { back: RUST, split: 0.6, round: 10 }),
    );
    q.at([0, 0.24, 0.182], () => q.slab(0.53, 0.37, 0.024, 0.12, 0.01, SCREEN, { shine: 1, round: 10 }));
    both((s) =>
      q.at([s * 0.33, 0.24, -0.01, 0, (s * Math.PI) / 2, 0], () =>
        q.slab(0.2, 0.2, 0.075, 0.098, 0.022, LIGHT, { back: ORANGE, round: 8 }),
      ),
    );
    // the pips on the back of his head
    for (const [x, y] of [
      [-0.14, 0.13],
      [0.14, 0.13],
      [0, 0.24],
      [-0.14, 0.35],
      [0.14, 0.35],
    ])
      q.at([x, y, -0.183], () => q.ball(0.035, 0.035, 0.008, BELLY, { sides: 12 }));
  });
  const eye = (name, draw) => p.add(name, 'head', [0, 0.26, 0.197], (q) => both((s) => draw(q, s)));
  eye('open', (q, s) =>
    q.at([s * 0.105, 0, 0], () => q.slab(0.06, 0.17, 0.008, 0.029, 0.003, GLOW, { shine: LIT })),
  );
  eye('wide', (q, s) =>
    q.at([s * 0.115, 0, 0], () => q.slab(0.1, 0.2, 0.008, 0.049, 0.003, GLOW, { shine: LIT, round: 8 })),
  );
  eye('happy', (q, s) =>
    q.at([s * 0.105, -0.01, 0], () =>
      q.limb(
        [
          [-0.05, -0.03, 0],
          [0, 0.03, 0],
          [0.05, -0.03, 0],
        ],
        0.013,
        GLOW,
        { shine: LIT },
      ),
    ),
  );
  eye('shut', (q, s) =>
    q.at([s * 0.105, -0.01, 0], () => q.slab(0.105, 0.022, 0.008, 0.01, 0.003, GLOW, { shine: LIT })),
  );
  // what his screen thinks a tongue looks like
  p.add('tongue', 'head', [0.03, 0.125, 0.197], (q) => {
    q.at([-0.01, 0.022, 0], () => q.slab(0.11, 0.014, 0.008, 0.006, 0.003, GLOW, { shine: 3.6 }));
    q.at([0.022, -0.012, 0.002, 0, 0, 0.12], () =>
      q.slab(0.045, 0.062, 0.008, 0.021, 0.003, '#ff6f7d', { shine: 4.2 }),
    );
  });
  p.add('antenna', 'head', [-0.16, 0.46, -0.03], (q) => {
    q.tube(
      [
        [0, 0, 0],
        [-0.005, 0.07, 0],
        [-0.03, 0.13, 0.01],
        [-0.075, 0.17, 0.015],
      ],
      0.012,
      STEEL,
      { sides: 10 },
    );
    q.at([-0.105, 0.195, 0.015, 0, 0, 0.5], () =>
      q.slab(0.082, 0.082, 0.05, 0.018, 0.01, ORANGE, { back: LIGHT }),
    );
  });
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(`arm${side}`, 'body', [s * 0.205, 0.265, 0.02], (q) =>
      q.limb(
        [
          [0, 0, 0],
          [0, -ARM, 0],
        ],
        0.04,
        ORANGE,
      ),
    );
    p.add(`fore${side}`, `arm${side}`, [0, -ARM, 0], (q) => {
      q.limb(
        [
          [0, 0, 0],
          [0, -ARM + 0.03, 0],
        ],
        0.036,
        RUST,
      );
      q.at([0, -ARM, 0.005], () => q.ball(0.055, 0.055, 0.055, LIGHT));
    });
    p.add(`leg${side}`, 'body', [s * 0.095, 0.02, 0], (q) => {
      q.limb(
        [
          [0, 0, 0],
          [0, -0.15, 0],
        ],
        0.05,
        RUST,
      );
      q.at([0, -0.185, 0.03, -Math.PI / 2, 0, 0], () =>
        q.slab(0.14, 0.21, 0.07, 0.05, 0.02, ORANGE, { back: '#263f45', split: 0.7 }),
      );
    });
  }
  // the last stone, held by its top edge
  p.add('stone', 'foreR', [0, -ARM, 0.01], (q) =>
    q.at([0, -0.052 - H / 2, 0], () =>
      q.slab(W, H, D, 0.002, 0.0012, '#d42a20', { back: '#f1e7d0', split: 0.4, round: 1 }),
    ),
  );
  // coffee, on the floor beside him
  p.add('mug', null, [-0.36, 0, 0.12], (q) => {
    q.tube(
      [
        [0, 0, 0],
        [0, 0.1, 0],
      ],
      0.042,
      '#ece4d0',
      { sides: 22 },
    );
    q.tube(
      [
        [0, 0.002, 0],
        [0, 0.09, 0],
      ],
      0.036,
      '#55301f',
      { sides: 22 },
    );
    q.at([0, 0.088, 0], () => q.ball(0.037, 0.002, 0.037, '#3a1d10', { shine: 1 }));
    q.tube(
      Array.from({ length: 9 }, (_, i) => [
        -0.04 - 0.03 * Math.sin((i / 8) * Math.PI),
        0.05 + 0.03 * Math.cos((i / 8) * Math.PI),
        0,
      ]),
      0.007,
      '#ece4d0',
    );
  });
  return p;
}

const { sin } = Math;
const LEAN = 0.34; // over the gap
const KNEEL = { legL: [1.42, 0, -0.1], legR: [1.42, 0, 0.1], lift: -0.12 };
/* the angles that bring the right hand to a place, given as it is from the shoulder: [sideways, up, forward] */
export function reach([x, y, z]) {
  const down = Math.hypot(x, y);
  const l = Math.min(ARM * 1.98, Math.hypot(down, z));
  const bend = Math.acos(l / (2 * ARM));
  const to = Math.atan2(z, down);
  return {
    armR: [-(to - bend), 0, Math.atan2(x, -y)],
    foreR: [-2 * bend, 0, 0],
    stone: [to + bend - LEAN, 0, 0],
  };
}
export const POSES = {
  // breath held, tongue out: the last one goes in with great care
  careful: (t) => {
    const near = 0.5 + 0.5 * sin(t * 0.9); // down to the gap, and up again, because it did not feel right
    const shake = sin(t * 23) * 0.002 + sin(t * 31) * 0.0014;
    return {
      ...KNEEL,
      body: [LEAN, 0, 0.03 * sin(t * 0.9)],
      head: [-0.1 + 0.04 * near, 0.1, 0.13 + 0.03 * sin(t * 0.7)],
      ...reach([-0.035 + shake, -0.178 + 0.06 * near, 0.19 + shake]),
      armL: [-0.5, 0, -0.55],
      foreL: [-0.9, 0, 0.4],
      antenna: [0, 0, 0.05 * sin(t * 5)],
      gaze: [0.022, -0.03],
      tongue: true,
    };
  },
  // it has gone
  startled: (t) => ({
    ...KNEEL,
    lift: -0.06 + 0.02 * Math.abs(sin(t * 9)),
    body: [-0.16, 0, 0],
    head: [0.05, 0.25 * sin(t * 1.4), 0],
    armL: [-0.4, 0, -2.3],
    foreL: [-0.3, 0, -0.4],
    armR: [-0.4, 0, 2.3],
    foreR: [-0.3, 0, 0.4],
    antenna: [0, 0, 0.35 * sin(t * 26)],
    eyes: 'wide',
    stone: true,
  }),
  sulking: (t) => ({
    ...KNEEL,
    lift: -0.14,
    body: [0.3 + 0.02 * sin(t * 1.6), 0, 0],
    head: [0.42, 0, -0.12],
    armL: [-0.75, 0, 0.25],
    foreL: [-1.2, 0, 0.7],
    armR: [-0.75, 0, -0.25],
    foreR: [-1.2, 0, -0.7],
    antenna: [0.5, 0, 0.8],
    eyes: 'shut',
    stone: false,
  }),
  // everything again, by hand, faster than anyone can see
  busy: (t) => ({
    ...KNEEL,
    body: [0.42, 0.25 * sin(t * 9), 0.08 * sin(t * 13)],
    head: [-0.12, 0.3 * sin(t * 9 + 0.6), 0],
    armL: [-1.05 + 0.5 * sin(t * 34), 0, -0.25 + 0.3 * sin(t * 21)],
    foreL: [-0.5 + 0.4 * sin(t * 37 + 1), 0, 0],
    armR: [-1.05 + 0.5 * sin(t * 34 + 2.6), 0, 0.25 + 0.3 * sin(t * 23)],
    foreR: [-0.5 + 0.4 * sin(t * 37 + 3), 0, 0],
    antenna: [0, 0, 0.3 * sin(t * 31)],
    gaze: [0.02 * sin(t * 9), -0.02],
    stone: true,
  }),
  hello: (t) => ({
    ...KNEEL,
    lift: -0.08,
    body: [-0.02, 0, 0.05],
    head: [-0.06, 0, 0.14 * sin(t * 3)],
    armL: [-0.3, 0, -2.5 + 0.3 * sin(t * 11)],
    foreL: [0, 0, -0.35 + 0.35 * sin(t * 11)],
    armR: [-0.75, 0, 0.1],
    foreR: [-0.9, 0, 0],
    antenna: [0, 0, 0.2 * sin(t * 11)],
    eyes: 'happy',
    stone: true,
  }),
};
