/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the visitors behave. You are what they came to see: knock and they gather, keep still and they lose interest.
import { Q, go } from './players.js';
import { rng, clamp, mix, smooth } from './clay.js';
const KEYS = 24; // place 0-2, yaw 3, lean 4, tilt 5, neck 6-8, head 9-11, ears 12, nose 13, left arm 14-17, right arm 18-21, chest turn 22
export const flat = (x, y, roll = 0, z = -0.034) => ({
    to: [x, y, z],
    q: Q.xyz(-0.04, 0, roll),
    curl: [0.1, 0.08, 0.06, 0.08],
    splay: 0.1,
  }),
  hold = (to, q, tight = 1, pole = [0.6, -1, -0.2]) => ({
    to,
    q,
    pole,
    curl: [0.9 * tight, 1.05 * tight, 1.1 * tight, 1.15 * tight],
    splay: 0,
  }),
  point = (to, q, pole = [0.6, -1, -0.2]) => ({ to, q, pole, curl: [1, 1.35, 0.04, 1.4], splay: 0 }),
  easy = (to, q, pole = [0.6, -1, -0.2]) => ({ to, q, pole, curl: [0.4, 0.35, 0.5, 0.65], splay: 0.03 });
const pack = (g, v) => {
  v[0] = g.at[0];
  v[1] = g.at[1];
  v[2] = g.at[2];
  v[3] = g.yaw || 0;
  v[4] = g.lean || 0;
  v[5] = g.tilt || 0;
  for (let i = 0; i < 3; i++) {
    v[6 + i] = g.neck?.[i] || 0;
    v[9 + i] = g.head?.[i] || 0;
  }
  v[12] = g.ears || 0;
  v[13] = 0;
  for (const s of [0, 1]) {
    const a = g.arms?.[s];
    if (a) for (let i = 0; i < 3; i++) v[14 + s * 4 + i] = a.to[i];
    v[17 + s * 4] = a ? 1 : 0;
  }
  v[22] = g.chest || 0;
  return v;
};
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  unit = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((x) => x / l);
  };
