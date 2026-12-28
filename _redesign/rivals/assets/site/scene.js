/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the stages below the poster share: the line running down the middle, a floor, the tally, and a bomb that flies.
import { Stage } from './stage.js';
import { Line } from './line.js';
import { bomb, GREY } from './props.js';
import { TAU, mix, limb, stroke, rng } from './ink.js';
export class Scene extends Stage {
  // from: 'right' comes in from the right edge under the poster; otherwise it comes straight down
  rope(from) {
    const { tall } = this;
    this.m = this.mid();
    const l = (this.main = new Line(tall ? 56 : 72));
    this.from = from;
    this.lines.push(l);
    this.relay();
  }
  relay() {
    const { w, h, m, tall, main: l } = this;
    if (this.from === 'right') {
      const y0 = Math.max(16, h * 0.035),
        R = tall ? w * 0.2 : h * 0.14,
        a = w + 30 - m - R,
        b = (Math.PI / 2) * R,
        c = h + 24 - y0 - R,
        L = a + b + c;
      l.lay(
        (t) => {
          const q = t * L;
          if (q < a) return [w + 30 - q, y0];
          if (q < a + b) {
            const k = (q - a) / R;
            return [m + R - Math.sin(k) * R, y0 + R - Math.cos(k) * R];
          }
          return [m, y0 + R + q - a - b];
        },
        [
          [-30, h + 30],
          [-30, -30],
          [w + 40, -30],
        ],
      );
    } else
      l.lay(
        (t) => [m, mix(-24, h + 24, t)],
        [
          [-30, h + 30],
          [-30, -30],
        ],
      );
  }
  move(dt) {
    const g = this.mid();
    if (Math.abs(g - this.m) > 0.4) {
      this.m += (g - this.m) * Math.min(1, dt * 3.5);
      this.relay();
    }
    for (const l of this.lines) l.tick(dt);
    this.fly(dt);
    this.go?.(dt);
  }
  lively() {
    return Math.abs(this.mid() - this.m) > 0.4;
  }

  // ---- the bomb
  give(c) {
    this.has = c;
    this.ball = null;
    for (const k of this.show.cats) k.held = null;
    if (!c) return;
    c.over = true;
    c.held = (x, m) => {
      const [K, L] = this.inBlack(...c.spot(m[0], m[1])) ? ['#fff', '#000'] : ['#000', '#fff'];
      x.save();
      x.scale(1, -1);
      bomb(x, m[0] + 3, -(m[1] + 4), 13.5, K, L, {
        t: this.t,
        turn: -0.1,
        fuse: this.fuse,
        lit: this.lit,
      });
      x.restore();
    };
  }
  hand(c) {
    return c.spot(22, 47);
  }
  // throw it so that it arrives at (x, y) after T seconds
  lob(p, q, T) {
    const g = this.g;
    this.give(null);
    this.ball = {
      x: p[0],
      y: p[1],
      vx: (q[0] - p[0]) / T,
      vy: (q[1] - p[1]) / T - (g * T) / 2,
      a: 0,
      va: (q[0] > p[0] ? 1 : -1) * 7,
      t: 0,
      T,
    };
  }
  fly(dt) {
    const b = this.ball;
    if (!b || b.still) return;
    b.t += dt;
    b.vy += this.g * dt;
    b.x += b.vx * dt;
    b.y += (b.vy - (this.g * dt) / 2) * dt;
    b.a += b.va * dt;
  }
  bombs(x) {
    const b = this.ball;
    if (!b) return;
    const v = Math.hypot(b.vx, b.vy);
    this.two((q, K, L) => {
      if (v > 500) {
        const p = new Path2D(),
          d = [b.vx / v, b.vy / v],
          l = (Math.min(90, v * 0.07) * this.s) / 2;
        for (const k of [-0.62, 0, 0.62])
          limb(
            p,
            [
              [b.x - d[0] * this.r * 1.3 - d[1] * this.r * k, b.y - d[1] * this.r * 1.3 + d[0] * this.r * k],
              [
                b.x - d[0] * (this.r * 1.3 + l * (1 - Math.abs(k) * 0.5)) - d[1] * this.r * k,
                b.y - d[1] * (this.r * 1.3 + l * (1 - Math.abs(k) * 0.5)) + d[0] * this.r * k,
              ],
            ],
            (t) => 1.5 * this.s * (1 - t),
            4,
            { cap: 0, raw: true },
          );
        q.fillStyle = K;
        q.fill(p);
      }
      bomb(q, b.x, b.y, this.r, K, L, { turn: b.a, t: this.t, fuse: this.fuse, lit: this.lit });
    });
  }

