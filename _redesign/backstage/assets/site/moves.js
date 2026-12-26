/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a stagehand can do. Each move sets a pose for this instant; jobs are made of moves.
import { mix, smooth, TAU } from './kit/shape.js';
export const wave = (t, n = 1, p = 0) => Math.sin(t * n * TAU + p),
  pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
export const loop = (t, len) => ((t % len) + len) % len;
// sit on something s high. knees in front, feet hanging or on the floor
export const sit = (f, s, { out = 0.24, feet = null, lean = -0.04, apart = 0.07 } = {}) => {
  f.set({ hy: s + 0.075 - 0.47, lf: lean });
  const y = feet ?? Math.max(0, s - 0.2);
  f.fl[0] = apart;
  f.fr[0] = -apart;
  f.fl[2] = f.fr[2] = out;
  f.fl[1] = f.fr[1] = y;
  return f;
};
export const swing = (f, t, k = 0.06) => {
  f.fl[2] += wave(t, 0.55, f.seed * 9) * k;
  f.fr[2] -= wave(t, 0.55, f.seed * 9 + 0.5) * k;
  f.fl[1] += Math.abs(wave(t, 0.55, f.seed * 9)) * k * 0.3;
};
// hold a bar over the head. down says how far the load has come down on you
export const lift = (f, L, R, t, { down = 0, near = 0.05 } = {}) => {
  f.gl = L;
  f.gr = R;
  const q = wave(t, 0.23, f.seed * 30) * 0.012;
  f.set({
    hy: -0.03 - down * 1.0 + q,
    hz: near,
    lf: 0.04 + down * 0.5,
    ls: wave(t, 0.17, f.seed * 11) * 0.035,
    np: 0.25,
    brow: -0.55 - down,
    mouth: -0.7,
    wide: down * 2,
  });
  f.fl[0] = 0.115 + down * 0.3;
  f.fr[0] = -0.115 - down * 0.3;
  f.fl[2] = 0.05;
  f.fr[2] = -0.05;
};
// lean back on a rope
export const haul = (f, L, R, t, { pull = 0, back = 1 } = {}) => {
  f.gl = L;
  f.gr = R;
  f.set({
    hy: -0.09 - pull * 0.1,
    hz: -0.12 * back - pull * 0.12,
    lf: -0.24 * back - pull * 0.25,
    brow: -0.4 - pull * 0.5,
    mouth: -0.5,
    np: 0.1,
  });
  f.fl[2] = 0.17;
  f.fr[2] = -0.02;
  f.fl[0] = 0.09;
  f.fr[0] = -0.1;
  f.elbow = [-0.3, -0.3];
};
// weight on one leg, arms where they are comfortable
export const idle = (f, t, k = 0) => {
  const s = wave(t, 0.06, f.seed * 40);
  f.set({ hx: 0.025 * s, ls: -0.05 * s, ly: 0.43, ry: 0.43, tw: 0.08 * wave(t, 0.05, f.seed * 20) });
  if (k === 1) f.set({ lx: 0.13, ly: 0.5, lz: 0.12, rx: -0.13, ry: 0.5, rz: 0.1, lf: 0.02 });
  if (k === 2) f.set({ lx: 0.21, ly: 0.5, lz: 0.02, rx: -0.21, ry: 0.5, rz: 0.02 });
};
export const folded = (f) => {
  f.set({ lx: -0.07, ly: 0.63, lz: 0.17, rx: 0.08, ry: 0.6, rz: 0.16 });
  f.elbow = [0.25, 0.25];
};
export const drink = (f, t, len = 7, at = 4) => {
  const q = pulse(loop(t + f.seed * len, len), at, at + 0.5, at + 1.6, at + 2.1);
  f.set({ rx: mix(-0.2, -0.035, q), ry: mix(0.6, 0.9, q), rz: mix(0.2, 0.19, q), np: 0.3 * q, mouth: 0.4 });
  if (q > 0.7) f.lid = 0.7;
  return q;
};
export const shove = (f, L, R, t, { k = 0.6 } = {}) => {
  f.gl = L;
  f.gr = R;
  f.set({ hz: -0.06 - 0.1 * k, hy: -0.03 - 0.07 * k, lf: 0.22 + 0.32 * k, brow: -0.6 * k, mouth: -0.4 });
};
export const climb = (f, h, rung = 0.24, z = 0.16) => {
  const n = h / rung,
    k = Math.floor(n),
    q = n - k,
    s = q * q * (3 - 2 * q),
    o = k % 2,
    a = [k + (o ? 0 : s) + (o ? s : 0), 0];
  const up = (i) => {
    const e = Math.floor((k + 1 + i) / 2) * 2 - i,
      g = Math.floor((k + i) / 2) * 2 - i;
    return mix(g, Math.max(g, e), k % 2 === i % 2 ? s : 0);
  };
  const L = up(0),
    R = up(1),
    base = n;
  f.fl[1] = Math.max(0, (L - base) * rung + 0.12);
  f.fr[1] = Math.max(0, (R - base) * rung + 0.12);
  f.fl[2] = f.fr[2] = z - 0.02;
  f.fl[0] = 0.08;
  f.fr[0] = -0.08;
  f.set({
    hz: 0.0,
    hy: -0.02,
    lf: 0.1,
    lx: 0.13,
    ly: 0.78 + (R - base) * rung,
    lz: z,
    rx: -0.13,
    ry: 0.78 + (L - base) * rung,
    rz: z,
    np: 0.2,
    ls: (o ? 1 : -1) * 0.05 * Math.sin(q * Math.PI),
  });
  return a;
};
