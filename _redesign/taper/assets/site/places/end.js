/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Back at the first table, in the morning: ten stubs, one flame, and the wax has set into the name.
import { $, smooth } from '../page.js';
import { Place } from './place.js';

const KINDS = {
  wide: {
    at: [0, 0.1, 1.75],
    pitch: 46,
    wide: 9.2,
    high: 5.2,
    blur: 0.42,
    text: [-3.55, 2.55, 4.6],
    aside: [1.35, 2.62, 2.3],
    button: [1.35, 2.95, 2.2],
  },
  tall: {
    at: [0, -0.1, 2.5],
    pitch: 46,
    wide: 4.3,
    high: 7.9,
    blur: 0.4,
    text: [-1.76, 3.52, 3.5],
    aside: [-0.62, -1.35, 2.5], // above the one that still burns: this is its last line
    button: [-1.76, 4.4, 1.9],
  },
};
const ROW = 0.09; // between two things that lie one under the other
const EACH = 0.22; // seconds from one candle to the next, when the light is passed on

export class End extends Place {
  constructor(world) {
    super(world, 'end');
    this.set = this.frame = KINDS[this.kind];
    this.key = 5;
    this.rise = 0;
    this.passed = null;
  }
  // it is the first table again
  back() {
    return this.world.places[0];
  }
  build() {
    this.o.copy(this.back().o);
    const { set } = this;
    const put = (el, [x, z, wide]) => this.pin(el, wide, [x, 0.01, z], 0, true);
    const ends = put($('[data-pin="ends"]'), set.text);
    const { tall } = this.world;
    const aside = put($('.aside', this.el), set.aside);
    if (tall && aside) aside.o[2] -= aside.high;
    // however many links there are, the button comes after them, or after the aside where the table is wide
    const over = tall ? ends : aside;
    const [x, z, wide] = set.button;
    const pass = put($('[data-pin="pass"]'), [x, Math.max(z, over ? over.o[2] + over.high + ROW : 0), wide]);
    if (this.world.low) {
      const { w, h } = this.world,
        right = w * 0.631,
        y = h * 0.596;
      this.fit(ends, w * 0.065, y, right - w * 0.12, h - 18);
      const rows = this.fit(aside, right, y, w * 0.293);
      this.fit(pass, right, y + rows + 3, w * 0.311, h - 16);
    }
    $('[data-light]')?.addEventListener('click', () => this.pass(), { signal: this.world.events.signal });
  }
  pass() {
    this.world.shown = null;
    this.passed ??= this.world.still ? 99 : 0;
    this.world.sound('catch', 0);
  }
  tap(x, y, z, flame) {
    if (!flame) return false;
    this.pass();
    return true;
  }
  // how far each of the candles is lit again: the light goes from the last one to the first
  lit(i, many) {
    if (i === many - 1) return 1;
    return this.passed === null ? 0 : smooth(0, 0.2, this.passed - (many - 1 - i) * EACH);
  }
  // one looks back over all the steps on the way up
  between(from) {
    const top = this.o;
    const mid = [0, (top.y + from.o.y) / 2 + 1.5, (top.z + from.o.z) / 2];
    return {
      at: mid,
      pitch: 24,
      yaw: 0,
      high: (top.y - from.o.y) * (this.world.tall ? 0.92 : 0.86),
      blur: 0.3,
    };
  }
  step({ come }, dt) {
    if (come < 0.5) this.passed = null;
    else if (this.passed !== null) this.passed += dt;
  }
}
