/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Timing. A pose is reached fast, overshoots and is held; the drawing changes twelve times a second, or twenty four when something flies.
import { Cat, REST } from './cat.js';
import { POSE, gallop } from './poses.js';
import { TAU, clamp, mix, smooth, hash } from './ink.js';
export const EASE = {
  lin: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  io: (t) => t * t * (3 - 2 * t),
  snap: (t) => {
    const c = 2.1,
      u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  },
  pop: (t) => (t >= 1 ? 1 : 1 - Math.cos(t * TAU * 1.6) * Math.exp(-t * 5.2)),
};
const KEYS = Object.keys(REST),
  lerp = (a, b, t) => {
    const o = {};
    for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
    return o;
  };
const swap = (p) => ({
    ...p,
    l1x: p.l2x,
    l1y: p.l2y,
    l1r: p.l2r,
    l2x: p.l1x,
    l2y: p.l1y,
    l2r: p.l1r,
    k1: p.k2,
    k2: p.k1,
  }),
  TIP = [POSE.tip1, POSE.tip2, swap(POSE.tip1), swap(POSE.tip2)];
const WALK = [
    {
      ...REST,
      py: 30.5,
      l1x: -13,
      l1r: -0.35,
      l1y: 1,
      l2x: 14,
      l2r: 0.22,
      l2y: 1,
      a1x: 8,
      a1y: -20,
      a2x: -12,
      a2y: -19,
      yaw: 0.7,
      bend: 2,
    },
    { ...REST, py: 33.5, l1x: -2, l1y: 7, l1r: -0.3, l2x: 2, yaw: 0.7, bend: 2, k1: 1.3 },
  ],
  STEP = [
    WALK[0],
    WALK[1],
    { ...swap(WALK[0]), a1x: -13, a1y: -20, a2x: 13, a2y: -19 },
    { ...swap(WALK[1]) },
  ];
const cycle = (K, t, hold) => {
  const f = (((t % 1) + 1) % 1) * K.length,
    i = Math.floor(f);
  return lerp(K[i], K[(i + 1) % K.length], smooth(hold, 1, f - i));
};
export const GAIT = {
  tiptoe: { len: 50, speed: 46, f: (t) => cycle(TIP, t, 0.42) },
  walk: { len: 54, speed: 95, f: (t) => cycle(STEP, t, 0) },
  run: { len: 122, speed: 330, f: gallop },
};

