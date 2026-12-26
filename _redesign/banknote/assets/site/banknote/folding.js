/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Folding it into a dart that flies round the room, and screwing it up into a ball.
import { M4, TAU, clamp, mix, smooth } from './gl.js';
import { PI, any, note } from './note.js';
import { keep } from './memory.js';
import { say } from './sound.js';

const flat = () => new Float32Array(32);
export const NOLINE = new Float32Array(40);
export const FO = { F: flat(), K: flat(), ball: 0 };
export function crease() {
  // a dart: two corners in, two edges in, wings, and the spine
  const long = note.NW >= note.NH,
    L = (long ? note.NW : note.NH) / 2,
    e = long ? [1, 0] : [0, 1],
    f = long ? [0, 1] : [-1, 0],
    s = Math.SQRT1_2,
    c2 = Math.cos(PI / 8),
    s2 = Math.sin(PI / 8),
    w = (long ? note.NH : note.NW) * 0.075,
    F = [],
    N = [e[0] * L * 0.985, e[1] * L * 0.985];
  for (const q of [1, -1]) F.push([...N, (e[0] + q * f[0]) * s, (e[1] + q * f[1]) * s]);
  for (const q of [1, -1]) F.push([...N, e[0] * s2 + q * f[0] * c2, e[1] * s2 + q * f[1] * c2]);
  for (const q of [1, -1]) F.push([f[0] * w * q, f[1] * w * q, f[0] * q, f[1] * q]);
  for (const q of [1, -1]) F.push([0, 0, f[0] * q, f[1] * q]);
  const c6 = Math.cos(PI * 0.375),
    s6 = Math.sin(PI * 0.375),
    lines = [
      ...F.slice(0, 7),
      ...[1, -1].map((q) => [...N, e[0] * s6 + q * f[0] * c6, e[1] * s6 + q * f[1] * c6]),
    ];
  return { F, long, lines };
}

function flight(s) {
  const x = Math.sin(s * TAU) * note.W * 0.3,
    y = Math.sin(s * TAU * 2) * note.H * 0.23,
    z = Math.sin(s * PI) * 160;
  return [x, y, z];
}
export function acting(dt) {
  FO.K.fill(0);
  FO.ball = 0;
  let m = null;
  if (!note.act) return m;
  const a = note.act;
  a.t += dt;
  const T = a.t;
  if (a.name === 'fold') {
    const out = 8.1,
      r = T > out ? Math.max(0, 1.75 - (T - out) * 1.15) : Math.min(T, 1.75),
      k = [
        smooth(0, 0.5, r),
        smooth(0.22, 0.72, r),
        smooth(0.6, 1.05, r),
        smooth(0.78, 1.2, r),
        smooth(1.15, 1.7, r),
      ],
      set = (i, v, z) => {
        FO.K[i * 4] = v || 0;
        FO.K[i * 4 + 1] = z * smooth(0, 0.3, v);
      };
    set(0, k[0] * PI * 0.994, 1);
    set(1, k[1] * PI * 0.994, 1.6);
    set(2, k[2] * PI * 0.99, 2.4);
    set(3, k[3] * PI * 0.99, 3);
    set(4, -k[4] * 1.36, 0);
    set(5, -k[4] * 1.36, 0);
    set(6, k[4] * 1.3, 0);
    set(7, k[4] * 1.3, 0);
    const n = Math.floor(r * 2.4);
    if (n !== a.n) {
      a.n = n;
      say.paper(0.35);
    }
    const f = clamp((T - 1.65) / 6.4),
      out1 = smooth(0, 0.1, f) * (1 - smooth(0.9, 1, f));
    if (f > 0 && f < 1) {
      const e = f,
        p = flight(e),
        p2 = flight(e + 0.004);
      let head = Math.atan2(p2[1] - p[1], p2[0] - p[0]);
      a.turn ??= 0;
      const last = a.head ?? head;
      a.head = last + Math.atan2(Math.sin(head - last), Math.cos(head - last));
      const w = (a.head - last) / Math.max(dt, 0.001);
      a.bank = mix(a.bank || 0, clamp(w * 0.5, -1, 1), 1 - Math.exp(-dt * 4));
      if (Math.floor(e * 5) !== a.wh) {
        a.wh = Math.floor(e * 5);
        say.air();
      }
      const base = a.long ? 0 : PI / 2,
        full = f > 0.5 ? Math.round(a.head / TAU) * TAU + (a.long ? 0 : 0) : 0,
        h = mix(f > 0.5 ? full + base : base, a.head, smooth(0, 0.12, f) * (1 - smooth(0.86, 1, f))) - base,
        axis = a.long ? M4.rx(a.bank * 0.55 * out1) : M4.ry(-a.bank * 0.55 * out1);
      m = M4.all(
        M4.move(p[0] * out1, p[1] * out1, p[2] * out1 + 40),
        M4.rx(-0.55 * out1),
        M4.rz(h),
        axis,
        M4.size(mix(1, note.tiny ? 0.52 : 0.42, out1)),
      );
    }
    if (T > out + 1.75 / 1.15 + 0.05) {
      note.act = null;
      note.creases = a.lines;
      keep();
    }
  } else {
    const c = T < 1.05 ? smooth(0, 1.05, T) : T < 2.5 ? 1 : 1 - smooth(2.5, 4, T);
    FO.ball = clamp(c * (T < 1.05 ? 1 + 0.05 * Math.sin(T * 40) * (1 - c) : 1));
    const j = clamp((T - 0.8) / 2),
      up = 4 * j * (1 - j),
      n = Math.floor(T * 9);
    if (n !== a.n && (T < 1.2 || (T > 2.5 && T < 3.7))) {
      a.n = n;
      say.paper(0.5 + any() * 0.5);
    }
    if (T > 0.5) note.worn = Math.max(note.worn, clamp(T - 0.5));
    m = M4.all(
      M4.move(Math.sin(j * PI * 2) * note.W * 0.06, up * note.H * 0.16, up * note.D * 0.16),
      M4.rx(smooth(0.8, 2.8, T) * TAU),
      M4.ry(smooth(0.7, 2.9, T) * TAU),
    );
    if (T > 4.05) {
      note.act = null;
      keep();
    }
  }
  return m;
}
