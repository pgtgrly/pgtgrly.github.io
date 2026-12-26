/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog, and one game's penguin, in pieces to engrave. s is the length everything else is measured in.
import { TAU } from './gl.js';
import { box, egg, pile, pillow, rope, smoothPts, spin } from './forms.js';

const by = (s, list) => list.map((p) => (Array.isArray(p) ? by(s, p) : p * s));
const SHELL = { kind: 1, tone: 1.08 }; // the first colour, with black lines for its shadow
const TEAL = { kind: 2, tone: 1.02 }; // the second colour
const PAPER = { kind: 0, tone: 1.2 }; // bare sheet, few lines
const STEEL = { kind: 0, tone: 0.72 };
const GLASS = { kind: 9 }; // a dark screen
const GLOW = { kind: 4 }; // what shines on it

const eyes = (s, [dx, w, h, z], how) => {
  const o = pile();
  for (const q of [-1, 1])
    if (how === 'open') pillow(o, [q * dx * s, 0, 0], by(s, [w, h, z]), 0.3, GLOW, 8, 16);
    else if (how === 'shut') pillow(o, [q * dx * s, 0, 0], by(s, [w * 1.7, h * 0.16, z]), 0.3, GLOW, 6, 14);
    else
      for (const k of [-1, 1])
        rope(
          o,
          [by(s, [q * dx, h * 0.35, z * 0.5]), by(s, [q * dx + k * w * 1.7, -h * 0.3, z * 0.5])],
          w * 0.5 * s,
          4,
          8,
          GLOW,
        );
  return o;
};

