/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last side: the press that prints the notes.
import { M4 } from './gl.js';
import * as F from './press.js';
import { Side } from './side.js';

export class Last extends Side {
  constructor(cx, plan, hear) {
    super(cx);
    this.plan = plan;
    this.hear = hear;
    const m = (p, o) => this.put({ mesh: this.mesh(p), halo: 2.6, ...o });
    this.parts = [
      [m(F.press()), 0, 0],
      [m(F.roller(46)), 58, -1],
      [m(F.roller(62)), -62, 1],
      [m(F.bed()), 8, 0],
      [m(F.sheetOut()), 16, 0],
    ];
    this.wheel = m(F.wheel());
    this.a = 0;
    this.v = 0;
    this.x = 0;
  }
  tap(x, y) {
    const [a, b, k] = this.plan.press;
    if (Math.hypot(x - a, y - b) > 230 * k) return false;
    this.run = 1.8;
    this.hear?.print();
    return true;
  }
  step(t, dt) {
    const [x, y, k] = this.plan.press;
    this.v += ((this.run > 0 ? 3.4 : 0.16) - this.v) * (1 - Math.exp(-dt * 3));
    this.run = Math.max(0, (this.run || 0) - dt);
    this.a += this.v * dt;
    const tip = M4.rx(0.2),
      base = M4.all(M4.move(x, y, 0), tip, M4.ry(-0.52 + 0.02 * Math.sin(t * 0.3)), M4.size(k));
    for (const [f, h, s] of this.parts)
      f.m = s
        ? M4.all(base, M4.move(0, h, 0), M4.rz(this.a * s))
        : M4.all(base, M4.move(h && h !== 16 ? Math.sin(this.a * 0.5) * 46 : 0, h, 0));
    this.wheel.m = M4.all(base, M4.move(0, 58, 104), M4.rz(-this.a));
  }
}
