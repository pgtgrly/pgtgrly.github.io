/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light switch, the sound button and what a tap does at each dish.
import { V } from '../kit/geo.js';
import { TOP, NEXT } from './bench.js';
import { FIVE } from './events.js';
import { Noise } from './noise.js';
export class Touch {
  constructor(w) {
    this.w = w;
    const $ = (s) => document.querySelector(s);
    const line = $('.say');
    let off = 0;
    w.say = (t) => {
      line.textContent = t;
      line.classList.add('on');
      clearTimeout(off);
      off = setTimeout(() => line.classList.remove('on'), 4200);
    };
    const options = { signal: w.signal };
    w.signal.addEventListener('abort', () => {
      clearTimeout(off);
      line?.classList.remove('on');
    });
    this.lampB = $('[data-lamp]');
    this.lampB?.addEventListener('click', () => this.lamp(), options);
    $('[data-light]')?.addEventListener(
      'click',
      () => {
        w.studio.light();
        if (!w.studio.app) this.still(260);
      },
      options,
    );
    const s = $('[data-sound]');
    s?.addEventListener(
      'click',
      () => {
        const on = w.noise ? w.noise.toggle() : !!(w.noise = new Noise(w));
        s.setAttribute('aria-pressed', on);
        s.textContent = on ? 'Sound off' : 'Sound on';
      },
      options,
    );
  }
  still(n) {
    if (this.w.still) this.w.run(n);
  }
  // the spot on the jelly at the tap, if there is one
  spot() {
    const { w } = this,
      p = w.floor(w.ray(), TOP, (this.P ||= V()));
    if (!p) return null;
    const k = Math.round(p.x / NEXT);
    if (k < 0 || k > 3) return null;
    const x = p.x - k * NEXT,
      y = -p.z;
    return Math.hypot(x, y) < 4.4 || k === 2 ? { k, x, y, p } : null;
  }
  lamp() {
    const { w } = this,
      dark = w.dark > 0.5;
    w.lampOff = !dark;
    this.at = w.u;
    w.noise?.click(!dark);
    this.still(1);
  }
  put({ k, x, y }) {
    const { w } = this,
      dish = w.dishes.find((d) => d.k === k);
    if (!dish) return;
    const dark = w.dark > 0.5;
    dish.c.sow([[x, y, x, y]], {
      kind: 'dome',
      ink: dark ? 'gold' : 'coral',
      family: w.rand(),
      reach: 0.29,
      rad: 0.105,
    });
    if (dark) dish.c.poke(x, y, 0.23);
    w.noise?.wipe();
  }
  tap() {
    const { w } = this,
      u = w.u;
    if (u < 0.45 || u > 3.55) {
      const q = this.spot();
      if (q) this.put(q);
    } else if (Math.abs(u - 1) < 0.4) {
      const q = this.spot();
      if (q && w.studio.app) return w.studio.light();
      if (q && Math.hypot(q.x, q.y) < 1.6 && w.studio.bomb.g.visible) return w.studio.light();
      if (q) {
        this.put(q);
      }
    } else if (u > 1.5 && u < 2.5) {
      const p = w.floor(w.ray(), 0, (this.P ||= V()));
      if (p) {
        w.cells.shove(p.x, p.z);
        w.noise?.pop();
      }
    } else if (Math.abs(u - 3) < 0.5) {
      const q = this.spot();
      if (q) {
        const i = FIVE.findIndex((f) => Math.hypot(f[0] - q.x, f[1] - q.y) < f[2]);
        if (i >= 0) {
          w.posts.again(i);
          w.posts.on = i;
          this.lower = w.t + 1.6;
        }
      }
    }
  }
  update(u) {
    const { w } = this;
    if (w.t > this.lower) w.posts.on = -1;
    if (w.lampOff !== undefined && Math.abs(u - this.at) > 0.7) w.lampOff = undefined;
    const d = w.dark > 0.5 || (u > 1.5 && u < 2.5);
    if (d !== this.was) {
      this.was = d;
      document.documentElement.classList.toggle('dark', d);
    }
    const L = w.dark > 0.5;
    if (L !== this.lit) {
      this.lit = L;
      if (this.lampB) {
        this.lampB.textContent = L ? 'Lights on' : 'Lights off';
        this.lampB.setAttribute('aria-pressed', L);
      }
    }
  }
}
