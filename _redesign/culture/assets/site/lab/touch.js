/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hands: the wire loop, the buttons, and what a tap does at each dish.
import { V } from '../kit/geo.js';
import { TOP, NEXT } from './bench.js';
import { INKS, spread, name } from './plant.js';
import { FIVE } from './events.js';
import { Noise } from './noise.js';
export class Touch {
  constructor(w) {
    this.w = w;
    this.ink = 0;
    this.from = null;
    this.loop = w.bench.loop();
    this.turns = 0;
    this.family = Math.random();
    const $ = (s) => document.querySelector(s),
      all = (s) => [...document.querySelectorAll(s)],
      root = document.documentElement;
    this.tools = $('.tools');
    const line = $('.say');
    let off = 0;
    w.say = (t) => {
      line.textContent = t;
      line.classList.add('on');
      clearTimeout(off);
      off = setTimeout(() => line.classList.remove('on'), 4200);
    };
    for (const b of all('[data-ink]'))
      b.addEventListener('click', () => {
        this.ink = +b.dataset.ink;
        for (const q of all('[data-ink]')) q.setAttribute('aria-pressed', q === b);
        w.noise?.pop();
      });
    $('[data-fresh]')?.addEventListener('click', () => this.fresh());
    this.lampB = $('[data-lamp]');
    this.lampB?.addEventListener('click', () => this.lamp());
    $('[data-light]')?.addEventListener('click', () => {
      w.studio.light();
      this.still(260);
    });
    const s = $('[data-sound]');
    s?.addEventListener('click', () => {
      const on = w.noise ? w.noise.toggle() : !!(w.noise = new Noise(w));
      s.setAttribute('aria-pressed', on);
      s.textContent = on ? 'Sound off' : 'Sound on';
    });
    all('[data-dish]').forEach((li) => {
      const i = +li.dataset.dish;
      for (const [e, v] of [
        ['pointerenter', i],
        ['focusin', i],
        ['pointerleave', -1],
        ['focusout', -1],
      ])
        li.addEventListener(e, () => {
          if (v >= 0 && w.posts.on !== v && !w.still) w.posts.again(v);
          w.posts.on = v;
        });
    });
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'l') this.lamp();
      else if (e.key === 'f') this.fresh();
    });
    addEventListener('pointerdown', (e) => {
      if (e.target.closest?.('a, button, .board, .tools')) return;
      this.from = null;
      this.down = true;
      this.kind = e.pointerType;
      this.move();
      if (w.u < 0.5 && e.pointerType === 'mouse') e.preventDefault();
    });
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(n, () => {
        this.down = false;
        this.from = null;
        this.family = Math.random();
      });
    addEventListener(
      'pointermove',
      (e) => {
        this.kind = e.pointerType;
        if (this.down) this.move();
      },
      { passive: true },
    );
    root.style.setProperty('--ready', 1);
  }
  still(n) {
    if (this.w.still) this.w.run(n);
  }
  // the spot on the jelly under the pointer, if there is one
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
  fresh() {
    const { w } = this,
      c = w.dishes[0].c;
    c.wipe();
    this.turns++;
    name(c, w.narrow, this.turns);
    w.noise?.grow([0, 4, 7]);
    this.still(200);
  }
  lamp() {
    const { w } = this,
      dark = w.dark > 0.5;
    w.lampOff = !dark;
    this.at = w.u;
    w.noise?.click(!dark);
    this.still(1);
  }
  put(q) {
    const { w } = this,
      o = INKS[this.ink],
      d = w.dishes.find((d) => d.k === q.k),
      a = this.from || [q.x, q.y];
    if (!d) return;
    if (this.from && Math.hypot(a[0] - q.x, a[1] - q.y) < 0.05) return;
    const dark = w.dark > 0.5;
    spread(d.c, [a, [q.x, q.y]], {
      ...o,
      family: this.family,
      reach: o.reach * (this.from ? 1 : 1.7),
      gap: 0.36,
    });
    if (dark) d.c.poke(q.x, q.y, 0.2);
    this.from = [q.x, q.y];
    w.noise?.wipe();
  }
  move() {
    const { w } = this,
      u = w.u,
      q = this.spot();
    if (!q) {
      this.from = null;
      return;
    }
    if ((u < 0.6 && q.k === 0) || (u > 3.5 && q.k === 3)) this.put(q);
  }
  tap() {
    const { w } = this,
      u = w.u;
    if (Math.abs(u - 1) < 0.4) {
      const q = this.spot();
      if (q && Math.hypot(q.x, q.y) < 1.6 && w.studio.bomb.g.visible) return w.studio.light();
      if (q) {
        this.put(q);
        this.from = null;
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
        if (i >= 0) w.posts.again(i);
      }
    }
  }
  update(dt, u) {
    const { w, loop } = this,
      q = w.pointing() && this.kind !== 'touch' && (u < 0.5 || u > 3.55) ? this.spot() : null;
    loop.visible = !!q;
    if (q) {
      const y = TOP + (this.down ? 0.03 : 0.22);
      loop.position.lerp(V(q.p.x, y, q.p.z), loop.userData.on ? Math.min(1, dt * 22) : 1);
      loop.userData.on = true;
      loop.rotation.y = -0.55;
      if (w.dark > 0.5 && !this.down && w.t > (this.next || 0)) {
        this.next = w.t + 0.35;
        w.dishes.find((d) => d.k === q.k)?.c.poke(q.x, q.y, 0.16);
      }
    } else loop.userData.on = false;
    w.canvas.style.cursor = q ? 'none' : '';
    if (Math.abs(u - 3) < 0.5 && w.pointing()) {
      const q = this.spot(),
        i = q ? FIVE.findIndex((f) => Math.hypot(f[0] - q.x, f[1] - q.y) < f[2]) : -1;
      if (i >= 0 || this.over) w.posts.on = i;
      this.over = i >= 0;
    }
    if (u > 1.5 && u < 2.5 && w.pointing()) {
      const p = w.floor(w.ray(), 0, (this.P ||= V()));
      if (p) w.cells.shove(p.x, p.z, dt * 2.2);
    }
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
    const away = u > 0.5;
    if (away !== this.away) {
      this.away = away;
      this.tools?.classList.toggle('away', away);
    }
  }
}
