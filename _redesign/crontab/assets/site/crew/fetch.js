/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog as a wind-up tin toy: a lit visor, an aerial, a spring for a tail and a key on his back. He looks along +x.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, join, ring, mesh } from '../kit/geo.js';
import { TIN, tin, metal, lit, rivet, coil, windKey } from './tin.js';

const HIP = 0.33;
const both = (f) => [-1, 1].flatMap(f);

const trunk = () =>
  join([
    tin(at(box(0.62, 0.29, 0.31, 0.1, 4), 0, 0.1, 0), 'cream'),
    tin(at(box(0.27, 0.3, 0.32, 0.09, 4), -0.03, 0.105, 0), 'orange'),
    ...both((s) => tin(at(box(0.016, 0.3, 0.322, 0.07, 3), s * 0.135 - 0.03, 0.105, 0), 'deep')),
    ...both((s) => both((x) => rivet(x * 0.23, 0.1, s * 0.156))),
    metal(at(can(0.11, 0.11, 0.1, 22), 0.3, 0.19, 0, 0, 0, -0.9)),
    tin(at(ring(0.12, 0.027, 28, 10), 0.315, 0.2, 0, 0, Math.PI / 2, -0.9 + Math.PI / 2), 'red'),
    metal(at(ball(0.042, 14, 10), 0.4, 0.075, 0), 'brass'),
  ]);

const skull = () =>
  join([
    tin(at(box(0.29, 0.25, 0.28, 0.08, 4), 0.03, 0.08, 0), 'cream'),
    tin(at(box(0.31, 0.02, 0.295, 0.01), 0.03, 0.17, 0), 'orange'),
    tin(at(box(0.2, 0.12, 0.18, 0.05, 3), 0.235, 0.035, 0), 'cream'),
    tin(at(ball(0.036, 14, 10), 0.335, 0.075, 0), 'dark', 0.12),
    // the visor goes round from one side to the other
    tin(at(box(0.15, 0.1, 0.3, 0.04, 3), 0.115, 0.115, 0), 'dark', 0.15),
    lit(at(box(0.13, 0.042, 0.31, 0.02, 2), 0.13, 0.12, 0), 'mint', 1.3),
    ...both((s) => [
      tin(
        at(new T.ConeGeometry(0.075, 0.19, 4), -0.055, 0.27, s * 0.095, s * 0.18, 0, 0.12, [1, 1, 0.5]),
        'orange',
      ),
      metal(at(can(0.045, 0.045, 0.02, 16), -0.03, 0.07, s * 0.145, Math.PI / 2)),
    ]),
    metal(at(can(0.009, 0.011, 0.2, 8), -0.08, 0.3, 0, 0, 0, 0.16)),
    lit(at(ball(0.032, 14, 10), -0.096, 0.405, 0), 'red', 0.7),
  ]);
const chin = () =>
  join([
    tin(at(box(0.17, 0.036, 0.15, 0.014), 0.085, -0.015, 0), 'orange'),
    tin(at(box(0.11, 0.016, 0.08, 0.007), 0.1, 0.01, 0), 'red', 0.5),
  ]);
const leg = () =>
  join([
    metal(at(can(0.032, 0.032, 0.24, 12), 0, -0.12, 0)),
    metal(at(can(0.05, 0.05, 0.03, 16), 0, 0, 0, Math.PI / 2), 'brass'),
    tin(at(box(0.15, 0.08, 0.12, 0.035, 3), 0.025, -0.29, 0), 'orange'),
  ]);
const part = (g, x, y, z, parent) => {
  const k = new T.Group();
  k.position.set(x, y, z);
  if (g) k.add(mesh(g, TIN));
  parent.add(k);
  return k;
};

export class Fetch {
  constructor(size = 1) {
    this.size = size;
    this.g = new T.Group();
    this.g.scale.setScalar(size);
    this.body = part(trunk(), 0, HIP, 0, this.g);
    this.legs = [
      [0.21, 0.105],
      [0.21, -0.105],
      [-0.21, 0.105],
      [-0.21, -0.105],
    ].map(([x, z]) => part(leg(), x, HIP, z, this.g));
    this.head = part(skull(), 0.36, 0.3, 0, this.body);
    this.jaw = part(chin(), 0.14, -0.025, 0, this.head);
    this.key = part(windKey(1.05), -0.03, 0.25, 0, this.body);
    this.key.rotation.x = -Math.PI / 2;
    this.tail = part(null, -0.31, 0.19, 0, this.body);
    const s = mesh(metal(coil(0.034, 6, 0.009)), TIN);
    s.scale.y = 0.2;
    this.tail.add(s);
    this.tail.add(mesh(tin(at(ball(0.05, 16, 12), 0, 0.23, 0), 'orange'), TIN));
    Object.assign(this, { step: 0, says: 9, flips: 9, sat: 0 });
  }
  bark() {
    this.says = 0;
  }
  flip() {
    this.flips = 0;
  }
  // where his teeth are, in the space his group stands in
  teeth(o) {
    this.g.updateWorldMatrix(true, true);
    return this.jaw.localToWorld(o.set(0.13, 0.03, 0));
  }
  update(t, dt, { walk = 0, look = 0, nod = 0, sit = 0, wag = 1, tilt = 0 } = {}) {
    this.says += dt;
    this.flips += dt;
    this.sat += (sit - this.sat) * Math.min(1, dt * 7);
    this.step += dt * walk * 13;
    const go = Math.min(1, walk);
    const s = Math.sin(this.step) * go;
    const f = Math.min(1, this.flips / 0.75);
    const air = Math.sin(f * Math.PI);
    this.legs.forEach((l, i) => {
      const side = i === 0 || i === 3 ? 1 : -1;
      l.rotation.z = side * s * 0.7 + air * (i < 2 ? 0.8 : -0.8) + (i > 1 ? this.sat * 1.25 : 0);
      l.position.y = HIP - (i > 1 ? this.sat * 0.2 : 0);
    });
    this.body.position.set(0, HIP + Math.abs(s) * 0.02 - this.sat * 0.07 + air * 0.62, 0);
    this.body.rotation.z = this.sat * 0.42 + f * Math.PI * 2 * (f < 1 ? 1 : 0);
    for (const l of this.legs) l.position.y += air * 0.62;
    const word = this.says < 0.5 ? Math.abs(Math.sin(this.says * 12.6)) : 0;
    this.head.rotation.set(tilt, look, nod - this.sat * 0.36 + word * 0.22);
    this.jaw.rotation.z = -word * 0.55 - 0.04;
    this.tail.rotation.set(Math.sin(t * (6 + wag * 9)) * 0.5 * wag, 0, 0.75 - this.sat * 0.3);
    this.key.rotation.z = t * 3.2;
  }
}
