/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The posts: planks carried in two by two and stacked, people and all. The next pair always goes in at the bottom.

import { clamp, mix, smooth } from './kit/shape.js';
import { lift, idle, wave, pulse, loop } from './moves.js';
import { Act, ease } from './board.js';
import './parts.js';
const BK = Math.PI;
export class Tower extends Act {
  set() {
    const { thin } = this;
    this.head = this.board(this.cards[0], { deep: 0.1 });
    this.planks = this.cards.slice(1).map((el, i) =>
      Object.assign(this.board(el, { deep: 0.13, frame: false, back: '#d9c09b' }), {
        i,
        side: i % 2 ? 1 : -1,
      }),
    );
    const P = this.planks,
      n = P.length;
    this.n_ = n;
    const gap = P.length > 1 ? P[0].y - P[1].y : 1.7;
    this.size = clamp((gap - P[0].h) / 1.21, 0.45, 1.02);
    this.men = P.flatMap((b, i) =>
      [-1, 1].map((s, j) =>
        this.one(i * 2 + j + 2, {
          size: this.size,
          job: (f, t) => {
            const G = b.g,
              tilt = G.rotation.z,
              x = s * (b.w / 2 - 0.55 * Math.min(1, b.w / 5)),
              c = Math.cos(tilt),
              sn = Math.sin(tilt),
              gx = G.position.x,
              gy = G.position.y,
              by = -b.h / 2,
              X = gx + x * c - by * sn,
              Y = gy + x * sn + by * c,
              below = P[i + 1],
              base =
                i === n - 1 || !below
                  ? 0
                  : (() => {
                      const q = below.g,
                        d = X - q.position.x;
                      return (
                        q.position.y + (below.h / 2) * Math.cos(q.rotation.z) + d * Math.sin(q.rotation.z)
                      );
                    })();
            const k = b.come,
              run = k > 0.02 && k < 0.98 ? 2 : 0;
            f.x = X;
            f.z = -0.16;
            f.y = mix(Y - this.size * 1.225, base, clamp(b.on));
            f.y = Math.max(0, Math.min(f.y, Y - this.size * 0.8));
            f.yaw = run ? (-b.side * Math.sign(this.way || 1) * BK) / 2 : -s * 0.25;
            f.walk(gx, run);
            const r = 0.17 * this.size;
            lift(f, [X - r, Y - 0.02, 0.0 - 0.07], [X + r, Y - 0.02, 0.0 - 0.07], t, {
              down: clamp((this.size * 1.21 - (Y - f.y)) / this.size, 0, 0.4),
            });
            if (run) {
              f.walk(gx, run);
              f.set({ open: 0.4 });
            }
            const w2 = clamp(this.wob * 1.4);
            f.set({
              ls: -tilt * 2 + 0.05 * wave(t, 0.3, i + j),
              brow: mix(-0.5, 0.9, w2),
              open: Math.max(f.t[18], w2 * 0.8),
              wide: w2 * 0.7,
            });
            f.fl[1] += Math.max(0, Math.sin(t * 9 + i)) * 0.07 * w2;
            f.fr[1] += Math.max(0, -Math.sin(t * 9 + i)) * 0.07 * w2;
            f.look =
              w2 > 0.2
                ? [gx, -2, 1]
                : loop(t + i * 2 + j * 3, 10) > 7
                  ? this.ctx.S.eye
                  : [X - s * 2, Y - 0.15, 0.9];
          },
        }),
      ),
    );
    // on top of the pile, somebody balancing for fun
    this.ace = this.one(10, {
      size: this.size * 0.95,
      yaw: 0.1,
      job: (f, t) => {
        const b = P[0],
          G = b.g,
          w2 = clamp(this.wob * 1.2);
        f.x = G.position.x + 0.3 * wave(t, 0.07) * b.w * 0.3;
        f.z = -0.1;
        f.y = G.position.y + b.h / 2 + (f.x - G.position.x) * Math.sin(G.rotation.z);
        const r = wave(t, 0.35);
        f.set({
          lx: 0.38,
          ly: 0.8 + 0.1 * r + 0.12 * w2 * wave(t, 2.1),
          lz: 0.02,
          rx: -0.38,
          ry: 0.8 - 0.1 * r - 0.12 * w2 * wave(t, 2.1),
          rz: 0.02,
          ls: -G.rotation.z * 3 + 0.06 * r,
          mouth: 1 - 1.6 * w2,
          brow: w2,
          open: w2 * 0.8,
        });
        f.fl[0] = 0.02;
        f.fr[0] = -0.02;
        f.fl[2] = 0.09;
        f.fr[2] = -0.09;
        if (w2 < 0.15) {
          f.fr[1] = 0.16 * smooth(0.2, 0.8, wave(t, 0.11));
        }
        f.look = this.ctx.S.eye;
      },
    });
    // one who counts them in, and one who cannot look
    if (!thin) {
      this.one(11, {
        size: 1.05,
        x: this.head.x,
        y: 0,
        z: 0.7,
        yaw: 0.7,
        job: (f, t) => {
          idle(f, t);
          f.x = this.head.x + 0.6;
          const w2 = clamp(this.wob * 1.5),
            p = Math.max(w2, 0.4 + 0.4 * wave(t, 0.3));
          f.set({
            lx: 0.2,
            ly: mix(0.6, 1.05, p),
            lz: 0.25,
            rx: -0.2,
            ry: mix(0.6, 1.0, p),
            rz: 0.28,
            np: 0.35,
            open: 0.3 * p,
            brow: 0.6 * w2 - 0.2,
          });
          f.look = [P[0].x, 3 + 2 * wave(t, 0.1), 0];
        },
      });
      this.one(8, {
        size: 0.95,
        y: 0,
        z: 1,
        yaw: -0.4,
        job: (f, t) => {
          idle(f, t);
          f.x = this.head.x - 1;
          const q = Math.max(clamp(this.wob * 2), pulse(loop(t, 9), 5, 5.5, 8, 8.5));
          f.set({
            lx: mix(0.2, 0.07, q),
            ly: mix(0.44, 0.99, q),
            lz: mix(0.05, 0.19, q),
            rx: mix(-0.2, -0.07, q),
            ry: mix(0.44, 0.99, q),
            rz: mix(0.05, 0.19, q),
            np: -0.15 * q,
            hy: -0.05 * q,
            lf: 0.1 * q,
          });
          if (q < 0.5) f.look = [P[0].x, 4, 0];
        },
      });
    }
    this.wob = 0;
    this.kick = -99;
  }
  nudge(t) {
    this.kick = t;
    this.ctx.sound?.('creak');
  }
  tick(dt, t, S, a) {
    const P = this.planks,
      n = P.length,
      H = this.h;
    this.head.g.position.y = this.head.y + (1 - ease((a + 0.8) / 0.5)) * H * 0.9 + ease((a - 0.1) / 0.55) * H;
    this.way = a <= 0 ? 1 : -1;
    const k0 = t - this.kick,
      rough =
        0.16 +
        (k0 < 5 ? 1.15 * Math.exp(-k0 * 0.75) * smooth(0, 0.15, k0) : 0) +
        Math.min(0.5, Math.abs(S.rush || 0) * 0.35);
    this.wob += (clamp(rough - 0.16) - this.wob) * Math.min(1, dt * 6);
    // each pair arrives in its turn; the pile hops up to let them under
    P.forEach((b, i) => {
      const s0 = -0.9 + i * (0.72 / n),
        q = clamp((a - s0) / ((0.72 / n) * 1.55)),
        z = 1 - clamp((a - 0.08 - (n - 1 - i) * 0.1) / 0.34);
      b.come = a <= 0 ? q : z;
      b.on = 1;
    });
    let lean = 0,
      x = 0;
    for (let i = n - 1; i >= 0; i--) {
      const b = P[i];
      let y = b.y,
        dn = 0;
      for (let j = i + 1; j < n; j++) dn += (1 - ease((P[j].come - 0.45) / 0.5)) * (P[j - 1].y - P[j].y);
      const sway = rough * (0.012 + 0.011 * (n - i)),
        ph = t * 1.7 - (n - i) * 0.5;
      x += sway * Math.sin(ph) * 1.3;
      lean = sway * 0.55 * Math.cos(t * 1.35 - (n - i) * 0.7);
      const hop = P.slice(i + 1).reduce(
        (m, q) => m + 0.22 * Math.sin(clamp((q.come - 0.45) / 0.5) * Math.PI),
        0,
      );
      b.g.position.set(
        b.x + x * smooth(0.8, 1, b.come) + b.side * (1 - ease(b.come)) * (this.w * 0.75 + b.w),
        y - dn + hop - (n - 1 - i) * 0,
        0,
      );
      b.g.rotation.z = lean * smooth(0.8, 1, b.come);
    }
  }
  rig(R) {
    const H = this.head;
    for (const q of [-1, 1])
      R.put(
        [
          [H.x + q * H.w * 0.4, H.g.position.y + H.h / 2, -0.05],
          [H.x + q * H.w * 0.4, H.g.position.y + H.h / 2 + this.h * 1.5, -0.05],
        ],
        0,
      );
  }
}
