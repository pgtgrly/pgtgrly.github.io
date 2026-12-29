/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The poster. The line cuts the name in two; one cat stands on it and the other stands on it from below. Everything falls towards the line, from both sides.
import person from './words.js';
import { Stage } from './stage.js';
import { Line } from './line.js';
import { glyph, row } from './letters.js';
import { fetch } from './crew.js';
import { bomb } from './props.js';
import { wait, go, jump, all } from './actor.js';
import { clamp, mix, smooth, limb, stroke } from './ink.js';

const [firstName, lastName] = person.name.toUpperCase().split(/\s+/);
export class Hero extends Stage {
  layout() {
    const { w, h, tall } = this,
      m = w * (tall ? 0.045 : 0.034),
      flat = (a, dir = 1) => {
        const l = new Line(tall ? 60 : 84);
        l.lay((t) => [dir > 0 ? mix(-24, w + 24, t) : mix(w + 24, -24, t), a], []);
        this.lines.push(l);
        return l;
      };
    if (tall) {
      const top = 54,
        foot =
          this.el.querySelector('.say').getBoundingClientRect().top -
          this.el.getBoundingClientRect().top -
          16,
        H = foot - top,
        LH = H * 0.245,
        y1 = top + LH / 2 + 4,
        y3 = foot - LH / 2,
        M = (y1 + y3) / 2;
      this.y = M;
      this.main = flat(M);
      this.a = flat(y1);
      this.c = flat(y3);
      this.LH = LH;
      const g = w * 0.018;
      this.letters = [
        ...row(firstName, m, w - m * 2, g).map((o) => ({ ...o, y: y1 })),
        ...row(lastName, m, w - m * 2, g).map((o) => ({ ...o, y: y3 })),
      ];
      this.cx = w * 0.5;
      this.s = Math.min((M - y1 - LH / 2) / 121, w / 190);
      this.stem = Math.min(w * 0.058, LH * 0.2);
      this.top = this.W;
      this.low = this.B;
    } else {
      // In landscape the cartoon fits between navigation and byline.
      const base = this.el.getBoundingClientRect().top;
      const first = this.el.querySelector('.top').getBoundingClientRect().bottom - base;
      const last = this.el.querySelector('.say').getBoundingClientRect().top - base;
      const room = Math.max(124, last - first);
      const y = Math.round((first + last) / 2);
      this.y = y;
      this.main = flat(y);
      this.LH = Math.min(h * 0.56, w * 0.38, room * 0.78);
      const g = w * 0.0075,
        s = Math.min((h * 0.33) / 112, w * 0.002, (room * 0.45) / 112),
        gap = 96 * s,
        W = w - m * 2 - gap - g * 2,
        a = 6.35 / (6.35 + 4.53);
      this.letters = [
        ...row(firstName, m, W * a, g),
        ...row(lastName, m + W * a + gap + g * 2, W * (1 - a), g),
      ].map((o) => ({ ...o, y }));
      this.cx = m + W * a + g + gap / 2;
      this.s = s;
      this.stem = (W / 10.6) * 0.36;
      this.top = this.B;
      this.low = this.W;
    }
    for (const o of this.letters) {
      o.p = glyph(o.c, o.w, this.LH, this.stem);
      o.hop = 0;
      o.hv = 0;
      o.rot = 0;
    }
    const G = this.letters.at(-1);
    this.perch = { x: G.x + G.w * 0.5, y: G.y - this.LH / 2 };
    this.scars ||= [];
    this.shiftA = 0;
    this.r = 13.5 * this.s;
    if (this.on) this.pose();
  }
  black() {
    if (!this.tall) {
      return this.fill(this.main, [
        [this.w + 24, this.h + 24],
        [-24, this.h + 24],
      ]);
    }
    const p = this.band(this.a, this.main);
    p.addPath(
      this.fill(this.c, [
        [this.w + 24, this.h + 24],
        [-24, this.h + 24],
      ]),
    );
    return p;
  }
  fill(l, close) {
    l.close = close;
    return l.path();
  }
  band(a, b) {
    const q = b.points().reverse();
    return this.fill(a, q);
  }
  ground(x) {
    const l = this.main,
      f = clamp((x + 24) / (this.w + 48)) * l.n,
      i = Math.min(l.n - 1, Math.floor(f));
    return this.y + mix(l.d[i], l.d[i + 1], f - i);
  }
  speed(x) {
    const l = this.main;
    return l.v[clamp(Math.round(((x + 24) / (this.w + 48)) * l.n), 1, l.n - 1)];
  }
  pose() {
    const { top: T, low: U, s, cx } = this;
    for (const [c, up] of [
      [T, 1],
      [U, -1],
    ]) {
      c.s = s;
      c.up = up;
      c.x = cx;
      c.y = this.y;
      c.vis = true;
      c.air = false;
      c.look(null);
      c.grip('mitt', 'mitt', [1, 0]);
      c.held = null;
      c.over = false;
    }
    T.face = 1;
    U.face = this.tall ? 1 : 1;
    T.set('hold');
    U.set('sly', { hr: 0.1, ly: 0.4 });
    U.look(() => T.spot(12, 44));
    this.give(T);
  }
  // whoever has the bomb holds it; free, it falls towards the line and comes to rest across it
  give(c) {
    this.has = c;
    this.ball = null;
    for (const k of [this.top, this.low]) k.held = null;
    if (c) {
      c.over = true;
      c.held = (x, m) => {
        const blk = this.inBlack(...c.spot(m[0], m[1])),
          [K, L] = blk ? ['#fff', '#000'] : ['#000', '#fff'];
        x.save();
        x.scale(1, -1);
        bomb(x, m[0] + 3, -(m[1] + 4), 13.5, K, L, { t: this.t, turn: -0.1 });
        x.restore();
      };
    }
  }
  loose(vx, vy, from) {
    const c = this.has,
      p = from || (c ? c.spot(24, 47) : [this.cx, this.y]);
    this.give(null);
    this.ball = { x: p[0], y: p[1], vx, vy, a: 0, va: vx * 0.02 };
  }
  move(dt) {
    for (const l of this.lines) l.tick(dt);
    for (const c of [this.top, this.low])
      if (this.on && !c.air) {
        c.y = this.ground(c.x);
        const v = this.speed(c.x) * -c.up;
        if (v > 620 && !c.busy && !this.locked) {
          c.busy = 1;
          this.interrupt(c, v);
        }
      }
    const b = this.ball;
    if (b) {
      const g = (2100 * this.s) / 2,
        side = b.y < this.ground(b.x) ? 1 : -1;
      b.vy += g * side * dt;
      b.vy *= 1 - 0.55 * dt;
      if (Math.abs(b.y - this.ground(b.x)) < 26 * this.s && Math.abs(b.vy) < 260) {
        b.vy *= 1 - 7 * dt;
        b.y += (this.ground(b.x) - b.y) * Math.min(1, dt * 6);
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 1 - 1.4 * dt;
      b.a += b.va * dt;
      b.va *= 1 - dt;
      b.x = clamp(b.x, this.cx - 60 * this.s, this.cx + 60 * this.s);
    }
    for (const o of this.letters)
      if (o.hop || o.hv) {
        o.hv += 1500 * dt;
        o.hop += o.hv * dt;
        if (o.hop > 0) {
          o.hop = 0;
          o.hv = o.hv > 130 ? -o.hv * 0.35 : 0;
        }
      }
    this.shiftA *= Math.exp(-dt * 9);
    for (const c of this.scars) c.t += dt;
    this.scars = this.scars.filter((c) => c.t < 9);
  }
  thump(x, v) {
    this.main.kick(x, this.y, v, 5);
    this.letters.forEach((o) => {
      const d = Math.abs(o.x + o.w / 2 - x);
      setTimeout;
      o.hv = -Math.max(0, 330 - d * 0.22) * (this.tall ? 0.5 : 1);
    });
    this.show.sound('thump');
  }
  scar(x, y, a = 0.5, s = 1) {
    this.scars.push({ x, y, a, s, t: 0 });
    if (this.scars.length > 14) this.scars.shift();
  }
  art(x) {
    const { LH } = this;
    for (const o of this.letters) {
      const y = o.y - LH / 2;
      x.save();
      x.translate(o.x, y);
      if (o.hop) x.translate(0, o.hop);
      x.fillStyle = '#000';
      x.fill(o.p);
      x.restore();
    }
    // the score is scratched into the first letter: the black cat's half and the white cat's half
    if (!this.tall) {
      const P = this.letters[0],
        [b, w] = this.show.score,
        u = this.stem / 36,
        p = new Path2D();
      for (const [n, d] of [
        [b, -1],
        [w, 1],
      ])
        for (let i = 0; i < Math.min(25, n); i++) {
          const g = Math.floor(i / 5),
            k = i % 5,
            ox = P.x + this.stem * 0.16,
            oy = P.y + d * LH * 0.46 - (d > 0 ? 24 * u : 0) - d * g * 35 * u + P.hop;
          if (k < 4)
            stroke(
              p,
              [
                [ox + k * 7 * u, oy],
                [ox + (k * 7 - 0.8) * u, oy + 24 * u],
              ],
              2.7 * u,
              { tip: 0.3, a: 0.2, b: 0.7 },
            );
          else
            stroke(
              p,
              [
                [ox - 3 * u, oy + 19 * u],
                [ox + 25 * u, oy + 5 * u],
              ],
              2.7 * u,
              { tip: 0.25, a: 0.2, b: 0.7 },
            );
        }
      x.fillStyle = '#fff';
      x.fill(p);
    }
    // claw marks, cut out of whatever is there
    if (this.scars.length) {
      x.fillStyle = '#fff';
      for (const c of this.scars) {
        const p = new Path2D(),
          k = Math.min(1, c.t * 14),
          f = 1 - smooth(7.5, 9, c.t);
        for (let i = -1; i <= 1; i++) {
          const u = [Math.cos(c.a), Math.sin(c.a)],
            n = [-u[1], u[0]],
            L = (74 - Math.abs(i) * 16) * c.s,
            ox = c.x + n[0] * i * 17 * c.s,
            oy = c.y + n[1] * i * 17 * c.s;
          limb(
            p,
            [
              [ox - u[0] * L, oy - u[1] * L],
              [ox + n[0] * 3 * c.s, oy + n[1] * 3 * c.s],
              [ox + u[0] * L * (2 * k - 1), oy + u[1] * L * (2 * k - 1)],
            ],
            (t) => 4.6 * c.s * f * Math.sin(Math.PI * clamp(t * 0.9 + 0.06)),
            8,
            { cap: 0 },
          );
        }
        x.fill(p);
      }
    }
  }
  behind(x) {
    const f = this.perch,
      b = this.ball,
      G = this.letters.at(-1),
      at = b ? [b.x, b.y] : [this.cx, this.y];
    fetch(x, f.x, f.y + (G.hop || 0), this.s * (this.tall ? 0.62 : 0.5), {
      t: this.t,
      look: [clamp((at[0] - f.x) / 200, -1, 1), clamp((at[1] - f.y) / 200, -0.6, 1)],
    });
  }
  ahead(x) {
    const b = this.ball;
    if (b) this.two((q, K, L) => bomb(q, b.x, b.y, this.r, K, L, { turn: b.a, t: this.t }));
  }

  enter(dir) {
    this.on = true;
    this.pose();
    if (dir)
      for (const c of [this.top, this.low]) {
        this.fx.puff(c.x, c.y - 30 * c.s * c.up, c.s * 1.9);
        this.fx.puff(c.x, c.y - 70 * c.s * c.up, c.s * 1.5);
      }
    this.script = this.play();
  }
  // the line threw a cat off
  interrupt(c, v) {
    this.script = this.thrown(c, clamp(v / 9, 60, 190));
  }
  *thrown(c, up) {
    const o = c === this.top ? this.low : this.top;
    if (this.has === c) this.loose((Math.random() - 0.5) * 160, -c.up * 700);
    c.to('fright', 0.08, 'out');
    c.grip('open');
    this.show.sound('boing');
    yield* all(
      jump(c, c.x, this.y, {
        up: up * 0.8,
        dur: 0.45 + up / 260,
        wind: 0,
        pose: 'hang',
        land: 'flat',
        after: null,
      }),
      (function* () {
        o.to('fright', 0.1, 'out');
        yield* wait(0.5);
        o.to('laugh', 0.2);
        for (let i = 0; i < 3; i++) {
          yield* wait(0.16);
          o.to('laugh2', 0.12, 'io');
          yield* wait(0.14);
          o.to('laugh', 0.12, 'io');
        }
      })(),
    );
    this.fx.puff(c.x, this.y, this.s);
    c.dizzy = 1;
    c.to('flop', 0.3);
    this.fx.stars(() => c.spot(c.pose.cx + c.pose.hx, c.pose.cy + c.pose.hy + 26), this.s * 0.7, 1.5);
    yield* wait(1.3);
    c.dizzy = 0;
    c.busy = 0;
    c.grip('mitt');
    this.show.point(o.white);
    yield* this.settle();
    this.script = this.play();
  }
  *settle() {
    const { top: T, low: U } = this;
    if (this.ball) {
      yield* wait(0.4);
      const c = Math.random() < 0.5 ? T : U;
      yield* this.pick(c);
    }
    for (const c of [T, U]) {
      c.busy = 0;
      if (this.has !== c) c.to('stand', 0.3);
    }
  }
  *pick(c) {
    const b = this.ball;
    if (!b) return;
    c.face = b.x < c.x ? -1 : 1;
    if (Math.abs(b.x - c.x) > 40 * this.s) yield* go(c, b.x - 22 * this.s * c.face, 'tiptoe');
    c.to('crouch', 0.16, 'out');
    yield* wait(0.2);
    this.give(c);
    c.to('hold', 0.34);
    this.show.sound('pop');
    yield* wait(0.4);
    yield* go(c, this.cx, 'walk', { face: c.face });
    this.give(c);
    c.to('hold', 0.2);
  }
  *play() {
    const me = this,
      { fx, s } = this;
    yield* wait(1.1);
    for (let i = 0; ; i++) {
      let A = this.has || this.top,
        Z = A === this.top ? this.low : this.top;
      if (!this.has) {
        yield* this.pick(A);
      }
      A.look(null);
      Z.look(() => A.spot(20, 44));
      if (i % 3 === 0) {
        // the tail
        A.to('proud', 0.3, 'snap', {
          a1x: 18,
          a1y: -12,
          a1b: -1,
          a2x: 26,
          a2y: -10,
          a2b: -1,
          ta: 4.25,
          tc: 0.02,
        });
        yield* wait(0.55);
        Z.to('crouch', 0.3, 'io', { py: 20, cy: 36, hr: 0.3, ly: 0.8 });
        yield* wait(0.45);
        Z.to('sly', 0.25);
        yield* wait(0.4);
        Z.grip('fist');
        Z.face = -A.face;
        Z.to('yank', 0.12, 'out', { ta: 2.2 });
        A.ones = true;
        this.locked = true;
        this.main.kick(A.x, this.y, 260 * A.up, 3);
        this.show.sound('yelp');
        A.to('fright', 0.1, 'out');
        A.grip('open');
        fx.lines(...A.spot(0, 50), 58 * s, s);
        this.loose(60 * A.face, (-520 * s * A.up) / 2.4);
        Z.bump(1.12, 0.4);
        yield* wait(0.5);
        A.ones = false;
        Z.grip('mitt');
        Z.to('reach', 0.16);
        yield* wait(0.3);
        this.give(Z);
        Z.bump(0.88, 0.3);
        Z.to('hold', 0.3);
        this.show.point(Z.white);
        this.show.sound('pop');
        yield* wait(0.4);
        A.grip('mitt');
        A.to('rage', 0.25);
        yield* wait(0.8);
        Z.to('proud', 0.3, 'snap', { a1x: 18, a1y: -12, a1b: -1, a2x: 26, a2y: -10, a2b: -1 });
        yield* wait(0.8);
      } else if (i % 3 === 1) {
        // the stamp
        Z.to('rage', 0.2);
        yield* wait(0.5);
        Z.to('peer', 0.3);
        yield* wait(0.6);
        this.locked = true;
        yield* jump(Z, Z.x, this.y, {
          up: 44,
          dur: 0.56,
          wind: 0.24,
          pose: 'hang',
          land: 'flat',
          after: null,
          quiet: 1,
        });
        this.thump(Z.x, 900 * Z.up);
        fx.puff(Z.x - 20 * s, this.y, s);
        fx.puff(Z.x + 20 * s, this.y, s);
        this.loose(0, (-A.up * 780 * s) / 2.4);
        A.ones = true;
        Z.to('stand', 0.3);
        yield* all(
          jump(A, A.x, this.y, { up: 58, dur: 0.7, wind: 0, pose: 'fright', land: 'flat', after: 'flop' }),
          (function* () {
            yield* wait(0.12);
            Z.to('reach', 0.2);
            yield* wait(0.34);
            me.give(Z);
            Z.to('hold', 0.3);
            me.show.sound('pop');
          })(),
        );
        A.dizzy = 1;
        fx.stars(() => A.spot(A.pose.cx + A.pose.hx, A.pose.cy + A.pose.hy + 26), s * 0.7, 1.4);
        this.show.point(Z.white);
        yield* wait(1.2);
        A.dizzy = 0;
        A.to('stand', 0.3);
        yield* wait(0.5);
      } else {
        // both at once
        A.to('sly', 0.3, 'snap', { a1x: 18, a1y: -12, a1b: -1, a2x: 26, a2y: -10, a2b: -1 });
        yield* wait(0.5);
        Z.to('windup', 0.25, 'out');
        Z.grip('mitt', 'claw');
        yield* wait(0.5);
        this.locked = true;
        Z.ones = true;
        Z.to('swipe', 0.09, 'out');
        fx.slash(
          Z.x + 6 * s * Z.face,
          this.y - 46 * s * Z.up,
          66 * s,
          Z.face > 0 ? 2.4 : 0.74,
          Z.face > 0 ? -0.9 : 4.04,
          14 * s,
          3,
          Z.up,
        );
        this.show.sound('slash');
        const near = this.letters.reduce((a, o) =>
          Math.abs(o.x + o.w / 2 - Z.x - Z.face * 95 * s) < Math.abs(a.x + a.w / 2 - Z.x - Z.face * 95 * s)
            ? o
            : a,
        );
        this.scar(
          near.x + near.w * 0.5,
          near.y - this.LH * 0.2 * Z.up,
          0.9 * Z.face,
          this.tall ? 0.55 : s / 2,
        );
        near.hv = -260;
        A.to('fright', 0.1, 'out');
        A.grip('open');
        this.loose(-40 * A.face, (-A.up * 560 * s) / 2.4);
        yield* wait(0.45);
        Z.ones = false;
        Z.grip('mitt');
        A.grip('mitt');
        A.to('crouch', 0.2, 'out', { yaw: 0.4 });
        Z.to('peer', 0.25);
        yield* wait(0.9);
        const c = Math.random() < 0.5 ? A : Z,
          o = c === A ? Z : A;
        o.to('rage', 0.3);
        yield* this.pick(c);
        this.show.point(c.white);
        yield* wait(0.5);
      }
      this.locked = false;
      A.busy = Z.busy = 0;
      yield* wait(0.3);
    }
  }
  tap(px, py, c) {
    if (c) {
      this.locked = false;
      this.main.kick(c.x, this.y, -1050 * c.up, 4);
      return true;
    }
    const o = this.letters.find((o) => px > o.x && px < o.x + o.w && Math.abs(py - o.y) < this.LH / 2);
    if (o) {
      this.scar(px, py, 0.9 * (px > this.cx ? 1 : -1), this.tall ? 0.55 : this.s / 2.2);
      o.hv = -240;
      this.show.sound('slash');
      return true;
    }
  }
  plucked(px) {
    const c = [this.top, this.low].find((c) => Math.abs(px - c.x) < 130 * c.s);
    if (c) {
      this.locked = false;
      this.main.kick(c.x, this.y, -1050 * c.up, 4);
    }
  }
  still() {
    this.on = true;
    this.pose();
  }
}
