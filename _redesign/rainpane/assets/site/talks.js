/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop of the talks: thunder, and the glass is clear and black. Every talk stands in a breath of its own. Breathe where there is room, and for a moment you see what others have drawn there.
import { clamp, smooth } from './kit/shape.js';
import { now, tall, still, $$, TALKS } from './page.js';
import { doodle } from './doodles.js';

const OLD = ['fish', 'umbrella', 'heart', 'boat', 'smile', 'bird', 'cross'], // older drawings, one after another
  STAY = 4.5; // seconds that one can be seen

export class Talks {
  constructor(w) {
    this.w = w;
    this.near = 0;
    this.old = null;
    this.count = 0;
  }
  open(glass) {
    const b = glass.querySelector('.doodle').getBoundingClientRect(),
      s = Math.min(b.width, b.height) * (tall() ? 0.86 : 0.62);
    this.old = null;
    this.list = $$('.list li', glass).map((li) => {
      const r = li.getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom].map((v) => v / now.H);
    });
    this.mic = [(b.left + b.width / 2) / now.H, (b.top + b.height / 2) / now.H, s / now.H];
    // the heading stands on glass that somebody has breathed on, from its first letter to its last
    const p = this.w.written.head.flatMap((l) => l.p.map(([a, c]) => [a / now.H, c / now.H])),
      [x0, x1, y0, y1] = [0, 1].flatMap((k) => ['min', 'max'].map((m) => Math[m](...p.map((q) => q[k])))),
      r = (y1 - y0) * 0.95,
      n = Math.max(2, Math.ceil((x1 - x0) / r));
    this.head = Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * (i + 0.5)) / n, (y0 + y1) / 2, r]);
    this.since = 0;
    this.next = 0;
    return doodle('mic', b.left + (b.width - s) / 2, b.top + (b.height - s) / 2, s, Math.max(8, s * 0.045));
  }
  step(dt) {
    const { written, breath } = this.w,
      here = written.stop === TALKS;
    this.near = smooth(0.7, 0.25, Math.abs(now.u - TALKS));
    if (!here || !this.mic) return;
    this.since += dt;
    // the breaths are kept up: one for the drawing, and one for every talk
    if ((this.next -= dt) < 0 && written.fade > 0.2) {
      this.next = 0.5;
      const [x, y, s] = this.mic;
      breath.puff(x, y, s * 0.78, { on: this.since < 1 ? 0.9 : 0.1, stay: 0.7, strength: 0.6 });
      for (const [hx, hy, r] of this.head) breath.puff(hx, hy, r, { on: 0.1, stay: 0.7, strength: 0.6 });
    }
    if (this.old) this.#fade(dt);
  }
  // somebody breathes at x, y
  breathe(x, y) {
    if (this.w.written.stop !== TALKS) return;
    const s = 0.2,
      name = OLD[this.count++ % OLD.length],
      lines = doodle(name, (x - s / 2) * now.H, (y - s / 2) * now.H, s * now.H, s * now.H * 0.07);
    this.#forget();
    this.old = { t: 0, k: 0, lines: lines.map((l) => ({ ...l, late: true, dry: true, k: 0 })) };
    this.w.written.body.push(...this.old.lines);
    if (still) this.#show(1);
  }
  #forget() {
    const { written } = this.w;
    if (this.old) written.body = written.body.filter((l) => !this.old.lines.includes(l));
    this.old = null;
  }
  #show(k) {
    for (const l of this.old.lines) l.k = k;
    this.old.k = k;
    this.w.written.draw();
  }
  #fade(dt) {
    const { old } = this;
    old.t += dt;
    const k = clamp(smooth(0.2, 1, old.t) * smooth(STAY, STAY - 1.2, old.t));
    if (Math.abs(k - old.k) > 0.06) this.#show(k);
    if (old.t < STAY) return;
    this.#forget();
    this.w.written.draw();
  }
  // how much of the mist is left here
  get mist() {
    return 1 - 0.94 * this.near;
  }
}
