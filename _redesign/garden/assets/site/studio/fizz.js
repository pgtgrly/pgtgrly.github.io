/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured app's own penguin, for as long as it has one. He sits in the sand beside the letters he belongs to.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { at, ball, join, mesh, paint, painted } from '../kit/geo.js';

const BLUE = '#2f7fd0',
  DEEP = '#173f86',
  WHITE = '#f6f8fb',
  ORANGE = '#f79a1c',
  BLACK = '#0d1526';
const egg = (x, y, z, a, b, c, colour, rough = 0.45) =>
  paint(at(ball(1, 22, 16), x, y, z, 0, 0, 0, [a, b, c]), colour, rough);

export class Fizz {
  constructor(w) {
    this.w = w;
    const g = (this.group = new T.Group()),
      skin = painted({ coat: 0.35, vary: 0.04 });
    g.add(
      mesh(
        join([
          egg(0, 0.56, 0, 0.42, 0.56, 0.38, BLUE),
          egg(0, 0.5, 0.09, 0.33, 0.45, 0.32, WHITE),
          egg(-0.18, 0.05, 0.2, 0.13, 0.06, 0.17, ORANGE, 0.4),
          egg(0.18, 0.05, 0.2, 0.13, 0.06, 0.17, ORANGE, 0.4),
        ]),
        skin,
      ),
    );
    this.head = new T.Group();
    this.head.position.set(0, 1.12, 0.02);
    this.head.add(
      mesh(
        join([
          egg(0, 0, 0, 0.35, 0.32, 0.32, BLUE),
          ...[-0.12, 0.12].flatMap((x) => [
            egg(x, 0.02, 0.2, 0.145, 0.16, 0.13, WHITE),
            egg(x * 0.88, 0.055, 0.312, 0.054, 0.068, 0.034, BLACK, 0.1),
          ]),
          egg(0, -0.05, 0.36, 0.085, 0.048, 0.11, ORANGE, 0.35),
        ]),
        skin,
      ),
    );
    this.wings = [-1, 1].map((s) => {
      const q = new T.Group();
      q.add(mesh(egg(s * 0.05, -0.24, 0, 0.06, 0.29, 0.14, DEEP), skin));
      q.position.set(s * 0.39, 0.82, 0);
      return q;
    });
    g.add(this.head, ...this.wings);
    this.out = 0; // 0 under the sand, 1 on it
    this.want = 0;
    this.t = 9;
  }
  put(x, z, k) {
    this.group.position.set(x, 0, z);
    this.group.scale.setScalar(k);
    this.k = k;
  }
  step(dt) {
    const { w, group } = this;
    this.t += dt;
    if (this.want && !this.out) this.t = 0;
    this.out += (this.want - this.out) * (w.still ? 1 : Math.min(1, dt * 7));
    if (!this.want && this.out < 0.02) this.out = 0;
    group.visible = this.out > 0.02;
    if (!group.visible) return;
    // glad to be out, and then he looks about
    const glad = 1 - smooth(2.6, 3.4, this.t),
      j = Math.abs(Math.sin(this.t * 8)) * glad;
    group.position.y = mix(-1.5, 0.02, this.out) * this.k + j * 0.16 * this.k;
    this.head.rotation.set(-0.6, Math.sin(w.t * 0.8) * 0.3 * (1 - glad), 0);
    this.wings.forEach(
      (q, i) => (q.rotation.z = (i ? 1 : -1) * (0.15 + glad * (1.2 + 0.7 * Math.sin(this.t * 24)))),
    );
  }
}
