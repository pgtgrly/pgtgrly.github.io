/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog's route is part of the scenery. A tap can make him bark.
// A level gives `lines` (places to stand: { name, x, ys, lift }) and `route` (where to go next: [line, x, what to do there, for how long]).
import { fetch as F } from './px/fetch.js';
import { clamp } from './px/px.js';

const RUN = 74,
  FALL = 620,
  HOP = 15;

export class Dog {
  constructor() {
    Object.assign(this, {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      face: 1,
      on: null,
      step: 0,
      gone: 0,
      wait: 0,
      hop: null,
      act: '',
      since: 0,
      kite: null,
      pic: F.stand,
      says: () => {},
    });
  }
  place(name, x, y = 0) {
    this.on = this.level.lines.find((l) => l.name === name) ?? null;
    this.x = x;
    this.y = this.on ? (Dog.at(this.on, x) ?? y) : y;
  }
  // the height of a line under x, or null beside it
  static at(line, x) {
    const i = Math.round(x - line.x),
      y = line.ys[i];
    return y === undefined || y > 9000 ? null : y + (line.lift?.() ?? 0);
  }
  enter(level) {
    this.level = level;
    this.step = 0;
    this.hop = null;
    this.wait = 0;

    this.act = '';
    this.lamp = true;

    this.sliding = false;
    if (this.kite) this.kite = undefined;
    const [name, x, y] = level.route[0];
    this.place(name, x, y);
    this.face = 1;
  }
  bark() {
    this.act = 'bark';
    this.wait = 0.42;
    this.since = 0;
    this.says('bark');
    this.level?.bark?.(this);
  }
  tick(dt, hurry = 1) {
    this.since += dt;
    if (this.level.swim) this.swim(dt, hurry);
    else this.follow(dt, hurry);
    if (this.kite) {
      const h = this.kite,
        k = Math.min(1, dt * 5);
      h.x += (this.x - this.face * 24 - h.x) * k;
      h.y += (this.y - 58 + Math.sin(this.gone * 0.05 + this.since) * 3 - h.y) * k;
    }
    this.look();
  }
  // under water there is no ground: Fetch paddles from one thing to the next
  swim(dt, hurry) {
    const R = this.level.route;
    if (this.wait > 0) {
      this.wait -= dt * hurry;
      if (this.wait <= 0) this.act = '';
      return;
    }
    if (this.step >= R.length) this.step = this.level.again ?? 0;
    const [, x, y, act, wait] = R[this.step],
      dx = x - this.x,
      dy = y - this.y,
      d = Math.hypot(dx, dy),
      s = Math.min(d, 44 * dt * hurry);
    if (d > 0.5) {
      this.x += (dx / d) * s;
      this.y += (dy / d) * s;
      this.gone += s;
      this.vx = (dx / d) * 44;
      if (Math.abs(dx) > 3) this.face = Math.sign(dx);
    }
    if (d - s < 0.6) {
      this.vx = 0;
      this.step++;
      if (act) {
        this.act = act;
        this.wait = wait ?? 1;
        this.since = 0;
      }
    }
  }
  land(l, y) {
    this.y = y;
    const v = this.vy;
    this.vy = 0;
    this.on = l;
    l.bump?.(clamp(v / 130, 0.4, 2.6));
    if (l.boing) {
      this.vy = -l.boing;
      this.on = null;
      this.says('spring');
      l.sprung?.();
    } else if (v > 60) this.says('land');
  }
  follow(dt, hurry) {
    const L = this.level,
      R = L.route,
      go = dt * hurry;
    if (this.hop) {
      const h = this.hop;
      h.t += dt * Math.min(1.5, hurry);
      const k = Math.min(1, h.t / h.T),
        t = h.t;
      this.x = h.x0 + (h.x1 - h.x0) * k;
      this.vy = h.v + FALL * t;
      this.y = h.y0 + h.v * t + (FALL * t * t) / 2;
      if (k >= 1) {
        const y = Dog.at(h.to, h.x1) ?? h.y1;
        this.hop = null;
        this.x = h.x1;
        const b = h.to.boing;
        h.to.boing = 0;
        this.land(h.to, y);
        h.to.boing = b;
        if (b) {
          this.says('spring');
          h.to.sprung?.();
        }
      }
      return;
    }
    if (this.on) this.y = Dog.at(this.on, this.x) ?? this.y;
    if (this.wait > 0) {
      this.wait -= go;
      if (this.wait <= 0) this.act = '';
      return;
    }
    if (this.step >= R.length) this.step = L.again ?? 0;
    const [n, x, act, wait] = R[this.step],
      to = L.lines.find((l) => l.name === n);
    if (to === this.on) {
      const d = x - this.x,
        s = Math.min(Math.abs(d), RUN * go * (L.slow ?? 1));
      if (d) this.face = Math.sign(d);
      this.x += Math.sign(d) * s;
      this.gone += s;
      this.vx = Math.sign(d) * RUN;
      this.y = Dog.at(this.on, this.x) ?? this.y;
      if (Math.abs(d) - s < 0.01) {
        this.vx = 0;
        this.step++;
        if (act) {
          this.act = act;
          this.wait = wait ?? 1;
          this.since = 0;
          if (act === 'bark') this.says('bark');
          L.did?.(act, n, x, this);
        }
      }
    } else {
      const y1 = Dog.at(to, x) ?? this.y,
        top = Math.min(this.y, y1) - Math.max(HOP, Math.abs(x - this.x) * 0.16),
        v = -Math.sqrt(2 * FALL * (this.y - top)),
        T = -v / FALL + Math.sqrt((2 * (y1 - top)) / FALL);
      this.hop = { x0: this.x, y0: this.y, x1: x, y1, T, v, t: 0, to };
      if (Math.abs(x - this.x) > 3) this.face = Math.sign(x - this.x);
      this.on.bump?.(1.2);
      this.on = null;
      this.step++;
      const next = R[this.step - 1];
      if (next[2]) {
        this.step--;
      }
      this.says('jump');
    }
  }
  look() {
    const t = this.since;
    if (this.level.swim) {
      this.pic =
        this.act === 'bark'
          ? F.bark
          : this.wait > 0 && this.act === 'glad'
            ? F.glad
            : F.run[Math.floor(this.gone / 9 + t * 1.5) % 4];
      return;
    }
    if (!this.on) {
      this.pic = this.vy < 90 ? F.leap : F.run[1];
      return;
    }
    if (Math.abs(this.vx) > 12 && !this.wait) {
      const slope = Math.abs(
        (Dog.at(this.on ?? { ys: [] }, this.x + 5) ?? this.y) -
          (Dog.at(this.on ?? { ys: [] }, this.x - 5) ?? this.y),
      );
      this.pic = slope > 9 ? F.tuck : F.run[Math.floor(this.gone / 7) % 4];
      this.sliding = slope > 9;
      return;
    }
    this.sliding = false;
    if (this.act === 'bark') this.pic = t % 0.42 < 0.24 ? F.bark : F.wag[1];
    else if (this.act === 'glad') this.pic = Math.floor(t * 6) & 1 ? F.glad : F.wag[0];
    else if (this.act === 'dig') this.pic = F.dig[Math.floor(t * 7) & 1];
    else if (this.act === 'sit') this.pic = F.sit[Math.floor(t * 4) & 1];
    else this.pic = t % 3.4 > 3.25 ? F.blink : F.wag[Math.floor(t * 4) & 1];
  }
}
