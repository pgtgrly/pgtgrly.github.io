/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, for this room: a portable television with somebody in it. Feet at y = 0, facing +z, in metres.
// The joints have the names the kit's puppets use, so he can be posed, turned and made to look like any other.
import { Puppet } from '../kit/mascot.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, paint, pipe, ring, sheet, turn } from '../kit/geo.js';
import { brick } from '../set/blocks.js';
import { wear } from './wear.js';

const SHELL = '#d8541a',
  EDGE = '#efe2c4',
  DARK = '#2b120b',
  BRASS = '#b98a3e',
  CHROME = '#c9c6bd';
export const TALL = 0.92; // to the tips of his aerials
const W = 0.5,
  H = 0.4,
  LEG = 0.23,
  ARM = 0.17;

const rest = (t) => ({
  armL: [0, 0, -0.12],
  armR: [0, 0, 0.12],
  foreL: [-0.25],
  foreR: [-0.25],
  rodL: [0, 0, 0.42],
  rodR: [0, 0, -0.5 + Math.sin(t * 1.3) * 0.01],
});
export const POSES = {
  // a television
  stand: (t) => ({ ...rest(t), eyes: 'shut' }),
  // looking about, with his arms out
  watch: (t) => ({ ...rest(t), head: [0, 0, Math.sin(t * 0.8) * 0.03], lift: Math.sin(t * 1.7) * 0.004 }),
  // getting a better picture
  tune: (t) => {
    const s = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 5.3) * 0.14;
    return {
      ...rest(t),
      armR: [0, 0, 2.62 - s * 0.12],
      foreR: [0, 0, 1.16 - s * 0.2],
      rodR: [0, 0, -0.98 + s * 0.24],
      armL: [0, 0, -0.55],
      foreL: [-1.1, 0, 0.5],
      head: [0, 0.06, -0.07 + s * 0.05],
    };
  },
  wave: (t) => ({
    ...rest(t),
    armL: [0, 0, -2.3 - Math.sin(t * 7) * 0.12],
    foreL: [0, 0, -0.3 - Math.sin(t * 7) * 0.4],
    head: [0, 0, 0.09],
    eyes: 'happy',
  }),
  // his own hand on his own dial
  dial: (t) => ({
    ...rest(t),
    armR: [-0.55, 0, 0.5],
    foreR: [-1.75, 0, -0.75 + Math.sin(t * 9) * 0.06],
    head: [0.03, -0.1, 0],
  }),
  cheer: (t) => ({
    ...rest(t),
    armL: [0, 0, -2.7],
    armR: [0, 0, 2.7],
    rodL: [0, 0, 0.42 + Math.sin(t * 17) * 0.16],
    rodR: [0, 0, -0.5 + Math.sin(t * 15) * 0.16],
    lift: Math.abs(Math.sin(t * 6)) * 0.07,
    eyes: 'happy',
  }),
};

// the glass: nearly square, with full sides and a belly
const SW = 0.33,
  SH = 0.285,
  glass = (a, b) => [
    a * Math.sqrt(1 - b * b * 0.16) * SW * 0.545,
    b * Math.sqrt(1 - a * a * 0.16) * SH * 0.545,
    0.022 * (1 - a * a) * (1 - b * b) + 0.004,
  ];

