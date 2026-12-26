/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A child on a bicycle, who does not look down.
import { ring, can, V, T, paint, pipe, at, ball, join, painted, TAU } from '../floor/things.js';
import { scene, time, flour, air } from '../stage.js';
import { c3, here, limbs, DARK } from './limbs.js';
import { live } from '../live.js';
import { quiet } from '../page.js';
import { Path, bend } from '../kit/geo.js';
import { sound } from '../voice.js';
import { scare } from './sparrows.js';

const k = V();
const bike = (() => {
    const g = new T.Group(),
      RED = '#d3202a',
      tyre = '#141414',
      P = [];
    const pi = (l, r, c, ro = 0.3, me = 0) =>
      P.push(
        paint(
          pipe(
            l.map((q) => V(...q)),
            r,
            8,
            l.length * 4,
          ),
          c,
          ro,
          me,
        ),
      );
    pi(
      [
        [0, 0.3, -0.2],
        [0, 0.46, -0.12],
      ],
      0.011,
      RED,
    );
    pi(
      [
        [0, 0.3, -0.2],
        [0, 0.24, 0],
      ],
      0.01,
      RED,
    );
    pi(
      [
        [0, 0.24, 0],
        [0, 0.46, -0.12],
      ],
      0.011,
      RED,
    );
    pi(
      [
        [0, 0.24, 0],
        [0, 0.45, 0.25],
      ],
      0.013,
      RED,
    );
    pi(
      [
        [0, 0.45, -0.1],
        [0, 0.47, 0.25],
      ],
      0.011,
      RED,
    );
    pi(
      [
        [0, 0.4, 0.26],
        [0, 0.56, 0.23],
      ],
      0.012,
      '#c9ccd0',
      0.2,
      1,
    );
    pi(
      [
        [-0.17, 0.6, 0.14],
        [-0.12, 0.62, 0.2],
        [0, 0.57, 0.225],
        [0.12, 0.62, 0.2],
        [0.17, 0.6, 0.14],
      ],
      0.008,
      '#d8dade',
      0.15,
      1,
    );
    for (const s of [-1, 1]) {
      pi(
        [
          [s * 0.17, 0.6, 0.15],
          [s * 0.175, 0.597, 0.09],
        ],
        0.013,
        '#1a1a1a',
        0.8,
      );
      pi(
        [
          [s * 0.032, 0.19, 0.34],
          [s * 0.032, 0.3, 0.3],
          [0, 0.4, 0.26],
        ],
        0.008,
        RED,
      );
      pi(
        [
          [s * 0.035, 0.19, -0.32],
          [0, 0.3, -0.2],
        ],
        0.007,
        RED,
      );
      pi(
        [
          [s * 0.035, 0.19, -0.32],
          [s * 0.02, 0.24, 0],
        ],
        0.007,
        RED,
      );
    }
    P.push(paint(at(ball(1, 16, 10), 0, 0.5, -0.13, 0, 0, 0, [0.055, 0.022, 0.1]), '#22180f', 0.5));
    P.push(paint(at(ball(0.022, 14, 8), 0.06, 0.635, 0.185), '#e8eaee', 0.1, 1));
    const frame = new T.Mesh(join(P), painted({}));
    frame.castShadow = true;
    g.add(frame);
    const wheel = () => {
      const Q = [
        paint(at(ring(0.178, 0.016, 44, 10), 0, 0, 0, 0, Math.PI / 2), tyre, 0.85),
        paint(at(ring(0.16, 0.006, 44, 6), 0, 0, 0, 0, Math.PI / 2), '#d5d8dc', 0.2, 1),
        paint(at(can(0.012, 0.012, 0.07, 10), 0, 0, 0, 0, 0, Math.PI / 2), '#d5d8dc', 0.2, 1),
      ];
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * TAU;
        Q.push(
          paint(
            pipe(
              [V(((i % 2) - 0.5) * 0.03, 0, 0), V(0, Math.cos(t) * 0.16, Math.sin(t) * 0.16)],
              0.0013,
              4,
              1,
            ),
            '#e6e8ea',
            0.2,
            1,
          ),
        );
      }
      const m = new T.Mesh(join(Q), painted({}));
      m.castShadow = true;
      return m;
    };
    g.front = wheel();
    g.back = wheel();
    g.front.position.set(0, 0.19, 0.34);
    g.back.position.set(0, 0.19, -0.32);
    g.add(g.front, g.back);
    g.visible = false;
    scene.add(g);
    return g;
  })(),
  ride = { t: 9, on: false, s: 0 },
  SKIN = c3('#7a4a2c'),
  SHIRT = c3('#f2b705'),
  SHORTS = c3('#27406e'),
  HAIR = c3('#0d0907'),
  BOW = c3('#e0245e');
