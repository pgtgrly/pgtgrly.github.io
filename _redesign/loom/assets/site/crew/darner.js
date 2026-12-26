/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A smaller Fetch, for holes. Wherever the cloth is cut, she comes in from the nearer edge with a gold thread and darns it.
import { mouth } from './fetch.js';

const STEP = 1 / 14,
  STITCHES = 7;

export class Darner {
  constructor(w, kind, steps) {
    Object.assign(this, { w, kind, steps, hole: null, n: 0, wait: 0 });
  }
  place() {
    const { w } = this;
    this.f = w.band ? null : w.figures.add(this.kind, w.phone ? 0.42 : 0.5, true);
    this.hole = null;
  }
  step(dt) {
    const { w, f } = this,
      { call } = w.holes;
    if (!f) {
      while (call.length) w.holes.darn(call.shift());
      return;
    }
    if (!this.hole) {
      const o = call.shift();
      if (!o) return;
      const i = o.x / w.pitch;
      this.hole = o;
      this.dir = this.#side(o); // the way she runs in
      this.x = this.dir > 0 ? -f.w : w.D.nx + f.w; // where her teeth are
      this.stop = i - this.dir * Math.abs(o.a) * 0.55;
      this.at = 'comes';
      this.n = 0;
    }
    this.wait += dt;
    const go = dt * (w.phone ? 230 : 340);
    if (this.at === 'comes')
      this.x = this.dir > 0 ? Math.min(this.stop, this.x + go) : Math.max(this.stop, this.x - go);
    if (this.at === 'goes') this.x -= this.dir * go;
    if (this.wait < STEP) return;
    this.wait = 0;
    this.#show();
  }
  // from the nearer edge, unless something is sewn on there and nobody would see her
  #side(o) {
    const { labels } = this.w.spinner,
      high = this.f.h * this.w.pitch,
      row = labels.filter((l) => l.y < o.y + high * 0.3 && l.y + l.h > o.y - high * 0.6),
      left = row.some((l) => l.x < o.x),
      right = row.some((l) => l.x + l.w > o.x);
    if (left !== right) return left ? -1 : 1;
    return o.x < this.w.W / 2 ? 1 : -1;
  }
  #show() {
    const { w, f, hole: o, dir, n } = this,
      right = this.at === 'goes' ? dir < 0 : dir > 0,
      there = this.at === 'darns',
      p = there
        ? { head: [-1, n & 1 ? 6 : 3], tail: n & 1 ? 5 : -4, eyes: 'happy', right }
        : {
            feet: this.steps[n & 3],
            y: n & 1 ? -2 : 1,
            ear: n & 1 ? 7 : 4,
            tail: n & 1 ? 4 : -3,
            right,
            open: 1,
          },
      [a, b] = mouth({ ...p, head: [0, 4], y: 0 });
    w.figures.pose(f, p, this.x - a * f.k, o.y / w.pitch - b * f.k, !there);
    this.n++;
    if (this.at === 'comes' && this.x === this.stop) {
      this.at = 'darns';
      this.n = 0;
    } else if (there && this.n > STITCHES) {
      w.holes.darn(o);
      w.sound.play('darn', { pan: (o.x / w.W - 0.5) * 1.4 });
      this.at = 'goes';
    } else if (this.at === 'goes' && (this.x < -f.w * 1.3 || this.x > w.D.nx + f.w * 1.3)) {
      w.figures.pose(f, null);
      this.hole = null;
    }
  }
}
