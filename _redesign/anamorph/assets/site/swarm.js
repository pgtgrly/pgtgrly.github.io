/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hundreds of things on threads: where each should be just now, how it swings and turns, how it falls when its thread is cut, and how it is hauled back.
import { HALL, SMALLER } from './picture.js';
import { AFTER, N, STUDIO, homes, seen } from './places.js';
import { clamp, mix, rng, smooth } from './kit/shape.js';
import { blend, both, norm, spun, turned } from './turns.js';

const TAU = Math.PI * 2;
const HANGING = 0,
  LOOSE = 1,
  HAULED = 2;
const LATE = 18; // the last pieces of every picture hang a little off until you are there, and then they drop in, one after the other
const FLIP = 0.46; // seconds one thing takes to turn over when the board changes
const r = rng(4);

const lates = () =>
  Array.from({ length: 7 }, (_, k) => {
    const q = rng(60 + k),
      m = new Map();
    while (m.size < LATE) {
      const i = (q() * N) | 0;
      if (i % 4 !== 3 && !m.has(i)) m.set(i, m.size);
    }
    return m;
  });

export class Swarm {
  /* w: what the whole page knows (main.js). boards: what is painted across the things */
  constructor(w, boards) {
    Object.assign(this, { w, hall: w.hall, boards });
    this.seed = Array.from({ length: N }, () => [
      r(),
      r() * TAU,
      0.6 + r() * 0.8,
      r() * 2 - 1,
      r() * 2 - 1,
      r() * 2 - 1,
    ]);
    this.mode = new Uint8Array(N);
    this.clock = new Float32Array(N); // since it fell, or since it is being hauled
    this.stay = new Float32Array(N); // how long it lies there
    this.vel = new Float32Array(N * 3);
    this.spin = new Float32Array(N * 3);
    this.from = new Float32Array(N * 7);
    this.twist = new Float32Array(N); // round its thread
    this.tv = new Float32Array(N);
    this.idle = new Float32Array(N).fill(9);
    this.flip = new Float32Array(N).fill(9);
    this.knot = new Float32Array(N * 2);
    this.taut = new Float32Array(N).fill(1);
    this.quick = new Uint8Array(N);
    this.place = boards.place; // which of the studio's pictures each belongs to
    this.late = lates();
    this.gap = new Float32Array(N).fill(1);
    this.gv = new Float32Array(N);
    this.locked = this.done = 0;
  }
  size() {
    const { K } = this.hall;
    this.scale = (i) => (this.w.layout === 'wide' ? 1 : i % 4 === 3 ? 0 : SMALLER);
    for (let i = 0; i < N; i++) K[i] = this.scale(i);
  }
  get busy() {
    return this.mode.some((m) => m);
  }
  /* all at once, for someone who wants nothing to move */
  put(place) {
    this.mode.fill(HANGING);
    this.taut.fill(1);
    this.quick.fill(0);
    this.twist.fill(0);
    this.tv.fill(0);
    this.flip.fill(9);
    this.place.fill(place);
    this.boards.dab();
  }

