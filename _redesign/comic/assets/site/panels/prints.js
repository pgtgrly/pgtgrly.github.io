/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Any other app, in the strip: its picture cut out of something thick, one to a window, each printed in other inks and turned a little further.
import * as T from '../kit/three.min.js';
import { clamp, smooth, TAU } from '../kit/shape.js';
import { tint } from '../pen.js';
import { mark } from './lettering.js';
import { sp, spring } from './props.js';

// top tint, foot tint, sides
const LOOKS = [
  [tint(0, 5, 100), tint(0, 70, 100), tint(0, 100, 90)],
  [tint(0, 0, 0), tint(0, 60, 30), tint(20, 100, 40)],
  [tint(10, 0, 90), tint(80, 0, 90), tint(100, 60, 60)],
  [tint(0, 40, 0), tint(0, 100, 30), tint(80, 90, 0)],
  [tint(0, 0, 40), tint(70, 0, 20), tint(100, 70, 0)],
];
const TURN = 0.34; // from one window to the next

export class Prints extends T.Group {
  constructor(app, count) {
    super();
    this.toys = Array.from({ length: count }, (_, i) => {
      const [a, b, side] = LOOKS[i % LOOKS.length];
      const g = mark(app, { a, b, side, id: 20 + i * 2, line: 1.4 });
      g.spin = sp();
      g.jump = 0;
      g.up = 0;
      this.add(g);
      return g;
    });
  }
  get ready() {
    return true;
  }
  fit({ xs, half }) {
    this.xs = xs;
    this.size = Math.min(1.75, ((half * 2) / xs.length) * 0.86);
    this.toys.forEach((g) => g.scale.setScalar(this.size));
  }
  settle() {}
  #push(g, way) {
    g.spin.v += way * 9;
    g.jump = 2.6;
  }
  hitBy(ray) {
    const hit = ray.intersectObjects(this.toys, true)[0]?.object;
    this.toys.forEach((g, i) => (!hit || hit === g) && this.#push(g, i % 2 ? 1 : -1));
  }
  passed(from, to, S) {
    const [a, b] = from < to ? [from, to] : [to, from];
    this.toys.forEach((g, i) => {
      if (this.xs[i] <= a || this.xs[i] > b) return;
      this.#push(g, Math.sign(to - from));
      S.sound('tap');
    });
  }
  printed(i, q) {
    return q;
  }
  step(dt, S, t, m) {
    const middle = (this.toys.length - 1) / 2;
    this.toys.forEach((g, i) => {
      const x = this.xs[i];
      // a push may turn it all the way round, and then it comes to rest facing out again
      g.spin.to = Math.round(g.spin.x / TAU) * TAU;
      spring(g.spin, 26, 2.4, dt);
      g.jump -= 9 * dt;
      g.up = Math.max(0, g.up + g.jump * dt);
      const near = m ? smooth(0.9, 0.2, Math.abs(m.x - x)) * clamp(m.x - x, -0.5, 0.5) : 0;
      const float = 0.05 * Math.sin(t * 1.7 + i * 0.9);
      g.position.set(x, 0.62 * this.size + 0.22 + float + g.up, 0.1);
      g.rotation.set(
        0.05 * Math.sin(t * 1.1 + i),
        (i - middle) * TURN + near + g.spin.x,
        0.04 * Math.sin(t * 1.3 + i * 2),
      );
    });
  }
}
