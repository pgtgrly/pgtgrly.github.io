/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it decides which ways to keep. This is the tube model of Tero, Kobayashi and Nakagaki: press on one crumb after another, let the
// rest drink, and let every tube grow or wither by how much runs through it. So the short ways win, and a cut one is replaced.
import { NEVER } from './grid.js';
import { bind } from './ties.js';

const PRESS = 1.9,
  ROUNDS = 26, // of conjugate gradients in a beat; the next beat goes on from there
  THREAD = 0.0025; // as thin as a living tube gets

const bench = (m) =>
  (m.bench ||= Object.fromEntries(['p', 'r', 'd', 'Ad', 'b', 'diag'].map((k) => [k, new Float32Array(m.N)])));

// the pressure everywhere, so that what runs in and out of each point agrees with b
function solve(m, lo, hi, side) {
  const { ends, D, L, wet, shut, kin } = m,
    { p, r, d, Ad, b, diag } = bench(m),
    ok = (n) => wet[n] < NEVER && !shut[n] && kin[n] === side,
    each = (f) => {
      for (let n = lo; n < hi; n++)
        if (ok(n))
          for (let e = n * 4; e < n * 4 + 4; e++) {
            const o = ends[e];
            if (o >= lo && o < hi && ok(o)) f(n, o, D[e] / L[e]);
          }
    },
    mul = (v, out) => {
      for (let n = lo; n < hi; n++) out[n] = diag[n] * v[n];
      each((n, o, c) => {
        out[n] -= c * v[o];
        out[o] -= c * v[n];
      });
    };
  diag.fill(1e-5, lo, hi);
  each((n, o, c) => {
    diag[n] += c;
    diag[o] += c;
  });
  mul(p, Ad);
  let rz = 0;
  for (let n = lo; n < hi; n++) {
    r[n] = ok(n) ? b[n] - Ad[n] : 0;
    d[n] = r[n] / diag[n];
    rz += r[n] * d[n];
  }
  for (let i = 0; i < ROUNDS && rz > 1e-7; i++) {
    mul(d, Ad);
    let da = 0,
      z = 0;
    for (let n = lo; n < hi; n++) da += d[n] * Ad[n];
    const a = rz / (da || 1e-9);
    for (let n = lo; n < hi; n++) {
      p[n] += a * d[n];
      r[n] -= a * Ad[n];
      z += (r[n] * r[n]) / diag[n];
    }
    for (let n = lo; n < hi; n++) d[n] = r[n] / diag[n] + (z / rz) * d[n];
    rz = z;
  }
  return p;
}

// thicker where much runs, thinner where little does
function change(m, p, lo, hi, side, dt) {
  const { ends, D, Q, L, wet, shut, kin, sore, tie, t } = m,
    c = Math.min(1, dt * 4.6);
  for (let e = lo * 4; e < hi * 4; e++) {
    const n = e >> 2,
      o = ends[e];
    if (wet[n] >= NEVER || kin[n] !== side) continue;
    if (o < lo || o >= hi || wet[o] >= NEVER || shut[o] || kin[o] !== side) continue;
    const q = (D[e] / L[e]) * (p[n] - p[o]);
    Q[e] += (q - Q[e]) * 0.3;
    const a = Math.pow(Math.abs(q), 1.55),
      aim = sore[e] > t ? 0 : (1.35 * a) / (0.42 + a);
    D[e] += (aim - D[e]) * c * (aim > D[e] ? 1.5 : 0.8);
    if (tie[e] && D[e] < 0.15 && sore[e] <= t) D[e] += (0.15 - D[e]) * Math.min(1, dt * 6);
    if (D[e] < THREAD) D[e] = sore[e] > t ? 0 : THREAD;
  }
}
const wither = (m, lo, hi, side, dt) => {
  for (let e = lo * 4; e < hi * 4; e++)
    if (m.D[e] > 0.003 && m.kin[e >> 2] === side) m.D[e] += (0.003 - m.D[e]) * dt * 0.8;
};
export const flow = (m, lo, hi, dt) => {
  const { b } = bench(m);
  for (const side of [0, 1]) {
    const here = m.food.filter((f) => f.eaten < NEVER && f.kin === side && f.n >= lo && f.n < hi);
    if (here.length < 2) {
      if (here.length || side === 0) wither(m, lo, hi, side, dt);
      continue;
    }
    // every other time it is the turn of one that somebody points at
    const loved = here.filter((f) => f.loved),
      from =
        loved.length && m.turn % 2 ? loved[m.turn % loved.length] : here[(m.turn * 7 + side) % here.length];
    b.fill(0, lo, hi);
    let sum = 0;
    for (const f of here) {
      const drink = (PRESS / here.length) * (f.weight || 1);
      b[f.n] -= drink;
      sum += drink;
    }
    b[from.n] += sum;
    const p = solve(m, lo, hi, side);
    if (m.turn % 6 === side) bind(m, lo, hi, side, here);
    change(m, p, lo, hi, side, dt);
  }
};
