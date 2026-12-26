/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch on the move: runs a level's route alone, or does what the visitor's keys and thumbs say.
// A level gives `lines` (places to stand: { name, x, ys, lift }) and `route` (where to go next: [line, x, what to do there, for how long]).
import { fetch as F } from './px/fetch.js';
import { clamp } from './px/px.js';

const RUN = 74,
  FALL = 620,
  HOP = 15,
  LEAP = -232,
  PLAY = 7,
  GLIDE = 38; // pixels and seconds. PLAY: how long after the last key the visitor stays in charge. GLIDE: how fast he falls under a kite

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
      play: 0,
      act: '',
      since: 0,
      keys: {},
      goal: null,
      kite: null,
      pic: F.stand,
      says: () => {},
    });
  }
  // the visitor points: go there, and stay in their hands for a while
  go(x, y) {
    this.stay();
    this.goal = [x, y];
    if (this.hop) {
      this.hop = null;
      this.on = null;
    }
    this.act = '';
    this.wait = 0;
  }
  stay() {
    this.play = PLAY;
  }
  rest() {
    this.play = 0;
    this.goal = null;
    this.nearest();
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
    this.play = 0;
    this.act = '';
    this.lamp = true;
    this.goal = null;
    this.sliding = false;
    if (this.kite) this.kite = undefined;
    const [name, x, y] = level.route[0];
    this.place(name, x, y);
    this.face = 1;
  }
  press(key, down) {
    this.keys[key] = down;
    if (down) {
      this.play = PLAY;
      this.goal = null;
      if (this.hop) {
        this.hop = null;
        this.on = null;
        this.vy = 0;
      }
    }
    if (key === 'jump' && down && this.level?.swim) {
      this.vy = -78;
      this.says('stroke');
    } else if (key === 'jump' && down && this.on) {
      this.vy = LEAP;
      this.on.bump?.(2.4);
      this.on = null;
      this.says('jump');
    }
    if (key === 'bark' && down) this.bark();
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
    if (this.play > 0) {
      this.play -= dt;
      if (this.keys.left || this.keys.right) this.play = PLAY;
      this.steer(dt);
      if (this.play <= 0) {
        this.hop = null;
        this.goal = null;
        this.nearest();
      }
    } else if (this.level.swim) this.swim(dt, hurry);
    else this.follow(dt, hurry);
    if (this.kite) {
      const h = this.kite,
        k = Math.min(1, dt * 5);
      h.x += (this.x - this.face * 24 - h.x) * k;
      h.y += (this.y - 58 + Math.sin(this.gone * 0.05 + this.since) * 3 - h.y) * k;
    }
    this.look();
  }
  // after a game: go on with whatever part of the route is closest
  nearest() {
    const R = this.level.route;
    if (this.level.swim) return;
    let best = 1e9;
    R.forEach(([n, x], i) => {
      const l = this.level.lines.find((l) => l.name === n),
        y = Dog.at(l, x) ?? 0,
        d = Math.hypot(x - this.x, y - this.y);
      if (d < best) {
        best = d;
        this.step = i;
      }
    });
    this.wait = 0.4;
    this.act = '';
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
  // where the visitor wants to go: a key, or the place they pointed at
  want() {
    const a = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (a || !this.goal) return a;
    const d = this.goal[0] - this.x;
    if (Math.abs(d) < 4) {
      if (!this.level.swim) this.goal = null;
      return 0;
    }
    return Math.sign(d);
  }
  steer(dt) {
    if (this.level.swim) {
      const a = this.want();
      if (this.goal) {
        const d = this.goal[1] + 12 - this.y;
        this.vy = clamp(d * 3, -60, 60) - 70 * dt;
        if (!a && Math.abs(d) < 4) this.goal = null;
      }
      this.vx += clamp(a * 62 - this.vx, -150 * dt, 150 * dt);
      this.vy = clamp(this.vy + 70 * dt, -90, 34);
      if (a) this.face = a;
      this.x = clamp(this.x + this.vx * dt, 18, this.level.w - 18);
      this.y = clamp(this.y + this.vy * dt, 40, this.level.floor + 4);
      this.gone += (Math.abs(this.vx) + 8) * dt;
      if (this.act === 'bark' && (this.wait -= dt) <= 0) this.act = '';
      return;
    }
    const want = this.want(),
      L = this.level;
    this.vx += clamp(want * RUN * 1.25 - this.vx, -420 * dt, 420 * dt);
    if (want) this.face = want;
    const was = this.y;
    this.x = clamp(this.x + this.vx * dt, 14, L.w - 14);
    this.gone += Math.abs(this.vx) * dt;
    if (this.act === 'bark' && (this.wait -= dt) <= 0) this.act = '';
    if (this.on) {
      const y = Dog.at(this.on, this.x);
      if (y === null || y - was > 7) {
        this.on = null;
        this.vy = 0;
      } else this.y = y;
    }
    if (!this.on) {
      this.vy = Math.min(this.kite && this.keys.jump ? GLIDE : 360, this.vy + FALL * dt);
      this.y += this.vy * dt;
      if (this.vy >= 0)
        for (const l of L.lines) {
          const y = Dog.at(l, this.x);
          if (y !== null && was <= y + 3 && this.y >= y) {
            this.land(l, y);
            break;
          }
        }
      if (this.y > L.h + 40) {
        this.says('splash');
        L.lost?.(this);
        const [n, x] = L.route[this.step % L.route.length];
        this.on = L.lines.find((l) => l.name === n);
        this.x = x;
        this.y = Dog.at(this.on, x);
        this.vy = this.vx = 0;
        this.goal = null;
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
    if (Math.abs(this.vx) > 12 && (this.play > 0 || !this.wait)) {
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
// arrows, space and B on a keyboard, and the thumb buttons. The page keeps its own keys until the visitor has pressed an arrow
export function controls(dog, ready) {
  const KEY = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    a: 'left',
    d: 'right',
    b: 'bark',
    B: 'bark',
    ArrowUp: 'jump',
    w: 'jump',
    ' ': 'jump',
  };
  const typing = (e) =>
    e.target.closest?.('input, textarea, select, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey;
  addEventListener('keydown', (e) => {
    const k = KEY[e.key];
    if (!k || typing(e) || !ready()) return;
    if (k === 'jump' && dog.play <= 0) return;
    if (e.key === ' ' && e.target.closest?.('button, a, summary')) return;
    e.preventDefault();
    if (!e.repeat) dog.press(k, true);
  });
  addEventListener('keyup', (e) => {
    const k = KEY[e.key];
    if (k) dog.press(k, false);
  });
  addEventListener('blur', () => {
    dog.keys = {};
  });
  for (const b of document.querySelectorAll('.pad [data-key]')) {
    const k = b.dataset.key,
      up = () => dog.press(k, false);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (ready()) dog.press(k, true);
    });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, up);
    b.addEventListener('click', (e) => {
      if (e.detail === 0 && ready()) {
        dog.press(k, true);
        setTimeout(up, 260);
      }
    });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
