/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, for this room: the footstool that came with the armchair. Feet at y = 0, facing +z, in metres.
import { Puppet } from '../kit/mascot.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, paint, pipe, ring, turn } from '../kit/geo.js';
import { brick } from '../set/blocks.js';
import { cord, wear } from './wear.js';

const BRASS = '#b98a3e',
  PIPING = '#7a3410',
  TEAL = '#1f6a66',
  CREAM = '#e9d8b4',
  DARK = '#22100b',
  LAMP = '#f2b24a'; // the colour of the radio's dial
const LEG = 0.19;
export const BACK = 0.36; // how high his cushion is, for whatever has been put on it

const tail = (t, fast, wide) => [Math.cos(t * fast * 0.7) * wide * 0.3, 0, Math.sin(t * fast) * wide];
export const POSES = {
  // a footstool
  stand: () => ({ head: [0.5, 0, 0], tail: [0, 0, 0], eyes: 'shut' }),
  watch: (t) => ({
    head: [0, 0, Math.sin(t * 0.7) * 0.05],
    tail: tail(t, 9, 0.22),
    earL: [0, 0, Math.sin(t * 1.9) * 0.05],
    earR: [0, 0, Math.sin(t * 1.9 + 1) * 0.05],
    lift: Math.sin(t * 2) * 0.003,
  }),
  // carrying something, and proud of it
  carry: (t) => ({
    ...POSES.watch(t),
    head: [-0.16, 0.2, 0.1 + Math.sin(t * 1.1) * 0.05],
    body: [0, 0, Math.sin(t * 1.6) * 0.03],
    tail: tail(t, 13, 0.4),
  }),
  hop: (t) => ({
    ...POSES.watch(t),
    lift: Math.abs(Math.sin(t * 8)) * 0.07,
    legFL: [-0.3],
    legFR: [-0.3],
    legBL: [0.3],
    legBR: [0.3],
    earL: [0, 0, -0.7 * Math.abs(Math.sin(t * 8))],
    earR: [0, 0, 0.7 * Math.abs(Math.sin(t * 8))],
    tail: tail(t, 26, 0.9),
    eyes: 'happy',
  }),
};

function cushion(p) {
  const g = box(0.31, 0.15, 0.45, 0.055, 7),
    a = g.attributes.position;
  // stuffed: it rises to the middle, and two buttons pull it back down
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    if (y < 0) continue;
    let d = 0.03 * (1 - (x / 0.155) ** 2) * (1 - (z / 0.225) ** 2);
    for (const s of [-0.09, 0.09]) d -= 0.03 * Math.exp(-(x * x + (z - s) ** 2) * 700);
    a.setY(i, y + (d * y) / 0.075);
  }
  g.computeVertexNormals();
  const body = p.joints.body;
  wear(body, 'cord', cord(g, 0.1));
  wear(body, 'wood', at(brick(0.27, 0.03, 0.4, 0.008, 0.06), 0, -0.082, 0));
  const seam = [];
  for (let i = 0; i < 48; i++) {
    const c = Math.cos((i / 48) * TAU),
      s = Math.sin((i / 48) * TAU),
      k = (v, r) => Math.sign(v) * Math.abs(v) ** 0.42 * r;
    seam.push(V(k(c, 0.157), 0, k(s, 0.227)));
  }
  wear(body, 'gloss', [
    ...[0.045, -0.055].map((y) => paint(at(pipe(seam, 0.0055, 8, 120, true), 0, y, 0), PIPING, 0.75)),
    ...[-0.09, 0.09].map((z) =>
      paint(at(ball(0.013, 16, 10), 0, 0.083, z, 0, 0, 0, [1, 0.6, 1]), PIPING, 0.6),
    ),
    // a curtain ring for a collar, with its clip still on
    paint(at(ring(0.068, 0.0075, 44, 12), 0, 0.045, 0.228, 0.5), BRASS, 0.25, 1),
    paint(at(ring(0.013, 0.003, 20, 8), 0, -0.032, 0.27), BRASS, 0.25, 1),
  ]);
}

// a tassel: a brass cap, a waist, and a skirt of threads
const tassel = (s) => {
  const r = 0.021,
    out = [
      paint(ball(0.016, 18, 12), BRASS, 0.28, 1),
      paint(
        at(
          turn(
            [
              [0.004, 0],
              [0.02, -0.012],
              [0.023, -0.028],
              [0.015, -0.04],
              [0.018, -0.05],
            ],
            22,
          ),
          0,
          -0.006,
          0,
        ),
        TEAL,
        0.8,
      ),
      paint(at(ring(0.0155, 0.003, 22, 8), 0, -0.046, 0, Math.PI / 2), BRASS, 0.3, 1),
    ];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      q = Math.sqrt((i + 0.5) / 26);
    out.push(
      paint(
        pipe(
          [
            V(Math.cos(a) * 0.014 * q, -0.05, Math.sin(a) * 0.014 * q),
            V(Math.cos(a) * r * q, -0.09, Math.sin(a) * r * q),
            V(
              Math.cos(a) * r * 1.25 * q + s * 0.006,
              -0.145 - 0.008 * Math.sin(i * 7),
              Math.sin(a) * r * 1.25 * q,
            ),
          ],
          0.0038,
          5,
          6,
        ),
        i % 5 ? TEAL : '#2c8a80',
        0.85,
      ),
    );
  }
  return out;
};

