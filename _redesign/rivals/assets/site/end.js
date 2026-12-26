/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end. For about four seconds they sit on the same side of the page.
import { Scene } from './scene.js';
import { botch, fetch } from './crew.js';
import { bomb } from './props.js';
import { wait, go, all } from './actor.js';
import { TAU, clamp, mix, smooth, stroke, feather, rng } from './ink.js';
// a television aerial: a mast that leans a little, a boom, and four bars across it, long at the back and short in front, none quite straight
const aerial = (x, X, Y, s, d, v) => {
  const p = new Path2D(),
    tx = X + v * 2.2 * s,
    ty = Y - (21 + 4 * v) * s,
    at = (k) => [tx + d * k * s, ty + (1.2 + k * -0.13 - v * 0.1 * k) * s];
  stroke(
    p,
    [
      [X, Y],
      [X + v * 0.5 * s, Y - 10 * s],
      [tx, ty - 1.5 * s],
    ],
    2.5,
    { tip: 0.7 },
  );
  stroke(p, [at(-10), at(0), at(11)], 2, { tip: 0.7 });
  [
    [-9, 8.2, 0.8],
    [-3.2, 6.6, -0.9],
    [2.8, 5.2, 0.7],
    [8.6, 3.6, -0.5],
  ].forEach(([k, l, b], i) => {
    const [a, c] = at(k),
      n = (i === 1 && v > 0 ? 1.6 : 0) * s;
    stroke(
      p,
      [
        [a - (d * 2.3 * s * l) / 8, c - l * s],
        [a + b * s, c],
        [a + (d * 2.3 * s * l) / 8 + n, c + l * s * 0.82],
      ],
      1.9,
      { tip: 0.7 },
    );
  });
  x.fill(p);
};
export class End extends Scene {
  layout() {
    const { w, h, tall, room: R } = this;
    this.rope('down');
    this.fy = tall ? R.y + R.h - 46 : h * 0.835;
    this.s = tall ? Math.min((this.fy - R.y) / 175, w / 270) : Math.min((h * 0.33) / 110, w / 520);
    this.r = 13.5 * this.s;
    this.g = (1500 * this.s) / 1.9;
    this.cx = w / 2;
    this.fuse = 1;
    this.lit = 1;
    this.live ||= [];
    if (this.on) this.pose();
  }
  // roofs: low in the middle, so that the two of them have the sky to themselves
  paint(x) {
    const { w, h, fy, s, tall } = this,
      m = w / 2,
      r = rng(11),
      top = tall ? this.room.y : h * 0.44;
    x.fillStyle = '#000';
    x.beginPath();
    x.arc(m, fy - 96 * s, 62 * s, 0, TAU);
    x.fill();
    for (const d of [-1, 1])
      for (let row = 0; row < 2; row++) {
        let a = m + d * (tall ? 92 : 128) * s * (row ? 1 : 1.35);
        while (a > -80 && a < w + 80) {
          const u = (34 + r() * 34) * s,
            e = Math.abs(a - m) / (w / 2),
            H = (row ? 26 + 52 * e : 54 + 112 * e) * s * (0.75 + r() * 0.5),
            X = d > 0 ? a : a - u,
            Y = Math.max(top, fy - H);
          if (row) {
            x.fillStyle = '#fff';
            x.fillRect(X - 3, Y - 3, u + 6, fy - Y + 3);
          }
          x.fillStyle = '#000';
          if (row) {
            x.fillRect(X, Y, u, fy - Y);
            x.fillStyle = '#fff';
          } else {
            x.lineWidth = 2.4;
            x.strokeStyle = '#000';
            x.strokeRect(X, Y, u, fy - Y);
          }
          const nx = Math.max(2, Math.round(u / (12 * s))),
            gx = u / (nx + 0.4),
            gy = 13 * s;
          for (let j = 0; j * gy < fy - Y - 14 * s; j++)
            for (let i = 0; i < nx; i++)
              if (r() > (row ? 0.42 : 0.3))
                x.fillRect(X + gx * (i + 0.4), Y + 7 * s + j * gy, gx * 0.55, gy * 0.55);
          x.fillStyle = '#000';
          if (r() < 0.5)
            aerial(
              x,
              X + u * (0.3 + 0.4 * Math.abs(Math.sin(X))),
              Y + 2,
              s,
              Math.sin(X * 7) > 0 ? 1 : -1,
              Math.sin(X * 3),
            );
          a += d * (u + (row ? 4 : 2) * s);
        }
      }
    // the ridge they sit on, and its tiles
    x.fillStyle = '#fff';
    x.fillRect(-5, fy, w + 10, h);
    const p = new Path2D();
    stroke(
      p,
      [
        [-20, fy + 2],
        [m, fy],
        [w + 20, fy + 2],
      ],
      7 * (tall ? 0.7 : 1),
      { tip: 1, n: 40 },
    );
    const tw = 26 * s,
      rh = 15 * s;
    for (let j = 0; fy + j * rh < h + rh; j++)
      for (let i = -1; i * tw < w + tw; i++) {
        const a = i * tw + ((j % 2) * tw) / 2,
          y = fy + 6 * s + j * rh,
          q = r();
        if (q < 0.16) continue;
        stroke(
          p,
          [
            [a + 1, y],
            [a + tw * 0.1, y + rh * 0.66],
            [a + tw / 2, y + rh * 0.92],
            [a + tw * 0.9, y + rh * 0.66],
            [a + tw - 1, y],
          ],
          (1.2 + (q > 0.8 ? 1.6 : 0)) * (tall ? 0.8 : 1.2),
          { tip: 0.4 },
        );
        if (q > 0.88)
          feather(
            p,
            [a + tw * 0.3, y + rh * 0.2],
            [a + tw * 0.75, y + rh * 0.25],
            4,
            rh * 0.5,
            [0.1, 1],
            1.4,
            i,
          );
      }
    x.fillStyle = '#000';
    x.fill(p);
    if (!tall) {
      x.fillStyle = '#fff';
    }
  }
  clearing() {
    /* no buttons here */
  }
  pose() {
    const { W, B, s, cx } = this;
    this.give(null);
    this.live = [];
    this.main.let();
    for (const [c, d] of [
      [W, -1],
      [B, 1],
    ]) {
      c.s = s;
      c.up = 1;
      c.vis = true;
      c.x = cx + d * 62 * s;
      c.y = this.fy;
      c.face = -d;
      c.front = [1, 0];
      c.grip('mitt');
      c.landed = (a, b) => {
        this.fx.puff(a, b, s * 0.9);
        this.show.sound('land');
      };
      c.set('stand');
      c.look(null);
    }
    this.lit = 1;
    this.fuse = 1;
  }
  enter(dir) {
    this.on = true;
    this.pose();
    if (dir) {
      this.W.x = -60 * this.s;
      this.B.x = this.w + 60 * this.s;
    }
    this.script = this.play(dir);
  }
  leave() {
    this.main.let();
    this.peace = 0;
    this.W.path = this.B.path = null;
    this.live = [];
  }
  bend(k) {
    const f = this.fy - 40 * this.s,
      i = this.main.near(this.m, f);
    this.main.pull(i, k);
    this.keep = k;
  } // positive to the left
  *slide(a, b, t) {
    for (let q = 0; q < t;) {
      q += yield;
      this.bend(mix(a, b, smooth(0, t, q)));
    }
  }
  *play(dir) {
    const { W, B, s, fx, cx, fy } = this,
      me = this,
      run = (c, x, v) => {
        c.puffs = (a, b) => fx.puff(a, b, s * 0.6);
        return go(c, x, 'run', { speed: v });
      };
    for (let n = 0; ; n++) {
      if (n || dir) yield* all(run(W, cx - 64 * s, 420), run(B, cx + 64 * s, 420));
      W.puffs = B.puffs = null;
      W.face = 1;
      B.face = -1;
      for (const c of [W, B]) c.to('rage', 0.2);
      yield* wait(0.7);
      // the last of the bomb: it goes off like a wet match
      this.live = [{ x: cx, y: fy - 13.5 * s, f: 0.5, lit: 1 }];
      this.show.sound('pop');
      fx.puff(cx, fy, s);
      for (const c of [W, B]) {
        c.to('fright', 0.1, 'out');
        c.look(null);
      }
      yield* wait(0.8);
      for (const c of [W, B]) {
        c.front = [1, 1];
        c.to('cover', 0.14);
      }
      for (let t = 0; t < 1.1;) {
        t += yield;
        this.live[0].f = mix(0.5, 0, t / 1.1);
      }
      this.live[0].lit = 0;
      fx.puff(cx + 8 * s, fy - 34 * s, s * 0.6);
      this.show.sound('fizzle');
      yield* wait(0.6);
      W.to('peek', 0.12, 'out', { yaw: 0.7, lx: 0.8, ly: -0.5 });
      yield* wait(0.3);
      B.to('peek', 0.12, 'out', { yaw: 0.7, lx: 0.8, ly: -0.5 });
      yield* wait(0.8);
      for (const c of [W, B]) {
        c.front = [1, 0];
        c.to('stand', 0.2);
      }
      yield* wait(0.5);
      W.look(() => B.spot(10, 80));
      B.look(() => W.spot(10, 80));
      yield* wait(0.6);
      for (const c of [W, B]) c.to('shrug', 0.2);
      yield* wait(0.9);
      for (const c of [W, B]) c.to('stand', 0.25, 'snap', { sm: 0.9 });
      yield* wait(0.4);
      // the white one lifts the line, ducks under it, and sits down next door
      W.look(null);
      B.look(null);
      yield* go(B, cx + 96 * s, 'walk', { face: 1 });
      yield* go(W, cx - 26 * s, 'walk');
      W.to('reach', 0.2, 'snap', { hr: 0.1, a1x: 20, a1y: 6, a2x: 26, a2y: 2 });
      this.show.sound('creak');
      yield* wait(0.3);
      this.live = [];
      W.to('crouch', 0.3, 'io', { a1x: -12, a1y: 18, a2x: -2, a2y: 22, a1b: -1, a2b: -1 });
      yield* all(this.slide(0, 118 * s, 0.9), go2(W, cx + 34 * s, 0.9));
      W.to('stand', 0.25);
      yield* wait(0.35);
      W.face = -1;
      B.face = 1;
      W.path = B.path = HEART;
      W.to('heart', 0.35);
      B.to('heart', 0.4);
      W.glad = B.glad = true;
      W.idle = B.idle = 0.5;
      yield* all(go2(W, cx + 15 * s, 0.3), go2(B, cx + 84 * s, 0.3));
      this.peace = 1;
      this.show.sound('chord');
      yield* wait(4.1);
      this.peace = 0;
      W.path = B.path = null; // and that is enough of that
      B.glad = false;
      B.to('heart', 0.12, 'out', { eo: 0.6, lt: 0.6, yaw: 0.1, lx: -0.9 });
      yield* wait(0.55);
      W.glad = false;
      W.to('heart', 0.12, 'out', { eo: 0.6, lt: 0.6, yaw: 0.1, lx: -0.9 });
      yield* wait(0.55);
      for (const c of [W, B])
        c.to('sit', 0.15, 'out', { a1x: -12, a1y: -22, eo: 0.5, lt: 0.5, yaw: 0.8, sm: 1 });
      yield* wait(0.35);
      const mid = cx + 50 * s;
      this.live = [
        { x: mid - 13 * s, y: fy - 13.5 * s, f: 1, lit: 1 },
        { x: mid + 15 * s, y: fy - 13.5 * s, f: 1, lit: 1 },
      ];
      this.show.sound('pop');
      yield* wait(0.5);
      for (const c of [W, B]) c.to('sly', 0.25);
      yield* wait(0.4);
      yield* all(
        go(W, cx - 74 * s, 'tiptoe', { speed: 82 }),
        go(B, Math.min(this.w - 24 * s, cx + 186 * s), 'tiptoe', { speed: 82 }),
        (function* () {
          for (let t = 0; t < 1.4;) {
            t += yield;
            for (const d of me.live) d.f = 1 - t / 1.5;
          }
        })(),
      );
      for (const c of [W, B]) {
        c.front = [1, 1];
        c.to('cover', 0.14);
      }
      yield* wait(0.45);
      this.nap = 1;
      this.live = [];
      this.show.sound('bang');
      fx.boom(mid, fy - 40 * s, s * (this.tall ? 0.62 : 0.9), 1.6);
      this.main.let();
      this.keep = 0;
      this.main.kick(this.m, fy - 60 * s, 2600, 6);
      this.show.sound('twang');
      for (const c of [W, B]) {
        c.front = [1, 0];
        c.to('fright', 0.1, 'out');
        c.K = c.white ? '#000' : '#fff';
        c.L = c.white ? '#fff' : '#000';
      }
      yield* wait(1.0);
      for (const c of [W, B]) c.to('blown', 0.15);
      yield* wait(0.9);
      W.face = 1;
      B.face = -1;
      for (const c of [W, B]) c.to('rage', 0.15);
      yield* wait(0.5);
      // round and round
      yield* all(
        run(W, this.w + 70 * s, 460),
        (function* () {
          yield* wait(0.1);
          yield* run(B, me.w + 130 * s, 470);
        })(),
      );
      W.x = -140 * s;
      B.x = -70 * s;
      for (const c of [W, B]) {
        c.K = c.white ? '#fff' : '#000';
        c.L = c.white ? '#000' : '#fff';
      }
      yield* all(
        run(B, this.w + 70 * s, 460),
        (function* () {
          yield* wait(0.1);
          yield* run(W, me.w + 130 * s, 470);
        })(),
      );
      W.x = -70 * s;
      B.x = this.w + 70 * s;
      yield* wait(0.5);
    }
  }
  go(dt) {
    if (this.nap > 0) this.nap -= dt;
  }
  behind(x) {
    this.shades(x);
    const { s, fy } = this,
      X = this.tall ? 40 : this.w * 0.14,
      at = this.on ? this.B.spot(0, 80) : [this.cx, fy],
      look = [clamp((at[0] - X) / 300, -1, 1), clamp((at[1] - fy + 60 * s) / 300, -0.6, 0.6)],
      shut = this.nap > 0 || (this.peace && this.t % 3 < 1.2),
      swap = this.B.K === '#fff';
    if (!this.tall)
      botch(x, X - 46 * s, fy, s * 0.7, { t: this.t, look, shut, arms: this.peace ? 1 : 0, swap });
    fetch(x, X, fy, s * 0.66, { t: this.t, look, shut, swap });
  }
  actors(x) {
    const a = this.peace ? [this.B, this.W] : [this.W, this.B];
    for (const c of a) if (c.vis) c.draw(x);
  }
  ahead(x) {
    this.two((q, K, L) => {
      for (const d of this.live)
        bomb(q, d.x, d.y, this.r, K, L, { t: this.t, fuse: d.f, lit: d.lit, turn: -0.1 });
    });
  }
  art(x) {
    this.tally(x, this.tall ? 15 : this.h * 0.06, this.tall ? 0.7 : 0.9, 5);
  }
  tap(px, py, c) {
    if (c && !c.air && !this.peace) {
      c.bump(0.7, 0.5);
      this.show.sound('yelp');
      return true;
    }
  }
  still() {
    this.on = true;
    this.pose();
    const { W, B, s, cx } = this;
    this.main.busy = 0;
    const i = this.main.near(this.m, this.fy - 40 * s);
    this.main.pull(i, 118 * s);
    for (let k = 0; k < 40; k++) this.main.tick(1 / 24);
    W.x = cx + 15 * s;
    B.x = cx + 84 * s;
    W.path = B.path = HEART;
    W.face = -1;
    B.face = 1;
    W.glad = B.glad = true;
    W.set('heart');
    B.set('heart');
    this.peace = 1;
  }
}
const HEART = [3.3, 3.2, 3.1, 0.75, 0.8, 0.95, 1.35, 1.95, 2.6, 3.2, 3.9, 4.5]; // the way a tail goes to make half of it
function* go2(c, x, t) {
  const x0 = c.x;
  for (let q = 0; q < t;) {
    q += yield;
    c.shift(mix(x0, x, smooth(0, t, q)), c.y);
  }
}
