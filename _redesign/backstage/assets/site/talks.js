/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks hang on ropes, and each rope has one person on the end of it. Let one go and the sign comes down as fast as the person goes up.

import { clamp, mix } from './kit/shape.js';
import { coil } from './parts.js';
import { sit, swing, haul, wave, loop } from './moves.js';
import { Act, ease } from './board.js';
const BK = Math.PI;
export class Talks extends Act {
  zoom = 1.18;
  set() {
    const { thin, w, h } = this,
      zz = (this.zz = thin ? -0.75 : 1),
      top = (this.top = this.cy + h / 2 + 1.4);
    this.gridY = top;
    this.head = this.board(this.cards[0], { deep: 0.1 });
    this.signs = this.cards.slice(1).map((el, i) => {
      const b = this.board(el, { deep: 0.09, edge: 0.0 }),
        x = thin
          ? clamp(b.x + b.w / 2 - 0.5, -w / 2 + 0.6, w / 2 - 0.5)
          : b.x + b.w / 2 + (i === 2 ? -0.2 : 0.3);
      return Object.assign(b, { i, man: 0, v: 0, d: 0, x1: x, low: 0 });
    });
    if (thin) {
      const n = this.signs.length;
      this.signs.forEach((s, i) => (s.x1 = -w / 2 + (w * (i + 0.5)) / n));
    }
    this.crews = this.signs.map((s, i) =>
      this.one([7, 4, 0][i], {
        size: 1.06,
        x: s.x1,
        y: 0,
        z: zz + (i % 2) * 0.15,
        yaw: [0.45, -0.35, 0.3][i] ?? 0,
        job: (f, t) => {
          const up = s.man,
            air = clamp(up * 3);
          f.x = s.x1;
          f.y = up;
          const L = [f.x - 0.03, up + 1.16 + 0.12 * air, f.z + 0.1],
            R = [f.x + 0.04, up + 0.94 + 0.12 * air, f.z + 0.12];
          if (up < 0.02) {
            haul(f, L, R, t, { pull: 0.3 * (0.5 + 0.5 * wave(t, 0.27, i * 2)) + clamp(-s.v * 0.3) });
            const q = loop(t + i * 3.1, 9);
            f.look = q > 6.2 ? this.ctx.S.eye : [s.x, s.y + s.g.position.y * 0 - 0.2, 0.2];
          } else {
            f.gl = L;
            f.gr = R;
            f.set({ hy: 0.02, open: 1, brow: 1, wide: 1, lift: 0.7, mouth: -0.6, ls: 0.12 * wave(t, 0.8) });
            f.fl[1] = 0.16 + 0.16 * wave(t, 2.3);
            f.fr[1] = 0.16 - 0.16 * wave(t, 2.3);
            f.fl[2] = 0.16 * wave(t, 2.3);
            f.fr[2] = -f.fl[2];
            f.look = s.v > 0.3 ? [f.x + (s.x - f.x), up - 1, 0.3] : this.ctx.S.eye;
          }
        },
      }),
    );
    // two who come running when somebody goes up; one on the header with nothing to do; one who has gone to sleep on the coils
    this.help = [0, 1].map((i) =>
      this.one([12, 3][i], {
        y: 0,
        job: (f, t) => {
          const s = this.signs.find((q) => q.low),
            a = s ? t - s.low : 9,
            on = s && a > 1.1;
          if (on !== this.was) this.was = on;
          const X = s ? s.x1 + (i ? 0.5 : -0.5) : 0;
          f.q = clamp((f.q || 0) + (on ? 1 : -1) * this.dt * 1.5);
          const q = ease(f.q);
          if (s) f.to = X;
          f.x = mix((i ? 1 : -1) * (w / 2 + 2 + i), f.to || 0, q);
          f.z = zz + 0.35 - i * 0.2;
          const run = f.q > 0 && f.q < 1;
          f.yaw = run ? ((on ? (i ? -1 : 1) : i ? 1 : -1) * BK) / 2 : ((i ? -1 : 1) * BK) / 2;
          f.walk(f.x, run ? 2 : 0);
          if (run)
            f.set({ lf: 0.3, ly: 0.6, ry: 0.6, lz: -0.24 * f.step, rz: 0.24 * f.step, open: 0.6, brow: 0.8 });
          else if (s) {
            const y = clamp(s.man + 0.3, 0.3, 1.25);
            f.gl = [s.x1 + (i ? 0.06 : -0.06), y, zz + 0.1];
            f.gr = [s.x1 + (i ? 0.06 : -0.06), y - 0.16, zz + 0.14];
            f.set({ lf: 0.1, hy: -0.08 - 0.06 * wave(t, 1.6), np: 0.5, brow: -0.4 });
          }
        },
      }),
    );
    this.top_ = this.one(13, {
      size: 1,
      x: this.head.x + this.head.w * (thin ? 0.28 : 0.3),
      z: -0.1,
      yaw: 0.1,
      job: (f, t) => {
        f.y = this.head.g.position.y + this.head.h / 2 - 0.03;
        f.x = this.head.x + this.head.w * (thin ? 0.28 : 0.3);
        sit(f, 0.02, { out: 0.27, feet: -0.14 });
        f.fl[1] = f.fr[1] = -0.18;
        swing(f, t, 0.06);
        f.set({
          lx: 0.2,
          ly: 0.22,
          lz: -0.06,
          rx: -0.2,
          ry: 0.22,
          rz: -0.06,
          mouth: 0.7,
          nr: 0.1 * wave(t, 0.13),
        });
        const s = this.signs.find((q) => q.low);
        f.look = s ? [s.x1, s.man + 0.6, 1] : loop(t, 11) > 8 ? this.ctx.S.eye : [wave(t, 0.06) * 5, 1.5, 2];
      },
    });
    if (!thin) {
      const x = (this.nap = -w / 2 + 1.0);
      this.add([coil(x, 0, -0.95, 1.5), coil(x + 0.05, 0.2, -0.93, 1.4)]);
      this.one(12, {
        size: 0.95,
        x,
        y: 0.16,
        z: -0.9,
        yaw: 0.5,
        job: (f, t) => {
          sit(f, 0.12, { out: 0.4, feet: 0.02 });
          f.fl[3] = f.fr[3] = -1;
          f.set({
            lf: -0.35,
            np: -0.35 + 0.05 * wave(t, 0.2),
            nr: 0.35,
            lx: 0.09,
            ly: 0.3,
            lz: 0.2,
            rx: -0.09,
            ry: 0.3,
            rz: 0.2,
            open: 0.1 + 0.12 * wave(t, 0.2),
          });
          f.lid = 1;
          const s = this.signs.find((q) => q.low);
          if (s && t - s.low > 0.75 && t - s.low < 4) {
            f.lid = 0;
            f.set({ np: 0.1, nr: 0, wide: 0.6, lift: 0.6 });
            f.look = [s.x1, 1, 1];
          }
        },
      });
    }
    this.last = 0;
    this.dt = 0;
  }
  drop(i) {
    const s = this.signs[i];
    if (!s || s.low || s.man > 0.02) return;
    s.low = this.ctx.t || 0.01;
    this.ctx.sound?.('zip');
  }
  tick(dt, t, S, a) {
    this.dt = dt;
    const H = this.h;
    this.head.g.position.y =
      this.head.y + (1 - ease((a + 0.85) / 0.55)) * (H * 0.8) + ease((a - 0.1) / 0.55) * H * 0.9;
    this.head.g.rotation.z = 0.004 * wave(t, 0.2);
    for (const s of this.signs) {
      const inn = ease((a + 0.78 - s.i * 0.09) / 0.55),
        off = ease((a - 0.05 - s.i * 0.06) / 0.55),
        y = s.y + (1 - inn) * (H * 1.05) + off * H * 1.1,
        room = Math.max(0.6, Math.min(this.thin ? 0.7 : 3.2, s.y - s.h / 2 - 0.1));
      let goal = 0;
      if (s.low) {
        const q = t - s.low;
        goal = q < 3.1 ? room : room * (1 - ease((q - 3.1) / 1.9));
        if (q > 5.4) {
          s.low = 0;
          goal = 0;
        }
      }
      const n = Math.max(1, Math.ceil(dt / 0.01)),
        k = dt / n;
      for (let i = 0; i < n; i++) {
        const free = s.low && t - s.low < 3.1;
        if (free) {
          s.v += 9 * k;
          s.d += s.v * k;
          if (s.d > room) {
            s.d = room;
            if (s.v > 1) this.hit(s);
            s.v *= -0.28;
          }
        } else {
          s.v += (60 * (goal - s.d) - 13 * s.v) * k;
          s.d += s.v * k;
        }
      }
      s.man = Math.max(0, s.d);
      if (s.man < 0.004 && !s.low) s.man = 0;
      s.g.position.y = y - s.d + 0.012 * wave(t, 0.22, s.i * 2) * (s.low ? 0 : 1);
      s.g.rotation.z =
        0.006 * wave(t, 0.16, s.i) +
        (s.low ? 0.05 * Math.sin((t - s.low) * 7) * Math.exp(-(t - s.low) * 1.1) : 0);
      s.g.position.z = 0.02 + s.i * 0.01;
    }
    for (const s of this.signs) {
      s.x1;
    }
    this.g.position.x = 0;
    const st = 1 - ease((a + 1) / 0.45) + ease((a - 0.5) / 0.45);
    this.crews.forEach((f, i) => {
      f.gone = st > 0.98;
    });
    this.stage = st;
  }
  hit(s) {
    this.ctx.bits.puff(s.x, 0.15, 0.5, { n: 6, r: 0.26, wide: 1.6, up: 0.3, len: 0.9 });
    this.ctx.shake = 0.5;
    this.ctx.sound?.('thud');
  }
  rig(R) {
    const top = this.gridY,
      H = this.head;
    for (const q of [-1, 1])
      R.put(
        [
          [H.x + q * H.w * 0.4, H.g.position.y + H.h / 2, -0.05],
          [H.x + q * H.w * 0.4, top + this.h, -0.05],
        ],
        0,
      );
    this.signs.forEach((s, i) => {
      const y = s.g.position.y + s.h / 2,
        f = this.crews[i],
        L = this.local(f.L),
        r = this.local(f.R);
      for (const q of [-1, 1])
        R.put(
          [
            [s.x + q * s.w * 0.42, y - 0.1, -0.24],
            [s.x + q * s.w * 0.42, top + this.h, -0.24],
          ],
          0,
          0.022,
        );
      R.put([[s.x1 + 0.02, top + 2, this.thin ? -0.85 : -7.5], L, r], 0);
      R.put([r, [s.x1 + 0.16, Math.max(0.05, f.y - 0.5), this.zz + 0.3]], f.y > 0.1 ? 0 : -0.08);
    });
  }
}