function face(p) {
  p.add('head', 'body', [0, 0.075, 0.235]);
  const g = box(0.2, 0.17, 0.16, 0.055, 6);
  wear(p.joints.head, 'cord', at(cord(g, 0.085), 0, 0.075, 0.03));
  wear(p.joints.head, 'gloss', [
    paint(at(box(0.105, 0.07, 0.09, 0.03, 5), 0, 0.036, 0.13), CREAM, 0.8),
    paint(at(ball(0.021, 20, 14), 0, 0.06, 0.178, 0, 0, 0, [1.15, 0.85, 0.8]), DARK, 0.18),
    // sockets for the two small lamps
    ...[-1, 1].map((s) =>
      paint(at(can(0.024, 0.026, 0.012, 26), s * 0.05, 0.1, 0.11, Math.PI / 2), BRASS, 0.28, 1),
    ),
  ]);
  const lamps = (name, pieces) => {
    p.add(name, 'head', [0, 0.1, 0.116]);
    wear(
      p.joints[name],
      'gloss',
      [-1, 1].map((s) => at(pieces(s), s * 0.05, 0, 0)),
    );
  };
  lamps('open', () => paint(ball(0.0185, 20, 14).scale(1, 1, 0.5), LAMP, 0.3, 0, 1.5));
  lamps('shut', () => paint(at(brick(0.034, 0.007, 0.006, 0.002), 0, -0.004, 0.003), DARK, 0.5));
  lamps('happy', () =>
    paint(
      pipe(
        [V(-0.018, -0.008, 0.004), V(-0.009, 0.007, 0.006), V(0.009, 0.007, 0.006), V(0.018, -0.008, 0.004)],
        0.005,
        8,
        14,
      ),
      LAMP,
      0.3,
      0,
      1.6,
    ),
  );
  for (const [n, s] of [
    ['earL', -1],
    ['earR', 1],
  ]) {
    p.add(n, 'head', [s * 0.108, 0.135, 0.02]);
    wear(p.joints[n], 'gloss', tassel(s));
  }
}

function legs(p) {
  const shape = [
    [0, 0],
    [0.024, 0],
    [0.026, -0.012],
    [0.016, -0.024],
    [0.025, -0.042],
    [0.022, -0.075],
    [0.012, -0.12],
    [0.0165, -0.127],
    [0.0105, -0.136],
    [0.0095, -0.165],
    [0, -0.166],
  ];
  for (const [end, z] of [
    ['F', 1],
    ['B', -1],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ]) {
      const name = 'leg' + end + side;
      p.add(name, 'body', [s * 0.108, -0.092, z * 0.17]);
      wear(p.joints[name], 'wood', at(turn(shape, 22), 0, 0, 0, z * -0.1, 0, s * 0.1));
      wear(
        p.joints[name],
        'gloss',
        at(
          paint(at(can(0.0115, 0.0135, 0.022, 18), 0, -0.172, 0), BRASS, 0.3, 1),
          0,
          0,
          0,
          z * -0.1,
          0,
          s * 0.1,
        ),
      );
    }
}

// his tail came off the back of the door
function spring(p) {
  p.add('tail', 'body', [0, 0.02, -0.226]);
  const coil = Array.from({ length: 150 }, (_, i) => {
    const t = i / 149,
      a = t * TAU * 13;
    return V(Math.cos(a) * 0.0135, t * 0.125, Math.sin(a) * 0.0135);
  });
  wear(
    p.joints.tail,
    'gloss',
    [
      paint(at(can(0.02, 0.022, 0.012, 22), 0, 0, 0), BRASS, 0.3, 1),
      paint(pipe(coil, 0.0032, 6, 420), '#c9c6bd', 0.2, 1),
      paint(at(ball(0.0185, 18, 12), 0, 0.137, 0, 0, 0, 0, [1, 1.15, 1]), CREAM, 0.5),
    ].map((g) => at(g, 0, 0, 0, -0.75)),
  );
}

export function pouf() {
  const p = new Puppet(POSES, { seed: 2 });
  p.add('body', null, [0, LEG + 0.096, 0]);
  cushion(p);
  face(p);
  legs(p);
  spring(p);
  return p.tick(0);
}