export class Actor extends Cat {
  constructor(white) {
    super(white);
    this.base = { ...this.pose };
    this.t = 0;
    this.n = 0;
    this.air = false;
    this.gaze = null;
    this.blink = 1.5 + (white ? 0.8 : 0);
    this.idle = 1;
    this.ph = 0;
    this.jobs = [];
    this.vis = true;
    this.home = white ? -1 : 1;
  }
  look(p) {
    this.gaze = p;
    return this;
  }
  // go to a pose. extra changes single numbers of it
  to(name, dur = 0.25, ease = 'snap', extra) {
    const p = typeof name === 'string' ? POSE[name] : name;
    this.tw = { a: { ...this.base }, b: extra ? { ...p, ...extra } : p, t: 0, dur, ease: EASE[ease] || ease };
    this.name = typeof name === 'string' ? name : '';
    this.gait = null;
    return this;
  }
  set(name, extra) {
    this.base = { ...(typeof name === 'string' ? POSE[name] : name), ...extra };
    this.tw = null;
    this.gait = null;
    this.pose = { ...this.base };
    this.wag(0, true);
    this.wag(0, true);
    return this;
  }
  grip(a = 'mitt', b = a, front) {
    this.hands = [a, b];
    if (front) this.front = front;
    return this;
  }
  bump(sq, dur = 0.3) {
    this.sqz = { v: sq, t: 0, dur };
    return this;
  } // squash that rings out
  tick(dt) {
    this.t += dt;
    this.n++;

    if (this.tw) {
      const w = this.tw;
      w.t = Math.min(1, w.t + dt / w.dur);
      this.base = lerp(w.a, w.b, w.ease(w.t));
      if (w.t >= 1) this.tw = null;
    }
    if (this.gait) {
      this.ph += Math.abs(this.step || 0) / (this.gait.len * this.s);
      const g = this.gait.f(this.ph);
      this.base = this.gk < 1 ? lerp(this.base, g, (this.gk = Math.min(1, this.gk + 0.34))) : g;
    }
    let sq = 1;
    if (this.sqz) {
      const z = this.sqz;
      z.t += dt;
      const k = z.t / z.dur;
      if (k >= 1) this.sqz = null;
      else sq = 1 + (z.v - 1) * Math.cos(k * TAU * 1.25) * (1 - k) ** 1.6;
    }
    if (this.n % 2 && !this.ones && !this.fresh) {
      this.late = true;
      return;
    }
    this.fresh = false;
    const p = { ...this.base };
    p.sq *= sq;
    if (this.idle && !this.gait && !this.air) {
      const b = Math.sin(this.t * 2.6) * this.idle;
      p.cy += b * 0.7;
      p.hy += b * 0.45;
      p.a1y -= b * 0.5;
      p.a2y -= b * 0.5;
    }
    this.blink -= dt * 2;
    if (this.blink < 0) {
      if (p.eo > 0.3) p.eo = this.blink < -0.09 && this.blink > -0.17 ? 0.35 : 0.02;
      if (this.blink < -0.2) this.blink = 1.2 + 3.6 * hash(this.n, this.seed);
    }
    const near = this.tempt?.(this);
    if (near || this.gaze) {
      const g = near || (typeof this.gaze === 'function' ? this.gaze() : this.gaze);
      if (g) {
        const h = this.spot(...this.head()),
          dx = (g[0] - h[0]) * this.face,
          dy = (h[1] - g[1]) * (this.up || 1),
          l = Math.hypot(dx, dy) || 1,
          m = Math.min(1, l / 60);
        p.lx = (dx / l) * m;
        p.ly = (dy / l) * m;
        if (this.turny !== false) {
          p.yaw = mix(p.yaw, clamp(dx / 160, -0.35, 1), 0.45);
          p.hr += clamp(dy / l, -1, 1) * 0.13 * m;
        }
      }
    }
    this.pose = p;
    this.wag(dt * 2);
  }
  moved(dx, dy) {
    this.drag((dx / this.s) * this.face, (-dy / this.s) * (this.up || 1));
  }
  shift(x, y) {
    const dx = x - this.x,
      dy = y - this.y;
    this.x = x;
    this.y = y;
    this.moved(dx, dy);
  }
}
// what a script can ask for; each is a small generator that ends when the action does. Time is in seconds.
export function* wait(s) {
  for (let t = 0; t < s; t += yield);
}
export function* go(c, x, kind = 'walk', { speed, ground, face } = {}) {
  const g = GAIT[kind],
    v = (speed || g.speed) * c.s;
  c.face = face || (x < c.x ? -1 : 1);
  c.gait = g;
  c.gk = 0;
  c.tw = null;
  c.ones = kind === 'run';
  c.idle = 0;
  while (Math.abs(x - c.x) > v / 24) {
    const dt = yield,
      d = Math.sign(x - c.x) * v * dt * (kind === 'tiptoe' ? 0.35 + 1.3 * ((c.ph * 4) % 1 > 0.42) : 1);
    c.step = d;
    c.shift(c.x + d, ground ? ground(c.x + d) : c.y);
    if (kind === 'run' && c.puffs && Math.random() < 0.25) c.puffs(c.x - 30 * c.s * c.face, c.y);
  }
  c.shift(x, ground ? ground(x) : c.y);
  c.gait = null;
  c.step = 0;
  c.ones = false;
  c.idle = 1;
}
export function* jump(
  c,
  x,
  y,
  { up = 90, dur = 0.55, wind = 0.16, pose = 'leap', land = 'crouch', after = 'stand', spin = 0, quiet } = {},
) {
  const x0 = c.x,
    y0 = c.y;
  if (Math.abs(x - x0) > 4) c.face = x > x0 ? 1 : -1;
  if (wind) {
    c.to('crouch', wind, 'out', { py: 11, cy: 24 });
    yield* wait(wind + 0.06);
  }
  c.ones = true;
  c.air = true;
  c.to(pose, 0.09, 'out');
  c.bump(1.22, 0.5);
  const h = up * c.s,
    g = c.up || 1;
  for (let t = 0; t < dur;) {
    t += yield;
    const k = Math.min(1, t / dur),
      nx = mix(x0, x, k),
      ny = mix(y0, y, k) - 4 * h * k * (1 - k) * g;
    c.base.rot = spin * k * TAU;
    c.shift(nx, ny);
    if (k > 0.72 && c.name === pose)
      c.to(pose, 0.12, 'io', {
        l1x: 4,
        l1y: -4,
        l2x: 14,
        l2y: -3,
        l1r: 0.2,
        l2r: 0.2,
        a1y: -10,
        a2y: -14,
        hr: -0.2,
        ly: -0.8,
      });
  }
  c.base.rot = 0;
  c.shift(x, y);
  c.air = false;
  c.to(land, 0.07, 'out');
  c.bump(0.76, 0.42);
  if (!quiet) c.landed?.(x, y);
  yield* wait(0.17);
  c.ones = false;
  if (after) {
    c.to(after, 0.3);
    yield* wait(0.2);
  }
}
export function* all(...gs) {
  gs = gs.map((g) => ({ g, on: true }));
  gs.forEach((o) => {
    if (o.g.next().done) o.on = false;
  });
  while (gs.some((o) => o.on)) {
    const dt = yield;
    for (const o of gs) if (o.on && o.g.next(dt).done) o.on = false;
  }
}