export function rider(dt) {
  const s = live.supper;
  if (!s) return;
  const h = s.rx;
  if (!ride.on) {
    if (here() && live.u > 5.9 && !quiet) ride.t -= dt;
    if (ride.t > 0) return;
    ride.on = true;
    ride.s = 0;
    ride.carry = 0;
    ride.path = new Path([
      V(h + 1.6, 0, s.z - s.rz * 0.7),
      V(h * 0.4, 0, s.z - s.rz * 0.57),
      V(-h * 0.3, 0, s.z - s.rz * 0.62),
      V(-h - 1.7, 0, s.z - s.rz * 0.72),
    ]);
    sound.play('bell');
  }
  const v = 1.35,
    P0 = ride.path;
  ride.s += v * dt;
  const L = P0.len;
  if (ride.s > L) {
    ride.on = false;
    ride.t = 45;
    bike.visible = false;
    return;
  }
  const mid = P0.p(ride.s, V()),
    d = P0.d(ride.s, V()),
    y = Math.atan2(d.x, d.z);
  bike.visible = true;
  bike.position.copy(mid);
  bike.rotation.set(0, y, Math.sin(ride.s * 5) * 0.05);
  bike.front.rotation.x = bike.back.rotation.x = ride.s / 0.19;
  const Q = (r, u, f) => bike.localToWorld(V(r, u, f));
  bike.updateMatrixWorld();
  const ph = (ride.s / 0.19) * 0.75,
    hip = Q(0, 0.56, -0.12),
    ch = Q(0, 0.8, -0.02),
    nk = Q(0, 0.88, 0.01),
    hd = Q(0, 0.985, 0.03);
  limbs.add(hip, ch, 0.085, 0.088, SHIRT);
  limbs.add(Q(-0.07, 0.82, -0.01), Q(0.07, 0.82, -0.01), 0.05, 0.05, SHIRT);
  limbs.add(nk, hd, 0.035, 0.04, SKIN);
  limbs.add(hd, Q(0, 1.0, 0.04), 0.083, 0.08, SKIN);
  limbs.add(Q(0, 1.02, -0.005), Q(0, 1.045, 0.01), 0.088, 0.082, HAIR);
  limbs.add(Q(0, 0.99, -0.03), Q(0, 1.02, -0.02), 0.082, 0.086, HAIR);
  for (const r of [-1, 1]) {
    const f = ph + (r > 0 ? Math.PI : 0),
      ft = Q(r * 0.075, 0.2 + Math.cos(f) * 0.075, 0.02 + Math.sin(f) * 0.075),
      hp = Q(r * 0.05, 0.54, -0.1),
      fw = V(Math.sin(y), 0.4, Math.cos(y));
    bend(hp, ft, 0.22, 0.22, fw, k);
    limbs.add(hp, k, 0.052, 0.04, SHORTS);
    limbs.add(k, ft, 0.033, 0.024, SKIN);
    limbs.add(ft, Q(r * 0.078, 0.185 + Math.cos(f) * 0.075, 0.09 + Math.sin(f) * 0.075), 0.024, 0.02, DARK);
    const sh = Q(r * 0.1, 0.82, 0.0),
      hn = Q(r * 0.165, 0.615, 0.13);
    bend(sh, hn, 0.16, 0.16, V(r * 0.6, -0.6, 0), k);
    limbs.add(sh, k, 0.034, 0.026, SHIRT);
    limbs.add(k, hn, 0.022, 0.018, SKIN);
    const pl = Math.sin(time.value * 7 + r) * 0.02,
      p1 = Q(r * 0.075, 0.97, -0.05),
      p2 = Q(r * 0.1 + pl, 0.87, -0.13),
      p3 = Q(r * 0.1 + pl * 2, 0.79, -0.19);
    limbs.add(p1, p2, 0.024, 0.018, HAIR);
    limbs.add(p2, p3, 0.018, 0.012, HAIR);
    limbs.add(p2, p2, 0.026, 0.026, BOW);
  }
  // the tyres lift the flour and print it further on
  for (const [f, off] of [
    [0.34, 0],
    [-0.32, 0.006],
  ]) {
    const c = Q(off, 0, f),
      on = Math.abs(c.x) < s.rx && Math.abs(c.z) < s.rz;
    flour.to(true);
    const n = 90;
    for (let i = 0; i < n; i++) {
      const q = (Math.random() - 0.5) * v * dt * 1.4,
        r = (Math.random() - 0.5) * 0.024;
      flour.add(c.x + d.x * q - d.z * r, c.z + d.z * q + d.x * r, 4.6, 0.34, 1, 1, 1);
    }
    flour.send();
    ride.carry = on ? 1 : ride.carry * Math.exp(-dt * 1.1);
    if (ride.carry > 0.05) {
      flour.to();
      for (let i = 0; i < 60; i++) {
        const q = (Math.random() - 0.5) * v * dt * 1.3,
          lane = ((Math.random() * 3) | 0) - 1,
          u = ride.s + f + q;
        if (Math.sin(u * 420 + lane * 2) < -0.1) continue;
        flour.add(
          c.x + d.x * q - d.z * lane * 0.007,
          c.z + d.z * q + d.x * lane * 0.007,
          3,
          0.5 * ride.carry,
          1,
          0.95,
          0.88,
        );
      }
      flour.send();
    }
  }
  if (ride.carry === 1 && Math.random() < 0.6)
    for (let i = 0; i < 5; i++)
      air.add(
        time.value,
        0.3,
        mid.x + (Math.random() - 0.5) * 0.05,
        0.01,
        mid.z,
        -d.x * 0.3 + (Math.random() - 0.5) * 0.3,
        0.3 + Math.random() * 0.5,
        -d.z * 0.3 + (Math.random() - 0.5) * 0.3,
        1,
        0.95,
        0.9,
      );
  scare(mid.x, mid.z, 0.6);
}
