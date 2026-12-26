/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot as a wind-up tin toy. A key turns in his back, the clock on his chest is never right, and his neck is a spring.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { at, ball, box, can, join, ring, mesh } from '../kit/geo.js';
import { TIN, tin, metal, lit, rivet, coil, windKey } from './tin.js';

const HIP = 0.36; // how high his hips are
const NECK = 0.07; // how long the spring in his neck is when he is calm
const both = (f) => [-1, 1].flatMap(f);

const trunk = () =>
  join([
    tin(at(box(0.6, 0.5, 0.42, 0.08, 4), 0, 0.27, 0), 'orange'),
    ...[0.08, 0.46].map((y) => tin(at(box(0.62, 0.028, 0.44, 0.012), 0, y, 0), 'deep')),
    tin(at(box(0.44, 0.31, 0.03, 0.025), 0, 0.27, 0.206), 'cream'),
    ...both((s) => [0.135, 0.405].map((y) => rivet(s * 0.195, y, 0.224))),
    metal(at(ring(0.108, 0.013, 36, 8), 0, 0.295, 0.226), 'brass'),
    tin(at(can(0.104, 0.104, 0.012, 32), 0, 0.295, 0.222, Math.PI / 2), 'cream', 0.2),
    ...Array.from({ length: 12 }, (_, i) =>
      tin(
        at(box(0.008, i % 3 ? 0.014 : 0.026, 0.004), 0, 0.085, 0, 0, 0, (i * TAU) / 12).translate(
          0,
          0.295,
          0.23,
        ),
        'dark',
      ),
    ),
    ...['red', 'brass', 'mint'].map((c, i) =>
      lit(at(ball(0.018, 12, 8), (i - 1) * 0.07, 0.145, 0.224), c, 0.8),
    ),
    metal(at(can(0.062, 0.062, 0.7, 20), 0, 0.42, 0, 0, 0, Math.PI / 2)),
    tin(at(box(0.44, 0.07, 0.32, 0.03), 0, 0, 0), 'dark'),
    metal(at(can(0.13, 0.15, 0.03, 24), 0, 0.53, 0)),
  ]);

const skull = () =>
  join([
    metal(at(can(0.13, 0.11, 0.03, 24), 0, 0.005, 0)),
    tin(at(box(0.52, 0.36, 0.42, 0.09, 4), 0, 0.2, 0), 'orange'),
    tin(at(box(0.54, 0.024, 0.44, 0.01), 0, 0.325, 0), 'deep'),
    tin(at(box(0.42, 0.2, 0.03, 0.05, 4), 0, 0.225, 0.205), 'dark', 0.18),
    ...both((s) => [
      metal(at(ring(0.066, 0.014, 28, 8), s * 0.1, 0.23, 0.224), 'brass'),
      lit(at(ball(0.06, 20, 14), s * 0.1, 0.23, 0.206, 0, 0, 0, [1, 1, 0.5]), 'mint', 1.1),
      tin(at(ball(0.026, 12, 10), s * 0.1 + 0.008, 0.225, 0.232, 0, 0, 0, [1, 1, 0.5]), 'dark', 0.1),
      metal(at(can(0.075, 0.075, 0.05, 22), s * 0.275, 0.21, 0, 0, 0, Math.PI / 2)),
      tin(at(ball(0.04, 14, 10), s * 0.305, 0.21, 0), 'red'),
    ]),
    // a grille for a mouth
    tin(at(box(0.25, 0.055, 0.02, 0.015), 0, 0.075, 0.212), 'dark'),
    ...[-2, -1, 0, 1, 2].map((i) => metal(at(box(0.016, 0.05, 0.02, 0.006), i * 0.046, 0.075, 0.22))),
    metal(at(can(0.012, 0.014, 0.2, 8), 0.12, 0.46, -0.04)),
    metal(at(can(0.04, 0.05, 0.03, 16), 0.12, 0.385, -0.04)),
    lit(at(ball(0.044, 16, 12), 0.12, 0.575, -0.04), 'red', 0.7),
  ]);

