/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Gloves and boots: everybody in this comic wears the same ones, in tints of their own.
import * as T from '../kit/three.min.js';
import { at, blob, box, ring } from '../kit/geo.js';
import { bone, egg, smax, smin } from '../kit/shape.js';
import { merge, P } from '../pen.js';
import { INKS, solid } from './gear.js';

const gripF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.085, 0.092, 0.07);
  for (let i = 0; i < 4; i++)
    f = smin(
      f,
      bone(
        x,
        y,
        z,
        -0.055 + i * 0.037,
        0.045 - Math.abs(i - 1.4) * 0.008,
        0.055,
        -0.05 + i * 0.034,
        -0.03,
        0.085,
        0.027,
        0.025,
      ),
      0.012,
    );
  f = smin(f, bone(x, y, z, 0.075, -0.02, 0.02, 0.04, 0.035, 0.1, 0.032, 0.026), 0.02);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const turnCuff = (x, y, z) =>
  smax(Math.abs(Math.hypot(x, z) - 0.078) - 0.02, Math.abs(y + 0.115) - 0.035, 0.02);
const openF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.08, 0.085, 0.045);
  const F = [
    [-0.055, 0.06, -0.1, 0.19],
    [-0.018, 0.08, -0.028, 0.235],
    [0.02, 0.078, 0.04, 0.225],
    [0.053, 0.055, 0.105, 0.175],
  ];
  for (const [x0, y0, x1, y1] of F) f = smin(f, bone(x, y, z, x0, y0, 0, x1, y1, 0.02, 0.029, 0.024), 0.02);
  f = smin(f, bone(x, y, z, 0.06, -0.03, 0.01, 0.155, 0.045, 0.03, 0.034, 0.027), 0.025);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const pointF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.08, 0.088, 0.065);
  f = smin(f, bone(x, y, z, -0.04, 0.06, 0.02, -0.055, 0.25, 0.03, 0.03, 0.025), 0.02);
  for (let i = 1; i < 4; i++)
    f = smin(
      f,
      bone(x, y, z, -0.045 + i * 0.036, 0.05, 0.055, -0.04 + i * 0.033, -0.02, 0.08, 0.027, 0.025),
      0.012,
    );
  f = smin(f, bone(x, y, z, 0.07, -0.02, 0.02, 0.03, 0.03, 0.1, 0.032, 0.026), 0.02);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const bootF = (x, y, z) => {
  let f = bone(x, y, z, 0, 0.12, -0.03, 0, 0.02, -0.02, 0.075, 0.08);
  f = smin(f, egg(x, y, z, 0, -0.02, 0.1, 0.092, 0.075, 0.13), 0.07);
  return smax(f, -0.075 - y, 0.012);
};

const kept = {};
const carved = (name, ...how) => (kept[name] ??= blob(...how)).clone(); // carved once, tinted many times
const BIG = 1.12; // hands are drawn a little too big: they do the talking

/* one hand with three shapes, `hold` picks which is seen */
export class Hand extends T.Group {
  constructor(right, tone = INKS.glove) {
    super();
    const o = { id: 54 };
    this.shapes = {
      grip: solid(P(carved('grip', gripF, [-0.13, -0.17, -0.1], [0.14, 0.13, 0.15], 0.0125), tone, o)),
      open: solid(P(carved('open', openF, [-0.16, -0.17, -0.1], [0.21, 0.28, 0.1], 0.0125), tone, o)),
      point: solid(P(carved('point', pointF, [-0.14, -0.17, -0.1], [0.14, 0.3, 0.15], 0.0125), tone, o)),
    };
    for (const m of Object.values(this.shapes)) {
      m.scale.x = right ? -1 : 1;
      m.visible = false;
      this.add(m);
    }
    this.scale.setScalar(BIG);
  }
  hold(shape) {
    for (const [name, m] of Object.entries(this.shapes)) m.visible = name === shape;
  }
}

export const boot = (tone = INKS.boot, sole = INKS.scarf) =>
  solid(
    merge([
      P(carved('boot', bootF, [-0.13, -0.1, -0.14], [0.13, 0.22, 0.26], 0.016), tone, { id: 55, dark: 0.45 }),
      P(at(box(0.18, 0.03, 0.37, 0.014), 0, -0.085, 0.045), sole, { id: 76 }),
      P(at(ring(0.078, 0.022, 22, 7), 0, 0.13, -0.03, Math.PI / 2), tone, { id: 77, dark: 0.3 }),
    ]),
  );
