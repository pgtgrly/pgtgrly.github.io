/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: they line up, bow, sweep up, and switch the lights off one by one. One lamp is always left on in an empty theatre.
import * as T from './kit/three.min.js';
import { at, can, ball } from './kit/geo.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { wave, pulse, loop } from './moves.js';
import { Act, ease, out } from './board.js';
import './wood.js';
import { beam, iron, lampShade, bulb, crate } from './parts.js';
const BK = Math.PI,
  OFF = [7.2, 8.3, 9.3, 10.1, 10.8];
export class Bow extends Act {
  // Until the last act has begun its clock must be finite too. The camera
  // can already see the wings while the last plank is still on stage.
  t1 = 0;
  zoom = 1.34;
  slim = 1.3;
  set() {
    const { thin, w, h } = this;
    this.head = this.board(this.cards[0], { deep: 0.1 });
    this.held = this.cards
      .slice(1)
      .map((el, i) => Object.assign(this.board(el, { deep: 0.07, frame: false }), { i }));
    const front = this.held;
    this.keep.value = 0.62;
    // the lamp bar
    const y = (this.bar = this.cy + h / 2 - (thin ? 0.55 : 0.5)),
      n = 5;
    this.lamps = Array.from({ length: n }, (_, i) => {
      const g = new T.Group();
      g.position.set((i - (n - 1) / 2) * w * 0.2, y - 0.3, 0.6);
      const s = this.add(lampShade(), undefined, g);
      s.castShadow = false;
      const b = new T.Mesh(bulb(), this.mats.glow),
        c = new T.Mesh(
          b.geometry.clone(),
          (this.dead ||= new T.MeshStandardMaterial({ color: '#6d655a', roughness: 0.3 })),
        );
      g.add(b, c);
      g.rotation.set(0.75, 0, 0);
      this.g.add(g);
      return { g, b, c };
    });
    this.pipe = this.add([iron(at(can(0.05, 0.05, w * 1.3, 12), 0, y, 0.5, 0, 0, Math.PI / 2))]);
    // the ghost light
    const G = (this.ghost = new T.Group());
    this.g.add(G);
    this.add(
      [
        iron(at(can(0.022, 0.026, 1.35, 10), 0, 0.72, 0)),
        iron(at(can(0.24, 0.26, 0.05, 24), 0, 0.03, 0)),
        ...[0, 1, 2, 3, 4, 5].map((i) =>
          iron(at(new T.TorusGeometry(0.13, 0.007, 5, 22), 0, 1.52, 0, 0, (i * Math.PI) / 6, 0)),
        ),
        iron(at(can(0.045, 0.035, 0.1, 12), 0, 1.4, 0)),
      ],
      undefined,
      G,
    );
    this.gb = new T.Mesh(at(ball(0.075, 18, 14), 0, 1.52, 0), this.mats.glow);
    G.add(this.gb);
    this.gl = this.gl0 || (this.gl0 = new T.PointLight('#ffc98a', 0, 26, 1.5));
    this.gl.castShadow = false;
    this.gl.position.set(0, 1.55, 0.12);
    G.add(this.gl);
    this.gx = (thin ? w * 0.159 : w * 0.2685) * (1 - (2.4 * Math.tan((this.ctx.FOV * Math.PI) / 360)) / h);
    G.children[0].castShadow = false;
    G.position.set(this.gx, 0, 1.2);
    const bowing = (t) => {
        const s = t - this.t1;
        return s < 0 ? 0 : pulse(s, 1.5, 1.95, 2.9, 3.4) + pulse(s, 4.1, 4.5, 5.1, 5.6);
      },
      all = [];
    // the ones holding the links stand in front, chins on the boards. They only nod: their hands are full
    this.men = front.flatMap((b, i) =>
      (b.w > 2.1 ? [-1, 1] : [0]).map((s) => {
        const size = 1.02,
          y0 = Math.max(0, b.y + b.h / 2 - 0.84 * size),
          z = y0 > 0.1 ? -0.75 : -0.26;
        if (y0 > 0.1) this.add(crate(b.x + s * b.w * 0.28, 0, z, 0.62, y0, 0.5));
        const f = this.one(i * 3 + (s > 0 ? 1 : 0), {
          size,
          y: y0,
          z,
          job: (f, t) => {
            const X = b.g.position.x + s * b.w * 0.28,
              k = bowing(t);
            f.x = X;
            const run = this.go < 0.98 ? 2 : 0,
              y = b.g.position.y + b.h / 2;
            f.y = this.go < 0.98 ? 0 : y0;
            f.gl = [X + 0.17, y - 0.01, z > -0.5 ? -0.03 : z + 0.2];
            f.gr = [X - 0.17, y - 0.01, z > -0.5 ? -0.03 : z + 0.2];
            f.set({
              brow: 0.2,
              mouth: 0.9,
              hy: Math.min(0, y - 0.84 * size - y0) - 0.1 * k,
              lf: 0.1 + 0.2 * k,
              hz: -0.03,
            });
            if (run) f.walk(X, run);
            f.look = loop(t + i * 1.7 + s, 8) > 5 ? [b.x + s * 9, 1.4, 2] : this.ctx.S.eye;
          },
        });
        all.push(f);
        return f;
      }),
    );
    // the back row, on a bench, takes the bow properly. One of them is always late
    const bench = (this.bench = thin ? 2.35 : 0.82),
      bw = thin ? w * 0.94 : Math.min(w * 0.92, 13),
      n2 = thin ? 5 : 11;
    this.seat = this.add([
      beam([-bw / 2, bench - 0.05, -1.7], [bw / 2, bench - 0.05, -1.7], 0.7, 0.1, { over: [0, 1, 0] }),
      ...[-0.45, -0.15, 0.15, 0.45].map((k) =>
        beam([k * bw, 0, -1.7], [k * bw, bench - 0.1, -1.7], 0.5, 0.1, { over: [1, 0, 0] }),
      ),
    ]);
    this.row = Array.from({ length: n2 }, (_, i) =>
      this.one(i * 3 + 2, {
        z: -1.7,
        job: (f, t) => {
          const s = t - this.t1,
            late = i === Math.floor(n2 * 0.7) ? 0.75 : 0,
            k = bowing(t - late),
            x0 = ((i - (n2 - 1) / 2) * bw) / n2,
            side = i < n2 / 2 ? -1 : 1,
            away = OFFX(i, s),
            run = this.go < 0.98 || (away > 0 && away < 1);
          f.y = bench * (1 - smooth(0.0, 0.12, away));
          f.x = x0 + side * ((1 - this.go) * (w * 0.6 + 3) + away * (w * 0.62 + 3));
          f.z = -1.7 + 0.9 * smooth(0, 0.15, away);
          f.yaw = run ? ((away > 0 ? side : this.a > 0 ? side : -side) * BK) / 2 : 0;
          f.walk(f.x, run ? (away > 0 ? 1 : 2) : 0);
          if (run) {
            f.set({ lf: 0.12, ly: 0.5, ry: 0.5, lz: -0.18 * f.step, rz: 0.18 * f.step });
            return;
          }
          f.set({ lf: 1.25 * k, hz: -0.12 * k, hy: -0.03 * k, np: -0.35 * k, mouth: 0.9, lift: 0.2 });
          if (k > 0.15)
            f.set({
              lx: mix(0.2, 0.07, k),
              ly: mix(0.44, 0.3, k),
              lz: mix(0.05, 0.22, k),
              rx: -0.2 - 0.1 * k,
              ry: mix(0.44, 0.62, k),
              rz: mix(0.05, -0.12, k),
            });
          else {
            const wv = s > 5.7 && s < 7 && i % 3 === 0;
            if (wv) f.set({ rx: -0.28, ry: 1.0 + 0.08 * wave(t, 2.2, i), rz: 0.12 });
            else {
              f.set({ ly: 0.46, ry: 0.46 });
            }
            f.look = this.ctx.S.eye;
          }
        },
      }),
    );
    // the sweeper, and the last one out
    const sw = (this.sw = this.one(12, {
      z: -1.75,
      job: (f, t) => {
        const s = t - this.t1 - 7.4,
          q = wave(t, 0.6);
        f.x = mix(-w / 2 - 1.5, w / 2 + 2, clamp(s / 9.5));
        f.y = this.bench;
        f.yaw = 1.35;
        f.walk(f.x, s > 0 && s < 9.5 ? 0.8 : 0);
        f.set({
          lx: 0.06,
          ly: 0.62,
          lz: 0.2 + 0.05 * q,
          rx: -0.02,
          ry: 0.4,
          rz: 0.26 + 0.1 * q,
          lf: 0.18,
          tw: 0.1 * q,
          np: -0.3,
        });
      },
    }));
    this.prop('broom', sw, (m, f) => {
      const a = new T.Vector3(...this.local(f.L)),
        b = new T.Vector3(...this.local(f.R)),
        d = a.clone().sub(b).normalize();
      m.position.copy(b).addScaledVector(d, -0.3);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
    });
    this.last_ = this.one(11, {
      size: 1.08,
      z: 1.35,
      job: (f, t) => {
        const s = t - this.t1,
          inn = out((s - 6.4) / 1.6),
          away = ease((s - 13.4) / 2.6),
          gx = this.gx;
        f.x = gx + 0.43 + (1 - inn) * (w * 0.3 + 2) + away * (w * 0.3 + 3);
        const run = inn < 0.99 || away > 0.01;
        f.yaw = run ? ((away > 0.01 ? 1 : -1) * BK) / 2 : -0.5;
        f.walk(f.x, run && away < 0.99 ? 1 : 0);
        const yawn = pulse(s, 11.6, 12, 13, 13.3);
        if (!run) {
          const r = pulse(s, 8.2, 8.8, 11, 11.4);
          f.set({
            lx: mix(0.2, 0.24, r),
            ly: mix(0.45, 1.02, r),
            lz: mix(0.05, 0.22, r),
            np: -0.1,
            mouth: 0.4,
          });
          f.look = [gx, 1.5, 1.2];
          f.set({
            rx: mix(-0.2, -0.04, yawn),
            ry: mix(0.44, 0.9, yawn),
            rz: mix(0.05, 0.2, yawn),
            open: yawn,
            np: 0.3 * yawn,
          });
          if (yawn > 0.3) {
            f.lid = 0.9;
            f.look = null;
          }
        }
      },
    });
    this.a = -9;
    this.go = 0;
  }
  enter(t) {
    this.dark = 0;
    this.t1 = t;
  }
  tick(dt, t, S, a) {
    this.a = a;
    if (!this.here) this.t1 = t;
    const g = (this.go = ease((a + 0.85) / 0.6)),
      s = this.ctx.still ? 5.9 : this.here ? t - this.t1 : 0,
      H = this.h;
    this.head.g.position.y = this.head.y + (1 - ease((a + 0.8) / 0.55)) * H * 0.8;
    for (const b of this.held) {
      b.g.position.x = b.x + (b.x < 0 ? -1 : 1) * (1 - g) * (this.w * 0.6 + 3);
      b.g.position.y =
        b.y +
        (this.go < 0.98 ? 0.03 * Math.abs(Math.sin(t * 9 + b.i)) : 0) -
        0.15 * (pulse(s, 1.5, 1.95, 2.9, 3.4) + pulse(s, 4.1, 4.5, 5.1, 5.6));
      b.g.rotation.z = 0.012 * wave(t, 0.3, b.i);
    }
    let on = 0;
    this.lamps.forEach((l, i) => {
      const lit = s < OFF[i];
      l.b.visible = lit;
      l.c.visible = !lit;
      on += lit ? 0.2 : 0;
    });
    this.dark += ((1 - on) * 0.63 - this.dark) * Math.min(1, dt * 9 || 1);
    const gh = smooth(8.8, 9.2, s) * (0.9 + 0.1 * Math.sin(s < 9.6 ? s * 60 : 0));
    this.gb.visible = gh > 0.2;
    this.gl.intensity = 26 * gh;
    const y = this.bar + (1 - ease((a + 0.7) / 0.5)) * H * 0.7;
    this.pipe.position.y = y - this.bar;
    this.lamps.forEach((l) => (l.g.position.y = y - 0.3));
    this.seat.position.y = (1 - ease((a + 0.9) / 0.3)) * -2.4;
    this.seat.visible = a > -0.9;
  }
  dark = 0;
  rig(R) {
    const H = this.head,
      y = H.g.position.y + H.h / 2;
    for (const q of [-1, 1])
      R.put(
        [
          [H.x + q * H.w * 0.4, y, -0.05],
          [H.x + q * H.w * 0.4, y + this.h * 1.5, -0.05],
        ],
        0,
      );
    for (const q of [-1, 1])
      R.put(
        [
          [q * this.w * 0.45, this.pipe.position.y + this.bar, 0.5],
          [q * this.w * 0.45, this.pipe.position.y + this.bar + 9, 0.5],
        ],
        0,
      );
  }
}
const OFFX = (i, s) => ease((s - 6.4 - ((i * 7) % 5) * 0.55) / 2.6);