const arm = () =>
  join([
    metal(at(ball(0.07, 18, 12), 0, 0, 0)),
    tin(at(can(0.046, 0.042, 0.17, 16), 0, -0.12, 0), 'orange'),
    metal(at(ball(0.05, 14, 10), 0, -0.215, 0)),
    tin(at(can(0.042, 0.054, 0.17, 16), 0, -0.31, 0), 'orange'),
    metal(at(can(0.06, 0.06, 0.02, 18), 0, -0.4, 0), 'brass'),
    metal(
      at(new T.TorusGeometry(0.058, 0.02, 10, 20, 4.5), 0, -0.465, 0, 0, 0, Math.PI * 0.5 + 0.9),
      'brass',
    ),
  ]);
const leg = () =>
  join([
    metal(at(can(0.05, 0.05, 0.24, 16), 0, -0.12, 0)),
    metal(at(can(0.066, 0.066, 0.03, 18), 0, -0.13, 0), 'brass'),
    tin(at(box(0.21, 0.11, 0.33, 0.045, 3), 0, -0.3, 0.05), 'deep'),
    tin(at(box(0.215, 0.022, 0.335, 0.01), 0, -0.345, 0.05), 'dark'),
  ]);
const hand = (l, w) => {
  const k = new T.Group();
  k.position.set(0, 0.295, 0.234);
  k.add(mesh(tin(at(box(w, l, 0.006), 0, l * 0.38, 0), 'dark'), TIN));
  return k;
};
const part = (g, x, y, z, parent) => {
  const k = new T.Group();
  k.position.set(x, y, z);
  k.add(mesh(g, TIN));
  parent.add(k);
  return k;
};

export class Botch {
  constructor(size = 1) {
    this.g = new T.Group();
    this.g.scale.setScalar(size);
    this.body = part(trunk(), 0, HIP, 0, this.g);
    this.legs = [-1, 1].map((s) => part(leg(), s * 0.145, HIP, 0, this.g));
    this.L = part(arm(), -0.37, 0.42, 0, this.body);
    this.R = part(arm(), 0.37, 0.42, 0, this.body);
    this.key = part(windKey(1.25), 0, 0.29, -0.2, this.body);
    this.key.rotation.y = Math.PI;
    this.hands = [hand(0.085, 0.012), hand(0.06, 0.016)];
    this.body.add(...this.hands);
    this.neck = part(coil(0.085, 5), 0, 0.54, 0, this.body);
    this.head = part(skull(), 0, 0.54 + NECK, 0, this.body);
    Object.assign(this, { long: NECK, v: 0, step: 0, shy: 0 });
    this.settle();
  }
  // his head flies up on its spring
  pop(hard = 1) {
    this.v += 5.2 * hard;
  }
  settle() {
    this.neck.scale.y = Math.max(0.02, this.long);
    this.head.position.y = 0.54 + this.long;
  }
  // walk: how briskly he goes; look: which way he turns his head
  update(t, dt, { walk = 0, look = 0, nod = 0, wind = 1 } = {}) {
    this.v += ((NECK - this.long) * 120 - this.v * 3.4) * dt;
    this.long = Math.max(0.015, Math.min(0.95, this.long + this.v * dt));
    const loose = this.long - NECK;
    this.settle();
    this.head.rotation.set(nod + loose * Math.sin(t * 13) * 0.5, look, loose * Math.sin(t * 17) * 0.7);
    this.step += dt * walk * 9;
    const s = Math.sin(this.step) * Math.min(1, walk);
    this.legs[0].rotation.x = s * 0.62;
    this.legs[1].rotation.x = -s * 0.62;
    this.body.position.y = HIP + Math.abs(s) * 0.022;
    this.body.rotation.z = s * 0.07;
    this.key.rotation.z = -t * 2.6 * wind;
    this.hands[0].rotation.z = -t * 3.1;
    this.hands[1].rotation.z = t * 0.7;
  }
}
