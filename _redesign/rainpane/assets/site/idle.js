/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Somebody draws on the glass while you are not looking.
import { mix } from './kit/shape.js';
import { now } from './page.js';
import { doodle } from './doodles.js';

const NAMES = ['heart', 'smile', 'fish', 'boat'],
  WAIT = 14; // seconds without a hand on the glass

export class Idle {
  constructor(water, written, dice) {
    this.water = water;
    this.written = written;
    this.dice = dice;
    this.lines = [];
    this.t = 0;
    this.count = 0;
  }
  touched() {
    this.t = 0;
  }
  // a free place for a drawing, or nothing
  #start() {
    const { W, H } = now,
      { dice } = this,
      s = H * mix(0.12, 0.19, dice()),
      taken = this.written.lines.flatMap((l) => l.p);
    for (let tries = 0; tries < 14; tries++) {
      const x = dice() * (W - s),
        y = H * 0.1 + dice() * (H * 0.85 - s),
        over = ([a, b, c, d]) => a < (x + s) / H && c > x / H && b < (y + s) / H && d > y / H;
      if (this.water.keep.some(over)) continue;
      if (taken.some(([a, b]) => a > x - 20 && a < x + s + 20 && b > y - 20 && b < y + s + 20)) continue;
      this.lines.push(
        ...doodle(NAMES[this.count++ % NAMES.length], x, y, s, s * 0.07).map((l) => ({ ...l, i: 0 })),
      );
      return;
    }
  }
  step(dt, quiet) {
    if (quiet && (this.t += dt) > WAIT) {
      this.t = WAIT - 10;
      this.#start();
    }
    const l = this.lines[0];
    if (!l) return;
    const { H } = now,
      { water, dice } = this;
    for (let n = Math.max(1, Math.round(dt * 34)); n-- && l.i < l.p.length - 1;) {
      const [a, b] = [l.p[l.i], l.p[++l.i]];
      water.rub(a[0] / H, a[1] / H, b[0] / H, b[1] / H, l.w / H / 2, 1, 1);
    }
    if (l.i < l.p.length - 1) return;
    const e = l.p.reduce((a, b) => (b[1] > a[1] ? b : a));
    if (dice() < 0.5) water.drop(e[0] / H, e[1] / H, 0.005, { wait: dice() * 2, slow: 0.05 });
    this.lines.shift();
  }
}