  /* ---------- things to do to them ---------- */
  cut(i, vx = 0, vy = 0, vz = 0) {
    if (this.mode[i] === LOOSE) return;
    this.mode[i] = LOOSE;
    this.clock[i] = 0;
    this.vel.set([vx, vy, vz], i * 3);
    for (let k = 0; k < 3; k++) this.spin[i * 3 + k] = (r() - 0.5) * (2.4 + Math.abs(vy) * 0.8);
  }
  blast(c) {
    const { hall } = this;
    for (let i = 0; i < N; i++) {
      if (!hall.K[i]) continue;
      const a = i * 3,
        d = [0, 1, 2].map((k) => hall.P[a + k] - c[k]),
        l = Math.hypot(...d) + 0.4,
        f = (11 / (1 + l * 0.16)) * (0.7 + r() * 0.6);
      this.mode[i] = HANGING;
      this.cut(i, (d[0] / l) * f, (d[1] / l) * f * 0.7 + 1.5 + r() * 2.5, (d[2] / l) * f);
      for (let k = 0; k < 3; k++) this.spin[a + k] = (r() - 0.5) * 15;
      this.stay[i] = 2.3 + r() * 1.6;
    }
  }
  brush(i, push) {
    this.tv[i] += push;
    if (this.idle[i] < 8) {
      this.idle[i] = 9;
      this.twist[i] = ((this.twist[i] + Math.PI) % TAU) - Math.PI;
    }
  }
  /* another picture for the studio: each thing turns once on its thread and shows the new paint, one after the other from the side you are going to */
  change(place, d) {
    const { layout } = this.w,
      now = homes[layout][place],
      eye = this.boards.eye,
      motion = this.boards.app?.motion;
    for (let i = 0; i < N; i++) {
      if (!this.hall.K[i] || this.mode[i] === LOOSE) continue;
      const was = homes[layout][this.place[i]],
        go =
          (this.w.other && this.boards.rig[i]) ||
          (was !== now &&
            Math.hypot(
              was.P[i * 3] - now.P[i * 3],
              was.P[i * 3 + 1] - now.P[i * 3 + 1],
              was.P[i * 3 + 2] - now.P[i * 3 + 2],
            ) +
              Math.abs(was.K[i] - now.K[i]) >
              0.02);
      if (!go && !this.boards.has(i)) {
        this.place[i] = place;
        continue;
      }
      const [X, Y] = seen(eye, was.P[i * 3], was.P[i * 3 + 1], was.P[i * 3 + 2]),
        x = clamp((X - this.boards.x0) / this.boards.wide);
      const y = clamp(Y / eye.fh);
      const delay =
        motion === 'attract'
          ? 1 - Math.abs(x * 2 - 1)
          : motion === 'pour'
            ? y
            : motion === 'orbit'
              ? Math.atan2(y - 0.5, x - 0.5) / TAU + 0.5
              : d < 0
                ? 1 - x
                : x;
      this.flip[i] = -delay * 0.18 - this.seed[i][0] * 0.05;
      this.flipping = true;
      if (!go) this.place[i] = place;
      else this.haul(i, place, this.flip[i], true);
    }
  }
  haul(i, place, clock = 0, quick = false) {
    this.quick[i] = +quick;
    const { P, Q } = this.hall;
    this.mode[i] = HAULED;
    this.clock[i] = clock;
    this.place[i] = place;
    this.from.set(P.subarray(i * 3, i * 3 + 3), i * 7);
    this.from.set(Q.subarray(i * 4, i * 4 + 4), i * 7 + 3);
  }

  /* ---------- falling ---------- */
  // a loose thing: it falls, turns, and bounces on whichever corner gets there first
  loose(i, dt) {
    const { P, Q, K, R: size } = this.hall,
      { vel, spin } = this,
      a = i * 3,
      R = size[i] * K[i],
      I = 0.32 * R * R;
    let q = [...Q.subarray(i * 4, i * 4 + 4)];
    vel[a + 1] -= 9.8 * dt;
    for (let k = 0; k < 3; k++) P[a + k] += vel[a + k] * dt;
    const dq = both([(spin[a] * dt) / 2, (spin[a + 1] * dt) / 2, (spin[a + 2] * dt) / 2, 0], q);
    q = norm(q.map((v, k) => v + dq[k]));
    const hit = P[a + 1] < R + 0.02 ? this.bounce(i, q, R, I) : 0;
    for (const [k, lo, hi] of [
      [0, HALL.x0 + 0.3, HALL.x1 - 0.3],
      [2, HALL.z0 + 0.3, HALL.z1 - 0.3],
    ])
      if (P[a + k] < lo || P[a + k] > hi) {
        P[a + k] = clamp(P[a + k], lo, hi);
        vel[a + k] *= -0.4;
      }
    const f = Math.exp(-dt * (P[a + 1] < R ? 1.6 : 0.2));
    for (let k = 0; k < 3; k++) spin[a + k] = clamp(spin[a + k] * f, -16, 16);
    Q.set(q, i * 4);
    if (hit > 1) this.w.landed?.(i, R, hit);
  }
  bounce(i, q, R, I) {
    const { P, half, K } = this.hall,
      { vel, spin } = this,
      a = i * 3;
    let hit = 0;
    for (let c = 0; c < 8; c++) {
      const o = turned(q, [
          (c & 1 ? 1 : -1) * half[a] * K[i] * 0.92,
          (c & 2 ? 1 : -1) * half[a + 1] * K[i] * 0.96,
          (c & 4 ? 1 : -1) * half[a + 2] * K[i] * 0.92,
        ]),
        y = P[a + 1] + o[1];
      if (y >= 0) continue;
      P[a + 1] -= y * 0.6;
      const v = [
        spin[a + 1] * o[2] - spin[a + 2] * o[1] + vel[a],
        spin[a + 2] * o[0] - spin[a] * o[2] + vel[a + 1],
        spin[a] * o[1] - spin[a + 1] * o[0] + vel[a + 2],
      ];
      if (v[1] >= 0) continue;
      const j = (-(1 + (v[1] < -0.7 ? 0.42 : 0)) * v[1]) / (1 + (o[0] * o[0] + o[2] * o[2]) / I),
        fr = Math.min(0.45 * j, Math.hypot(v[0], v[2]) / (1 + (R * R) / I)),
        l = Math.hypot(v[0], v[2]) + 1e-6,
        J = [(-v[0] / l) * fr, j, (-v[2] / l) * fr];
      for (let k = 0; k < 3; k++) vel[a + k] += J[k];
      spin[a] += (o[1] * J[2] - o[2] * J[1]) / I;
      spin[a + 1] += (o[2] * J[0] - o[0] * J[2]) / I;
      spin[a + 2] += (o[0] * J[1] - o[1] * J[0]) / I;
      hit = Math.max(hit, -v[1]);
    }
    return hit;
  }

