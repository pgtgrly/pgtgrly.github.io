/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The jeep, open on top, older than the robot who drives it. It looks along +z and stands on its wheels at y = 0.
import { clay } from '../sculpt.js';
import { HARD, GLOW, PLAIN, FUR } from '../stuffs.js';
import { sin, cos, TAU, PI } from '../paintbox.js';

const paint = '#5e8272',
  pale = '#e9dbb4',
  dark = '#2a2528',
  steel = '#8d8578',
  seat = '#8a4a2c',
  mud = '#7d4a2e';
const AXLE = [1.02, -1.0],
  R = 0.4;
export const bones = [
  [-1, 0, 0.75, 0],
  [-1, 0.72, R, AXLE[0]],
  [-1, -0.72, R, AXLE[0]],
  [-1, 0.72, R, AXLE[1]],
  [-1, -0.72, R, AXLE[1]],
  [0, 0.36, 1.14, 0.42], // the steering wheel
];
export const LAMPS = [
  [0.52, 0.86, 1.62],
  [-0.52, 0.86, 1.62],
];
export const SEATS = { driver: [0.36, 0.86, -0.12], friend: [-0.36, 0.9, -0.1] };
export const { gait, pace, head, long } = { gait: 1, pace: 4, head: 1.2, long: 4 };

