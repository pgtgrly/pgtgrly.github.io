/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hero of the comic: a small tinkerer in a boiler suit, goggles up, hair that has seen a bang or two. About 1.42 tall.
import * as T from '../kit/three.min.js';
import { at, box, can, ring, V } from '../kit/geo.js';
import { ball as B, bone, egg, smax, smin, smooth, TAU } from '../kit/shape.js';
import { merge, P, tint } from '../pen.js';
import { Face } from './face.js';
import { Figure } from './figure.js';
import { carve, INKS as I, lock, solid } from './gear.js';
import { Limb } from './limb.js';

const headF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0.05, -0.02, 0.335, 0.335, 0.335);
  f = smin(f, egg(x, y, z, 0, -0.15, 0.055, 0.225, 0.18, 0.23), 0.14);
  const X = Math.abs(x);
  f = smin(f, B(X, y, z, 0.165, -0.09, 0.18, 0.11), 0.1);
  f = smin(f, B(0 * x + x, y, z, 0, -0.3, 0.16, 0.075), 0.09);
  f = smin(f, bone(x, y, z, 0, 0, 0.31, 0, -0.05, 0.385, 0.03, 0.056), 0.04);
  f = smin(f, egg(X, y, z, 0.335, -0.03, -0.03, 0.045, 0.088, 0.065), 0.03);
  return smax(f, -egg(X, y, z, 0.385, -0.03, 0.0, 0.03, 0.055, 0.04), 0.02);
};
const LOCKS = [
  [
    [-0.05, 0.3, 0.1],
    [-0.02, 0.5, 0.13],
    [0.1, 0.64, 0.08],
    [0.25, 0.69, 0.02],
  ],
  [
    [0.12, 0.28, 0.08],
    [0.2, 0.44, 0.1],
    [0.33, 0.52, 0.06],
    [0.46, 0.5, 0.02],
  ],
  [
    [-0.18, 0.26, 0.06],
    [-0.24, 0.43, 0.08],
    [-0.2, 0.57, 0.02],
    [-0.08, 0.68, -0.04],
  ],
  [
    [-0.05, 0.28, -0.1],
    [-0.02, 0.46, -0.16],
    [0.1, 0.6, -0.22],
    [0.24, 0.62, -0.28],
  ],
  [
    [0.24, 0.14, -0.04],
    [0.36, 0.24, -0.06],
    [0.45, 0.26, -0.1],
    [0.52, 0.22, -0.14],
  ],
  [
    [-0.27, 0.12, -0.02],
    [-0.38, 0.22, -0.02],
    [-0.43, 0.32, -0.06],
    [-0.42, 0.43, -0.1],
  ],
  [
    [0.06, 0.12, -0.3],
    [0.12, 0.2, -0.43],
    [0.2, 0.2, -0.52],
    [0.28, 0.14, -0.56],
  ],
  [
    [-0.14, 0.02, -0.28],
    [-0.2, 0.06, -0.4],
    [-0.24, 0.02, -0.48],
    [-0.28, -0.08, -0.5],
  ],
];
const hairF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0.065, -0.035, 0.368, 0.362, 0.358);
  f = smax(f, -egg(x, y, z, 0, -0.1, 0.34, 0.35, 0.3, 0.42), 0.04);
  f = smax(f, -0.2 - y - 0.1 * smooth(0.0, 0.3, -z), 0.03);
  for (const [i, L] of LOCKS.entries()) f = smin(f, lock(x, y, z, L, i > 3 ? 0.1 : 0.125), 0.035);
  return f;
};
const bodyF = (x, y, z) => {
  let f = egg(x, y, z, 0, -0.06, 0, 0.235, 0.235, 0.2);
  f = smin(f, egg(x, y, z, 0, 0.16, 0, 0.185, 0.2, 0.155), 0.14);
  f = smin(f, B(Math.abs(x), y, z, 0.17, 0.24, 0, 0.085), 0.08);
  return f;
};
const scarfF = (x, y, z) => {
  let f = smax(
    Math.hypot(Math.hypot(x, z) - 0.135, (y - 0.012 * Math.sin(Math.atan2(z, x) * 3)) * 0.8) - 0.062,
    -1,
    0.01,
  );
  return f;
};

