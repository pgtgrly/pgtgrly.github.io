/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A domed church, a clock tower and two spires, floodlit from below, and the bridge from bank to bank.
import { clamp } from './kit/shape.js';
import { LAND } from './land.js';
import { RIVER, bend, S } from './city.js';

export function sights({ r, wheel, put, lamp, WARM, BULB, RED, bar, B }) {
  // a domed church, a clock tower and two spires, floodlit from below
  {
    const Z = (x) => RIVER + bend(x) + 52,
      st = (m, x, y, sx, sy, sz, glow, tone = 0.5, z = 0) =>
        put(m, x, LAND + y, Z(x) + z, sx, sy, sz, S.flood, { tone, glow });
    st('box', -118, 0, 46, 19, 60, 0.5);
    for (let i = 0; i < 9; i++) st('drum', -138 + i * 5, 0, 1.6, 17, 1.6, 0.9, 0.6, -31);
    st('spire', -118, 19, 48, 8, 62, 0.25);
    st('drum', -118, 19, 24, 15, 24, 0.7);
    for (let i = 0; i < 16; i++) {
      const [c, s] = wheel(i / 16);
      st('drum', -118 + c * 12.6, 19, 1.1, 13, 1.1, 0.9, 0.6, s * 12.6);
    }
    st('dome', -118, 34, 23, 15, 23, 0.3);
    st('drum', -118, 48, 4, 7, 4, 0.8);
    st('spire', -118, 55, 4, 9, 4, 0.5);
    st('box', 84, 0, 10, 54, 10, 0.5);
    st('box', 84, 46, 11.4, 12, 11.4, 0.5);
    st('spire', 84, 58, 11, 17, 11, 0.4);
    put('drum', 84, LAND + 52, Z(84) - 5.8, 8.4, 8.4, 0.4, S.clock);
    for (const x of [-352, 330]) {
      st('box', x, 0, 8, 36, 8, 0.45);
      st('spire', x, 36, 8.6, 30, 8.6, 0.35);
      st('box', x + 16, 0, 26, 14, 12, 0.35);
    }
  }

  /* the bridge, from bank to bank, with a bulb every few metres of cable */
  {
    const a = B.a,
      b = B.b,
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [f[1], -f[0]],
      y = 17,
      at = (s, o, h) => [a[0] + f[0] * s + n[0] * o, h, a[1] + f[1] * s + n[1] * o],
      T = [L * 0.27, L * 0.73],
      top = 74,
      low = 23,
      mid = L / 2,
      half = L * 0.23,
      cable = (s) => {
        const q = Math.abs(s - mid);
        return q < half
          ? low + (top - low) * (q / half) ** 2
          : top - (top - y - 2) * clamp((q - half) / (L * 0.27)) ** 0.86;
      };
    B.L = L;
    B.f = f;
    B.n = n;
    B.y = y;
    B.at = at;
    for (let s = 0; s < L; s += 12) {
      bar(at(s, 0, y), at(s + 12, 0, y), 17, 1.1, S.steel, { tone: 0.34 });
      for (const o of [-8.6, 8.6]) {
        bar(at(s, o, y - 1.2), at(s + 12, o, y - 1.2), 0.5, 3.2, S.steel, { tone: 0.4 });
        bar(at(s, o, y + 1.7), at(s + 12, o, y + 1.7), 0.16, 0.16, S.steel, { tone: 0.5 });
      }
      if (s % 24 === 0)
        for (const o of [-7.6, 7.6]) {
          bar(at(s, o, y), at(s, o, y + 6.5), 0.2, 0.2, S.steel);
          lamp(...at(s, o * 0.92, y + 6.7), 0.7, WARM);
        }
    }
    for (const s of T) {
      for (const o of [-10, 10]) {
        bar(at(s, o, -1), at(s, o * 0.86, top + 2), 3.4, 3.8, S.flood, { tone: 0.5, glow: 0.55 });
        put('dome', ...at(s, o * 0.86, top + 2), 3.6, 2.4, 3.6, S.flood, { glow: 0.5 });
        lamp(...at(s, o * 0.86, top + 5.4), 1.3, RED, -1);
      }
      for (const h of [34, 52, 70])
        bar(at(s, -9.4, h), at(s, 9.4, h), 2.4, 2.6, S.flood, { tone: 0.55, glow: 0.4 });
      put('box', ...at(s, 0, -1), 13, 6, 30, S.stone, { yaw: Math.atan2(f[0], f[1]), tone: 0.3 });
    }
    for (const o of [-9, 9]) {
      for (let s = 0; s < L; s += 9) {
        bar(at(s, o, cable(s)), at(s + 9, o, cable(s + 9)), 0.42, 0.42, S.steel, { tone: 0.5 });
        if (cable(s) > y + 3) bar(at(s, o, y), at(s, o, cable(s)), 0.11, 0.11, S.steel, { tone: 0.4 });
      }
      for (let s = 2; s < L; s += 4.5) lamp(...at(s, o, cable(s) + 0.4), 0.46, BULB, r());
    }
  }
}