/* ---- the robot, facing the visitor. 0, 0, 0 is where each piece hangs ---- */
export const robot = {
  body(s) {
    const o = pile();
    pillow(o, by(s, [0, 0.28, 0]), by(s, [0.36, 0.33, 0.28]), 0.62, SHELL, 16, 30);
    egg(o, by(s, [0, 0.27, 0.15]), by(s, [0.24, 0.25, 0.155]), { kind: 4 }, 14, 20);
    const neck = [
      [0, 0.17],
      [0.05, 0.19],
      [0.1, 0.17],
      [0.15, 0.19],
      [0.2, 0.16],
    ];
    spin(o, by(s, neck), by(s, [0, 0.54, 0]), [0, 1, 0], STEEL, 20);
    for (const q of [-1, 1]) egg(o, by(s, [q * 0.35, 0.44, 0]), 0.115 * s, { kind: 1, tone: 0.8 }, 10, 16);
    return o;
  },
  head(s) {
    const o = pile();
    pillow(o, by(s, [0, 0.47, 0]), by(s, [0.6, 0.47, 0.44]), 0.42, SHELL, 26, 44);
    // the rim of the screen, the screen, and a crack that nobody has ever mended
    pillow(o, by(s, [0, 0.45, 0.41]), by(s, [0.5, 0.36, 0.06]), 0.3, { kind: 0, tone: 1.02 }, 10, 28);
    pillow(o, by(s, [0, 0.45, 0.44]), by(s, [0.445, 0.305, 0.05]), 0.28, GLASS, 8, 28);
    const crack = [
      [0.28, 0.93, 0.2],
      [0.33, 0.85, 0.36],
      [0.26, 0.84, 0.4],
      [0.34, 0.78, 0.45],
    ];
    for (let i = 1; i < crack.length; i++)
      rope(o, by(s, [crack[i - 1], crack[i]]), 0.012 * s, 3, 6, { kind: 8 });
    const ear = [
      [0, 0],
      [0, 0.25],
      [0.06, 0.27],
      [0.11, 0.25],
      [0.12, 0.16],
      [0.18, 0.15],
      [0.2, 0.1],
      [0.2, 0],
    ];
    for (const q of [-1, 1])
      spin(o, by(s, ear), by(s, [q * 0.57, 0.44, -0.03]), [q, 0, 0], { kind: 1, tone: 0.86 }, 26);
    return o;
  },
  eyes: (s, how) => eyes(s, [0.17, 0.06, 0.155, 0.03], how),
  // a jeweller's glass on a hinge: down for work, up for company
  glass(s) {
    const o = pile();
    rope(
      o,
      by(s, [
        [0, 0, 0],
        [0.02, -0.06, 0.1],
        [0, -0.16, 0.13],
      ]),
      0.022 * s,
      8,
      8,
      STEEL,
    );
    const tube = [
      [0, 0.1],
      [0.02, 0.15],
      [0.14, 0.17],
      [0.17, 0.16],
      [0.17, 0.12],
      [0.13, 0.11],
      [0.13, 0],
    ];
    spin(o, by(s, tube), by(s, [0, -0.3, 0.06]), [0, 0, 1], { kind: 0, tone: 0.86 }, 24);
    return o;
  },
  antenna(s) {
    const o = pile();
    rope(
      o,
      by(s, [
        [0, 0, 0],
        [0.01, 0.13, 0],
        [-0.09, 0.22, 0],
        [-0.08, 0.36, 0],
      ]),
      0.03 * s,
      18,
      9,
      STEEL,
    );
    pillow(o, by(s, [-0.08, 0.44, 0]), by(s, [0.095, 0.095, 0.095]), 0.35, SHELL, 10, 18);
    return o;
  },
  hand(s, q) {
    const o = pile();
    egg(o, [0, 0, 0], by(s, [0.12, 0.125, 0.12]), { kind: 1, tone: 1.2 }, 12, 18);
    egg(o, by(s, [q * -0.09, 0.07, 0.05]), by(s, [0.05, 0.075, 0.05]), { kind: 1, tone: 1.2 }, 8, 12);
    return o;
  },
  foot(s) {
    const o = pile();
    pillow(o, by(s, [0, 0.12, 0.07]), by(s, [0.155, 0.1, 0.22]), 0.5, SHELL, 12, 24);
    pillow(o, by(s, [0, 0.03, 0.07]), by(s, [0.165, 0.03, 0.23]), 0.35, { kind: 5 }, 6, 22);
    return o;
  },
  // the tool of the trade, its point at 0 and its handle along x
  burin(s) {
    const o = pile();
    rope(
      o,
      by(s, [
        [0, 0, 0],
        [0.24, 0, 0],
        [0.48, 0, 0],
      ]),
      (u) => s * (0.006 + 0.02 * Math.min(1, u * 4)),
      14,
      8,
      PAPER,
    );
    const knob = [
      [0, 0],
      [0, 0.045],
      [0.05, 0.05],
      [0.12, 0.06],
      [0.2, 0.12],
      [0.27, 0.135],
      [0.33, 0.11],
      [0.36, 0.05],
      [0.365, 0],
    ];
    spin(o, by(s, smoothPts(knob, 3)), by(s, [0.44, 0, 0]), [1, 0, 0], { kind: 0, tone: 0.5 }, 22);
    return o;
  },
  mug(s) {
    const o = pile();
    const cup = [
      [0, 0],
      [0, 0.13],
      [0.03, 0.15],
      [0.26, 0.16],
      [0.27, 0.15],
      [0.26, 0.135],
      [0.2, 0.13],
      [0.2, 0],
    ];
    spin(o, by(s, cup), [0, 0, 0], [0, 1, 0], { kind: 2, tone: 1.1 }, 26);
    const ear = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 6 - 0.5) * Math.PI;
      return [0.15 + Math.cos(a) * 0.09, 0.14 + Math.sin(a) * 0.085, 0];
    });
    rope(o, by(s, ear), 0.022 * s, 16, 8, { kind: 2, tone: 1.1 });
    return o;
  },
  // what the point turns up: a curl of copper
  curl(s) {
    const path = Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.95;
      return by(s, [Math.cos(a) * 0.07, i * 0.022 - 0.12, Math.sin(a) * 0.07]);
    });
    return rope(pile(), path, (u) => s * 0.02 * (1 - 0.7 * u), 44, 6, { kind: 1, tone: 1.1 });
  },
};