  /* ---------- hanging ---------- */
  // where thing i should be. It keeps to its own thread: mostly it is let down or pulled up, and it turns on the way. While it does, you are walking
  goal(i, A, B, t, near) {
    const g = this.seed[i],
      h = homes[this.w.layout],
      k = clamp(((t - 0.14) / 0.72) * 1.55 - g[0] * 0.55),
      c = k * k * (3 - 2 * k),
      a = h[A === STUDIO ? this.place[i] : A],
      b = h[B === STUDIO ? this.place[i] : B],
      arc = Math.sin(c * Math.PI),
      p = [0, 1, 2].map((j) => mix(a.P[i * 3 + j], b.P[i * 3 + j], c)),
      way = (home) => [...home.Q.subarray(i * 4, i * 4 + 4)];
    let q = c <= 0 ? way(a) : c >= 1 ? way(b) : blend(way(a), way(b), c);
    this.hall.K[i] = this.scale(i) * mix(a.K[i], b.K[i], c);
    if (arc > 0.002) {
      p[1] = clamp(p[1] + (g[4] * 2.6 + 0.5) * arc, 0.9, 12.6);
      q = spun(arc * g[5] * 2.6, q);
    }
    const j = this.last(near).get(i);
    if (j != null) {
      const off = this.gap[i] * smooth(0.34, 0.12, Math.min(t, 1 - t)) * (this.w.still ? 0 : 1);
      if (Math.abs(off) > 1e-3) {
        p[1] = clamp(p[1] + off * (j & 1 ? 0.95 : -0.7) * (0.7 + g[0] * 0.6), 0.8, 13);
        q = spun(off * g[5] * 1.5, q);
      }
    }
    this.knot[i * 2] = p[0];
    this.knot[i * 2 + 1] = p[2];
    if (!this.w.still) {
      const L = HALL.top - p[1],
        f = Math.sqrt(9.8 / Math.max(L, 0.4)),
        am = 0.0009 * L;
      p[0] += Math.sin(this.w.time * f + g[1]) * am;
      p[2] += Math.cos(this.w.time * f * 0.97 + g[1] * 2) * am;
    }
    return [p, q];
  }
  last(near) {
    return this.late[near === STUDIO && this.w.place() === AFTER ? AFTER : near];
  }
  /* you are on the spot: the last pieces go home */
  gather(dt, t, near) {
    const { gap, gv, w } = this,
      there = Math.min(t, 1 - t) < 0.006 && w.lit == null,
      last = this.last(near);
    this.locked = there ? this.locked + dt : 0;
    let home = 0;
    for (const [i, j] of last) {
      const to = there && this.locked > 0.12 + j * 0.05 ? 0 : 1;
      if (w.still) {
        gap[i] = 0;
        home++;
        continue;
      }
      gv[i] += ((to - gap[i]) * (to ? 26 : 330) - gv[i] * (to ? 8 : 17)) * dt;
      const was = gap[i];
      gap[i] += gv[i] * dt;
      if (to) continue;
      if (was > 0.02 && gap[i] <= 0.02) w.sound.play('click', { which: j, pan: j / 9 - 1 });
      if (Math.abs(gap[i]) + Math.abs(gv[i]) < 0.02) home++;
    }
    if (home < last.size) {
      if (!there) this.done = 0;
    } else if (!this.done) {
      this.done = 1;
      w.sound.play('lock');
    }
  }
  /* round its thread: now and then one by itself, or because you brushed it, or to show another board */
  turn(i, dt) {
    const { idle, twist, tv, flip } = this;
    if (flip[i] < FLIP) {
      const was = flip[i];
      flip[i] += dt;
      const k = clamp(flip[i] / FLIP);
      twist[i] = TAU * k * k * (3 - 2 * k);
      if (was < FLIP / 2 && flip[i] >= FLIP / 2) this.boards.dab(i);
      if (flip[i] >= FLIP) twist[i] = 0;
      else this.flipping = true;
    } else if (idle[i] <= 8) {
      idle[i] += dt;
      const k = clamp(idle[i] / 8);
      twist[i] = TAU * k * k * (3 - 2 * k);
      if (idle[i] > 8) twist[i] = 0;
    } else if (tv[i] || twist[i]) {
      tv[i] += (-twist[i] * 9 - tv[i] * 1.1) * dt;
      twist[i] += tv[i] * dt;
      if (Math.abs(tv[i]) + Math.abs(twist[i]) < 1e-3) tv[i] = twist[i] = 0;
    }
  }
  fall(i, dt) {
    this.clock[i] += dt;
    for (let k = 0; k < 3; k++) this.loose(i, dt / 3);
    this.taut[i] = Math.max(0, this.taut[i] - dt * 5);
    if (this.clock[i] <= (this.stay[i] || 3.4)) return;
    this.stay[i] = 0;
    const place = this.w.place();
    if (this.place[i] !== place) {
      this.place[i] = place;
      this.boards.dab(i);
    }
    this.haul(i, place);
  }
  /* on its way back up, or to another place in the picture */
  back(i, dt, p, q) {
    const o = i * 7,
      { from } = this;
    this.clock[i] += dt / (this.quick[i] ? 0.52 : 1.9);
    const k = clamp(this.clock[i]),
      c = 1 - (1 - k) ** 3,
      up = Math.sin(k * Math.PI) * 0.6;
    if (this.taut[i] < 1) this.taut[i] = Math.min(1, k * 2.5);
    p[0] = mix(from[o], p[0], c);
    p[1] = Math.max(0.1, mix(from[o + 1], p[1], c) + up);
    if (this.quick[i]) {
      if (this.boards.app?.motion === 'orbit') p[0] += up * this.seed[i][4];
      if (this.boards.app?.motion === 'pour') p[1] -= up * 0.75;
    }
    p[2] = mix(from[o + 2], p[2], c);
    if (k >= 1) {
      this.mode[i] = HANGING;
      this.taut[i] = 1;
      this.tv[i] = (r() - 0.5) * 0.5;
    }
    return blend([from[o + 3], from[o + 4], from[o + 5], from[o + 6]], q, c);
  }
  /* A, B: the two places you are between, t: how far, near: the one you are closer to */
  step(dt, A, B, t, near) {
    const { hall, mode, w } = this;
    if (!w.still && r() < dt * 0.55) {
      const i = (r() * N) | 0;
      if (this.idle[i] > 8) this.idle[i] = 0;
    }
    this.gather(dt, t, near);
    this.flipping = false;
    for (let i = 0; i < N; i++) {
      if (!this.scale(i)) continue;
      this.turn(i, dt);
      if (mode[i] === LOOSE) {
        this.fall(i, dt);
        continue;
      }
      const [p, goal] = this.goal(i, A, B, t, near);
      let q = mode[i] === HAULED ? this.back(i, dt, p, goal) : goal;
      if (Math.abs(this.twist[i]) > 1e-4) q = spun(this.twist[i], q);
      hall.P.set(p, i * 3);
      hall.Q.set(q, i * 4);
    }
    this.boards.hand();
    hall.place(this.knot, this.taut);
  }

  /* which thing is under a point of the window */
  pick(x, y) {
    const { hall, w } = this,
      { E, s } = w,
      f = E.F * s,
      left = w.W / 2 - (E.fw / 2) * s,
      top = w.H / 2 - (E.fh / 2) * s;
    let best = -1,
      near = 1e9;
    for (let i = 0; i < N; i++) {
      if (!hall.K[i] || this.mode[i] === LOOSE) continue;
      const [X, Y, d] = seen(E, hall.P[i * 3], hall.P[i * 3 + 1], hall.P[i * 3 + 2]);
      if (d < 0.4 || d > near) continue;
      const R = Math.max(9, ((hall.R[i] * hall.K[i] * 0.62) / d) * f);
      if ((left + X * s - x) ** 2 + (top + Y * s - y) ** 2 < R * R) {
        best = i;
        near = d;
      }
    }
    return best;
  }
}