/* goggles, pushed up over the fringe */
const goggles = () => {
  const gog = [];
  for (const s of [-1, 1]) {
    gog.push(P(at(ring(0.088, 0.024, 26, 9), s * 0.112, 0.262, 0.315, -0.5, s * 0.3), I.brass, { id: 61 }));
    gog.push(
      P(at(new T.SphereGeometry(0.088, 20, 8, 0, TAU, 0, 1.0), 0, -0.055, 0), I.glass, {
        id: 62 + (s > 0),
      }).applyMatrix4(
        new T.Matrix4()
          .makeTranslation(s * 0.112, 0.262, 0.315)
          .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.PI / 2 - 0.5, 0, -s * 0.3))),
      ),
    );
  }
  gog.push(P(at(box(0.05, 0.035, 0.04, 0.01), 0, 0.275, 0.345, -0.5), I.steel, { id: 64 }));
  gog.push(
    P(
      at(ring(0.374, 0.022, 48, 6), 0, 0.16, -0.035, Math.PI / 2 - 0.3, 0, 0, [1, 0.99, 1]),
      tint(30, 60, 80),
      { id: 65 },
    ),
  );
  return merge(gog);
};
const suit = () => {
  const belt = P(
    at(ring(0.215, 0.03, 40, 8), 0, -0.1, 0, Math.PI / 2, 0, 0, [1.07, 1, 0.92]),
    tint(30, 70, 90),
    {
      id: 71,
    },
  );
  return merge([
    carve(bodyF, [-0.32, -0.34, -0.26], [0.32, 0.42, 0.26], 0.022, I.suit, { id: 53 }),
    belt,
    P(at(box(0.085, 0.07, 0.03, 0.01), 0, -0.1, 0.215), I.brass, { id: 72 }),
    P(at(box(0.13, 0.1, 0.022, 0.012), 0.085, 0.13, 0.148, -0.12, 0.32), I.suit, { id: 73 }),
    P(at(box(0.13, 0.03, 0.03, 0.01), 0.085, 0.175, 0.15, -0.12, 0.32), I.suit, { id: 74 }),
    P(at(can(0.014, 0.014, 0.16, 8), 0.1, 0.2, 0.165, -0.1, 0, -0.1), I.steel, { id: 75 }),
  ]);
};
let kit; // carved once, used in every panel
const pieces = () =>
  (kit ??= {
    head: carve(headF, [-0.45, -0.45, -0.42], [0.45, 0.45, 0.52], 0.021, I.skin, { id: 51 }),
    hair: carve(hairF, [-0.5, -0.32, -0.62], [0.6, 0.76, 0.42], 0.023, I.hair, {
      dark: 0.92,
      id: 52,
      line: 1.1,
    }),
    goggles: goggles(),
    body: suit(),
    scarf: carve(scarfF, [-0.22, -0.09, -0.22], [0.22, 0.09, 0.22], 0.016, I.scarf, { id: 56 }),
  });

export class Hero extends Figure {
  constructor() {
    const k = pieces();
    super({ body: k.body, sleeve: I.suit });
    const scarf = solid(k.scarf);
    scarf.position.y = 0.015;
    this.neck.add(scarf);
    this.hair = solid(k.hair);
    this.face = new Face(headF, { freckle: 1, fy: -0.1 });
    this.head.add(solid(k.head), this.hair, solid(k.goggles), this.face.mesh);
    this.tails = [0, 1].map((i) => new Limb(I.scarf, { id: 78 + i, len: 0.4 }, 12, 6));
    this.add(...this.tails.map((l) => l.mesh));
    this.pose();
  }
  feel(face) {
    this.face.set(face);
  }
  // the two ends of the scarf
  trail(wind, wave) {
    const knot = this.on(this.neck, 0, 0.02, -0.14);
    this.tails.forEach((tail, i) => {
      const t = wave + i * 1.3;
      const lift = (k, y) =>
        knot
          .clone()
          .addScaledVector(wind, k)
          .add(V(0, y, 0));
      const end = lift(0.8 - i * 0.2, 0.09 * Math.sin(t * 2 + 1.7) - i * 0.07);
      end.z -= 0.02;
      tail.set(
        knot,
        lift(0.35, 0.05 * Math.sin(t * 2) + 0.03 - i * 0.04),
        end,
        0.04,
        0.055,
        0.06 - i * 0.012,
        0,
      );
    });
  }
}