function cabinet(p) {
  const head = p.joints.head,
    x = -0.05, // the glass sits left of the middle, and the knobs have the right
    y = H / 2 + 0.03,
    f = 0.155;
  wear(head, 'gloss', [
    paint(at(box(W, H, 0.31, 0.1, 7), 0, y, 0), SHELL, 0.24),
    paint(at(box(W - 0.035, H - 0.035, 0.05, 0.085, 6), 0, y, f - 0.018), EDGE, 0.3),
    // a rubber lip round the glass
    paint(
      at(
        pipe(
          Array.from({ length: 40 }, (_, i) => {
            const c = Math.cos((i / 40) * TAU),
              s = Math.sin((i / 40) * TAU),
              m = Math.max(Math.abs(c), Math.abs(s));
            return V(...glass(c / m, s / m));
          }),
          0.009,
          8,
          120,
          true,
        ),
        x,
        y,
        f + 0.004,
      ),
      DARK,
      0.5,
    ),
    // the swivel he turns on
    paint(at(can(0.07, 0.085, 0.035, 32), 0, 0.012, 0), BRASS, 0.3, 1),
    // slots for the loudspeaker, and the small knob
    ...[0, 1, 2, 3, 4].map((i) =>
      paint(at(brick(0.052, 0.007, 0.004, 0.002), 0.18, y - 0.075 - i * 0.017, f + 0.008), DARK, 0.6),
    ),
    paint(at(can(0.012, 0.014, 0.02, 20), 0.18, y - 0.022, f + 0.014, Math.PI / 2), BRASS, 0.28, 1),
    // the ring the channels are marked on
    paint(at(ring(0.034, 0.003, 40, 8), 0.18, y + 0.075, f + 0.008), DARK, 0.4),
    ...Array.from({ length: 12 }, (_, i) =>
      paint(
        at(
          brick(0.003, 0.008, 0.002, 0.0008),
          0.18 + Math.sin((i / 12) * TAU) * 0.042,
          y + 0.075 + Math.cos((i / 12) * TAU) * 0.042,
          f + 0.008,
          0,
          0,
          (-i / 12) * TAU,
        ),
        i ? DARK : SHELL,
        0.5,
      ),
    ),
    // where the arms come out
    ...[-1, 1].map((s) =>
      paint(at(can(0.032, 0.036, 0.02, 24), s * (W / 2 - 0.002), y - 0.02, 0, 0, 0, Math.PI / 2), DARK, 0.45),
    ),
    // and where the aerials do
    paint(at(ball(0.036, 24, 14), 0, y + H / 2 - 0.004, -0.05, 0, 0, 0, [1.5, 0.75, 1]), DARK, 0.35),
  ]);
  wear(
    head,
    'screen',
    at(
      sheet(28, 24, (u, v) => glass(u * 2 - 1, v * 2 - 1)),
      x,
      y,
      f + 0.004,
    ),
  );
  p.add('dial', 'head', [0.18, y + 0.075, f + 0.012]);
  wear(p.joints.dial, 'gloss', [
    paint(at(can(0.025, 0.029, 0.022, 30), 0, 0, 0.008, Math.PI / 2), BRASS, 0.26, 1),
    paint(at(brick(0.008, 0.046, 0.012, 0.003), 0, 0, 0.022), EDGE, 0.3),
  ]);
  for (const [n, s] of [
    ['rodL', -1],
    ['rodR', 1],
  ]) {
    p.add(n, 'head', [s * 0.024, y + H / 2 + 0.012, -0.05]);
    wear(p.joints[n], 'gloss', [
      paint(at(can(0.005, 0.006, 0.14, 12), 0, 0.07, 0), CHROME, 0.18, 1),
      paint(at(can(0.0032, 0.0032, 0.13, 10), 0, 0.2, 0), CHROME, 0.18, 1),
      paint(at(ball(0.013, 16, 12), 0, 0.268, 0), SHELL, 0.25),
    ]);
  }
}

// the arms are lamp necks: brass, ribbed, and good at staying where they are put
const neck = (len) =>
  paint(
    turn(
      Array.from({ length: 45 }, (_, i) => [0.0115 + 0.0028 * Math.abs(Math.sin(i * 0.9)), (-i / 44) * len]),
      16,
    ),
    BRASS,
    0.3,
    1,
  );

function limbs(p) {
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add('arm' + side, 'head', [s * (W / 2 + 0.008), H / 2 + 0.01, 0]);
    wear(p.joints['arm' + side], 'gloss', [
      neck(ARM),
      paint(at(ball(0.017, 16, 12), 0, -ARM, 0), BRASS, 0.3, 1),
    ]);
    p.add('fore' + side, 'arm' + side, [0, -ARM, 0]);
    wear(p.joints['fore' + side], 'gloss', [
      neck(ARM - 0.02),
      paint(at(can(0.026, 0.02, 0.022, 20), 0, 0.015 - ARM, 0), DARK, 0.4),
      paint(at(ball(0.036, 22, 16), 0, -ARM - 0.016, 0, 0, 0, 0, [1, 1.05, 0.8]), EDGE, 0.35),
      paint(
        at(ball(0.015, 14, 10), -s * 0.03, -ARM - 0.004, 0.012, 0, 0, s * 0.7, [0.8, 1.5, 0.8]),
        EDGE,
        0.35,
      ),
    ]);
    p.add('leg' + side, 'body', [s * 0.13, -0.012, 0]);
    const legs = [-1, 1].map((k) => [
      V(0, 0, k * 0.07),
      V(s * 0.055, 0.03 - LEG, k * 0.115),
      V(s * 0.062, 0.012 - LEG, k * 0.12),
    ]);
    wear(
      p.joints['leg' + side],
      'wood',
      legs.map(([a, b]) => pipe([a, a.clone().lerp(b, 0.5), b], (t) => 0.018 - 0.008 * t, 12, 8)),
    );
    wear(
      p.joints['leg' + side],
      'gloss',
      legs.map(([, b, c]) => paint(pipe([b, b.clone().lerp(c, 0.5), c], 0.0115, 12, 2), BRASS, 0.3, 1)),
    );
  }
}

export function telly() {
  const p = new Puppet(POSES, { seed: 1 });
  p.add('body', null, [0, LEG, 0]);
  wear(p.joints.body, 'wood', brick(0.36, 0.028, 0.25, 0.01, 0.06));
  p.add('head', 'body', [0, 0.01, 0]);
  cabinet(p);
  limbs(p);
  // his eyes are on the glass: these only say which ones (see SURF.screen)
  for (const e of ['open', 'happy', 'shut']) p.add(e, 'head', [0, 0, 0]);
  return p.tick(0);
}
