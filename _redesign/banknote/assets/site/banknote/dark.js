/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under a black light: jellyfish and a shoal, in inks that only show there.
import { M4, clamp } from './gl.js';
import * as F from './glow.js';
import { Ropes } from './forms.js';
import { Side } from './side.js';

export class Dark extends Side {
  constructor(cx, plan, hear, W, H, small) {
    super(cx);
    const left = small ? clamp((H / 2 - 30 - plan.words) / (H * 0.42), 0.36, 1.25) : 1, // a long list leaves them less water
      k = small ? (W / 378) * 0.62 * Math.min(1, left) : H / 760,
      c = small ? [0, H / 2 - 30 - H * 0.205 * left] : [W * 0.235, 0];
    this.c = c;
    this.k = k;
    this.span = small ? [W * 0.4, H * 0.17 * left] : [W * 0.2, H * 0.36];
    const jel = small
      ? [
          [-0.52, 0.1, 62, 3],
          [0.42, 0.34, 50, 2],
          [0.06, -0.5, 34, 1],
        ]
      : [
          [0.32, 0.42, 104, 3],
          [-0.62, 0.06, 74, 2],
          [0.72, -0.52, 54, 1],
        ];
    this.j = jel.map(([x, y, r, tone], i) => ({
      x: c[0] + x * this.span[0],
      y: c[1] + y * this.span[1],
      r: r * k,
      i,
      f: this.put({ mesh: this.mesh(F.bell(tone)), halo: 0, line: 0 }),
    }));
    const tones = [];
    for (const j of jel) for (let i = 0; i < 9; i++) tones.push(i < 3 ? (j[3] === 1 ? 2 : 1) : j[3]);
    this.hair = new Ropes(27, 26, 5, tones);
    this.put({ mesh: this.mesh(this.hair, true), halo: 0, line: 0 });
    this.ropes = this.forms.at(-1).mesh;
    const B = [1, 2, 3].map((n) => this.mesh(F.fish(n)));
    this.f = Array.from({ length: small ? 12 : 18 }, (_, i) => ({
      x: c[0] + Math.cos(i * 2.4) * this.span[0] * 0.6,
      y: c[1] + Math.sin(i * 1.7) * this.span[1] * 0.7,
      vx: 60,
      vy: 0,
      s: (15 + (9 * ((i * 7) % 5)) / 4) * k,
      p: i * 1.3,
      f: this.put({ mesh: B[i % 3], halo: 0, line: 0, both: true }),
    }));
    this.near = null;
  }
  tap(x, y) {
    this.panic = 1;
    for (const f of this.f) {
      const dx = f.x - x,
        dy = f.y - y,
        d = Math.hypot(dx, dy) || 1;
      f.vx = (dx / d) * 640;
      f.vy = (dy / d) * 640;
    }
    return true;
  }
  step(t, dt, hand) {
    const { c, span, k } = this;
    this.panic = (this.panic || 0) * Math.exp(-dt * 1.4);
    for (const j of this.j) {
      const q = t * 1.25 + j.i * 2,
        p = Math.pow(0.5 + 0.5 * Math.sin(q), 2);
      j.p = p;
      j.Y = j.y + 16 * Math.sin(q - 0.9) * k + 14 * Math.sin(t * 0.21 + j.i);
      j.X = j.x + 18 * Math.sin(t * 0.27 + j.i * 2) * k;
      j.a = 0.16 * Math.sin(t * 0.4 + j.i);
      j.f.m = M4.all(
        M4.move(j.X, j.Y, 20),
        M4.rz(j.a),
        M4.rx(-0.42),
        M4.size(j.r * (1 - 0.2 * p), j.r * (1 + 0.16 * p), j.r * (1 - 0.2 * p)),
      );
    }
    this.ropes.put(
      this.hair.step(
        (n, u) => {
          const j = this.j[(n / 9) | 0],
            m = n % 9,
            arm = m < 3,
            x0 = (arm ? (m - 1) * 0.24 : ((m - 5.5) / 2.5) * 0.84) * j.r * (1 - 0.2 * j.p),
            L = j.r * (arm ? 1.5 : 2.5 + (m % 3) * 0.35),
            w = Math.sin(u * (arm ? 9 : 5) - t * 2.1 + m + j.i * 3) * j.r * (arm ? 0.14 : 0.2) * u;
          return [
            j.X + x0 * (1 + 0.2 * u) + w - Math.sin(j.a) * u * L * 0.4,
            j.Y - j.r * 0.1 - u * L * (1 + 0.1 * j.p),
            6,
          ];
        },
        (n, u) => {
          const j = this.j[(n / 9) | 0];
          return n % 9 < 3
            ? j.r * 0.085 * (1 - 0.8 * u) * (1.3 + 0.5 * Math.sin(u * 40)) + 0.4
            : (1.7 - 1.1 * u) * k + 0.35;
        },
      ),
    );
    const goal =
      hand.x != null && Math.abs(hand.x - c[0]) < span[0] * 1.3 && Math.abs(hand.y - c[1]) < span[1] * 1.35
        ? [hand.x, hand.y]
        : [c[0] + Math.cos(t * 0.33) * span[0] * 0.75, c[1] + Math.sin(t * 0.47) * span[1] * 0.7];
    for (const f of this.f) {
      let ax = (goal[0] - f.x) * 0.9,
        ay = (goal[1] - f.y) * 0.9;
      for (const g of this.f)
        if (g !== f) {
          const dx = f.x - g.x,
            dy = f.y - g.y,
            d = Math.hypot(dx, dy) || 1;
          if (d < 44 * k) {
            ax += (dx / d) * 260;
            ay += (dy / d) * 260;
          }
        }
      ax += Math.sin(t * 0.9 + f.p) * 120;
      ay += Math.cos(t * 1.1 + f.p * 2) * 120;
      f.vx += ax * dt;
      f.vy += ay * dt;
      const v = Math.hypot(f.vx, f.vy) || 1,
        mx = (150 + 480 * this.panic) * k,
        mn = 46 * k,
        s = v > mx ? mx / v : v < mn ? mn / v : 1;
      f.vx *= s;
      f.vy *= s;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const left = f.vx < 0 ? -1 : 1,
        a = Math.atan2(f.vy, Math.abs(f.vx) + 1e-3);
      f.f.m = M4.all(
        M4.move(f.x, f.y, 34),
        M4.rz(a * left),
        M4.ry((left < 0 ? Math.PI : 0) + 0.42 * Math.sin(t * 11 + f.p)),
        M4.size(f.s),
      );
    }
  }
}
