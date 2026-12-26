/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, the robot dog: a domino on four legs, ivory on top and teal below, with a wire for a tail.
import { Puppet } from './puppet.js';

const [IVORY, SHELL, TEAL, EAR, JOINT, SCREEN, GLOW, ORANGE, TAIL, TIP] = [
  '#f7f0cf',
  '#d3d4b6',
  '#23595c',
  '#2d7f78',
  '#8b9482',
  '#10161f',
  '#d6f2d0',
  '#e67a2b',
  '#4aa186',
  '#c9f2d6',
];
const LIT = 4.4;
const both = (f) => (f(-1), f(1));
export const TAIL_LONG = 0.34;

export function fetch() {
  const p = new Puppet();
  p.add('body', null, [0, 0.29, 0], (q) => {
    q.at([0, 0, 0, -Math.PI / 2, 0, 0], () =>
      q.slab(0.28, 0.54, 0.22, 0.1, 0.045, IVORY, { back: TEAL, split: 0.48 }),
    );
    // the pad on his hip, shaped like a plus
    both((s) =>
      q.at([s * 0.139, -0.005, -0.13, 0, (s * Math.PI) / 2, 0], () => {
        q.slab(0.125, 0.04, 0.02, 0.008, 0.005, JOINT);
        q.slab(0.04, 0.125, 0.02, 0.008, 0.005, JOINT);
      }),
    );
    // one end of a domino has pips
    for (const [x, z] of [
      [-0.06, -0.17],
      [0.06, -0.05],
    ])
      q.at([x, 0.108, z], () => q.ball(0.022, 0.006, 0.022, TEAL, { sides: 12 }));
    q.at([0, 0.115, 0.215, 0.95, 0, 0], () =>
      q.tube(
        Array.from({ length: 25 }, (_, i) => [
          Math.cos((i / 24) * 6.2832) * 0.098,
          0,
          Math.sin((i / 24) * 6.2832) * 0.098,
        ]),
        0.022,
        ORANGE,
        { sides: 10 },
      ),
    );
    q.at([0, 0.11, 0.21, 0.7, 0, 0], () =>
      q.limb(
        [
          [0, -0.04, 0],
          [0, 0.08, 0],
        ],
        0.075,
        TEAL,
      ),
    );
  });
  p.add('head', 'body', [0, 0.14, 0.27], (q) => {
    q.at([0, 0.14, 0.02], () =>
      q.slab(0.36, 0.31, 0.29, 0.12, 0.05, IVORY, { back: SHELL, split: 0.6, round: 8 }),
    );
    q.at([0, 0.175, 0.163], () => q.slab(0.285, 0.17, 0.02, 0.06, 0.008, SCREEN, { shine: 1 }));
    q.at([0, 0.05, 0.2], () => q.slab(0.2, 0.11, 0.16, 0.045, 0.03, IVORY, { back: SHELL }));
    q.at([0, 0.088, 0.285], () => q.ball(0.036, 0.026, 0.024, '#33474a', { shine: 1 }));
  });
  const eye = (name, draw) => p.add(name, 'head', [0, 0.18, 0.176], (q) => both((s) => draw(q, s)));
  eye('open', (q, s) =>
    q.at([s * 0.065, 0, 0], () => q.slab(0.04, 0.09, 0.006, 0.019, 0.002, GLOW, { shine: LIT })),
  );
  eye('wide', (q, s) =>
    q.at([s * 0.07, 0, 0], () => q.slab(0.07, 0.115, 0.006, 0.034, 0.002, GLOW, { shine: LIT })),
  );
  eye('happy', (q, s) =>
    q.at([s * 0.065, 0, 0], () =>
      q.limb(
        [
          [-0.03, -0.018, 0],
          [0, 0.02, 0],
          [0.03, -0.018, 0],
        ],
        0.0085,
        GLOW,
        { shine: LIT },
      ),
    ),
  );
  eye('shut', (q, s) =>
    q.at([s * 0.065, 0, 0], () => q.slab(0.064, 0.015, 0.006, 0.006, 0.002, GLOW, { shine: LIT })),
  );
  p.add('ear', 'head', [0.165, 0.265, 0.0], (q) => {
    q.at([0.028, -0.085, 0, 0, Math.PI / 2 - 0.2, 0], () =>
      q.slab(0.13, 0.21, 0.035, 0.05, 0.014, EAR, { back: TEAL }),
    );
  });
  p.add('antenna', 'head', [-0.09, 0.285, 0], (q) => {
    q.tube(
      [
        [0, 0, 0],
        [0, 0.07, 0],
      ],
      0.009,
      JOINT,
      { sides: 8 },
    );
    q.at([0, 0.09, 0], () => q.slab(0.055, 0.055, 0.045, 0.014, 0.008, ORANGE));
  });
  p.add('tail', 'body', [0, 0.05, -0.255], (q) => {
    q.tube(
      [
        [0, 0, 0],
        [0, 0.015, -0.09],
        [0, 0.06, -0.18],
        [0, 0.13, -TAIL_LONG + 0.08],
      ],
      0.018,
      TAIL,
      { sides: 12 },
    );
    q.at([0, 0.155, -TAIL_LONG + 0.065, -0.5, 0, 0], () =>
      q.slab(0.062, 0.115, 0.04, 0.018, 0.01, TIP, { shine: 0.8 }),
    );
  });
  for (const [end, z] of [
    ['F', 0.185],
    ['B', -0.175],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(`leg${end}${side}`, 'body', [s * 0.095, -0.06, z], (q) => {
        q.limb(
          [
            [0, 0, 0],
            [0, -0.18, 0],
          ],
          0.034,
          SHELL,
        );
        q.at([0, -0.205, 0.022, -Math.PI / 2, 0, 0], () =>
          q.slab(0.095, 0.14, 0.05, 0.035, 0.014, IVORY, { back: TEAL }),
        );
      });
  return p;
}

const { sin, abs } = Math;
const SIT = {
  body: [-0.55, 0, 0],
  legFL: [0.55, 0, 0],
  legFR: [0.55, 0, 0],
  legBL: [-0.75, 0, -0.25],
  legBR: [-0.75, 0, 0.25],
  lift: -0.045,
};
const LOW = -0.62; // the tail lies on the floor
export const SWEEP = 0.86; // as far as it goes to one side
export const POSES = {
  // glad: about nothing in particular. more: how far the tail has got, 0 to 1
  glad: (t, more, side) => ({
    ...SIT,
    head: [0.42 + 0.03 * sin(t * 2.1), 0.95 + 0.14 * sin(t * 0.8), 0.06 * sin(t * 1.3)],
    ear: [0, 0, 0.08 * sin(t * 4)],
    tail: [LOW, side * (more * SWEEP) + (0.13 + 0.17 * (1 - more)) * sin(t * (5 + more * 7)), 0],
    eyes: more > 0.55 ? 'happy' : 'open',
  }),
  startled: (t) => ({
    ...SIT,
    lift: 0.0 + 0.03 * abs(sin(t * 8)),
    head: [0.3, 1.25, 0],
    ear: [0, 0, 0.9],
    tail: [LOW - 0.2, 0, 0],
    eyes: 'wide',
  }),
  // it was him, and he knows
  sorry: (t) => ({
    ...SIT,
    lift: -0.06,
    head: [0.95, 0.85, 0.12],
    ear: [0, 0, -0.12],
    tail: [LOW, 0.3 * sin(t * 1.4), 0],
    eyes: 'shut',
  }),
  bark: (t) => ({
    ...SIT,
    head: [0.15 - 0.22 * abs(sin(t * 9)), 1.05, 0],
    lift: 0.0 + 0.03 * abs(sin(t * 9)),
    ear: [0, 0, 0.4 * sin(t * 18)],
    tail: [LOW, 0.6 * sin(t * 15), 0],
    eyes: 'happy',
  }),
};
