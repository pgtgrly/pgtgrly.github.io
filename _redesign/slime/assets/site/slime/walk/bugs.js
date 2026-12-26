/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two springtails, each on its own business: one ahead of the tide, one over the vein. Startle them and they are gone.
import { mix } from '../../kit/shape.js';
import { small } from '../page.js';
import { trip, throwUp } from './trip.js';
import { see } from './lens.js';
import { way, wide, FOREST } from './road.js';
import { miles } from './oats.js';
import { frame } from './frame.js';

const SHELL = 0,
  LEG = 1,
  EYE = 2;
// u: how far across, from 0 to 1. far: how long its way is. size
const START = [
  {
    d: 392,
    x: 12 * wide,
    u: small ? 0.28 : 0.16,
    far: small ? 300 : 620,
    size: small ? 0.5 : 0.74,
    vein: false,
  },
  { d: 0, x: 0, u: 0, far: small ? 330 : 760, size: small ? 0.56 : 0.84, vein: true },
];
let bugs = [];
export const again = () =>
  (bugs = START.map((b) => ({ ...b, on: false, gone: false, z: 0, vz: 0, spin: 0, step: 0, pace: 1 })));
again();
const place = (b) => (b.vein ? way(b.d) : b.x) + (0.5 - b.u) * b.far;

export const scare = (b) => {
  if (!b.on || b.gone || b.vz) return;
  b.vz = 640;
  throwUp(place(b), b.d, 6, {
    n: 16,
    fast: [120],
    up: [30, 110],
    big: [1, 2.4],
    life: [0.5, 0.4],
    ink: [0.8, 0.85, 0.95],
  });
};
// true when a finger was on one
export const touch = (x, y) => {
  for (const b of bugs) {
    if (!b.on || b.gone || b.vz) continue;
    const p = see([place(b), -b.d, 24]);
    if (p[2] <= 0 || Math.hypot(p[0] - x, p[1] - y) > (36 * b.size * trip.cam.f) / Math.max(200, p[2]))
      continue;
    scare(b);
    return true;
  }
  return false;
};
const jump = (b, dt) => {
  b.z += b.vz * dt;
  b.vz -= 900 * dt;
  b.spin += dt * 11;
  b.u += dt * 0.35;
  if (b.z < 0) b.gone = true;
};
export const creep = (dt) => {
  const { t, d, q, tide } = trip,
    late = miles.at(-1).d - 330;
  for (const b of bugs) {
    if (!b.on) {
      b.on = b.vein ? d > late && d < FOREST - 120 : q > 0.5 && d < 240;
      if (b.on && b.vein) b.d = d + 470;
      continue;
    }
    if (b.gone) continue;
    if (b.vz) {
      jump(b, dt);
      continue;
    }
    // it walks, stands still, and walks again
    const go = Math.sin(t * 0.9 + b.far) + 0.55 * Math.sin(t * 2.3 + 1) > -0.45 ? 1 : 0;
    b.pace = mix(b.pace, go, Math.min(1, dt * 6));
    b.u += (dt * b.pace) / (b.vein ? 15 : 26);
    b.step += dt * b.pace * 9;
    if (b.u > 1) b.gone = true;
    if (d > b.d - 150 || (!b.vein && tide < b.d + 95)) scare(b);
  }
};
const RINGS = [
  [-37, 15, 6],
  [-29, 17, 9.4],
  [-19, 19, 11.4],
  [-8, 20, 11.8],
  [2, 19.5, 10.6],
  [11, 18, 9.2],
]; // along, up, how thick
const draw = (b) => {
  const { t } = trip,
    x = place(b),
    off = b.vein ? Math.abs(x - way(b.d)) : 99,
    over = off < 30 ? 21 * Math.sqrt(1 - (off / 30) ** 2) : 0, // it climbs over the vein
    { out, P, bar, f, l } = frame([x, -b.d, over + b.z], Math.PI + 0.22 + 0.12 * Math.sin(t * 0.4), b.size, {
      pivot: 14,
      spin: b.spin,
    }),
    breath = 1 + 0.03 * Math.sin(t * 3);
  for (const [s, z, r] of RINGS) bar(P(s - 5, 0, z), P(s + 5, 0, z + 0.5), r * breath, SHELL);
  bar(P(20, 0, 16.5), P(27, 0, 15), 7.4, SHELL);
  for (const e of [-1, 1]) {
    bar(P(24, e * 5.6, 19), P(25.4, e * 5.8, 19), 1.9, EYE);
    let A = P(29, e * 3.4, 18);
    for (let i = 0; i < 4; i++) {
      const h = 0.9 - i * 0.3 + 0.16 * Math.sin(t * 5 + e + i * 0.6),
        far = 9.5 * b.size,
        B = [
          A[0] + (f[0] * Math.cos(h) + l[0] * e * 0.36) * far,
          A[1] + (f[1] * Math.cos(h) + l[1] * e * 0.36) * far,
          A[2] + Math.sin(h) * far,
        ];
      bar(A, B, 1.75 - i * 0.24, LEG);
      A = B;
    }
    for (let i = 0; i < 3; i++) {
      const phase = b.step + (i % 2 ? Math.PI : 0) + (e > 0 ? Math.PI : 0),
        s = [13, 4, -5][i],
        stride = Math.cos(phase) * 5 + [7, 0, -7][i],
        up = Math.max(0, Math.sin(phase)) * 4 * b.pace,
        knee = P(s + stride * 0.5, e * 14, 14 + up);
      bar(P(s, e * 6, 12), knee, 2.1, LEG);
      bar(knee, P(s + stride, e * 19, up - (over ? 3 : 0)), 1.3, LEG);
    }
    bar(P(-34, e * 2, 9), P(-14, e * 4.5, b.vz ? -8 : 4.5), 1.3, LEG);
  }
  return out;
};
export const bars = () => bugs.filter((b) => b.on && !b.gone && Math.abs(b.d - trip.d) < 900).flatMap(draw);
