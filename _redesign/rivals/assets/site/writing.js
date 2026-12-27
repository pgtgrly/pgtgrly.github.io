/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing. A cabinet with a drawer for every post, a long fuse, and somebody reading who has not noticed yet.
import { Scene } from './scene.js';
import { fetch } from './crew.js';
import { poly } from './props.js';
import { wait, go, jump, all } from './actor.js';
import { TAU, clamp, mix, smooth, stroke, limb, dab, shape } from './ink.js';
const N = 44;
export class Writing extends Scene {
  layout() {
    const { w, h, tall, room: R } = this,
      base = this.el.getBoundingClientRect();
    this.rope('down');
    this.li = [...this.el.querySelectorAll('.drawers li')];
    for (const l of this.li) l.style.transform = '';
    this.row = this.li.map((l) => {
      const r = l.getBoundingClientRect();
      return { x: r.x - base.x, y: r.y - base.y, w: r.width, h: r.height, z: 0, v: 0, want: 0 };
    });
    const a = this.row[0],
      b = this.row.at(-1),
      pad = tall ? 9 : 15;
    this.cab = { x: a.x - pad, y: a.y - pad, w: a.w + pad * 2, b: b.y + b.h + pad };
    this.fy = tall ? R.y + R.h - 30 : h * 0.865;
    this.s = tall
      ? Math.min((this.fy - this.cab.b) / 122, w / 330)
      : Math.min((w - this.cab.w) / 2 / 172, (h * 0.3) / 110);
    const s = this.s;
    this.r = 13.5 * s;
    this.g = (1500 * s) / 1.9;
    this.cx = w / 2;
    this.sheets ||= [];
    this.nap = 0;
    this.near = tall ? 62 * s : this.cab.w / 2 + 50 * s;
    this.far = tall ? w / 2 - 42 * s : w / 2 - 62 * s;
    this.setup(this.side || 1);
    if (this.on) this.pose();
    if (!this.bound) {
      this.bound = true;
      this.li.forEach((l, i) => {
        const f = (v) => () => {
          this.row[i].want = v;
          this.dirty = true;
          if (v) this.show.sound('drawer');
        };
        l.addEventListener('focusin', f(1));
        l.addEventListener('focusout', f(0));
      });
    }
  }
  lively() {
    return (
      super.lively() ||
      this.row?.some((r) => (r.want !== r.z && Math.abs(r.want - r.z) > 0.004) || Math.abs(r.v) > 0.01)
    );
  }
  setup(side) {
    this.side = side;
    this.S = side > 0 ? this.B : this.W;
    this.V = side > 0 ? this.W : this.B;
    const { s, tall, cab, cx, fy } = this;
    this.hole = tall ? [cx + side * 6 * s, cab.b] : [cx + side * (cab.w / 2 - 2), fy - 16 * s];
    this.lay(this.hole[0] + side * (tall ? 8 : 20) * s);
    this.burn = 0;
    this.spark = 0;
    this.pinA = null;
    this.pinB = this.hole;
  }
  // the fuse: a rope that lies on the boards in loops, and follows whoever picks it up
  lay(x1) {
    const { fy, s, hole: H } = this;
    this.F = Array.from({ length: N }, (_, i) => {
      const t = i / (N - 1),
        x = mix(x1, H[0], t),
        g = fy + (7 + 6 * Math.sin(i * 1.05)) * s * smooth(0, 0.1, 1 - t);
      return { x, y: i === N - 1 ? H[1] : g, px: x, py: g, g };
    });
    this.seg = Math.max(3 * s, (Math.abs(this.far - this.near) * 1.18) / (N - 1));
    if (this.tall) this.seg = ((this.far + 62 * s) * 1.12) / (N - 1);
  }
  string(dt) {
    const F = this.F,
      g = this.g * dt * dt;
    for (const p of F) {
      const on = p.y >= p.g - 1,
        k = on ? 0.55 : 0.985,
        vx = (p.x - p.px) * k,
        vy = (p.y - p.py) * 0.97;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + g;
    }
    for (let q = 0; q < 14; q++) {
      if (this.pinA) {
        F[0].x = this.pinA[0];
        F[0].y = this.pinA[1];
      }
      if (this.pinB) {
        F[N - 1].x = this.pinB[0];
        F[N - 1].y = this.pinB[1];
      }
      for (let i = 0; i < N - 1; i++) {
        const a = F[i],
          b = F[i + 1],
          dx = b.x - a.x,
          dy = b.y - a.y,
          l = Math.hypot(dx, dy) || 1,
          e = ((l - this.seg) / l) * (l > this.seg ? 0.5 : 0.12);
        a.x += dx * e;
        a.y += dy * e;
        b.x -= dx * e;
        b.y -= dy * e;
      }
      for (const p of F) if (p.y > p.g) p.y = p.g;
    }
  }
  fire() {
    const k = this.burn * (N - 1),
      i = Math.min(N - 2, Math.floor(k)),
      a = this.F[i],
      b = this.F[i + 1];
    return [mix(a.x, b.x, k - i), mix(a.y, b.y, k - i)];
  }
  paint(x) {
    this.floor(x, this.fy, { boards: this.tall ? 6 : 10 });
    const { w, fy, s, tall, cab } = this,
      p = new Path2D();
    if (!tall)
      for (const [a, b] of [
        [-10, cab.x],
        [cab.x + cab.w, w + 10],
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
  }
  pose() {
    const { W, B, s } = this;
    this.setup(this.side);
    this.give(null);
    for (const c of [W, B]) {
      c.s = s;
      c.up = 1;
      c.vis = true;
      c.y = this.fy;
      c.back = false;
      c.grip('mitt');
      c.front = [1, 0];
      c.landed = (a, b) => {
        this.fx.puff(a, b, s * 0.9);
        this.show.sound('land');
      };
      c.look(null);
    }
    const { S, V, side, cx } = this;
    V.x = cx - side * this.near;
    S.x = cx + side * this.near;
    V.face = -side;
    S.face = side;
    this.reading(V);
    S.set('sly');
  }
  enter(dir) {
    this.on = true;
    this.wish = false;
    this.pose();
    this.script = this.play(dir);
  }
  leave() {
    for (const c of this.show.cats) c.back = false;
    this.row.forEach((r) => (r.want = 0));
  }
  reading(c) {
    c.to('read', 0.25);
    c.front = [1, 0];
    c.over = true;
    c.held = (x, m) => {
      const [K, L] = this.inBlack(...c.spot(m[0], m[1])) ? ['#fff', '#000'] : ['#000', '#fff'],
        q = poly([
          [m[0] - 7, m[1] - 3],
          [m[0] + 15, m[1] + 1],
          [m[0] + 12, m[1] + 24],
          [m[0] - 10, m[1] + 20],
        ]);
      x.lineJoin = 'round';
      x.strokeStyle = L;
      x.lineWidth = 4;
      x.stroke(q);
      x.strokeStyle = K;
      x.lineWidth = 2;
      x.stroke(q);
      x.fillStyle = L;
      x.fill(q);
      const T = new Path2D();
      for (let i = 0; i < 4; i++)
        stroke(
          T,
          [
            [m[0] - 5 - i * 0.6, m[1] + 15.5 - i * 4],
            [m[0] + (i === 3 ? 4 : 9) - i * 0.6, m[1] + 18 - i * 4],
          ],
          1.5,
          { tip: 0.5 },
        );
      x.fillStyle = K;
      x.fill(T);
    };
  }
  go(dt) {
    const s = this.s;
    this.string(dt);
    if (this.wish && this.spark && !this.wet && this.burn > 0.1) this.wish = !this.pinch();
    if (this.spark && !this.wet) {
      const v = this.speed * dt;
      this.burn = Math.min(1, this.burn + v);
      if (Math.random() < dt * 14) {
        const p = this.fire();
        this.fx.puff(p[0], p[1], s * 0.32, -20 * this.side);
      }
    }
    this.row.forEach((r, i) => {
      r.v += ((r.want - r.z) * 260 - r.v * 17) * dt;
      const z = r.z;
      r.z = clamp(r.z + r.v * dt, -0.06, 1.35);
      if (z > 0.12 && r.z < 0.02 && r.v < -1) {
        this.show.sound('drawer');
        r.v *= -0.2;
      }
      if (Math.abs(r.z) > 0.004 || Math.abs(z) > 0.004) {
        const [ox, oy, k] = this.slide(r);
        this.li[i].style.transform =
          Math.abs(r.z) < 0.006 && Math.abs(r.v) < 0.05
            ? ''
            : `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(${k.toFixed(4)})`;
      }
    });
    for (const p of this.sheets) {
      p.t += dt;
      if (p.home) {
        const q = Math.min(1, (p.back += dt / 0.3));
        p.x = mix(p.bx, p.home[0], q * q);
        p.y = mix(p.by, p.home[1], q * q);
        p.done = q >= 1;
      } else if (p.y < p.floor) {
        p.vy += 900 * dt;
        const f = Math.sin(p.t * p.w + p.k);
        p.vx += f * 520 * dt;
        p.vx *= 1 - 1.6 * dt;
        if (p.vy > 0) p.vy *= 1 - 6.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a = 0.8 * f;
      } else {
        p.y = p.floor;
        p.a *= 0.8;
        p.flat = 1;
      }
    }
    this.sheets = this.sheets.filter((p) => !p.done);
    if (this.nap > 0) this.nap -= dt;
  }
  slide(r) {
    if (this.tall) {
      // The drawer slips forward a little inside its own opening. Keep
      // the type and the shadow within the same row as the painted front.
      const z = clamp(r.z, 0, 1);
      return [4 * z, 0, 1 - 0.035 * z];
    }
    return [0, 13 * r.z, 1 + 0.045 * r.z];
  }
  fling(n, x0, spread) {
    const { cab, s } = this;
    for (let i = 0; i < n; i++)
      this.sheets.push({
        x: x0 + (Math.random() - 0.5) * spread,
        y: mix(cab.y, this.fy, Math.random() * 0.8),
        vx: (Math.random() - 0.5) * 900,
        vy: -500 - Math.random() * 700,
        a: 0,
        t: 0,
        w: 4 + Math.random() * 3,
        k: Math.random() * 6,
        u: (13 + Math.random() * 6) * s,
        floor: this.fy + (4 + Math.random() * 26) * s,
      });
  }
  *play(dir) {
    const me = this,
      { s, fx } = this;
    if (dir) {
      const { S, V } = this;
      S.vis = false;
      V.y = this.fy - this.h;
      V.held = null;
      yield* jump(V, V.x, this.fy, { up: 4, dur: 0.4, wind: 0, pose: 'hang', land: 'flat', after: null });
      this.reading(V);
      S.vis = true;
      S.x = this.cx + this.side * (this.w / 2 + 40 * s);
      yield* go(S, this.hole[0] + this.side * 34 * s, 'tiptoe', { speed: 120 });
    }
    for (let n = 0; ; n++) {
      const { S, side, cx } = this;
      this.wet = 0;
      this.noted = false;
      this.pinched = false;
      this.lay(this.hole[0] + side * 20 * s);
      S.face = -side;
      S.to('sly', 0.25);
      yield* wait(0.5);
      S.to('crouch', 0.16, 'out');
      yield* wait(0.2);
      // paying it out
      this.pinA = S.spot(20, 30);
      S.face = side;
      S.back = false;
      const carry = (function* () {
        yield* go(S, cx + side * me.far, 'tiptoe', { speed: 105 });
      })();
      for (let r = carry.next(); !r.done;) {
        const dt = yield;
        this.pinA = S.spot(-14, 30);
        r = carry.next(dt);
      }
      S.to('crouch', 0.15, 'out');
      yield* wait(0.18);
      this.pinA = null;
      yield* wait(0.12);
      S.face = side;
      S.to('sly', 0.2);
      yield* wait(0.45);
      S.to('crouch', 0.12, 'out');
      this.show.sound('match');
      yield* wait(0.1);
      this.burn = 0;
      this.spark = 1;
      this.speed = 1 / 5.2;
      fx.hit(...this.fire(), s * 0.3);
      S.bump(1.1, 0.3);
      yield* wait(0.22);
      S.to('proud', 0.22);
      yield* wait(0.45);
      S.front = [1, 1];
      S.to('cover', 0.16);
      S.idle = 0.3;
      const see = Math.random() < 0.62;
      let t = 0;
      while (t < 1.1 && !this.noted && !this.pinched) t += yield;
      if (this.pinched) yield* this.dud();
      else if (see || this.noted) yield* this.trick();
      else {
        while (this.burn < 1 && !this.pinched && !this.noted) yield;
        if (this.pinched) yield* this.dud();
        else if (this.noted && this.burn < 0.5) yield* this.trick();
        else {
          while (this.burn < 1) yield;
          yield* this.burst();
        }
      }
      yield* this.tidy();
      this.setup(-this.side);
      const a = this.S,
        b = this.V;
      a.front = [1, 0];
      yield* all(
        go(a, this.hole[0] + this.side * 34 * s, 'walk'),
        (function* () {
          yield* go(b, cx - me.side * me.near, 'walk');
          b.face = -me.side;
          me.reading(b);
        })(),
      );
      a.face = -this.side;
    }
  }
  // it is noticed in time: round the back, take the end, and give it to its owner
  *trick() {
    const { S, V, side, cx, s, near } = this;
    V.held = null;
    V.look(null);
    V.to('stand', 0.12, 'out', { eo: 1.2, yaw: 0.1, e1: 0, hy: 27, cy: 57 });
    V.bump(1.12, 0.4);
    this.show.sound('tick');
    yield* wait(0.55);
    V.back = !this.tall;
    const v = Math.max(120, (2 * near) / s / 1.0);
    yield* go(V, this.hole[0] + side * 20 * s, 'tiptoe', { speed: v });
    if (this.pinched) {
      V.back = false;
      return yield* this.dud();
    }
    V.back = false;
    V.face = side;
    V.to('crouch', 0.13, 'out');
    yield* wait(0.16);
    this.show.sound('pop');
    V.to('proud', 0.15);
    this.speed = Math.min(this.speed, (0.93 - this.burn) / 3.0);

    const tail = () => S.spot(...S.tail[11]);
    const walk = go(V, S.x - side * 74 * s, 'tiptoe', { speed: v });
    for (let r = walk.next(); !r.done;) {
      const dt = yield;
      this.pinB = V.spot(14, 40);
      r = walk.next(dt);
    }
    V.to('crouch', 0.15, 'out', { a1x: 10, a2x: 17, a1y: -10, a2y: -12 });
    yield* wait(0.25);
    this.show.sound('creak');
    this.tied = tail;
    this.pinB = tail();
    V.to('proud', 0.15);
    yield* wait(0.25);
    V.face = -side;
    const home = go(V, cx + side * (this.tall ? -near : this.cab.w / 2 - 20 * s), 'tiptoe', {
      speed: v * 1.1,
    });
    V.back = !this.tall;
    for (let r = home.next(); !r.done;) {
      const dt = yield;
      this.pinB = tail();
      r = home.next(dt);
    }
    V.face = side;
    V.front = [1, 1];
    V.to('cover', 0.15);
    this.speed = Math.max(this.speed, (1 - this.burn) / 1.7);
    let looked = 0;
    while (this.burn < 1) {
      yield;
      this.pinB = tail();
      if (!looked && this.burn > 1 - this.speed * 1.0) {
        looked = 1;
        S.to('peek', 0.14);
      }
      if (looked === 1 && this.burn > 1 - this.speed * 0.42) {
        looked = 2;
        S.to('fright', 0.09, 'out');
        S.front = [1, 0];
        S.bump(1.2, 0.4);
        this.show.sound('yelp');
      }
    }
    this.spark = 0;
    yield* this.blast(S, S.x, this.fy - 34 * s, 0.55);
    this.show.point(V.white);
    V.back = false;
    V.front = [1, 0];
    yield* go(V, cx + side * near, 'walk');
    V.face = side;
    for (let i = 0; i < 7; i++) {
      V.to(i % 2 ? 'laugh2' : 'laugh', 0.13, 'io');
      yield* wait(0.15);
    }
  }
  *blast(c, x, y, k) {
    const { fx, s, side } = this;
    this.nap = 1;
    this.show.sound('bang');
    this.gone = 1;
    fx.boom(x, y, s * k, 1.3);
    this.main.kick(this.m, y, 1500 * -side, 6);
    c.K = c.white ? '#000' : '#fff';
    c.L = c.white ? '#fff' : '#000';
    c.set('blown');
    c.front = [1, 0];
    c.idle = 0;
    yield* wait(1.1);
    c.idle = 1;
    yield* wait(0.35);
    c.pose.eo = 0.02;
    c.to('blown', 0.1, 'out', { eo: 0.02 });
    yield* wait(0.14);
    c.to('blown', 0.1);
    yield* wait(0.5);
    fx.stars(() => c.spot(c.pose.cx + c.pose.hx, c.pose.cy + c.pose.hy + 26), s * 0.7, 1.4);
    c.dizzy = 1;
    c.to('flop', 0.22);
    this.show.sound('land');
    fx.puff(c.x, this.fy, s);
    this.sooted = c;
  }
  // nobody noticed
  *burst() {
    const { S, V, side, cx, s, fx, cab } = this,
      me = this;
    this.spark = 0;
    this.gone = 1;
    this.nap = 1.2;
    this.show.sound('bang');
    fx.boom(cx, this.tall ? this.fy - 70 * s : this.fy - 60 * s, s * (this.tall ? 0.62 : 0.95), 1.6);
    this.main.kick(this.m, this.fy - 60 * s, 2400, 6);
    this.main.kick(this.m, this.h * 0.3, -1500, 5);
    this.row.forEach((r, i) => {
      r.want = i % 2 ? 0.72 : 1.12;
      r.v = 9 + Math.random() * 6;
    });
    this.fling(this.tall ? 14 : 26, cx, cab.w * 0.9);
    V.held = null;
    V.grip('open');
    this.show.point(S.white);
    yield* all(
      (function* () {
        yield* jump(V, cx - side * Math.min(me.far, me.near + 60 * s), me.fy, {
          up: me.tall ? 60 : 190,
          dur: me.tall ? 0.8 : 1.35,
          wind: 0,
          pose: 'hang',
          land: 'flat',
          after: 'flop',
          spin: 2,
        });
        V.dizzy = 1;
        fx.stars(() => V.spot(V.pose.cx + V.pose.hx, V.pose.cy + V.pose.hy + 26), s * 0.7, 1.8);
        yield* wait(1.4);
      })(),
      (function* () {
        yield* wait(0.5);
        S.front = [1, 0];
        S.face = -side;
        S.to('stand', 0.12, 'out', { eo: 1.2 });
        yield* wait(0.4);
        for (let i = 0; i < 10; i++) {
          S.to(i % 2 ? 'laugh2' : 'laugh', 0.13, 'io');
          yield* wait(0.16);
        }
      })(),
    );
    // the drawers go back, one at a time, and take the paper with them
    for (let i = this.row.length - 1; i >= 0; i--) {
      this.row[i].want = 0;
      this.row[i].v = -7;
      const r = this.row[i];
      this.sheets.forEach((p, k) => {
        if (k % this.row.length === i && !p.home) {
          p.home = [r.x + r.w / 2, r.y + r.h / 2];
          p.back = 0;
          p.bx = p.x;
          p.by = p.y;
        }
      });
      yield* wait(0.17);
    }
  }
  // somebody pinched it out. It is never really out
  *dud() {
    const { S, V, side, s, fx } = this;
    this.wet = 1;
    const p = this.fire();
    fx.puff(p[0], p[1], s * 0.8);
    this.show.sound('fizzle');
    V.held && 0;
    yield* wait(1.3);
    S.to('peek', 0.14);
    yield* wait(0.8);
    S.front = [1, 0];
    S.face = -side;
    S.to('stand', 0.15, 'out', { sm: -0.4 });
    S.grit = false;
    yield* wait(0.45);
    const at = this.fire();
    yield* go(S, at[0] + side * 24 * s, 'walk');
    S.face = -side;
    S.to('peer', 0.3, 'snap', { cy: 40, py: 26, hy: 2 });
    yield* wait(0.8);
    S.to('peer', 0.15, 'out', { cy: 34, py: 21, hy: -2, hx: 16, eo: 1.2, a2x: 14, a2y: -20 });
    yield* wait(0.7);
    this.show.sound('match');
    this.wet = 0;
    this.speed = 0.02;
    fx.hit(at[0], at[1], s * 0.4);
    S.to('stand', 0.1, 'out', { yaw: 0.1, eo: 1.1, ps: 0.5, sm: -0.6, e1: 0.4, e2: 0.4 });
    yield* wait(0.55);
    this.spark = 0;
    this.show.point(V.white);
    yield* this.blast(S, at[0], this.fy - 30 * s, 0.5);
    V.held = null;
    for (let i = 0; i < 6; i++) {
      V.to(i % 2 ? 'laugh2' : 'laugh', 0.13, 'io');
      yield* wait(0.15);
    }
  }
  *tidy() {
    const { S, V, s, fx } = this;
    yield* wait(0.4);
    this.tied = null;
    for (const c of [S, V]) {
      c.dizzy = 0;
      c.grip('mitt');
      c.held = null;
    }
    const c = this.sooted;
    if (c) {
      for (let i = 0; i < 7; i++) {
        c.ones = true;
        c.to('crouch', 0.05, 'io', { hr: i % 2 ? 0.3 : -0.3, yaw: i % 2 ? 0.7 : -0.2, hx: i % 2 ? 15 : 8 });
        if (i === 2) {
          c.K = c.white ? '#fff' : '#000';
          c.L = c.white ? '#000' : '#fff';
          fx.puff(c.x - 20 * s, c.y - 10 * s, s * 1.4);
          fx.puff(c.x + 20 * s, c.y - 20 * s, s * 1.4);
          this.show.sound('shake');
        }
        yield* wait(0.055);
      }
      c.ones = false;
      this.sooted = null;
    }
    for (const c of [S, V]) c.to('stand', 0.25);
    yield* wait(0.3);
    this.gone = 0;
    this.burn = 0;
  }
  // ---- drawing
  behind(x) {
    const { s, cab, tall, fy } = this;
    this.shades(x);
    for (const c of this.show.cats) if (c.back && c.vis && this.on) c.draw(x);
    this.two((q, K, L) => {
      const { x: X, y: Y, w: W } = cab,
        b = tall ? cab.b : fy;
      if (tall) {
        for (const d of [0, 1]) {
          const lx = d ? X + W - 13 * s : X + 3 * s;
          q.fillStyle = L;
          q.fillRect(lx - 2, b - 2, 10 * s + 4, fy - b + 2);
          q.fillStyle = K;
          q.fill(
            poly([
              [lx, b - 3],
              [lx + 10 * s, b - 3],
              [lx + 7.5 * s, fy],
              [lx + 2.5 * s, fy],
            ]),
          );
        }
      }
      q.fillStyle = L;
      q.fillRect(X - 3, Y - 3, W + 6, b - Y + 4);
      q.fillStyle = K;
      q.fillRect(X, Y, W, b - Y);
      q.fill(
        poly([
          [X - 8, Y - 9],
          [X + W + 8, Y - 9],
          [X + W + 8, Y],
          [X - 8, Y],
        ]),
      );
      const T = new Path2D();
      stroke(
        T,
        [
          [X + 6, Y - 5],
          [X + W * 0.4, Y - 4],
        ],
        2,
        { tip: 0.3 },
      );
      stroke(
        T,
        [
          [X + W * 0.55, Y - 5],
          [X + W - 8, Y - 4.4],
        ],
        2,
        { tip: 0.3 },
      );
      if (!tall) {
        const y = cab.b;
        for (let i = 0; i < 22; i++) {
          const u = X + 18 + (i * (W - 36)) / 21;
          stroke(
            T,
            [
              [u, y + 7],
              [u - 4, fy - 5],
            ],
            1.6,
            { tip: 0.3 },
          );
        }
        q.fillStyle = L;
        q.fill(T);
        const H = this.hole;
        q.fillStyle = L;
        q.fill(dab(new Path2D(), H[0] - this.side * 9 * s, H[1], 7 * s, 6 * s));
        q.fillStyle = K;
        q.fill(dab(new Path2D(), H[0] - this.side * 9 * s, H[1], 4.6 * s, 3.8 * s));
      } else {
        q.fillStyle = L;
        q.fill(T);
      }
      for (const r of [...this.row].sort((a, c) => a.z - c.z)) {
        const [ox, oy, k] = this.slide(r),
          w = r.w * k,
          h = r.h * k,
          x0 = r.x + r.w / 2 - w / 2 + ox,
          y0 = r.y + r.h / 2 - h / 2 + oy;
        if (tall) {
          q.save();
          q.beginPath();
          q.rect(r.x - 2, r.y, r.w + 4, r.h);
          q.clip();
        }
        if (r.z > 0.03) {
          const m = poly([
            [r.x, r.y],
            [r.x + r.w, r.y],
            [x0 + w, y0 + 2],
            [x0, y0 + 2],
          ]);
          q.fillStyle = K;
          q.fill(m);
          const pg = new Path2D();
          for (let i = 0; i < 5; i++) {
            const a = r.x + r.w * (0.12 + i * 0.17),
              u = r.w * 0.13;
            pg.addPath(
              poly([
                [a, y0 + 2],
                [a + 2, y0 - 9 * r.z],
                [a + u, y0 - 11 * r.z],
                [a + u + 2, y0 + 2],
              ]),
            );
          }
          q.fillStyle = L;
          q.fill(pg);
          q.strokeStyle = K;
          q.lineWidth = 1.6;
          q.stroke(pg);
        }
        q.fillStyle = K;
        q.fillRect(x0 - 2, y0 - 2, w + 4, h + 4 + 7 * Math.max(0, r.z));
        q.fillStyle = L;
        q.fillRect(x0 + 1, y0 + 1, w - 2, h - 5);
        const hx = x0 + w - (tall ? 30 : 44),
          hy = y0 + h / 2 - 3,
          P = shape([
            [hx - 17, hy - 5, 1],
            [hx + 17, hy - 5, 1],
            [hx + 14, hy + 5],
            [hx, hy + 9],
            [hx - 14, hy + 5],
          ]);
        q.fillStyle = K;
        if (!tall) {
          q.fill(P);
          const g = new Path2D();
          stroke(
            g,
            [
              [hx - 10, hy - 1],
              [hx + 10, hy - 1],
            ],
            2,
            { tip: 0.3 },
          );
          q.fillStyle = L;
          q.fill(g);
        }
        const e = new Path2D();
        for (let i = 0; i < 9; i++)
          stroke(
            e,
            [
              [x0 + w - 8 - i * 5, y0 + h - 8],
              [x0 + w - 4 - i * 5, y0 + h - 14],
            ],
            1.5,
            { tip: 0.3 },
          );
        q.fillStyle = K;
        q.fill(e);
        if (tall) q.restore();
      }
    });
    const X = tall ? this.w - 58 : this.cx,
      at = this.spark ? this.fire() : this.on ? this.S.spot(0, 80) : [this.cx, fy];
    fetch(x, X, cab.y - 9, s * (tall ? 0.62 : 0.72), {
      t: this.t,
      shut: this.nap > 0,
      look: [clamp((at[0] - X) / 200, -1, 1), clamp((at[1] - cab.y) / 260, -0.4, 1)],
    });
  }
  actors(x) {
    for (const c of [this.V, this.S]) if (c?.vis && !c.back) c.draw(x);
  }
  ahead(x) {
    const { s, F } = this;
    this.two((q, K, L) => {
      if (!this.gone) {
        const i0 = Math.floor(this.burn * (N - 1)),
          P = new Path2D(),
          a = this.fire();
        P.moveTo(...a);
        for (let i = i0 + 1; i < N - 1; i++)
          P.quadraticCurveTo(F[i].x, F[i].y, (F[i].x + F[i + 1].x) / 2, (F[i].y + F[i + 1].y) / 2);
        P.lineTo(F[N - 1].x, F[N - 1].y);
        q.lineCap = q.lineJoin = 'round';
        q.strokeStyle = L;
        q.lineWidth = 5.6 * s;
        q.stroke(P);
        q.strokeStyle = K;
        q.lineWidth = 2.8 * s;
        q.stroke(P);
        q.strokeStyle = L;
        q.lineWidth = 0.8 * s;
        q.setLineDash([2.4 * s, 3 * s]);
        q.stroke(P);
        q.setLineDash([]);
        if (this.spark && !this.wet) {
          const p = new Path2D(),
            g = 1 + 0.2 * Math.sin(this.t * 41);
          for (let i = 0; i < 6; i++) {
            const b = this.t * 4 + (i * TAU) / 6;
            limb(
              p,
              [a, [a[0] + Math.cos(b) * 11 * s * g, a[1] + Math.sin(b) * 11 * s * g]],
              (t) => (1.3 + 0.9 * t) * s,
              3,
            );
          }
          q.strokeStyle = L;
          q.lineWidth = 4 * s;
          q.stroke(p);
          q.fillStyle = K;
          q.fill(p);
        }
      }
      for (const p of this.sheets) {
        q.save();
        q.translate(p.x, p.y);
        q.rotate(p.a);
        q.scale(1, p.flat ? 0.34 : 0.55 + 0.45 * Math.abs(Math.cos(p.t * p.w * 0.7 + p.k)));
        const u = p.u;
        q.fillStyle = L;
        q.strokeStyle = K;
        q.lineWidth = 1.4 * s;
        q.fillRect(-u * 0.7, -u, u * 1.4, u * 2);
        q.strokeRect(-u * 0.7, -u, u * 1.4, u * 2);
        q.lineWidth = 1.1 * s;
        q.beginPath();
        for (let i = -2; i <= 2; i++) {
          q.moveTo(-u * 0.45, i * u * 0.32);
          q.lineTo(u * (i === 2 ? 0.1 : 0.45), i * u * 0.32);
        }
        q.stroke();
        q.restore();
      }
    });
  }
  art(x) {
    this.tally(x, this.tall ? 15 : this.h * 0.09, this.tall ? 0.7 : 0.9, 5);
  }
  pinch() {
    if (this.spark && !this.wet && this.burn < 0.97) {
      this.pinched = true;
      this.wet = 1;
      return true;
    }
  }
  tap(px, py, c) {
    if (this.spark && Math.hypot(...[0, 1].map((i) => [px, py][i] - this.fire()[i])) < 44)
      return this.pinch();
    if (c === this.V && this.spark) {
      this.noted = true;
      c.bump(1.2, 0.4);
      return true;
    }
    if (c && !c.air) {
      c.bump(0.75, 0.5);
      this.show.sound('yelp');
      return true;
    }
  }
  do() {
    this.wish = !this.pinch();
  } // pressed too early: it is remembered until the fuse is lit
  still() {
    this.on = true;
    this.side = 1;
    this.pose();
    const { S, V, s, cx } = this;
    S.x = cx + this.far;
    S.face = 1;
    S.front = [1, 1];
    S.set('cover');
    V.set('read');
    this.lay(S.x - 26 * s);
    this.burn = 0.3;
    this.spark = 1;
    this.speed = 0;
  }
}