/* ---- the dog, facing the visitor, his length along z ---- */
export const dog = {
  body(s) {
    const o = pile();
    pillow(o, [0, 0, 0], by(s, [0.25, 0.21, 0.51]), 0.55, PAPER, 16, 34);
    pillow(o, by(s, [0, 0.09, -0.03]), by(s, [0.265, 0.145, 0.43]), 0.5, TEAL, 12, 30);
    // the plus on his hip, and the two holes beside it
    for (const q of [-1, 1]) {
      box(o, by(s, [q * 0.268, -0.02, -0.25]), by(s, [0.05, 0.2, 0.07]), { kind: 5 }, 1.5);
      box(o, by(s, [q * 0.268, -0.02, -0.25]), by(s, [0.052, 0.07, 0.2]), { kind: 5 }, 1.5);
      egg(o, by(s, [q * 0.262, 0.03, 0.08]), 0.036 * s, { kind: 1 }, 6, 10);
    }
    rope(
      o,
      by(s, [
        [0, 0.06, 0.4],
        [0, 0.18, 0.53],
        [0, 0.32, 0.6],
      ]),
      0.15 * s,
      10,
      16,
      PAPER,
    );
    // a collar in the first colour, with a tag
    const ring = Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * TAU;
      return by(s, [Math.cos(a) * 0.185, 0.23 + Math.sin(a) * 0.06, 0.55 + Math.sin(a) * -0.16]);
    });
    rope(o, ring, 0.045 * s, 40, 8, SHELL);
    egg(o, by(s, [0, 0.08, 0.76]), by(s, [0.055, 0.065, 0.02]), GLOW, 8, 14);
    return o;
  },
  head(s) {
    const o = pile();
    pillow(o, by(s, [0, 0.24, 0.02]), by(s, [0.31, 0.27, 0.26]), 0.5, PAPER, 20, 34);
    pillow(o, by(s, [0, 0.3, 0.26]), by(s, [0.24, 0.155, 0.04]), 0.3, GLASS, 8, 24);
    pillow(o, by(s, [0, 0.07, 0.34]), by(s, [0.17, 0.095, 0.2]), 0.55, PAPER, 12, 24);
    egg(o, by(s, [0, 0.13, 0.54]), by(s, [0.07, 0.05, 0.05]), { kind: 5 }, 8, 14);
    rope(
      o,
      by(s, [
        [-0.1, 0.02, 0.5],
        [0, 0.0, 0.555],
        [0.1, 0.02, 0.5],
      ]),
      0.012 * s,
      8,
      6,
      { kind: 8 },
    );
    return o;
  },
  eyes: (s, how) => eyes(s, [0.105, 0.036, 0.085, 0.025], how),
  ear(s, q) {
    const o = pile();
    rope(
      o,
      by(s, [
        [0, 0, 0],
        [q * 0.08, -0.03, 0],
        [q * 0.12, -0.2, 0],
        [q * 0.1, -0.4, 0.02],
      ]),
      (u) => s * (0.055 + 0.075 * Math.sin(Math.PI * Math.min(1, u * 0.92))),
      18,
      12,
      TEAL,
    );
    return o;
  },
  antenna(s) {
    const o = pile();
    rope(
      o,
      by(s, [
        [0, 0, 0],
        [0, 0.08, 0],
        [0.02, 0.15, 0],
      ]),
      0.02 * s,
      8,
      8,
      STEEL,
    );
    pillow(o, by(s, [0.02, 0.21, 0]), by(s, [0.07, 0.07, 0.07]), 0.35, SHELL, 8, 16);
    return o;
  },
  paw(s) {
    const o = pile();
    pillow(o, by(s, [0, 0.055, 0.03]), by(s, [0.1, 0.06, 0.14]), 0.55, TEAL, 10, 20);
    return o;
  },
  tip(s) {
    return egg(pile(), [0, 0, 0], 0.075 * s, GLOW, 10, 14);
  },
};

/* ---- the penguin ---- */
export const penguin = (s) => {
  const o = pile(),
    B = { kind: 2, tone: 1.05 };
  spin(
    o,
    smoothPts(
      [
        [0, 0],
        [0.02, 0.3],
        [0.12, 0.43],
        [0.34, 0.47],
        [0.62, 0.4],
        [0.86, 0.345],
        [1.06, 0.335],
        [1.24, 0.27],
        [1.34, 0.13],
        [1.37, 0],
      ],
      4,
    ).map((p) => p.map((x) => x * s)),
    [0, 0, 0],
    [0, 1, 0],
    B,
    30,
  );
  egg(o, [0, s * 0.4, s * 0.19], [s * 0.33, s * 0.4, s * 0.32], { kind: 4 }, 16, 22);
  for (const q of [-1, 1]) {
    egg(o, [q * s * 0.13, s * 1.06, s * 0.27], [s * 0.085, s * 0.1, s * 0.07], { kind: 4 }, 8, 12);
    egg(o, [q * s * 0.115, s * 1.055, s * 0.325], s * 0.042, { kind: 5 }, 6, 10);
    egg(o, [q * s * 0.18, s * 0.01, s * 0.25], [s * 0.17, s * 0.06, s * 0.22], { kind: 1, tone: 1.1 }, 8, 14);
  }
  spin(
    o,
    [
      [0, s * 0.1],
      [s * 0.1, s * 0.07],
      [s * 0.2, 0],
    ],
    [0, s * 0.94, s * 0.3],
    [0, -0.18, 1],
    { kind: 1, tone: 1.1 },
    12,
  );
  return o;
};
export const flipper = (s) => {
  const o = pile();
  egg(o, [0, -s * 0.27, 0], [s * 0.1, s * 0.32, s * 0.17], { kind: 2, tone: 1 }, 12, 16);
  return o;
};
