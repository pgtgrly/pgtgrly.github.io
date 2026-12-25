// The studio. Nobody wants the bomb. Three blocks say CAT; the bang makes them CATER, and turns each cat into the other colour.
import { Scene, Blocks } from './scene.js';
import { botch, fetch } from './crew.js';
import { poly } from './props.js';
import { wait, go, jump, all } from './actor.js';
import { TAU, clamp, mix, stroke, limb } from './ink.js';
export class Studio extends Scene {
  layout() {
    const { w, h, tall, room: R } = this;
    this.rope('right');
    this.fy = tall ? R.y + R.h - 26 : h * 0.865;
    const top = tall ? R.y : h * 0.4,
      H = this.fy - top;
    this.u = tall ? Math.min(w * 0.128, H * 0.24) : Math.min(h * 0.135, w * 0.082);
    this.s = tall ? Math.min(H / 205, w / 330) : Math.min((H - this.u) / 135, w / 640);
    this.r = 13.5 * this.s;
    this.g = (1500 * this.s) / 1.9;
    this.xl = tall ? 40 * this.s : w * 0.5 - Math.min(w * 0.29, 420);
    this.xr = w - this.xl;
    this.cx = w / 2;
    this.fuse ??= 1;
    this.lit ??= 1;
    const word = this.bl?.word || 'CAT';
    this.bl = new Blocks(this, this.u, this.fy);
    this.bl.lay(word, this.cx);
    if (this.on) this.pose();
  }
  paint(x) {
    const { w, h, fy, tall } = this;
    this.floor(x, fy, { boards: tall ? 6 : 10 });
    if (tall) {
      const X = w - 44,
        Y = this.room.y + 45,
        p = new Path2D();
      stroke(
        p,
        [
          [X - 34, Y],
          [w + 6, Y],
        ],
        3.4,
        { tip: 0.9 },
      );
      stroke(
        p,
        [
          [X - 16, Y + 2],
          [w - 2, Y + 20],
        ],
        2.4,
        { tip: 0.5 },
      );
      x.fillStyle = '#000';
      x.fill(p);
      return;
    }
    const k = h / 800; // crates at both ends, close to the eye
    for (const d of [-1, 1]) {
      const X = d < 0 ? 0 : w,
        q = (a, b) => [X - d * a * k, fy + (b - 0) * k];
      const box = poly([q(-20, 60), q(-20, -118), q(86, -118), q(86, 60)]);
      x.fillStyle = '#000';
      x.fill(box);
      x.fillStyle = '#fff';
      for (const [a, b] of [
        [-112, -84],
        [-78, -40],
        [-34, 4],
        [10, 54],
      ])
        x.fill(poly([q(-20, a), q(80, a), q(80, b), q(-20, b)]));
      x.fillStyle = '#000';
      const T = new Path2D();
      for (const y of [-98, -58, -16, 32]) {
        stroke(T, [q(0, y - 5), q(40, y), q(76, y - 3)], 1.6 * k, { tip: 0.2 });
        stroke(T, [q(-4, y + 7), q(30, y + 5), q(60, y + 9)], 1.4 * k, { tip: 0.2 });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.26;
        limb(
          T,
          [q(36, -42), [q(36, -42)[0] + Math.cos(a) * 24 * k, q(36, -42)[1] + Math.sin(a) * 24 * k]],
          (t) => (2.6 + 2.2 * t) * k,
          4,
          { raw: true },
        );
      }
      x.fill(T);
    }
  }
  pose() {
    const { W, B, s } = this;
    for (const [c, X] of [
      [W, this.xl],
      [B, this.xr],
    ]) {
      c.s = s;
      c.up = 1;
      c.x = X;
      c.y = this.fy;
      c.face = X < this.cx ? 1 : -1;
      c.vis = true;
      c.grip('mitt');
      c.held = null;
      c.front = [1, 0];
      this.clean(c);
      c.set('stand');
      c.look(() =>
        this.ball
          ? [this.ball.x, this.ball.y]
          : this.has && this.has !== c
            ? this.hand(this.has)
            : [this.cx, this.fy - 60 * s],
      );
      c.landed = (a, b) => {
        this.fx.puff(a, b, s * 0.9);
        this.show.sound('land');
      };
    }
    B.landed = W.landed;
    this.fuse = 1;
    this.lit = 1;
    this.give(B);
    B.to('hold', 0.3);
  }
  clean(c) {
    c.K = c.white ? '#fff' : '#000';
    c.L = c.white ? '#000' : '#fff';
    c.sooty = false;
  }
  soot(c) {
    c.K = c.white ? '#000' : '#fff';
    c.L = c.white ? '#fff' : '#000';
    c.sooty = true;
  }
  enter(dir) {
    this.on = true;
    this.wish = false;
    this.pose();
    const { W, B } = this;
    if (dir) {
      this.give(null);
      const y = this.fy - this.h * 0.9 * (dir > 0 ? 1 : 0);
      W.y = B.y = y;
    }
    this.script = this.play(dir);
  }
  landed(b, f) {
    this.fx.puff(b.x - this.u * 0.4, this.fy, this.s * 0.7, -20);
    this.fx.puff(b.x + this.u * 0.4, this.fy, this.s * 0.7, 20);
    this.show.sound('block');
    if (f.fall) this.main.kick(this.m, this.fy - 30, 240, 4);
  }
  go(dt) {
    this.bl.tick(dt);
  }
  *toss(A, Z, T) {
    A.to('dip', 0.13, 'out');
    Z.to('reach', 0.3);
    yield* wait(0.17);
    A.to('toss', 0.08, 'out');
    A.bump(1.12, 0.3);
    yield* wait(0.04);
    this.lob(this.hand(A), this.hand(Z), T);
    this.thrower = A;
    this.catcher = Z;
    this.show.sound('throw');
    while (this.ball && this.ball.t < this.ball.T) yield;
    const C = this.catcher;
    this.give(C);
    C.to('hold', 0.22);
    C.bump(0.86, 0.32);
    this.show.sound('catch');
    if (C === Z) A.to('stand', 0.3);
    return C;
  }
  *play(dir) {
    const { W, B, s, fx, bl } = this,
      me = this;
    if (dir) {
      yield* all(
        jump(W, this.xl, this.fy, { up: 6, dur: 0.45, wind: 0, pose: 'hang', land: 'flat' }),
        (function* () {
          yield* wait(0.1);
          yield* jump(B, me.xr, me.fy, { up: 6, dur: 0.45, wind: 0, pose: 'hang', land: 'flat' });
        })(),
      );
      W.face = 1;
      B.face = -1;
      B.to('dip', 0.16);
      yield* wait(0.3);
      this.give(B);
      B.to('hold', 0.25);
      this.show.sound('pop');
    }
    for (let n = 0; ; n++) {
      for (let q = 0; q < 0.7 && !this.wish; q += 1 / 24) yield;
      let A = this.has || B,
        Z = A === W ? B : W;
      const N = 4 + Math.floor(Math.random() * 3);
      this.fuse = 1;
      for (let i = 0; i < N && !this.wish; i++) {
        this.fuse = 1 - (i / N) * 0.55;
        const C = yield* this.toss(A, Z, mix(0.92, 0.5, i / (N - 1)));
        Z = C === W ? B : W;
        A = C;
        if (i > 1) fx.sweat(() => A.spot(6, 104), s * 0.7);
        yield* wait(mix(0.34, 0.03, i / N));
      }
      // both on the blocks, both holding it
      const at = bl.word === 'CAT' ? [0, 2] : [1, 3],
        pl = bl.a[at[0]],
        pr = bl.a[at[1]],
        L = this.W,
        Rr = this.B,
        top = this.fy - this.u;
      this.fuse = 0.4;
      Z.to('rage', 0.2);
      yield* wait(0.45);
      const o = { up: 62, dur: 0.5, land: 'crouch', after: null, quiet: 1 };
      const lx = Math.min(pl.x, this.cx - 34 * s),
        rx = Math.max(pr.x, this.cx + 34 * s);
      yield* all(
        jump(L, lx, top, o),
        (function* () {
          yield* wait(0.06);
          yield* jump(Rr, rx, top, o);
        })(),
      );
      pl.sv = pr.sv = -4;
      this.show.sound('block');
      L.face = 1;
      Rr.face = -1;
      const bx = this.cx,
        by = top - 48 * s;
      this.give(null);
      this.ball = { x: bx, y: by, vx: 0, vy: 0, a: 0, va: 0, t: 0, T: 9, still: 1 };
      const pull = { a1x: 21, a1y: -9, a1b: -1, a2x: 27, a2y: -5, a2b: -1, px: -7, l1x: -14, l2x: 8 };
      L.to('rage', 0.14, 'snap', pull);
      Rr.to('rage', 0.14, 'snap', pull);
      for (let i = 0; i < 6; i++) {
        const d = (i % 2 ? 1 : -1) * 13 * s;
        this.show.sound('creak');
        for (let t = 0; t < 0.17;) {
          const dt = yield;
          t += dt;
          const k = ((d * dt) / 0.17) * (i ? 1 : 0.5);
          L.shift(L.x + k, L.y);
          Rr.shift(Rr.x + k, Rr.y);
          this.ball.x += k;
        }
      }
      // the spark gets there. They look at it. They look at you
      this.fuse = 0;
      const see = {
        ...pull,
        eo: 1.1,
        lt: 0,
        sm: -0.5,
        mo: 0,
        e1: 0.2,
        e2: 0.2,
        puff: 0,
        px: -3,
        bend: 0,
        cy: 54,
        hy: 25,
        ps: 0.6,
      };
      L.look(null);
      Rr.look(null);
      L.to('stand', 0.1, 'out', { ...see, yaw: 0.8, lx: 1, ly: -0.5 });
      Rr.to('stand', 0.1, 'out', { ...see, yaw: 0.8, lx: 1, ly: -0.5 });
      this.show.sound('tick');
      yield* wait(0.55);
      L.to('stand', 0.1, 'out', { ...see, yaw: 0.12, lx: 0.1, ly: 0, hr: -0.05 });
      Rr.to('stand', 0.1, 'out', { ...see, yaw: 0.12, lx: 0.1, ly: 0, hr: -0.05 });
      L.grit = Rr.grit = true;
      yield* wait(0.62);
      yield* this.bang(L, Rr);
      this.has = null;
      yield* wait(0.2);
    }
  }
  *bang(L, R) {
    const { fx, s, bl, w } = this,
      me = this,
      x0 = this.cx,
      y0 = this.ball?.y ?? this.fy - this.u - 40 * s,
      big = this.tall ? Math.min(s * 0.9, (y0 - this.room.y) / 260) : s * 0.82; // on a phone the cloud stays below the words
    this.ball = null;
    this.lit = 0;
    this.wish = false;
    this.shut = 1.1;
    this.show.sound('bang');
    fx.boom(x0, y0, big, 1.75);
    this.main.kick(x0, y0, 2600, 5);
    this.main.kick(x0, y0 + 60, -1700, 3);
    L.grit = R.grit = false;
    // blocks go up, and come down as another word
    const cat = bl.word === 'CAT',
      next = cat ? 'CATER' : 'CAT',
      H = this.tall ? (this.fy - this.u * 1.2 - this.room.y) * 1.55 : this.fy - 40;
    bl.a.forEach((b, i) => {
      if (cat || i < 3)
        bl.send(b, bl.at(i, next.length, x0), 1.15 + i * 0.17, H * (0.5 + 0.12 * (i % 2)), i - 1 || 1);
      else {
        bl.send(b, b.x + w * 0.55, 1.0, H * 0.5, 2);
        b.f.gone = 1;
      }
    });
    if (cat)
      [
        ['E', 3, 2.15],
        ['R', 4, 2.75],
      ].forEach(([c, i, t]) => {
        const b = bl.drop(c, bl.at(i, 5, x0), t, -this.u * 0.5);
        if (this.tall) {
          b.x = w + this.u;
          b.y = this.fy;
          bl.send(b, bl.at(i, 5, x0), 0.7, H * 0.5, -1, t - 0.15);
        }
      });
    bl.word = next;
    yield* wait(0.1);
    this.soot(L);
    this.soot(R);
    L.grip('open');
    R.grip('open');
    const out = (c, x) =>
      (function* () {
        c.ones = true;
        yield* jump(c, x, me.fy, {
          up: 95,
          dur: 0.82,
          wind: 0,
          pose: 'fright',
          land: 'flat',
          after: 'flop',
          spin: x < x0 ? 1 : -1,
        });
        c.face = x < x0 ? 1 : -1;
        c.dizzy = 1;
        fx.stars(() => c.spot(c.pose.cx + c.pose.hx, c.pose.cy + c.pose.hy + 26), s * 0.7, 1.5);
        yield* wait(1.35);
        c.dizzy = 0;
      })();
    yield* all(out(L, this.xl), out(R, this.xr));
    // the colour has changed. They notice
    L.grip('mitt');
    R.grip('mitt');
    for (const c of [L, R]) c.to('blown', 0.25);
    yield* wait(0.8);
    for (const c of [L, R])
      c.to('stand', 0.16, 'out', {
        a1x: 13,
        a1y: -4,
        a1b: -1,
        a2x: 22,
        a2y: -6,
        a2b: -1,
        ly: -0.8,
        lx: 0.7,
        hr: -0.16,
        yaw: 0.7,
      });
    yield* wait(0.75);
    L.look(() => R.spot(10, 80));
    R.look(() => L.spot(10, 80));
    for (const c of [L, R]) {
      c.to('fright', 0.1, 'out', { puff: 0.7 });
      fx.lines(...c.spot(4, 55), 58 * s, s * 0.8);
    }
    this.show.sound('yelp');
    yield* wait(0.75);
    for (const c of [L, R]) c.to('shrug', 0.22);
    yield* wait(0.7);
    // so they change places, very politely
    const v = Math.max(80, (this.xr - this.xl) / s / 3.4);
    yield* all(go(L, this.xr, 'tiptoe', { speed: v }), go(R, this.xl, 'tiptoe', { speed: v }));
    L.look(null);
    R.look(null);
    L.face = -1;
    R.face = 1;
    for (const c of [L, R]) c.to('proud', 0.3);
    yield* wait(0.8);
    // and then it wears off
    for (const c of [L, R]) c.to('crouch', 0.14, 'out');
    yield* wait(0.18);
    for (let i = 0; i < 8; i++) {
      for (const c of [L, R]) {
        c.ones = true;
        c.to('crouch', 0.05, 'io', { hr: i % 2 ? 0.3 : -0.3, yaw: i % 2 ? 0.7 : -0.2, hx: i % 2 ? 15 : 8 });
      }
      if (i === 2)
        for (const c of [L, R]) {
          this.clean(c);
          fx.puff(c.x - 20 * s, c.y - 10 * s, s * 1.5);
          fx.puff(c.x + 20 * s, c.y - 20 * s, s * 1.5);
          this.show.sound('shake');
        }
      yield* wait(0.055);
    }
    for (const c of [L, R]) {
      c.ones = false;
      c.to('proud', 0.25);
    }
    yield* wait(0.6);
    for (const c of [L, R]) {
      c.to('fright', 0.1, 'out', { puff: 0.7 });
      fx.lines(...c.spot(4, 55), 58 * s, s * 0.8);
    }
    this.show.sound('yelp');
    yield* wait(0.5);
    const fast = (this.xr - this.xl) / s / 0.75;
    for (const c of [L, R]) c.puffs = (a, b) => fx.puff(a, b, s * 0.6);
    yield* all(
      go(L, this.xl, 'run', { speed: fast }),
      go(R, this.xr, 'run', { speed: fast * (0.9 + Math.random() * 0.2) }),
    );
    L.face = 1;
    R.face = -1;
    for (const c of [L, R]) {
      c.to('stand', 0.25);
      c.puffs = null;
    }
    const win = Math.random() < 0.5 ? L : R;
    this.show.point(win.white);
    win.to('proud', 0.3);
    for (const c of [L, R])
      c.look(() =>
        this.ball
          ? [this.ball.x, this.ball.y]
          : this.has && this.has !== c
            ? this.hand(this.has)
            : [this.cx, this.fy - 60 * s],
      );
    yield* wait(0.5);
    this.fuse = 1;
    this.lit = 1;
    win.to('dip', 0.16);
    yield* wait(0.25);
    this.give(win);
    win.to('hold', 0.28);
    win.bump(0.9, 0.3);
    this.show.sound('pop');
  }
  behind(x) {
    this.shades(x);
    for (const b of this.bl.a)
      this.shade(x, b.x + this.u * 0.08, this.fy, this.u * 0.66, 1 / (1 + Math.max(0, this.fy - b.y) / 160));
    this.two((q, K, L) => this.bl.draw(q, K, L));
    if (this.shut > 0) this.shut -= 1 / 24;
    const X = this.tall ? this.w - 44 : this.w * 0.925,
      at = this.ball ? [this.ball.x, this.ball.y] : this.has ? this.hand(this.has) : [this.cx, this.fy - 40];
    this.crewAt = X;
    if (!this.tall) this.shade(x, X, this.fy, 22 * this.s * 0.55);
  }
  ahead(x) {
    this.bombs(x);
  }
  over(x) {
    const X = this.crewAt,
      y = this.tall ? this.room.y + 44 : this.fy + 26,
      at = this.ball
        ? [this.ball.x, this.ball.y]
        : this.has
          ? this.hand(this.has)
          : this.bl.a.at(-1)
            ? [this.bl.a.at(-1).x, this.bl.a.at(-1).y - this.u / 2]
            : [this.cx, y - 40],
      o = {
        t: this.t,
        shut: this.shut > 0,
        look: [clamp((at[0] - X) / 160, -1, 1), clamp((at[1] - y + 40) / 260, -1, 0.8)],
        arms: this.ball ? 1 : 0, // up they go while it is in the air
      },
      k = this.s * (this.tall ? 0.58 : 0.66);
    botch(x, X - 44 * k, y - (this.tall ? 0 : 7), k, o);
    fetch(x, X + 4 * k, y, k, o);
  }
  art(x) {
    if (!this.tall) this.tally(x, this.h * 0.235, 1);
  }
  tap(px, py, c) {
    const b = this.ball;
    if (b && !b.still && Math.hypot(px - b.x, py - b.y) < this.r * 3.4) {
      const [A, Z] = [this.thrower, this.catcher];
      if (A && Z) {
        this.fx.hit(b.x, b.y, this.s * 0.5);
        this.lob([b.x, b.y], this.hand(A), 0.55);
        this.catcher = A;
        this.thrower = Z;
        A.to('fright', 0.12, 'out');
        this.show.sound('slap');
      }
      return true;
    }
    const k = this.bl.hit(px, py);
    if (k && !k.f) {
      this.bl.send(k, k.x, 0.5, (80 * this.s) / 1.9, 0);
      return true;
    }
    if (c && !c.air) {
      c.bump(0.7, 0.5);
      this.show.sound('yelp');
      return true;
    }
  }
  do() {
    this.wish = true;
  }
  still() {
    this.on = true;
    this.pose();
    const { W, B, s } = this;
    this.bl.lay('CATER', this.cx);
    this.give(null);
    W.set('toss');
    B.set('reach');
    this.ball = {
      x: this.cx - 30 * s,
      y: this.fy - this.u - 62 * s,
      vx: 600,
      vy: -100,
      a: 0.4,
      va: 0,
      t: 0,
      T: 1,
    };
    W.look([this.ball.x, this.ball.y]);
    B.look([this.ball.x, this.ball.y]);
    W.fresh = B.fresh = true;
    W.n = B.n = 1;
    W.tick(0);
    B.tick(0);
  }
}
