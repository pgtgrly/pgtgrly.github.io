/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes up at each of the other stops, and in what order.
import { clamp, mix, TAU } from './kit/shape.js';
import { PLACE } from './city.js';
import { SALT } from './stars.js';

export const programme = {
  // one: the name, and behind it the whole sky in colour
  c0() {
    this.lances();
    const h = this.half,
      t = this.top;
    if (this.band) {
      this.every(0.1, 5, (n) =>
        this.fire(n % 2 ? 'willow' : 'peony', (n % 2 ? 1 : -1) * h * (0.4 + 0.4 * this.r()), t * 0.74, {
          size: 0.55,
          gain: 0.7,
          c0: SALT.gold,
        }),
      );
      return;
    }
    const room = Math.max(30, t - this.roof),
      k = clamp((room * (this.tall ? 0.5 : 0.62)) / 46, 0.22, this.tall ? 0.52 : 1.35),
      w = this.tall ? 0.86 : 1,
      y = (v) => this.roof + room * mix(0.5, 0.86, clamp((v - 0.7) / 0.18)),
      sky = [
        () => {
          this.fire('chrysanthemum', 0, y(0.8), { size: k * 1.25, c0: SALT.gold, c1: SALT.red });
          this.later(0.6, () => {
            this.fire('peony', -0.6 * h * w, y(0.72), {
              size: k * 1.1,
              c0: SALT.blue,
              c1: SALT.ice,
              heart: SALT.white,
              z: 40,
            });
            this.fire('peony', 0.6 * h * w, y(0.72), {
              size: k * 1.1,
              c0: SALT.red,
              c1: SALT.pink,
              heart: SALT.gold,
              z: 40,
            });
          });
        },
        () => {
          this.fire('willow', -0.32 * h * w, y(0.86), { size: k * 1.15 });
          this.later(0.65, () =>
            this.fire('peony', 0.36 * h * w, y(0.78), {
              size: k * 1.2,
              c0: SALT.red,
              c1: SALT.gold,
              heart: SALT.white,
            }),
          );
        },
        () => {
          this.fire('peony', -0.72 * h * w, y(0.8), { size: k, c0: SALT.green, c1: SALT.white });
          this.later(0.6, () => this.fire('brocade', 0.1 * h * w, y(0.84), { size: k * 1.25 }));
          this.later(1.2, () =>
            this.fire('peony', 0.74 * h * w, y(0.76), {
              size: k,
              c0: SALT.blue,
              c1: SALT.violet,
              heart: SALT.gold,
            }),
          );
        },
        () => {
          this.fire('palm', -0.4 * h * w, y(0.8), { size: k * 1.1 });
          this.later(0.6, () =>
            this.fire('ring', 0.4 * h * w, y(0.82), { size: k * 0.9, c0: SALT.pink, c1: SALT.white }),
          );
          this.later(0.62, () =>
            this.fire('peony', 0.4 * h * w, y(0.82), { size: k * 0.55, c0: SALT.ice, rise: 1.1 }),
          );
        },
      ];
    this.every(0, 2.7, (n) => {
      if (!(this.busy > this.now)) sky[n % sky.length]();
    });
    this.every(0.1, 9.5, () => {
      for (const s of [-1, 1])
        for (const q of this.tall ? [0.95] : [0.86, 1.04]) {
          const p = this.P(s * q * h, 5, -150);
          this.gerb(...p, { dir: [-s * 0.16, 1, 0], secs: 7.5, speed: 60, gain: 0.8 });
          this.lamp({
            p: [p[0], 26, p[2]],
            c0: [1, 0.62, 0.28],
            c1: [1, 0.62, 0.28],
            I: 2.4,
            life: 9,
            rise: 0.6,
            R: 20,
          });
        }
    });
    this.every(80, 96, () => {
      this.out();
      this.later(3.4, () => this.lances());
    });
  },
  // three: up among the bursts, with stars going by on both sides
  c2() {
    this.every(0.05, 6.2, (n) => {
      if (!(this.busy > this.now)) this.talk(n % Math.max(1, this.talks?.length || 3));
    });
    this.every(0.0, 1.7, (n) => {
      const s = n % 2 ? 1 : -1,
        z = -this.stage.d * (0.62 - 0.2 * this.r());
      this.fire(
        ['willow', 'peony', 'brocade', 'chrysanthemum'][n % 4],
        s * this.half * (this.tall ? 0.62 : 0.5) * (0.9 + 0.25 * this.r()),
        this.top * (0.42 + 0.3 * this.r()),
        {
          z,
          size: this.tall ? 0.55 : 0.8,
          gain: 0.85,
          c0: [SALT.blue, SALT.pink, SALT.green, SALT.violet][(n >> 1) % 4],
          c1: [SALT.ice, SALT.gold, SALT.white, SALT.ice][(n >> 1) % 4],
        },
      );
    });
  },
  // a talk: its own word, or one of two patterns
  talk(k) {
    const i = k % 3;
    this.busy = this.now + 3;
    const t = this.top,
      h = this.half;
    if (i === 0) {
      this.fire('brocade', 0, t * 0.6, { size: this.tall ? 0.8 : 1.1, gain: 0.8 });
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6 + 0.5,
          R = Math.min(h * 0.72, t * 0.34);
        this.later(0.5 + k * 0.17, () =>
          this.fire('ring', Math.cos(a) * R * (this.tall ? 0.8 : 1.3), t * 0.62 + Math.sin(a) * R * 0.8, {
            size: 0.38,
            c0: [SALT.ice, SALT.green, SALT.violet][k % 3],
            rise: 0.8,
          }),
        );
      }
    }
    if (i === 1) {
      this.write(this.talks?.[k] || 'TALK', {
        y: 0.62,
        max: 0.36,
        w: this.tall ? 0.84 : 0.5,
        step: 0.22,
        c0: SALT.ice,
        c1: SALT.white,
        implode: 3.4,
        dark: 0,
        drag: 3.2,
        life: 4.2,
      });
      if (!this.tall)
        for (const k of [-1, 1])
          this.later(0.4, () => this.fire('willow', k * h * 0.72, t * 0.74, { size: 0.7, gain: 0.7 }));
    }
    if (i === 2) {
      const v = [0.3, 0.42, 0.36, 0.55, 0.5, 0.68, 0.62, 0.8, 0.9];
      v.forEach((y, k) =>
        this.later(k * 0.12, () => {
          const x = (k - 4) * h * 0.185,
            at = this.P(x, y * t),
            foot = this.P(x, -0.1 * t);
          this.climb(at, 0.7, { from: foot, tail: 1.6 });
          this.gerb(...foot, {
            spread: 0.02,
            dir: this.stage.u,
            speed: y * t * 2.2,
            life: 1.25,
            secs: 1.6,
            n: 900,
            gain: 0.8,
            stuff: 0,
            c0: SALT.red,
            c1: SALT.red,
          });
          this.later(0.7, () =>
            this.fire('peony', x, y * t, { rise: 0, size: 0.3, c0: SALT.red, c1: SALT.pink, gain: 1.1 }),
          );
        }),
      );
    }
  },
  // four: from above, where every shell opens like a flower
  c3() {
    this.every(0.05, 6.4, (n) => {
      if (!(this.busy > this.now)) this.title(n % Math.max(1, this.titles.length));
    });
    this.every(0.0, 2.3, (n) => {
      const e = n % 2 ? 1 : -1,
        F = [
          ['peony', SALT.pink, SALT.white],
          ['chrysanthemum', SALT.gold, SALT.blue],
          ['peony', SALT.violet, SALT.ice],
          ['brocade'],
          ['peony', SALT.red, SALT.gold],
          ['palm'],
          ['crossette', SALT.ice, SALT.white],
        ][n % 7];
      this.fire(
        F[0],
        e * this.half * (this.tall ? 0.5 : 0.84),
        this.top * (this.tall ? [0.93, 0.2][(n >> 1) % 2] : [0.8, 0.34, 0.58][n % 3]),
        {
          z: 30 + 60 * this.r(),
          size: this.tall ? 0.62 : 0.95,
          gain: 0.8,
          c0: F[1],
          c1: F[2],
          heart: F[0] === 'peony' ? SALT.gold : null,
        },
      );
    });
  },
  title(i) {
    this.busy = this.now + 4;
    const s = this.titles[i] || 'WRITING',
      c = [
        [SALT.ice, SALT.white],
        [SALT.pink, SALT.white],
        [SALT.green, SALT.ice],
        [SALT.orange, SALT.gold],
        [SALT.green, SALT.gold],
      ][i % 5];
    this.write(s, {
      c0: c[0],
      c1: c[1],
      step: 0.1,
      life: 4.6,
      y: 0.58,
      max: 0.3,
      w: this.tall ? 0.78 : 0.7,
      z: -20,
      gain: 1.35,
    });
  },
  // five: beside the tubes. What you fire leaves from right in front of you
  c4() {
    const B = PLACE.barge;
    for (const [x, z, I] of [
      [-31, 4.5, 0.9],
      [-14, -5, 1.1],
      [12, 5, 1.2],
    ])
      this.lamp({
        p: [B[0] + x, 6.5, B[1] + z],
        c0: [1, 0.6, 0.3],
        c1: [1, 0.6, 0.3],
        I,
        life: 1e4,
        rise: 0.5,
        R: 7,
        tag: 'deck',
      });
    this.write('HELLO', {
      c0: SALT.ice,
      c1: SALT.white,
      step: 0.09,
      life: 4.4,
      y: this.tall ? 0.54 : 0.6,
      max: 0.3,
      w: 0.72,
    });
    this.later(0.5, () => {
      const X = this.half * (this.tall ? 0.56 : 0.78),
        Y = this.top * 0.84,
        size = this.tall ? 0.46 : 0.68;
      this.fire('peony', -X, Y, { size, c0: SALT.red, c1: SALT.gold, heart: SALT.white });
      this.later(0.6, () =>
        this.fire('peony', X, Y, { size, c0: SALT.blue, c1: SALT.ice, heart: SALT.gold }),
      );
    });
    this.every(5.0, 2.9, (n) => {
      if (!(this.busy > this.now)) this.any(n, n % 2 ? 0.85 : 1);
    });
  },
  any(n, k = 1) {
    const type =
      this.kind || ['peony', 'willow', 'crossette', 'ring', 'palm', 'strobe', 'chrysanthemum'][n % 7];
    this.fire(type, (this.r() * 1.5 - 0.75) * this.half, this.top * (0.58 + 0.28 * this.r()), {
      size: k * (this.tall ? 0.8 : 1),
      crackle: this.kind === 'crackle' || n % 5 === 4,
    });
  },
  // six: one enormous willow over the river, seen from among the people who watch it. It comes down until it goes out just above their heads
  c5() {
    const L = (d, f) => this.later(d, f),
      W = this.stage.willow || [-57, 176, 168],
      k = this.tall ? 0.8 : 1;
    this.falls(7, 0.34, 6000);
    this.every(0.05, 12, (n) => {
      this.fire('giant', 0, 0, {
        at: [W[0] + (n % 2 ? 14 : 0), W[1], W[2]],
        rise: 0.8,
        gain: this.tall ? 0.54 : 0.84,
        I: this.tall ? 12 : 7.7,
        R: 120,
        shine: [W[0], W[1] - 12, W[2] - 40],
      });
      // its light comes down with it and moves across the crowd
      for (const [d, x, v, I] of [
        [1.6, -40, 9, 2.6],
        [3.0, 46, -10, 2.6],
        [4.6, -20, 8, 3.0],
        [6.2, 30, -9, 2.6],
      ])
        L(d, () =>
          this.lamp({
            p: [W[0] + x, 62, W[2] - 112],
            v: [v, 0, -1],
            fall: 7,
            c0: [1, 0.66, 0.3],
            c1: [1, 0.5, 0.17],
            I,
            life: 5,
            rise: 1.1,
            R: 34,
          }),
        );
      for (const [d, x, y, kind, o] of [
        [3.6, -0.8, 0.56, 'brocade', { size: 0.8 }],
        [5.2, 0.8, 0.6, 'brocade', { size: 0.8 }],
        [7.4, -0.52, 0.62, 'willow', { size: 0.9 }],
      ])
        L(d, () => {
          if (!(this.busy > this.now))
            this.fire(kind, x * this.half * (this.tall ? 0.9 : 1), y * this.top, {
              ...o,
              z: 40,
              size: o.size * k,
            });
        });
      // the last shell, and every arm goes up
      L(8.0, () => {
        this.fire('chrysanthemum', 0, this.top * 0.6, {
          rise: 0.9,
          size: 2.1 * k,
          c0: SALT.gold,
          c1: SALT.white,
          I: 9,
          R: 90,
        });
        this.later(1.0, () => {
          this.cheered = this.now;
        });
      });
    });
  },
};
