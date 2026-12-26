/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talks. Three doors, a fish on a seesaw, and an anvil on a rope. The lever is worked out properly, so nobody knows who will get it.
import { Scene } from './scene.js';
import { botch } from './crew.js';
import { anvil, wheel, fish, door, eyes, cleat, poly } from './props.js';
import { wait, go, jump, all } from './actor.js';
import { clamp, mix, smooth, stroke, rng } from './ink.js';
export class Talks extends Scene {
  layout() {
    const { w, h, tall, room: R } = this;
    this.rope('down');
    this.fy = tall ? R.y + R.h - 30 : h * 0.865;
    const H = tall ? R.h - 40 : this.fy - h * 0.435;
    this.s = tall ? Math.min(H / 185, w / 360) : Math.min(H / 178, w / 660);
    const s = this.s;
    this.r = 13.5 * s;
    this.g = (1500 * s) / 1.9;
    this.cx = w / 2;
    this.dw = 82 * s;
    this.dh = 138 * s;
    this.dx = tall ? [w * 0.155, w * 0.5, w * 0.845] : [w * 0.185, w * 0.5, w * 0.815];
    this.beam = this.fy - (tall ? 176 : 176) * s;
    this.L = 92 * s;
    this.piv = 15 * s;
    this.max = Math.asin((this.piv / this.L) * 0.98);
    this.ao = [0, 0, 0];
    this.want ||= [0, 0, 0];
    this.o ||= [0, 0, 0];
    this.ready();
    if (this.on) this.pose();
    if (!this.bound) {
      this.bound = true;
      this.el.querySelectorAll('.doors li').forEach((li, i) => {
        const f = (v) => () => {
          this.want[i % 3] = v; // three doors, however many talks
          this.dirty = true;
        };
        li.addEventListener('pointerenter', f(1));
        li.addEventListener('pointerleave', f(0));
        li.addEventListener('focusin', f(1));
        li.addEventListener('focusout', f(0));
      });
    }
  }
  paint(x) {
    const { w, fy, s, tall } = this;
    this.floor(x, fy, { boards: tall ? 6 : 10 });
    const p = new Path2D(); // skirting board, and a few bricks showing through the plaster
    for (const [a, b] of [
      [-10, this.dx[0] - this.dw * 0.62],
      [this.dx[0] + this.dw * 0.62, this.dx[1] - this.dw * 0.62],
      [this.dx[1] + this.dw * 0.62, this.dx[2] - this.dw * 0.62],
      [this.dx[2] + this.dw * 0.62, w + 10],
    ])
      stroke(
        p,
        [
          [a, fy - 9 * s],
          [b, fy - 9 * s],
        ],
        1.6 * s,
        { tip: 0.8 },
      );
    x.fillStyle = '#000';
    x.fill(p);
    for (const [X, Y, n] of tall
      ? []
      : [
          [w * 0.045, fy - 74 * s, 2],
          [w * 0.955, fy - 104 * s, 2],
        ]) {
      const q = new Path2D(),
        r = rng(X | 0);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < n - (j % 2); i++) {
          const bx = X + (i - (n - (j % 2)) / 2) * 17 * s,
            by = Y + j * 7.4 * s;
          q.addPath(
            poly([
              [bx + r() * s, by + r() * s],
              [bx + 15 * s, by + r() * s],
              [bx + 15 * s - r() * s, by + 5.8 * s],
              [bx, by + 5.8 * s],
            ]),
          );
        }
      x.fill(q);
    }
  }
  // ---- the machine
  setup(side) {
    this.side = side;
    this.S = side > 0 ? this.B : this.W;
    this.V = side > 0 ? this.W : this.B;
    const { cx, L, fy, s } = this;
    this.ax = cx - side * L * 0.5;
    this.kx = cx + side * L * 1.36;
    this.ky = fy - 34 * s;
  }
  end(sg) {
    return [this.cx + sg * Math.cos(this.th) * this.L, this.fy - this.piv + sg * Math.sin(this.th) * this.L];
  }
  ground(x) {
    const d = (x - this.cx) / Math.cos(this.th);
    return Math.abs(d) < this.L ? this.fy - this.piv + Math.sin(this.th) * d - 2.4 * this.s : this.fy;
  }
  riders() {
    return this.show.cats.filter(
      (c) => c.vis && !c.air && !c.off && Math.abs(c.x - this.cx) < this.L * 0.985,
    );
  }
  go(dt) {
    this.hung = this.anv?.on === 'rope' && this.anv.y < this.beam + 44 * this.s ? (this.hung || 0) + dt : 0;
    if (this.wish && this.hung > 1) this.wish = !this.cut();
    const { L, g, s } = this,
      I0 = 0.55 * L * L;
    let I = I0,
      T = 0;
    for (const c of this.riders()) {
      const r = c.x - this.cx;
      I += r * r;
      T += r;
    }
    if (this.fishOn) T += 0.12 * (this.fx0 - this.cx);
    const a = this.anv;
    if (a.on === 'plank') {
      const r = this.ax - this.cx;
      I += 7 * r * r;
      T += 7 * r;
    }
    this.om += ((T * g) / I) * dt;
    this.om *= 1 - 1.2 * dt;
    this.th += this.om * dt;
    if (Math.abs(this.th) > this.max) {
      const sg = Math.sign(this.th),
        hit = Math.abs(this.om) * L;
      this.th = sg * this.max;
      if (hit > 60 * s && this.om * sg > 0) {
        this.show.sound(hit > 300 * s ? 'clang' : 'creak');
        this.fx.puff(this.cx + sg * L, this.fy, s * clamp(hit / 500 / s, 0.3, 1));
      }
      this.om *= -0.12;
      if (this.fling) {
        this.fling = false;
      }
    }
    if (a.on === 'air') {
      a.v += g * dt;
      a.y += a.v * dt;
      const under = this.show.cats.find((c) => c.vis && !c.air && Math.abs(c.x - this.ax) < 24 * s),
        gy = this.ground(this.ax);
      if (under && !a.hitCat && a.y > under.y - 92 * s) {
        a.hitCat = under;
        this.fx.hit(this.ax, under.y - 92 * s, s * 0.62);
        this.show.sound('clang');
      }
      if (a.hitCat) {
        a.hitCat.press = clamp((this.ground(this.ax) - a.y) / (92 * s), 0.16, 1);
      }
      if (a.y >= gy - (a.hitCat ? 13 * s : 0)) {
        // it reaches the plank: the plank and whoever stands on it take the blow together
        const r = this.ax - this.cx,
          m = 16,
          w0 = this.om;
        this.om = ((I * w0 + m * a.v * r) / (I + m * r * r)) * 1.32;
        /* it rings, so it gives a little back */ a.on = 'plank';
        this.main.kick(this.m, this.fy - 40, 900, 5);
        this.fx.puff(this.ax - 24 * s, this.fy, s);
        this.fx.puff(this.ax + 24 * s, this.fy, s);
        this.show.sound('anvil');
        if (!a.hitCat) this.fx.hit(this.ax, gy - 6 * s, s * 0.5);
        for (const c of this.riders()) {
          const rc = c.x - this.cx,
            v = -this.om * rc * 1.0;
          if (rc * r < 0 && v > 150 * s) {
            this.up = { c, v };
          }
        }
        if (this.fishOn && (this.fx0 - this.cx) * r < 0) {
          this.fishFly = { x: this.fx0, y: this.fy - 20 * s, vx: 0, vy: -Math.abs(this.om) * L * 0.9, a: 0 };
          this.fishOn = false;
        }
        this.landedAnvil = true;
      }
    }
    if (a.on === 'plank') a.y = this.ground(this.ax) - (a.hitCat ? 12 * s : 0);
    const f = this.fishFly;
    if (f) {
      f.vy += g * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.a += 9 * dt;
      if (f.y > this.fy + 60) this.fishFly = null;
    }
    for (const c of this.show.cats) if (this.on && !c.air && c.vis && !c.off) c.y = this.ground(c.x);
    for (let i = 0; i < 3; i++)
      this.o[i] += clamp(Math.max(this.ao[i], this.want[i]) - this.o[i], -dt * 6, dt * 7);
  }
  cut() {
    const a = this.anv;
    if (a?.on !== 'rope') return false; // pressed before the machine is up: it is remembered
    this.wish = false;
    a.on = 'air';
    a.v = 0;
    a.hitCat = null;
    a.y0 = a.y;
    this.roped = 0;
    this.show.sound('snap');
    return true;
  }
  // the machine as it stands before anybody comes
  ready() {
    const s = this.s;
    this.setup(this.side || 1);
    this.th = -this.side * this.max;
    this.om = 0;
    this.anv = { on: 'rope', y: this.beam + 42 * s, v: 0 };
    this.roped = 1;
    this.fishOn = true;
    this.fx0 = this.cx + this.side * this.L * 0.86;
    this.fishFly = null;
    this.up = null;
    this.ball = null;
  }
  pose() {
    const { W, B, s } = this;
    this.ready();
    this.give(null);
    for (const c of [W, B]) {
      c.s = s;
      c.up = 1;
      c.press = 1;
      c.off = false;
      c.vis = true;
      c.grip('mitt');
      c.front = [1, 0];
      c.landed = (a, b) => {
        this.fx.puff(a, b, s * 0.9);
        this.show.sound('land');
      };
      c.x = c === this.S ? this.kx + this.side * 24 * s : this.dx[1 - this.side];
      c.y = this.fy;
      c.face = c === this.S ? -this.side : this.side;
      c.look(null);
      c.set(c === this.S ? 'sly' : 'stand');
    }
  }
  enter(dir) {
    this.on = true;
    this.wish = false;
    this.pose();
    if (dir) {
      this.S.vis = this.V.vis = false;
    }
    this.script = this.play(dir);
  }
  leave() {
    for (const c of this.show.cats) {
      c.press = 1;
      c.off = false;
      c.clip = null;
    }
  }
  // out of a door: it opens, a head comes round the edge, then the rest
  *arrive(c, i, quick) {
    const { s, dw } = this,
      side = i === 0 ? -1 : 1,
      X = this.dx[i];
    this.ao[i] = 1;
    this.show.sound('door');
    yield* wait(0.22);
    c.off = true;
    c.vis = true;
    c.y = this.fy - 3 * s;
    c.face = -side;
    c.clip = [X - dw / 2, this.fy - this.dh, dw, this.dh + 4];
    c.x = X + side * dw * 0.95;
    c.set('peer', { hr: -0.1, ly: 0, lx: 0.9 });
    if (!quick) {
      for (let t = 0; t < 0.2;) {
        const dt = yield;
        t += dt;
        c.shift(mix(X + side * dw * 0.95, X + side * dw * 0.62, smooth(0, 0.2, t)), c.y);
      }
      yield* wait(0.5);
      c.pose.eo = 0.02;
      yield* wait(0.2);
    }
    yield* go(c, X, 'walk', { face: -side });
    c.clip = null;
    c.to('stand', 0.18);
    c.y = this.fy;
    c.off = false;
    yield* wait(0.08);
  }
  *part(c, i, kind = 'walk') {
    const X = this.dx[i];
    this.ao[i] = 1;
    yield* go(c, X, kind);
    c.off = true;
    c.clip = [X - this.dw / 2, this.fy - this.dh, this.dw, this.dh + 4];
    yield* go(c, X + (i === 0 ? -1 : 1) * this.dw, 'walk');
    c.vis = false;
    c.clip = null;
    c.off = false;
    this.ao[i] = 0;
    this.show.sound('shut');
  }
  *hoist(S) {
    const { s } = this,
      a = this.anv;
    if (a.on !== 'rope') {
      a.on = 'rope';
      a.y = this.fy - 6 * s;
    }
    this.roped = 1;
    const top = this.beam + 42 * s,
      from = a.y,
      n = 6;
    S.grip('fist');
    for (let i = 0; i < n; i++) {
      S.to('hang', 0.13, 'snap', {
        l1y: 0,
        l2y: 0,
        l1r: -0.2,
        l2r: -0.2,
        py: 34,
        cy: 59,
        a1x: 9,
        a1y: 33,
        a2x: 12,
        a2y: 43,
        eo: 0.8,
        lt: 0.4,
        sm: 0.3,
        mo: 0,
      });
      yield* wait(0.15);
      S.to('dip', 0.16, 'out', {
        a1x: 11,
        a1y: -14,
        a2x: 13,
        a2y: -4,
        px: -10,
        eo: 0.4,
        lt: 0.5,
        sm: -0.2,
        hr: 0.18,
      });
      this.show.sound('creak');
      const y0 = mix(from, top, i / n),
        y1 = mix(from, top, (i + 1) / n);
      for (let t = 0; t < 0.2;) {
        t += yield;
        if (a.on === 'rope') a.y = mix(y0, y1, smooth(0, 0.2, t));
      }
    }
    S.grip('mitt');
    S.to('proud', 0.25);
  }
  // run something until the rope goes
  *until(g) {
    let r = g.next();
    while (!r.done && !this.landedAnvil && this.anv.on !== 'air') r = g.next(yield);
  }
  *play(dir) {
    const { s, fx } = this,
      me = this;
    if (!dir) yield* wait(0.8);
    for (let n = 0; ; n++) {
      if (n || dir) this.setup(n ? -this.side : this.side || 1);
      let { S, V, side } = this;
      const sd = 1 + side,
        vd = 1 - side;
      this.up = null;
      this.landedAnvil = false;
      this.anv.hitCat = null;
      for (const c of [S, V]) {
        c.press = 1;
        c.off = false;
      }
      if (!S.vis) {
        yield* this.arrive(S, sd, true);
      }
      if (Math.abs(S.x - this.kx - side * 15 * s) > 12 * s) yield* go(S, this.kx + side * 15 * s, 'walk');
      S.face = -side;
      if (this.anv.on !== 'rope' || this.anv.y > this.beam + 60 * s) {
        this.anv.hitCat = null;
        yield* this.hoist(S);
        yield* wait(0.3);
      }
      if (!this.fishOn) {
        S.to('dip', 0.15);
        yield* wait(0.2);
        S.to('toss', 0.09, 'out');
        const p = S.spot(24, 60),
          q = [this.cx + side * this.L * 0.86, this.fy - 12 * s],
          T = 0.5;
        this.fishFly = {
          x: p[0],
          y: p[1],
          vx: (q[0] - p[0]) / T,
          vy: (q[1] - p[1]) / T - (this.g * T) / 2,
          a: 0,
        };
        this.show.sound('throw');
        yield* wait(T);
        this.fishFly = null;
        this.fishOn = true;
        this.fx0 = q[0];
        this.show.sound('slap');
        yield* wait(0.2);
      }
      S.to('sly', 0.3);
      if (V.vis && Math.abs(V.x - this.dx[vd]) > 40 * s) {
        V.vis = true;
      }
      // the other one smells fish
      const mood = Math.random(),
        lure = function* () {
          if (!V.vis) yield* me.arrive(V, vd);
          V.look(() => [me.fx0, me.fy - 20 * s]);
          V.face = side;
          V.glad = false;
          V.to('stand', 0.15, 'out', {
            eo: 1.2,
            ps: 1.5,
            sm: 1,
            mo: 0.2,
            hy: 28,
            cy: 58,
            l1r: -0.3,
            l2r: -0.3,
          });
          V.bump(1.15, 0.4);
          me.show.sound('pop');
          yield* wait(0.55);
          yield* go(V, me.fx0 - side * 17 * s, 'tiptoe', { speed: 78, ground: (x) => me.ground(x) });
          V.look(null);
          V.to('crouch', 0.2, 'out', { a1x: 10, a1y: -20, a2x: 17, a2y: -21, sm: 1 });
          S.grip('mitt', 'claw');
          S.to('windup', 0.2, 'out', { eo: 0.6 });
          yield* wait(0.34);
          me.fishOn = false;
          V.held = fishIn;
          V.to('hold', 0.25, 'snap', { eo: 0.02, sm: 1 });
          V.glad = true;
          me.show.sound('pop');
          yield* wait(0.25);
        };
      const fishIn = (x, m) => {
        const blk = this.inBlack(...V.spot(m[0], m[1]));
        fish(
          x,
          m[0] + 4,
          m[1] + 8,
          1.5,
          blk ? '#fff' : '#000',
          blk ? '#000' : '#fff',
          0.3 * Math.sin(this.t * 9),
        );
      };
      S.look(() => (V.vis ? V.spot(0, 80) : [this.cx, this.fy - 60 * s]));
      yield* this.until(lure());
      if (this.anv.on === 'rope' && mood > 0.74) {
        yield* this.until(
          (function* () {
            yield* wait(0.25);
            V.glad = false;
            V.to('lookup', 0.25);
            me.show.sound('tick');
            yield* wait(0.55);
            yield* go(V, me.cx - side * me.L * 0.5, 'walk', { ground: (x) => me.ground(x) });
            V.to('lookup', 0.2, 'out', { hr: 0.8 });
            yield* wait(0.5);
            yield* go(V, me.cx - side * me.L * 1.3, 'walk', { ground: (x) => me.ground(x) });
            V.face = side;
            V.to('proud', 0.2);
            yield* wait(0.3);
          })(),
        );
      }
      if (this.anv.on === 'rope') {
        S.ones = true;
        S.look(null);
        S.to('swipe', 0.08, 'out');
        fx.slash(
          S.x - side * 6 * s,
          this.fy - 44 * s,
          60 * s,
          side < 0 ? 2.4 : 0.74,
          side < 0 ? -0.9 : 4.04,
          13 * s,
        );
        this.show.sound('slash');
        yield* wait(0.07);
        const stuck = mood < 0.28;
        if (!stuck) this.cut();
        else {
          this.roped = 2;
          S.ones = false;
          yield* wait(0.5);
          S.grip('mitt');
          S.to('laugh', 0.2);
          yield* this.until(this.stuckBit(S, V));
          if (this.anv.on === 'rope') this.cut();
        }
        S.ones = false;
      }
      while (!this.landedAnvil) yield;
      yield* this.after();
    }
  }
  // the rope is cut and nothing happens, so the one who cut it goes to see why
  *stuckBit(S, V) {
    const { side } = this;
    yield* wait(0.55);
    S.to('stand', 0.15, 'out');
    this.dotted = 1;
    yield* wait(0.6);
    S.to('lookup', 0.2);
    yield* wait(0.5);
    const off = this.cx + side * this.L * 1.12;
    if (V.vis) {
      yield* go(V, off, 'walk', { ground: (x) => this.ground(x) });
      V.off = false;
    }
    yield* go(S, this.ax, 'tiptoe', { ground: (x) => this.ground(x), speed: 95 });
    S.to('lookup', 0.2, 'out', { hr: 0.8 });
    yield* wait(0.7);
    S.to('reach', 0.2, 'out', { hr: 0.5 });
    yield* wait(0.4);
  }
  // whoever was on the wrong end of it
  *after() {
    const { s, fx, S, V, side } = this,
      me = this,
      a = this.anv,
      flat = a.hitCat,
      fly = this.up?.c,
      jobs = [];
    let good = null;
    for (const c of [S, V]) {
      c.grip('mitt');
      c.look(null);
    }
    if (fly) {
      const v = this.up.v,
        T = (2 * v) / this.g,
        x1 = this.cx + Math.sign(fly.x - this.cx) * this.L * (0.25 + Math.random() * 1.1);
      fly.glad = false;
      if (fly.held) {
        fly.held = null;
        this.fishFly = { x: fly.x, y: fly.y - 60 * s, vx: -side * 60 * s, vy: -v * 1.1, a: 0 };
      }
      this.show.sound('boing');
      jobs.push(
        (function* () {
          fly.grip('open');
          yield* jump(fly, x1, me.fy, {
            up: (v * v) / 2 / me.g / s,
            dur: T,
            wind: 0,
            pose: 'hang',
            land: 'flat',
            after: 'flop',
            spin: Math.random() < 0.5 ? 1 : 2,
          });
          fly.y = me.ground(fly.x);
          fly.dizzy = 1;
          fx.stars(() => fly.spot(fly.pose.cx + fly.pose.hx, fly.pose.cy + fly.pose.hy + 26), s * 0.7, 1.6);
          fly.grip('mitt');
          yield* wait(1.5);
          fly.dizzy = 0;
        })(),
      );
      this.up = null;
    }
    if (flat) {
      const c = flat;
      c.held = null;
      c.glad = false;
      c.set('flat', { sq: 1 });
      jobs.push(
        (function* () {
          yield* wait(1.0);
          c.off = false;
          me.freed = 1;
          for (let i = 0; i < 10; i++) {
            a.lift = (a.lift || 0) + 1.5 * s;
            yield;
          }
          a.hitCat = null;
          a.lift = 0;
          a.on = 'gone';
          me.anvFrom = a.y;
          c.press = 0.16;
          const to = me.cx + Math.sign(c.x - me.cx) * me.L * 1.7;
          let ph = 0;
          while (Math.abs(c.x - to) > 4 * s) {
            const dt = yield;
            ph += dt * 9;
            c.press = 0.28 + 0.24 * Math.abs(Math.sin(ph));
            const st = Math.sign(to - c.x) * 78 * s * dt * (Math.cos(ph * 2) > -0.2 ? 1.5 : 0.2);
            c.shift(c.x + st, me.ground(c.x));
            if (Math.abs(Math.sin(ph)) < 0.12) me.show.sound('squeak');
          }
          c.ones = true;
          for (let t = 0; t < 0.5;) {
            t += yield;
            c.press = 1 + -0.7 * Math.exp(-t * 8) * Math.cos(t * 26);
          }
          c.press = 1;
          c.ones = false;
          me.show.sound('pop');
          c.to('rage', 0.2);
          yield* wait(0.4);
        })(),
      );
    }
    const ok = [S, V].filter((c) => c !== fly && c !== flat);
    for (const c of ok)
      jobs.push(
        (function* () {
          c.ones = false;
          c.to(ok.length === 2 ? 'fright' : 'laugh', 0.15);
          if (c.held) c.to('hold', 0.2, 'snap', { eo: 0.02 });
          for (let i = 0; i < 5; i++) {
            yield* wait(0.17);
            if (ok.length < 2 && !c.held) c.to(i % 2 ? 'laugh' : 'laugh2', 0.13, 'io');
          }
        })(),
      );
    if (ok.length === 1) good = ok[0];
    if (good) this.show.point(good.white);
    yield* all(...jobs);
    for (const c of [S, V]) {
      c.held = null;
      c.glad = false;
      c.look(null);
      c.to('stand', 0.25);
      c.press = 1;
    }
    this.fishFly = null;
    // everybody out; next time it is the other one's trap
    a.hitCat = null;
    yield* wait(0.3);
    yield* all(
      (function* () {
        yield* wait(0.1);
        yield* me.part(S, 1 + side, 'walk');
      })(),
      me.part(V, 1 - side, 'walk'),
    );
    a.on = 'gone';
    yield* wait(0.35);
  }
  // ---- drawing
  art(x) {
    this.tally(x, this.tall ? 15 : this.h * 0.215, this.tall ? 0.7 : 0.9, 5);
  }
  behind(x) {
    const { s, fy, dw, dh, cx, L } = this,
      a = this.anv;
    this.two((q, K, Lt) => {
      this.dx.forEach((X, i) =>
        door(q, X, fy, dw, dh, this.o[i], i === 0 ? -1 : 1, K, Lt, (z, k, l) => {
          if (i === 1) return;
          const c = i === 0 ? this.W : this.B;
          if (!c.vis)
            eyes(
              z,
              X,
              fy - 82 * s,
              s,
              l,
              k,
              Math.sin(this.t * 0.7 + i) > 0 ? 1 : -1,
              Math.sin(this.t * 1.3 + i * 2) > 0.96 ? 1 : 0,
            );
        }),
      );
    });
    if (this.o[1] > 0.02) {
      x.save();
      x.beginPath();
      x.rect(cx - dw / 2, fy - dh, dw, dh);
      x.clip();
      const v = [this.S, this.V].find((c) => c?.vis);
      botch(x, cx + dw * 0.04, fy, s * 0.92, {
        t: this.t,
        look: [clamp(((v?.x ?? cx) - cx) / 200, -1, 1), 0.2],
        arms: this.want[1] ? 0.7 + 0.3 * Math.sin(this.t * 9) : 0,
      });
      x.restore();
      const o = this.o[1];
      this.two((q, K, Lt) => {
        q.save();
        q.beginPath();
        const c = Math.cos(o * 1.32);
        q.rect(cx + dw / 2 - dw * c - 3, fy - dh * 1.1, dw * c + 6, dh * 1.2);
        q.clip();
        door(q, cx, fy, dw, dh, o, 1, K, Lt);
        q.restore();
      });
    }
    this.shades(x);
    this.two((q, K, Lt) => {
      const b = this.beam,
        pa = [this.ax, b + 9 * s],
        pb = [this.kx, b + 9 * s],
        R = 8 * s,
        bar = poly([
          [cx - L * 1.65, b - 7 * s],
          [cx + L * 1.65, b - 7 * s],
          [cx + L * 1.65, b],
          [cx - L * 1.65, b],
        ]);
      q.fillStyle = K;
      q.strokeStyle = Lt;
      q.lineWidth = 3 * s;
      q.stroke(bar);
      q.fill(bar);
      const T = new Path2D();
      for (const d of [-1, 1])
        for (const e of [1.5, 0.3])
          stroke(
            T,
            [
              [cx + d * L * e, b - 3.6 * s],
              [cx + d * L * (e - 0.5), b - 3.2 * s],
            ],
            1.3 * s,
            { tip: 0.3 },
          );
      q.fillStyle = Lt;
      q.fill(T);
      // the rope: over two wheels, and cut or not. It cannot stretch, so its loose end runs after the anvil
      const S = Math.sign(this.ax - this.kx),
        up = this.ky - pb[1],
        across = Math.abs(this.ax - this.kx),
        ay = a.y - 38 * s - (a.lift || 0),
        rp = [];
      let off = this.roped === 1 ? 0 : 7 * s;
      if (a.y0 && this.roped !== 1 && a.on !== 'rope')
        off += Math.min(
          up + across * 0.4,
          Math.max(0, (a.on === 'gone' ? (this.anvFrom ?? a.y) : a.y) - a.y0),
        );
      if (a.on === 'gone') off = Math.max(off, up * 0.7);
      if (off < up) rp.push([this.kx - S * R, this.ky - off], [this.kx - S * R, pb[1]]);
      const st = clamp((off - up) / across);
      if (st === 0) rp.push([this.kx - S * R * 0.7, pb[1] - R * 0.7], [this.kx, pb[1] - R]);
      rp.push([mix(this.kx, this.ax, st), pa[1] - R], [this.ax, pa[1] - R]);
      const dn =
        a.on === 'gone' ? [this.ax + S * R, pa[1] + 34 * s] : [this.ax, Math.max(pa[1] + 12 * s, ay)];
      rp.push([this.ax + S * R * 0.8, pa[1] - R * 0.5], [this.ax + S * R, pa[1] + 3 * s], dn);
      q.lineJoin = q.lineCap = 'round';
      const P = new Path2D();
      rp.forEach((v, i) => (i ? P.lineTo(...v) : P.moveTo(...v)));
      q.strokeStyle = Lt;
      q.lineWidth = 5.4 * s;
      q.stroke(P);
      q.strokeStyle = K;
      q.lineWidth = 2.6 * s;
      q.stroke(P);
      q.strokeStyle = Lt;
      q.lineWidth = 0.8 * s;
      q.setLineDash([2.2 * s, 2.6 * s]);
      q.stroke(P);
      q.setLineDash([]);
      const turn = (-S * (a.y || 0)) / R;
      wheel(q, pa[0], pa[1], R, turn, K, Lt);
      wheel(q, pb[0], pb[1], R, turn, K, Lt);
      const stub = new Path2D();
      stroke(
        stub,
        [
          [this.kx - S * R, this.ky + 2 * s],
          [this.kx - S * R, this.ky - 6 * s],
        ],
        3 * s,
        { tip: 0.8 },
      );
      q.fillStyle = K;
      q.fill(stub);
      cleat(q, this.kx - S * R, this.ky, s * 0.72, K, Lt);
      // seesaw
      const [x0, y0] = this.end(-1),
        [x1, y1] = this.end(1),
        n = [-(y1 - y0), x1 - x0],
        l = Math.hypot(...n),
        t = 4.4 * s,
        pl = poly([
          [x0, y0],
          [x1, y1],
          [x1 + (n[0] / l) * t, y1 + (n[1] / l) * t],
          [x0 + (n[0] / l) * t, y0 + (n[1] / l) * t],
        ]),
        tri = poly([
          [cx - 13 * s, fy],
          [cx, fy - this.piv + 1 * s],
          [cx + 13 * s, fy],
        ]);
      for (const g of [tri, pl]) {
        q.strokeStyle = Lt;
        q.lineWidth = 3.4 * s;
        q.stroke(g);
        q.fillStyle = K;
        q.fill(g);
      }
      const hz = new Path2D();
      stroke(
        hz,
        [
          [mix(x0, x1, 0.04), mix(y0, y1, 0.04) + t * 0.5],
          [mix(x0, x1, 0.42), mix(y0, y1, 0.42) + t * 0.45],
        ],
        1.1 * s,
        { tip: 0.3 },
      );
      stroke(
        hz,
        [
          [mix(x0, x1, 0.58), mix(y0, y1, 0.58) + t * 0.55],
          [mix(x0, x1, 0.93), mix(y0, y1, 0.93) + t * 0.5],
        ],
        1.1 * s,
        { tip: 0.3 },
      );
      q.fillStyle = Lt;
      q.fill(hz);
      if (this.fishOn) fish(q, this.fx0, this.ground(this.fx0) - 8 * s, s * 1.5, K, Lt);
    });
  }
  actors(x) {
    for (const c of [this.V, this.S]) {
      if (!c || !c.vis) continue;
      x.save();
      if (c.clip) {
        x.beginPath();
        x.rect(...c.clip);
        x.clip();
      }
      if (c.press < 1 || c.press > 1) {
        const g = c.pose;
        c.pose = { ...g, sq: g.sq * c.press };
        c.draw(x);
        c.pose = g;
      } else c.draw(x);
      x.restore();
    }
  }
  ahead(x) {
    const { s } = this,
      a = this.anv,
      f = this.fishFly;
    this.two((q, K, L) => {
      if (a.on !== 'gone') anvil(q, this.ax, a.y - (a.lift || 0), s, K, L, a.on === 'plank' ? this.th : 0);
      if (f) fish(q, f.x, f.y, s * 1.5, K, L, f.a);
    });
  }
  tap(px, py, c) {
    const { s } = this;
    if (
      (Math.abs(px - this.kx) < 26 * s && py > this.beam && py < this.fy && this.anv.on === 'rope') ||
      Math.hypot(px - this.ax, py - this.anv.y + 16 * s) < 36 * s
    )
      return this.cut();
    if (c && !c.air && !c.off) {
      c.bump(1.2, 0.4);
      c.to('fright', 0.1, 'out');
      this.show.sound('yelp');
      return true;
    }
  }
  do() {
    this.wish = !this.cut();
  } // pressed too early: it is remembered until the anvil hangs again
  still() {
    this.on = true;
    this.side = 1;
    this.pose();
    this.o = [0, 0.8, 0];
    this.want = [0, 0.8, 0];
    const { S, V } = this;
    V.x = this.cx - this.L * 0.3;
    V.set('tip1');
    V.y = this.ground(V.x);
    this.ao = [0, 0, 0];
    S.set('windup');
    S.grip('mitt', 'claw');
  }
}