class Soul {
  constructor(p, i) {
    this.p = p;
    this.name = p.name;
    this.r = rng(91 + i * 17);
    this.v = new Float32Array(KEYS);
    this.d = new Float32Array(KEYS);
    this.g = new Float32Array(KEYS);
    this.hand = [0, 1].map(() => ({ q: null, curl: [0.25, 0.3, 0.35, 0.4], splay: 0 }));
    this.want = [null, null];
    this.t = this.r() * 9;
    this.blink = 1 + this.r() * 4;
    this.shut = 0;
    this.eye = [0, 1.7, 1.2];
    this.look = null;
    this.lookFor = 0;
    this.steps = 0;
    this.gait = 0;
    this.start = 0;
    this.hx = this.hy = 0;
    this.quick = [3.2, 7, 10, 14, 5, 2.4, 8][i % 7];
    this.head = 0.8 + this.r() * 0.5;
  }
  aim(goal, snap) {
    this.goal = goal;
    pack(goal, this.g);
    this.want = [goal.arms?.[0] || null, goal.arms?.[1] || null];
    if (!snap) return;
    this.v.set(this.g);
    this.d.fill(0);
    this.eye = [...(goal.gaze || this.eye)];
    this.hand.forEach((h, s) => {
      const w = this.want[s];
      if (w) {
        h.q = w.q;
        h.curl = [...w.curl];
        h.splay = w.splay;
      }
    });
  }
  step(dt, w) {
    const { p, v, d, g, r, goal } = this,
      P = p.pose,
      slow = goal.slow || 1;
    this.t += dt;
    for (let k = 0; k < KEYS; k++) {
      const arm = k >= 14 && k < 22,
        move = k === 0 || k === 2,
        s = move ? 14 : arm ? 34 : k === 3 ? 18 : 30,
        c = 2 * Math.sqrt(s) * (arm ? 0.82 : k > 8 ? 0.72 : 0.95);
      let e = (g[k] - v[k]) * s;
      if (move) e = clamp(e, -9 / slow, 9 / slow);
      d[k] += (e - d[k] * c) * dt;
      if (move) d[k] = clamp(d[k], -1.5 / slow, 1.5 / slow);
      v[k] += d[k] * dt;
    }
    const speed = Math.hypot(d[0] + (w.roll || 0), d[2]);
    this.gait += (smooth(0.1, 0.5, speed) - this.gait) * (1 - Math.exp(-dt * 6));
    this.steps += dt * (2.2 + speed * 3.4);
    // blinks, sometimes two; a blink hides most changes of mind
    this.blink -= dt;
    if (this.blink < 0) {
      this.shut = 1;
      this.blink = r() < 0.22 ? 0.28 : 1.6 + r() * 4.6;
    }
    this.shut = Math.max(0, this.shut - dt * 7.5);
    const lid = w.fixed ? 1 : 1 - Math.sin(clamp(this.shut) * Math.PI) * 1.05;
    // what it looks at: you, mostly; now and then a neighbour, or nothing much
    this.lookFor -= dt;
    if (this.lookFor < 0) {
      const a = r();
      this.look =
        a < 0.6 + 0.34 * w.keen
          ? null
          : a < 0.88
            ? { who: w.all[Math.floor(r() * w.all.length)] }
            : { at: [v[0] + (r() - 0.5) * 3, 1 + r() * 2.4, -0.4 - r() * 3] };
      this.lookFor = this.look ? 0.7 + r() * 1.3 : 1.2 + r() * 3.4;
      if (this.look?.who === this) this.look = null;
      if (r() < 0.5) this.blink = Math.min(this.blink, 0.04);
    }
    let to = goal.gaze || w.you;
    if (goal.mind) {
      const o = w.one(goal.mind);
      if (o) to = go(o.p.T[3], o.p.spec.eyes[0].at);
    } else if (this.look && !goal.stare && !goal.gaze)
      to = this.look.at || go(this.look.who.p.T[3], this.look.who.p.spec.eyes[0].at);
    const q = 1 - Math.exp(-dt * this.quick * (this.look || goal.mind ? 1.6 : 1));
    for (let i = 0; i < 3; i++) this.eye[i] += (to[i] - this.eye[i]) * q;
    const E = p.spec.eyes,
      H = go(p.T[3], [0, E[0].at[1], E[0].at[2]]),
      far = Math.abs(this.eye[2] - H[2]) + 0.8,
      dx = clamp((this.eye[0] - H[0]) / far, -1, 1),
      dy = clamp((this.eye[1] - H[1]) / far, -1, 1),
      f = goal.turn ?? 0.3,
      kh = 1 - Math.exp(-dt * 3.4 * this.head);
    this.hx += (dx - this.hx) * kh;
    this.hy += (dy - this.hy) * kh;
    this.start = Math.max(0, this.start - dt * 1.6);
    const jump = Math.sin(clamp(this.start) * Math.PI) * 0.9;
    const b = Math.sin(this.t * 1.25),
      b2 = Math.sin(this.t * 0.47 + 2),
      bob = Math.abs(Math.sin(this.steps)) * 0.035 * this.gait,
      way = Math.sin(this.steps) * this.gait,
      hop = goal.hop
        ? Math.pow(Math.max(0, Math.sin(this.t * 2.3)), 1.5) * Math.max(0, Math.sin(this.t * 0.37)) * goal.hop
        : 0,
      nod = goal.nod ? Math.sin(this.t * 5) * 0.07 * Math.max(0, Math.sin(this.t * 0.9)) : 0;
    p.at = [v[0] + way * 0.012, v[1] + bob + jump * 0.02 + hop, v[2] - jump * 0.1];
    P.yaw = v[3];
    P.lean = v[4] + b * 0.008 - jump * 0.1;
    P.tilt = v[5] + b2 * 0.012 + way * 0.045;
    P.chest = [b * 0.006, v[22] + dx * 0.06, 0];
    P.neck = [v[6] + b * 0.01 - jump * 0.1, v[7], v[8] + b2 * 0.015];
    P.head = [
      v[9] - this.hy * f * 0.7 + b2 * 0.012 + nod,
      v[10] + this.hx * f,
      v[11] + Math.sin(this.t * 0.31 + 4) * 0.03 - way * 0.03,
    ];
    P.ears =
      v[12] +
      b * 0.03 +
      jump * 0.35 +
      way * 0.1 +
      0.12 * Math.max(0, Math.sin(this.t * 1.7) * Math.sin(this.t * 0.43) - 0.6);
    P.nose = v[13] + Math.sin(this.t * 2.1) * 0.03;
    P.open = clamp(lid) * (goal.lids ?? 1) * mix(0.92, 1.1, w.keen) + jump * 0.5;
    P.wide = mix(0.92, 1.14, w.keen) + jump * 0.3;
    P.gaze = this.eye;
    for (const s of [0, 1]) {
      const a = this.want[s],
        h = this.hand[s],
        o = 14 + s * 4,
        k = clamp(v[o + 3]);
      if (!a && k < 0.01) {
        P.arms[s] = P.hands[s] = null;
        h.curl = h.curl.map((c, i) => c + ([0.25, 0.3, 0.35, 0.4][i] - c) * 0.1);
        continue;
      }
      const m = s ? -1 : 1,
        W0 = p.spec.joints[6],
        E0 = p.spec.joints[5],
        hang = go(p.T[1], [W0[0] * m, W0[1], W0[2]]),
        kq = 1 - Math.exp(-dt * 8);
      P.arms[s] = { to: [0, 1, 2].map((i) => mix(hang[i], v[o + i], k)), pole: a?.pole || [0.6, -1, -0.2] };
      if (a) {
        h.q = h.q ? Q.mix(h.q, a.q, kq) : a.q;
        h.curl = h.curl.map((c, i) => c + (a.curl[i] - c) * kq);
        h.splay += (a.splay - h.splay) * kq;
      }
      const T2 = p.T[5 + s * 3],
        rest = Q.mul(
          Q.arc([0, 1, 0], unit(less(go(T2, [W0[0] * m, W0[1], W0[2]]), go(T2, [E0[0] * m, E0[1], E0[2]])))),
          Q.of([0, 1, 0], 1.2 * m),
        );
      P.hands[s] = { q: h.q ? Q.mix(rest, h.q, smooth(0.2, 0.9, k)) : rest, curl: h.curl, splay: h.splay };
    }
    p.solve();
  }
}
export class Company {
  constructor() {
    this.s = {};
    this.all = [];
    this.idle = 0;
    this.keen = 0.55;
    this.you = [0, 1.7, 1.25];
    this.t = 0;
    this.still = 0;
  }
  one(n) {
    return this.s[n];
  }
  add(p, i) {
    this.s[p.name] = new Soul(p, i);
    this.all = Object.values(this.s);
  }
  knock(bang) {
    for (const s of this.all) s.start = 0.75 + s.r() * 0.25;
    if (bang) this.onKnock?.();
    else this.idle = 0;
  }
  step(dt, o) {
    this.t += dt;
    this.idle = o.moved > 0.001 ? 0 : this.idle + dt;
    this.keen +=
      ((o.moved > 0.001 ? 1 : this.idle < 3 ? 0.6 : 0.25) - this.keen) *
      (1 - Math.exp(-dt * (o.moved > 0.001 ? 5 : 0.7)));
    this.you = o.you;
    for (const s of this.all) {
      const g = o.plan(s.name, this.idle, s, this);
      if (g) s.aim(g, !s.goal || o.snap);
      s.step(dt, {
        fixed: this.fixed,
        you: o.you,
        keen: this.keen,
        all: this.all,
        one: (n) => this.s[n],
        roll: o.roll,
      });
    }
  }
}