export function* model() {
  const m = clay(),
    p = { ink: paint, kind: HARD, edge: 0.05 };
  // tub, bonnet, wings
  m.box([0, 0.72, -0.75], [1.42, 0.42, 1.75], p);
  m.box([0, 0.82, 1.08], [1.02, 0.34, 1.02], { ...p, edge: 0.08 });
  m.box([0, 0.55, 0.3], [1.34, 0.16, 3.3], { ink: dark, kind: PLAIN, edge: 0.03 });
  m.box([0, 1.0, 1.05], [0.5, 0.05, 0.9], { ink: pale, kind: HARD, edge: 0.02 });
  m.box([0, 0.78, 1.62], [0.92, 0.36, 0.06], { ink: pale, kind: HARD, edge: 0.02 });
  for (let i = -3; i < 4; i++)
    m.box([i * 0.09, 0.78, 1.66], [0.03, 0.26, 0.03], { ink: dark, kind: PLAIN, edge: 0.008 });
  m.box([0, 0.5, 1.78], [1.56, 0.13, 0.1], { ink: steel, kind: HARD, edge: 0.03 });
  m.box([0, 0.52, -1.72], [1.5, 0.13, 0.1], { ink: steel, kind: HARD, edge: 0.03 });
  yield;
  m.pair((side) => {
    // a wing over each wheel, made of a bent strip
    for (const z of AXLE) {
      const net = Array.from({ length: 9 }, (_, i) => {
        const a = PI * (0.06 + (0.88 * i) / 8);
        return [0.5, 0.86].map((x) => [x, R + sin(a) * 0.56, z + cos(a) * 0.6]);
      });
      m.sheet(net, { ink: paint, kind: HARD, deep: 0.03, bone: 0 });
    }
    m.box([0.69, 0.98, 0.32], [0.05, 0.12, 0.46], p);
    m.box([0.68, 1.0, -0.86], [0.09, 0.22, 1.5], { ...p, ink: '#547566' });
    // lamps: a cup, and the light in it
    const [x, y, z] = LAMPS[0];
    m.tube([[x, y, z - 0.2], [x, y, z - 0.08], [x, y, z]], [0.06, 0.13, 0.145], { ink: pale, kind: HARD, round: 12 }); // prettier-ignore
    m.tube([[x, y, z - 0.03], [x, y, z + 0.012], [x, y, z + 0.022]], [0.12, 0.12, 0.05], { ink: '#fff0c2', kind: GLOW, round: 12 }); // prettier-ignore
    m.tube([[0.6, 0.66, -1.76], [0.6, 0.66, -1.79], [0.6, 0.66, -1.8]], [0.05, 0.05, 0.01], { ink: '#d8281c', kind: HARD, round: 8 }); // prettier-ignore
    // the frame of the windscreen, and the bar behind the seats
    m.tube(
      [
        [0.6, 0.98, 0.62],
        [0.58, 1.5, 0.48],
      ],
      [0.024, 0.022],
      { ink: paint, kind: HARD, round: 6 },
    );
    m.tube([[0.62, 0.95, -0.52], [0.6, 1.62, -0.6], [0.5, 1.74, -0.62], [0, 1.76, -0.62]], [0.03, 0.03, 0.03, 0.03], { ink: dark, kind: HARD, round: 6 }); // prettier-ignore
    m.box([0.36, 0.86, -0.12], [0.5, 0.14, 0.5], { ink: seat, kind: FUR, edge: 0.05 });
    m.box([0.36, 1.14, -0.4], [0.5, 0.5, 0.12], { ink: seat, kind: FUR, edge: 0.05 });
    m.box([0.36, 0.98, -1.18], [0.4, 0.2, 0.8], { ink: seat, kind: FUR, edge: 0.05 });
    // wheels
    for (const [i, zz] of AXLE.entries()) {
      const b = i ? [3, 4] : [1, 2],
        W = 0.72;
      const tyre = Array.from({ length: 6 }, (_, k) => [[-0.12, 0.33], [-0.125, 0.385], [-0.07, R], [0.07, R], [0.125, 0.385], [0.12, 0.33]][k]); // prettier-ignore
      m.tube(tyre.map(([dx]) => [W + dx, R, zz]), tyre.map(([, r]) => r), { ink: '#1f1a1c', kind: PLAIN, bone: b, round: 18 }); // prettier-ignore
      m.tube([[W + 0.1, R, zz], [W + 0.135, R, zz], [W + 0.14, R, zz], [W + 0.18, R, zz]], [0.29, 0.26, 0.12, 0.05], { ink: '#94754a', kind: HARD, bone: b, round: 14 }); // prettier-ignore
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        m.box([W + 0.14, R + sin(a) * 0.17, zz + cos(a) * 0.17], [0.02, 0.05, 0.05], { ink: dark, kind: PLAIN, bone: b, edge: 0.01 }); // prettier-ignore
      }
    }
    void side;
  });
  yield;
  m.tube(
    [
      [-0.58, 1.5, 0.48],
      [0.58, 1.5, 0.48],
    ],
    [0.022, 0.022],
    { ink: paint, kind: HARD, round: 6 },
  );
  m.tube(
    [
      [-0.6, 1.0, 0.61],
      [0.6, 1.0, 0.61],
    ],
    [0.03, 0.03],
    { ink: paint, kind: HARD, round: 6 },
  );
  const ring = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14) * TAU;
    return [0.36 + cos(a) * 0.17, 1.16 + sin(a) * 0.145, 0.32 + sin(a) * 0.085];
  });
  m.tube(
    ring,
    ring.map(() => 0.018),
    { ink: dark, kind: HARD, bone: 5, round: 6 },
  );
  m.tube(
    [
      [0.36, 1.16, 0.32],
      [0.36, 1.0, 0.56],
    ],
    [0.02, 0.02],
    { ink: dark, kind: HARD, round: 5 },
  );
  // spare wheel on the back, a can, and what the river left on it
  m.tube([[0.1, 0.95, -1.62], [0.1, 0.95, -1.64], [0.1, 0.95, -1.8], [0.1, 0.95, -1.82]], [0.2, 0.36, 0.36, 0.2], { ink: '#1f1a1c', kind: PLAIN, round: 16 }); // prettier-ignore
  m.box([-0.5, 0.95, -1.7], [0.26, 0.36, 0.14], { ink: '#b5532c', kind: HARD, edge: 0.03 });
  m.box([0, 0.46, 0.0], [1.4, 0.06, 1.2], { ink: mud, kind: PLAIN, edge: 0.02 });
  return m.done();
}
export function pose(turns, { roll = 0, steer = 0, rock = 0, nod = 0 }) {
  turns.fill(0);
  turns[0] = nod;
  turns[2] = rock;
  for (let i = 1; i < 5; i++) {
    turns[i * 3] = roll;
    if (i < 3) turns[i * 3 + 1] = steer * 0.4;
  }
  turns[17] = -steer * 1.4;
  return turns;
}
