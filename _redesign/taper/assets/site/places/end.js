/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Back at the first table, in the morning: ten stubs, one flame, and the wax has set into the name.
import { $, smooth } from '../page.js';
import { Place } from './place.js';

const KINDS = {
  wide: { at: [0, 0.1, 2.26], pitch: 46, wide: 9.2, high: 5.2, blur: 0.42 },
  tall: { at: [0, -0.1, 3.28], pitch: 46, wide: 4.3, high: 8.72, blur: 0.4 },
};
const EACH = 0.22; // seconds from one candle to the next, when the light is passed on

export class End extends Place {
  constructor(world) {
    super(world, 'end');
    this.frame = KINDS[this.kind];
    this.key = 5;
    this.rise = 0;
    this.passed = null;
  }
  // it is the first table again
  back() {
    return this.world.places[0];
  }
  build() {
    const { w, h, tall, low, steps } = this.world;
    this.o.copy(this.back().o);
    this.group.position.copy(this.o);
    // When the wax has set, lay a dark extension over the drips.
    // The link text is on this one board, separate from the name.
    const pin = (el) => this.pin(el, 1, [0, 0.21, 0], 0, true);
    const ends = pin($('[data-pin="ends"]'));
    const pass = pin($('[data-pin="pass"]'));
    const aside = pin($('.aside', this.el));
    const y = h * (tall ? 0.543 : 0.568);
    const gap = tall ? 6 : 4;
    let lip = 0;
    const column = (top, next, x, width) => {
      // One shared pixel density. The button follows the final
      // line, even with larger type or another way out.
      const rows = this.fit(top, x, y, width, h - 16);
      const line = top.long / top.ppu;
      let height = rows;
      if (next) {
        next.el.style.width = Math.floor(width) + 'px';
        next.o = [top.o[0], top.o[1], top.o[2] + (height + gap) * line];
        next.ppu = top.ppu;
        next.high = next.el.offsetHeight * line;
        height += next.el.offsetHeight + gap;
      }
      // Travel along the grain, carrying the whole inscription
      // and the wax with it. Sliding only the ink would let one
      // name fall across the other on a very short phone.
      top.shift = 0;
      top.travel = Math.max(0, height - top.foot);
      this.extra = Math.max(this.extra ?? 0, top.travel);
      this.fall[2] = Math.max(this.fall[2], top.travel * line);
      lip = Math.max(lip, top.o[2] + height * line);
    };
    const width = tall ? w * 0.817 : Math.min(w * 0.88, 8.24 * this.ppu);
    const left = (w - width) / 2;
    if (tall) {
      column(ends, pass, left, width);
      if (aside) {
        // The caption belongs beside the sound control.
        const x = Math.max(122, w * 0.35);
        this.fit(aside, x, Math.min(24, h * 0.023), w - x - 16);
        aside.shift = -this.fall[2];
      }
    } else {
      const split = low ? 0.65 : 0.642;
      column(ends, null, left, width * (split - 0.043));
      column(aside ?? pass, aside && pass, left + width * split, width * (1 - split));
    }
    const back = tall ? 3.53 : 2.62;
    const surface = width / this.ppu + Math.max(0.28, 23 / this.ppu);
    steps.ledger(this.group, back, lip + 0.22, surface);
    $('[data-light]')?.addEventListener('click', () => this.pass(), { signal: this.world.events.signal });
  }
  share(el) {
    return el.closest('[data-pin="pass"]') ? 1 : super.share(el);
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