  // ---- the floor, the score and the shadows. All in black: the line turns them over
  floor(x, y, { boards = 9 } = {}) {
    const { w, h } = this,
      p = new Path2D(),
      m = w / 2;
    stroke(
      p,
      [
        [-20, y],
        [w * 0.3, y + 1],
        [w * 0.7, y - 1],
        [w + 20, y],
      ],
      this.tall ? 3 : 4.4,
      { n: 40, tip: 0.9 },
    );
    const r = rng(5);
    for (let i = -boards; i <= boards; i++) {
      if (!i) continue;
      const u = i / boards,
        a = m + u * w * 0.52,
        b = m + u * w * 0.95;
      const k = 0.18 + r() * 0.5;
      stroke(
        p,
        [
          [a, y + 3],
          [mix(a, b, k), mix(y, h, k)],
        ],
        1.8,
        { tip: 0.2, a: 0.1, b: 0.6 },
      );
      if (r() < 0.8)
        stroke(
          p,
          [
            [mix(a, b, k + 0.14), mix(y, h, k + 0.14)],
            [b, h + 10],
          ],
          2.6,
          { tip: 0.2, a: 0.4, b: 0.9 },
        );
    }
    x.fillStyle = '#000';
    x.fill(p);
  }
  shade(x, cx, y, rx, k = 1) {
    x.fillStyle = GREY;
    x.beginPath();
    x.ellipse(cx, y + 2, Math.max(1, rx * k), Math.max(1, rx * k * 0.13), 0, 0, TAU);
    x.fill();
  }
  shades(x) {
    for (const c of this.show.cats)
      if (c.vis && this.on) {
        const up = Math.max(0, this.fy - c.y) / (90 * c.s);
        this.shade(x, c.x, this.fy, 27 * c.s, 1 / (1 + up));
      }
    if (this.ball)
      this.shade(x, this.ball.x, this.fy, this.r * 0.9, 1 / (1 + Math.max(0, this.fy - this.ball.y) / 200));
  }
  // five strokes to a bundle, scratched on both sides of the line; the newest is still being drawn
  tally(x, y, u = 1, cols = 2) {
    const [b, w] = this.show.score,
      p = new Path2D();
    for (const [n, d] of [
      [w, -1],
      [b, 1],
    ])
      for (let i = 0; i < Math.min(n, 25); i++) {
        const g = Math.floor(i / 5),
          k = i % 5,
          col = g % cols,
          row = Math.floor(g / cols),
          ox = this.m + d * (16 + col * 40) * u,
          oy = y + row * 34 * u,
          j = (((i * 37) % 7) - 3) * 0.4 * u;
        if (k < 4)
          stroke(
            p,
            [
              [ox + d * k * 6.4 * u + j * 0.4, oy],
              [ox + d * (k * 6.4 - 0.8) * u, oy + 24 * u + j],
            ],
            2.5 * u,
            { tip: 0.3, a: 0.2, b: 0.7 },
          );
        else
          stroke(
            p,
            [
              [ox - d * 5 * u, oy + 19 * u],
              [ox + d * 25 * u, oy + 5 * u],
            ],
            2.5 * u,
            { tip: 0.25, a: 0.2, b: 0.7 },
          );
      }
    x.fillStyle = '#000';
    x.fill(p);
  }
}
