/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A palm squirrel: three pale stripes, a tail like a bottle brush.
import { V, TAU } from '../floor/things.js';
import { c3, here, size, nibble, luck, limbs, DARK, GRAIN } from './limbs.js';
import { live } from '../live.js';
import { hand } from '../stops/hand.js';
import { quiet } from '../page.js';
import { time } from '../stage.js';

export const sq = { s: 'gone', t: 3, p: V(), d: 0, ph: 0, go: 0 },
  FUR = c3('#a07a50'),
  PALE = c3('#fff0cf'),
  BELLY = c3('#d8c3a0'),
  TAIL = c3('#b89870');
export function squirrel(dt) {
  const s = live.supper;
  if (!s) return;
  const there = here(),
    h = s.rx + 0.3,
    q = sq.p,
    m = hand,
    G = size(),
    S0 = s.seat;
  if (sq.s === 'gone') {
    if (quiet && there) {
      sq.s = 'sit';
      q.set(S0[0], 0, S0[1]);
      sq.d = S0[2];
      for (let i = 0; i < 4; i++)
        nibble(
          q.x + Math.sin(sq.d) * 0.15 + (luck() - 0.5) * 0.06,
          q.z + Math.cos(sq.d) * 0.15 + (luck() - 0.5) * 0.06,
          40,
          7,
          0.02,
        );
    } else {
      if (there) sq.t -= dt;
      if (sq.t > 0) return;
      sq.s = 'run';
      sq.home = false;
      q.set(h + 0.6, 0, s.rz * 0.9);
      sq.to = S0;
    }
  }
  if (sq.s === 'run') {
    const to = sq.home ? [h + 0.7, s.rz * 0.6] : sq.to,
      dx = to[0] - q.x,
      dz = to[1] - q.z,
      l = Math.hypot(dx, dz),
      v = sq.home ? 1.5 : 0.85 * (Math.sin(time.value * 2.6) > -0.35 ? 1 : 0);
    sq.d = Math.atan2(dx, dz) + Math.sin(time.value * 5) * 0.12;
    sq.go = v ? 1 : 0;
    q.x += (dx / l) * v * dt;
    q.z += (dz / l) * v * dt;
    sq.ph += v * dt * 11;
    if (l < 0.03) {
      if (sq.home) {
        sq.s = 'gone';
        sq.t = 9 + luck() * 12;
      } else {
        sq.s = 'sit';
        sq.t = 12 + luck() * 10;
        sq.d = S0[2];
      }
    }
  } else if (sq.s === 'sit' && !quiet) {
    sq.go = 0;
    sq.t -= dt;
    if (Math.random() < dt * 1.5) nibble(q.x + Math.sin(sq.d) * 0.07, q.z + Math.cos(sq.d) * 0.07, 30, 5);
    if (sq.t < 0 || !there || (m.idle < 0.4 && Math.hypot(q.x - m.x, q.z - m.z) < 0.2 * G)) {
      sq.s = 'run';
      sq.home = true;
    }
  }
  const sit = sq.s === 'sit' ? 1 : 0,
    dx = Math.sin(sq.d),
    dz = Math.cos(sq.d),
    hop = sq.go * Math.abs(Math.sin(sq.ph)) * 0.02,
    P = (r, u, f) => V(q.x + (dx * f + dz * r) * G, (u + hop) * G, q.z + (dz * f - dx * r) * G),
    t0 = time.value,
    nib = sit ? Math.sin(t0 * 24) * 0.0016 : 0,
    L = (a, b, r1, r2, c, s = 0) => limbs.add(a, b, r1 * G, r2 * G, c, s),
    S = 1.12,
    R1 = (r, u, f) => P(r * S, u * S, f * S);
  // the body, low and long, with its haunches; three pale stripes; the head with round ears and eyes on the sides
  L(R1(0, 0.026, -0.046), R1(0, 0.027, -0.006), 0.0255, 0.0235, FUR);
  L(R1(0, 0.027, -0.006), R1(0, 0.029, 0.034), 0.0235, 0.0175, FUR);
  L(R1(0, 0.029, 0.034), R1(0, 0.033, 0.054), 0.0165, 0.0165, FUR);
  L(R1(0, 0.033, 0.054), R1(0, 0.032 + nib, 0.066), 0.0168, 0.0125, FUR);
  L(R1(0, 0.032 + nib, 0.066), R1(0, 0.029 + nib, 0.08), 0.0115, 0.0052, PALE);
  L(R1(0, 0.031 + nib, 0.068), R1(0, 0.031 + nib, 0.079), 0.0108, 0.005, FUR);
  L(R1(0, 0.0285 + nib, 0.0845), R1(0, 0.0285 + nib, 0.0848), 0.0022, 0.0022, DARK, 1);
  for (const r of [-1, 0, 1]) {
    const up = r ? 0.0225 : 0.0258;
    let a0 = R1(r * 0.0075, 0.026 + up * 0.93, -0.06);
    for (const [f, u, k] of [
      [-0.03, 0.0262, 1.2],
      [0, 0.0268, 1.1],
      [0.03, 0.0285, 0.8],
    ]) {
      const a1 = R1(r * 0.0105 * k, u + (f > 0.02 ? up * 0.74 : up * 0.955), f);
      L(a0, a1, 0.0026, 0.0026, PALE);
      a0 = a1;
    }
  }
  for (const r of [-1, 1]) {
    L(R1(r * 0.0125, 0.041, 0.049), R1(r * 0.0165, 0.046, 0.047), 0.0062, 0.0048, FUR);
    L(R1(r * 0.015, 0.044, 0.0505), R1(r * 0.0162, 0.0455, 0.05), 0.0034, 0.0028, BELLY);
    const y = R1(r * 0.0132, 0.037 + nib * 0.5, 0.0635);
    L(y, y, 0.0036, 0.0036, DARK, 1);
    const c = Math.sin(sq.ph * 2) * 0.02 * sq.go;
    L(R1(r * 0.021, 0.022, -0.044), R1(r * 0.024, 0.016, -0.016 - c), 0.0165, 0.0105, FUR);
    L(R1(r * 0.024, 0.006, -0.03 - c), R1(r * 0.026, 0.004, -0.004 - c), 0.0062, 0.0042, BELLY);
    const w1 = sit ? r * 0.006 : r * 0.017;
    L(R1(r * 0.016, 0.02, 0.032), R1(sit ? r * 0.02 : w1, 0.01, 0.05 + c), 0.0085, 0.0056, FUR);
    L(
      R1(sit ? r * 0.02 : w1, 0.01, 0.05 + c),
      R1(w1, sit ? 0.02 + nib : 0.004, 0.08 + c),
      0.0052,
      0.0036,
      BELLY,
    );
    for (let i = 0; i < 3; i++) {
      const a = -0.5 + i * 0.5;
      L(
        R1(r * 0.007, 0.029 + nib, 0.076),
        R1(r * 0.027, 0.029 + a * 0.01, 0.082 + a * 0.01),
        0.0005,
        0.0003,
        PALE,
      );
    }
  }
  if (sit) L(R1(-0.003, 0.021 + nib, 0.086), R1(0.004, 0.021 + nib, 0.087), 0.0062, 0.0056, GRAIN);
  // the tail lies along the ground in an S and flicks; it is mostly hair
  const N = 15,
    sp = (i) => {
      const t = i / N,
        k = sit ? 0.034 : 0.014;
      return P(
        Math.sin(t * 4.2 + 0.3 + Math.sin(t0 * 1.7) * 0.3) * k * t * 1.7 +
          Math.sin(sq.ph + t * 4) * 0.012 * sq.go * t,
        0.024 + 0.012 * Math.sin(t * 3),
        (-0.062 - 0.15 * t) * 1.08,
      );
    };
  let f0 = sp(0);
  const hr = V();
  for (let i = 1; i <= N; i++) {
    const t = i / N,
      f1 = sp(i),
      fat = (0.012 + 0.013 * Math.sin(Math.min(1, t * 1.15) * 2.5)) * G;
    L(f0, f1, 0.0105 * (1.1 - t * 0.7), 0.0105 * (1.1 - t * 0.7), i % 3 ? TAIL : FUR);
    const bx = f0.x - f1.x,
      bz = f0.z - f1.z,
      l = Math.hypot(bx, bz) || 1;
    for (let j = 0; j < 11; j++) {
      const a = (j / 11) * TAU + i * 1.7,
        s = Math.cos(a) * fat * 1.35,
        u = Math.sin(a) * fat;
      hr.set(
        f1.x - (bz / l) * s - (bx / l) * fat * 1.25,
        f1.y + u,
        f1.z + (bx / l) * s - (bz / l) * fat * 1.25,
      );
      L(f1, hr, 0.0052, 0.0014, (i + j) % 4 === 0 ? PALE : j % 2 ? TAIL : BELLY);
    }
    f0 = f1;
  }
}
