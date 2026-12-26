/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the tube comes off, and out they come. Everything here is worked out from one clock, so it also runs backwards.
import { TAU, clamp, mix, rng, smooth } from './tube.js';
import { rgb } from './things.js';
import { POSE, WALK, SKIN, HAIR } from './folk.js';
const COATS = [
  '#d9482b',
  '#2f6f8f',
  '#f2b82a',
  '#4a7a4a',
  '#7a3f5a',
  '#2a3a4a',
  '#e8734a',
  '#3f9a8a',
  '#c98a2e',
  '#5a6a9a',
];
export class Out {
  constructor(W) {
    this.W = W;
    this.buf = new Float32Array(420 * 24);
    this.clock = 0;
    this.spots = [];
    const r = rng(41);
    this.who = Array.from({ length: 170 }, (_, i) => {
      const tan = SKIN[Math.floor(r() * 7)];
      return {
        i,
        r: r(),
        q: r() * 6.28,
        go: 1.1 + i * 0.085 + r() * 0.06,
        coat: rgb(COATS[Math.floor(r() * 10)]),
        legs: rgb(['#3a2f2a', '#5a4a3a', '#2f3440', '#6a5a48'][Math.floor(r() * 4)]),
        tan,
        hair: tan < 0.5 ? HAIR[Math.floor(r() * 3)] : HAIR[Math.floor(r() * 6)],
        h: r() < 0.15 ? 0.7 : 0.9 + r() * 0.2,
        skirt: r() < 0.4 ? 1 : 0,
        by: r(),
        fly: r(),
        lane: r(),
      };
    });
  }
  // the tops of the words, as ledges to sit on: [left, right, top] in units of the glass, and how tall a person should be there
  places(list, size) {
    this.size = size;
    this.spots = [];
    const r = rng(9),
      all = list.reduce((a, l) => a + l[1] - l[0], 0);
    if (!all) return;
    const n = Math.min(this.who.length, Math.floor(all / (size * 0.62)));
    this.n = n;
    const slots = [];
    list.forEach(([a, b, y], li) => {
      const m = Math.max(1, Math.round((n * (b - a)) / all));
      for (let i = 0; i < m; i++) slots.push([mix(a, b, (i + 0.5 + (r() - 0.5) * 0.5) / m), y, li]);
    });
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    this.slots = slots;
  }
  step(dt, open) {
    this.clock = clamp(this.clock + dt * (open ? 1 : -Math.max(5, this.clock * 3)), 0, 60);
  }
  // the cork
  paint(y, t, end, push = 0, c = this.clock) {
    const u = Math.max(0, c - 0.35),
      sh =
        c > 0 && c < 0.35
          ? Math.sin(c * 90) * 0.05
          : push * 0.07 * Math.max(0, Math.sin(t * 5.3)) ** 6 * (1 + 0.3 * Math.sin(t * 60)),
      land = this.floor ?? end[1] - 9;
    let x = end[0] - 0.52 - sh,
      yy = end[1],
      a = 1.57;
    if (u > 0) {
      const T = u * 1.25;
      x = end[0] - 0.52 - T * 3.6;
      yy = end[1] + 5.2 * T - 5.4 * T * T;
      a = 1.57 + T * 7;
      if (yy < land + 0.34) {
        yy = land + 0.34;
        const T1 = (5.2 + Math.sqrt(27 + 21.6 * (end[1] - land - 0.34))) / 10.8,
          roll = Math.min(1.6, T - T1);
        x = end[0] - 0.52 - T1 * 3.6 - (roll - (roll * roll) / 3.2) * 1.6;
        a = 1.57 + T1 * 7 + roll * 2 - roll * roll * 0.6;
      }
    }
    const ca = Math.cos(a - 1.57),
      sa = Math.sin(a - 1.57);
    y.p(1, x + 0.5 * ca, yy + 0.5 * sa, 0, 1.6, 1.0, 1.6, '#d2a56e', { t: 11, rz: a }).p(
      6,
      x - 0.48 * ca,
      yy - 0.48 * sa,
      0,
      1.6,
      -0.22,
      1.6,
      '#c4925a',
      { t: 11, rz: a },
    );
    this.cork = [x, yy];
    if (u > 0 && u < 0.9)
      for (let i = 0; i < 12; i++) {
        const g = 1 - u / 0.9,
          b = (i / 12) * TAU;
        y.ball(
          end[0] - 0.4 - u * 2.2 * (1 + 0.5 * Math.cos(b)),
          end[1] - 0.1 + Math.sin(b) * u * 1.6,
          0.2,
          0.34 * g,
          '#fff3d6',
          { em: 0.4 },
        );
      }
  }
  write(o, x, y, z, ry, J, m, size, yaw = 0, nod = 0) {
    const B = this.buf;
    B[o] = x;
    B[o + 1] = y + J[8] * size;
    B[o + 2] = z;
    B[o + 3] = ry;
    B[o + 4] = J[0];
    B[o + 5] = yaw;
    B[o + 6] = J[1] + nod;
    B[o + 7] = J[2];
    B[o + 8] = J[3];
    B[o + 9] = J[4];
    B[o + 10] = J[5];
    B[o + 11] = J[6];
    B[o + 12] = m.coat[0];
    B[o + 13] = m.coat[1];
    B[o + 14] = m.coat[2];
    B[o + 15] = 0.85;
    B[o + 16] = m.legs[0];
    B[o + 17] = m.legs[1];
    B[o + 18] = m.legs[2];
    B[o + 19] = m.tan;
    B[o + 20] = size;
    B[o + 21] = m.hair;
    B[o + 22] = m.skirt;
    B[o + 23] = J[7];
  }
  crowd(y, t, end, hand) {
    // through the door, down on whatever they have, and along to a place on the words
    const c = this.clock;
    let n = 0;
    if (!this.slots || c < 0.8) return 0;
    const z = 1.6,
      N = Math.min(this.who.length, this.slots.length);
    for (let i = 0; i < N; i++) {
      const m = this.who[i],
        u = c - m.go;
      if (u < 0) continue;
      const [tx, ty] = this.slots[i],
        S = this.size * m.h,
        s0 = Math.min(S, 0.55),
        jx = end[0] - 0.5 - m.lane * 1.4,
        T1 = 0.5,
        drop = end[1] - 0.6 - ty,
        slow = m.fly < 0.34 ? 2 : m.fly < 0.62 ? 1 : 0,
        sink = Math.max(0.9, drop / (slow === 2 ? 3.0 : slow === 1 ? 4.4 : 7.5)),
        T2 = T1 + sink,
        glide = slow === 2 ? 0.92 : slow === 1 ? 0.55 : 0.12,
        gx = mix(jx, tx, glide),
        left = Math.abs(tx - gx),
        T3 = T2 + left / (S * 2.1);
      let x,
        yy,
        ry,
        J,
        sz = S,
        yaw = 0,
        nod = 0;
      if (u < T1) {
        const k = u / T1;
        x = mix(end[0] + 0.3, jx, k);
        yy = end[1] - 0.62 + Math.sin(k * Math.PI) * 0.5 - k * 0.1;
        ry = -1.4;
        J = POSE.cheer(t, m.q);
        sz = s0;
      } else if (u < T2) {
        const k = (u - T1) / sink,
          e = k * k * (3 - 2 * k);
        x = mix(jx, gx, e) + (slow ? 0.25 * Math.sin(t * 1.4 + m.q) * Math.sin(k * Math.PI) : 0);
        yy = slow ? mix(end[1] - 0.7, ty, k) : mix(end[1] - 0.7, ty, k * k);
        ry = tx < jx ? -0.9 : 0.9;
        sz = mix(s0, S, Math.min(1, k * 1.6));
        J = slow ? POSE.look(t, m.q) : POSE.float(t, m.q);
        if (slow) {
          J[3] = J[4] = -2.95;
          const w = 0.9 * sz,
            h = yy + sz * 1.42,
            fold = Math.sin(Math.min(1, k * 5) * 1.57) * (1 - smooth(0.95, 1, k));
          if (slow === 2)
            y.p(3, x, h, z, w * fold, w * 0.55 * fold, w * fold, m.coat, { t: 8, seed: m.r }).p(
              0,
              x,
              yy + sz * 0.95,
              z,
              0.02 * sz,
              0.6 * sz * fold,
              0.02 * sz,
              '#6a6a6a',
            );
          else
            y.p(3, x, h, z, w * 0.5 * fold, w * 0.62 * fold, w * 0.5 * fold, m.coat, { gl: 0.4 }).p(
              0,
              x,
              yy + sz * 0.95,
              z,
              0.02 * sz,
              0.55 * sz * fold,
              0.02 * sz,
              '#8a8a8a',
            );
        }
      } else if (u < T3) {
        const k = (u - T2) / (T3 - T2);
        x = mix(gx, tx, k);
        yy = ty;
        ry = tx < gx ? -1.57 : 1.57;
        J = WALK(t * 8 + m.q, 0);
      } else {
        x = tx;
        yy = ty;
        const a = u - T3,
          w = m.by;
        ry = 0.35 * Math.sin(t * 0.4 + m.q);
        if (a < 1.6) {
          J = POSE[m.r < 0.5 ? 'look' : 'point'](t, m.q);
          ry = Math.sin(a * 3 + m.q) * 1.1;
        } else
          J = POSE[
            w < 0.42
              ? 'sit'
              : w < 0.52
                ? 'talk'
                : w < 0.6
                  ? 'wave'
                  : w < 0.66
                    ? 'dance'
                    : w < 0.72
                      ? 'photo'
                      : w < 0.78
                        ? 'read'
                        : w < 0.84
                          ? 'cheer'
                          : w < 0.9
                            ? 'sleep'
                            : 'stand'
          ](t, m.q);
        if (hand[2] > 0.3) {
          const e = Math.atan2(hand[0] - x, 5) - ry;
          yaw = clamp(e, -1.1, 1.1);
          nod = -clamp((hand[1] - yy) * 0.08, -0.4, 0.5);
        }
        if (w < 0.42 && a >= 1.6) {
          J[5] = -1.35 + 0.22 * Math.sin(t * 2.4 + m.q);
          J[6] = -1.35 - 0.22 * Math.sin(t * 2.4 + m.q);
          J[8] = -0.34;
        }
      }
      this.write(n * 24, x, yy, z, ry, J, m, sz, yaw, nod);
      n++;
    }
    return n;
  }
}
