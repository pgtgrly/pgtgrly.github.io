/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front rows, seen from behind: solid black heads that clap when they are asked to. Two of them came from the studio.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, V } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { INKS as I, solid } from '../cast/gear.js';
import { Limb } from '../cast/limb.js';
import { merge, P, tint } from '../pen.js';

const SEATS = 15;
const [ROBOT, DOG] = [5, 6]; // which seats the studio has
const APART = 0.74;
const HAT = tint(80, 30, 0);

const bun = (o) => [P(at(ball(0.17, 14, 10), 0, 0.34, 0), I.black, o)];
const curls = (o) =>
  Array.from({ length: 9 }, (_, q) =>
    P(at(ball(0.12, 10, 8), Math.cos(q * 0.4) * 0.3, Math.sin(q * 0.4) * 0.3 + 0.02, 0), I.black, o),
  );
const hat = () => [
  P(at(can(0.2, 0.25, 0.2, 18), 0, 0.28, 0), HAT, { dark: 0.6, id: 116 }),
  P(at(can(0.4, 0.4, 0.03, 24), 0, 0.19, 0), HAT, { dark: 0.6, id: 116 }),
];
const buns = (o) => [-1, 1].map((s) => P(at(ball(0.1, 12, 9), s * 0.29, 0.18, 0), I.black, o));
const HAIR = [bun, curls, hat, buns, () => []];

const back = (o) => P(at(ball(0.4, 20, 12).scale(1.25, 0.85, 0.7), 0, -0.62, 0), I.black, o);
const person = (i, o) => [
  P(ball(0.27, 20, 14).scale(0.94, 1.08, 1), I.black, o),
  back(o),
  ...HAIR[i % HAIR.length](o),
];
// a square head with round ears and a bent aerial
const robot = (o) => [
  P(box(0.64, 0.5, 0.4, 0.13, 4), I.black, o),
  back(o),
  ...[-1, 1].map((s) => P(at(can(0.12, 0.12, 0.08, 20), s * 0.35, 0, 0, 0, 0, Math.PI / 2), I.black, o)),
  P(at(can(0.017, 0.017, 0.3, 8), -0.16, 0.36, 0, 0, 0, 0.3), I.black, o),
  P(at(box(0.13, 0.13, 0.13, 0.03, 3), -0.21, 0.55, 0, 0, 0, 0.35), I.orange, { id: 117 }),
];
// a small square head with ears that hang down, and an aerial that doesn't
const dog = (o) => [
  P(box(0.5, 0.42, 0.36, 0.13, 4), I.black, o),
  back(o),
  ...[-1, 1].map((s) =>
    P(at(ball(0.2, 14, 10).scale(0.38, 1, 0.5), s * 0.29, -0.02, 0, 0, 0, s * 0.22), I.black, o),
  ),
  P(at(can(0.017, 0.017, 0.16, 8), 0.1, 0.28, 0), I.black, o),
  P(at(box(0.11, 0.11, 0.11, 0.03, 3), 0.1, 0.4, 0), I.orange, { id: 118 }),
];

class Guest extends T.Group {
  constructor(i, dice) {
    super();
    const o = { dark: 1, id: 101 + i };
    const make = { [ROBOT]: robot, [DOG]: dog }[i];
    this.add(solid(merge(make ? make(o) : person(i, o))));
    this.hands = [-1, 1].map((side) => {
      const arm = new Limb(I.black, o, 6, 7);
      const palm = solid(P(ball(0.085, 12, 9), I.black, o));
      this.add(arm.mesh, palm);
      return { side, arm, palm };
    });
    const row = i % 2;
    const wander = make ? 0 : (dice() - 0.5) * 0.2;
    this.low = -0.12 + dice() * 0.14 + row * -0.12;
    this.position.set((i - (SEATS - 1) / 2) * APART + wander, this.low, 3.3 + row * 0.4);
    this.own = dice() * 9; // nobody claps in time
  }
  step(t, clapping) {
    const lift = clapping ? Math.abs(Math.sin(t * 11 + this.own)) : 0;
    this.position.y = this.low + (clapping ? 0.09 * lift : 0.012 * Math.sin(t * 1.4 + this.own));
    this.rotation.z = 0.05 * Math.sin(t * 0.9 + this.own);
    for (const { side, arm, palm } of this.hands) {
      arm.mesh.visible = palm.visible = clapping;
      if (!clapping) continue;
      palm.position.set(side * (0.06 + 0.2 * lift), 0.52, -0.12);
      arm.set(V(side * 0.3, -0.4, 0), V(side * 0.55, 0.1, 0), palm.position, 0.09, 0.07, 0.06, 0);
    }
  }
}
export const crowd = () => {
  const dice = rng(3);
  return Array.from({ length: SEATS }, (_, i) => new Guest(i, dice));
};
