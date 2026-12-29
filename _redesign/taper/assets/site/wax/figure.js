/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch (and a penguin) as little wax figures, cast in pieces so that they can move. Each piece stands around its own joint.
import { bone, egg, noise, smax, smin } from '../kit/shape.js';
import { skin } from './skin.js';
import { Volume } from './volume.js';

const box = (x, y, z, a, b, c, r) => {
  const [p, q, s] = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r];
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
// a run that has set on the outside, from y0 down to y1, with a drop at its end
const run = (x, y, z, px, pz, y0, y1, r) =>
  smin(
    bone(x, y, z, px, y0, pz, px, y1, pz, r * 0.7, r * 0.8),
    Math.hypot(x - px, (y - y1) * 0.8, z - pz) - r * 1.15,
    0.03,
  );

/* name: [the box it fits in, how far a point is from it] */
const PIECES = {
  // ---- Botch: feet 0, head joint at 0.52, the top of the head at 1.12
  'botch.body': [
    [-0.32, -0.02, -0.28, 0.32, 0.5, 0.28],
    (x, y, z) => {
      const d = smin(
        egg(x, y, z, 0, 0.22, 0, 0.235, 0.215, 0.195),
        egg(x, y, z, 0, 0.2, 0.07, 0.17, 0.15, 0.17),
        0.05,
      );
      return smin(d, bone(x, y, z, 0, 0.36, 0, 0, 0.46, 0, 0.075, 0.07), 0.04);
    },
  ],
  'botch.head': [
    [-0.56, -0.12, -0.4, 0.56, 0.72, 0.42],
    (x, y, z) => {
      let d = box(x, y - 0.29, z, 0.375, 0.285, 0.29, 0.16);
      d = smax(d, -box(x, y - 0.285, z - 0.31, 0.285, 0.195, 0.075, 0.07), 0.03); // where the screen sits
      const e = Math.abs(x);
      d = smin(d, Math.max(Math.hypot(y - 0.28, z) - 0.125, Math.abs(e - 0.4) - 0.045) - 0.012, 0.03); // the ears
      d = smin(d, bone(x, y, z, -0.08, 0.52, 0, -0.12, 0.66, 0, 0.035, 0.028), 0.05);
      // it has stood near a flame before
      d = smin(d, run(x, y, z, -0.2, 0.265, 0.5, 0.4, 0.032), 0.025);
      d = smin(d, run(x, y, z, 0.13, 0.285, 0.52, 0.47, 0.03), 0.025);
      d = smin(d, run(x, y, z, 0.365, 0.12, 0.44, 0.12, 0.034), 0.025);
      return smin(d, run(x, y, z, -0.368, -0.1, 0.44, 0.2, 0.03), 0.025);
    },
  ],
  'botch.arm': [
    [-0.13, -0.36, -0.13, 0.13, 0.09, 0.13],
    (x, y, z) =>
      smin(
        bone(x, y, z, 0, 0, 0, 0, -0.2, 0.01, 0.055, 0.05),
        Math.hypot(x, y + 0.245, z - 0.015) - 0.075,
        0.03,
      ),
  ],
  'botch.foot': [
    [-0.15, -0.22, -0.15, 0.15, 0.07, 0.22],
    (x, y, z) =>
      Math.max(
        smin(
          bone(x, y, z, 0, 0.02, 0, 0, -0.12, 0, 0.065, 0.06),
          egg(x, y, z, 0, -0.16, 0.045, 0.098, 0.075, 0.14),
          0.04,
        ),
        -y - 0.2,
      ),
  ],
  // ---- Fetch: the shoulders at 0.44, looking along +z
  'fetch.body': [
    [-0.26, -0.26, -0.5, 0.26, 0.26, 0.4],
    (x, y, z) => {
      const d = smin(
        egg(x, y, z, 0, 0, 0.12, 0.165, 0.165, 0.2),
        egg(x, y, z, 0, 0.0, -0.22, 0.155, 0.15, 0.2),
        0.12,
      );
      return smin(d, run(x, y, z, 0.155, -0.1, 0.02, -0.12, 0.028), 0.02);
    },
  ],
  'fetch.head': [
    [-0.3, -0.24, -0.26, 0.3, 0.34, 0.44],
    (x, y, z) => {
      let d = box(x, y - 0.06, z, 0.195, 0.17, 0.185, 0.095);
      d = smin(d, box(x, y + 0.03, z - 0.24, 0.1, 0.07, 0.13, 0.055), 0.05); // the nose end
      return smin(d, bone(x, y, z, 0, 0.2, -0.02, 0.01, 0.28, -0.02, 0.022, 0.018), 0.03);
    },
  ],
  'fetch.nose': [
    [-0.09, -0.07, -0.07, 0.09, 0.07, 0.08],
    (x, y, z) => egg(x, y, z, 0, 0, 0, 0.045, 0.034, 0.034),
  ],
  'fetch.ear': [
    [-0.12, -0.34, -0.16, 0.12, 0.09, 0.16],
    (x, y, z) =>
      smin(egg(x, y, z, 0.01, -0.13, 0, 0.042, 0.15, 0.088), egg(x, y, z, 0, 0, 0, 0.05, 0.05, 0.07), 0.05),
  ],
  'fetch.leg': [
    [-0.12, -0.44, -0.13, 0.12, 0.1, 0.18],
    (x, y, z) =>
      Math.max(
        smin(
          bone(x, y, z, 0, 0, 0, 0, -0.33, 0, 0.066, 0.045),
          egg(x, y, z, 0, -0.375, 0.035, 0.066, 0.05, 0.09),
          0.03,
        ),
        -y - 0.4,
      ),
  ],
  'fetch.collar': [
    [-0.24, -0.08, -0.24, 0.24, 0.08, 0.24],
    (x, y, z) => Math.hypot(Math.hypot(x, z) - 0.135, y * 0.8) - 0.034,
  ],
  'fetch.tail': [
    [-0.09, -0.09, -0.34, 0.09, 0.5, 0.09],
    (x, y, z) =>
      smin(
        bone(x, y, z, 0, 0, 0, 0, 0.16, -0.16, 0.034, 0.03),
        bone(x, y, z, 0, 0.16, -0.16, 0, 0.38, -0.15, 0.03, 0.024),
        0.03,
      ),
  ],
  // ---- the penguin of the featured game
  'fizz.body': [
    [-0.34, -0.02, -0.32, 0.34, 0.74, 0.34],
    (x, y, z) => {
      const d = smin(
        egg(x, y, z, 0, 0.26, 0, 0.225, 0.26, 0.2),
        egg(x, y, z, 0, 0.52, 0, 0.175, 0.17, 0.165),
        0.1,
      );
      const e = Math.abs(x);
      return Math.max(smin(d, bone(e, y, z, 0.2, 0.36, 0, 0.27, 0.16, 0.02, 0.045, 0.032), 0.03), -y);
    },
  ],
  'fizz.front': [
    [-0.24, -0.02, -0.02, 0.24, 0.72, 0.34],
    (x, y, z) =>
      Math.max(
        smin(
          egg(x, y, z, 0, 0.24, 0.045, 0.165, 0.215, 0.175),
          egg(Math.abs(x), y, z, 0.062, 0.53, 0.05, 0.085, 0.1, 0.125),
          0.05,
        ),
        -y - 0.01,
      ),
  ],
  'fizz.beak': [
    [-0.2, -0.02, 0.05, 0.2, 0.6, 0.4],
    (x, y, z) =>
      Math.min(
        egg(x, y, z, 0, 0.47, 0.19, 0.06, 0.03, 0.075),
        Math.max(egg(Math.abs(x), y, z, 0.085, 0.02, 0.15, 0.07, 0.035, 0.1), -y),
      ),
  ],
};

export class Figure {
  // spec: { name, cell, seed }
  constructor({ name, cell, seed = 1 }) {
    const [room, far] = PIECES[name];
    this.v = new Volume(room, cell, true);
    this.v.each(this.v.g, (x, y, z) => far(x, y, z) + 0.005 * noise(x * 7 + seed, y * 7, z * 7));
  }
  at() {
    return { ...skin(this.v), y: 0, wicks: [] };
  }
}
