/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb: a fuse that is really eaten by a spark, a bang that takes everything near it apart, and then it grows back.
import { clamp, mix } from '../kit/shape.js';

const BURNS = 7; // seconds
const BACK = 15; // seconds after the bang until it can be lit again
const LABEL = { idle: 'Light the fuse', lit: 'It’s lit', blown: 'It grows back' };

export class Bomb {
  stage = 'idle'; // idle, lit, blown, or gone while another picture is on the disc
  t = 0;
  constructor(grains, painter, say) {
    Object.assign(this, { grains, painter, say, buttons: document.querySelectorAll('[data-fuse]') });
  }
  load(made, page) {
    this.made = made;
    this.page = page;
    this.painter.disc.fill(0);
    this.painter.spark.fill(0);
    if (made) this.painter.disc.set([made.cx, made.cy, 26 * made.q, 1]);
    this.#to('idle');
  }
  #to(stage) {
    this.stage = stage;
    this.t = 0;
    if (LABEL[stage]) for (const b of this.buttons) b.textContent = LABEL[stage];
  }
  /* seconds until the bang, or 0 when nothing burns */
  get burning() {
    return this.stage === 'lit' ? BURNS - this.t : 0;
  }
  get tip() {
    return this.made.fuse.at(-1);
  }
  light() {
    if (!this.made || this.stage !== 'idle') return;
    this.#to('lit');
    this.say('fuse', this.made.x);
  }
  leave() {
    this.painter.spark[3] = 0;
    this.stage = 'gone';
  }
  back() {
    this.#to('idle');
  }
  step(dt, bang) {
    if (!this.made) return;
    this.t += dt;
    if (this.stage === 'lit') this.#burn(dt, bang);
    else if (this.stage === 'blown') {
      this.grains.heal[1] = this.t < 4 ? 0 : Math.min(3.2, (this.t - 4) * 0.8);
      if (this.t > BACK) {
        this.grains.heal[1] = 0.35;
        this.#to('idle');
      }
    }
  }
  #burn(dt, bang) {
    const { grains, made } = this;
    const { fuse, q } = made;
    grains.heal[1] = 0;
    const left = clamp(1 - this.t / BURNS);
    const n = left * (fuse.length - 1);
    const a = fuse[Math.floor(n)];
    const b = fuse[Math.min(Math.floor(n) + 1, fuse.length - 1)];
    const [x, y] = [0, 1].map((i) => mix(a[i], b[i], n % 1));
    this.painter.spark.set([x, y, 5.6 * q, 1]);
    grains.act('eat', x, y, 2.4 * q);
    if (Math.random() < 0.5) grains.act('heat', x, y - 2, 3, 0, 0.2);
    if (Math.random() < dt * 7) this.say('spit', x);
    if (left > 0) return;
    this.painter.spark[3] = 0;
    const r = made.r * (this.page.tall ? 2.9 : 3.7);
    grains.act('blast', made.x, made.y, r);
    grains.wind(made.x, made.y, r * 1.6, { strong: 1.3, long: 0.55, out: true });
    this.painter.flash = 0.4;
    for (const speed of [1.9, 1.1])
      this.painter.bursts.push({ x: made.x, y: made.y, speed: r * speed, age: 0, seed: Math.random() * 10 });
    this.say('bang', made.x);
    this.#to('blown');
    bang(made.x, made.y);
  }
}
