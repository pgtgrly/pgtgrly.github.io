/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is in the air: snow that drifts past the eye, birds, and drops of water. Nothing of it is remembered from one picture to
// the next, so it costs little and looks the same at the same second.
import { sin, cos, random, clip } from './paintbox.js';

const BOX = [26, 16, 26]; // metres around the eye in which the snow is
const wrap = (v, n) => v - Math.floor(v / n) * n;

export function weather(now) {
  const r = random(77),
    many = now === 'full' ? 260 : 80,
    flakes = Array.from({ length: many }, () => [r(), r(), r(), 0.5 + r(), r() * 6.28]);
  const flock = Array.from({ length: 9 }, () => ({
    a: r() * 6.28,
    r: 0.6 + 0.8 * r(),
    h: r(),
    f: 7 + 4 * r(),
    d: r(),
  }));
  return {
    snow(out, eye, t, thick, wind = 0) {
      const { at, right, up, front } = eye,
        n = Math.round(many * clip(thick)),
        face = front.map((v) => -v);
      out.ink(0xffffff, { glow: 0.12 });
      for (let i = 0; i < n; i++) {
        const [a, b, c, s, w] = flakes[i];
        const p = [
          at[0] -
            BOX[0] / 2 +
            wrap(a * BOX[0] + t * (0.5 + 0.4 * s + wind) + 0.5 * sin(t * 0.8 + w) - at[0], BOX[0]),
          at[1] - BOX[1] / 2 + wrap(b * BOX[1] - t * (0.6 + 0.6 * s) - at[1], BOX[1]),
          at[2] - BOX[2] / 2 + wrap(c * BOX[2] + 0.4 * cos(t * 0.6 + w) - at[2], BOX[2]),
        ];
        const d = (p[0] - at[0]) * front[0] + (p[1] - at[1]) * front[1] + (p[2] - at[2]) * front[2];
        if (d < 2.2) continue;
        const q = 0.042 * s,
          m = (x, y) => [0, 1, 2].map((k) => p[k] + right[k] * x * q + up[k] * y * q);
        out.quad(m(-1, 0), m(0, -1), m(1, 0), m(0, 1), face);
      }
    },
    // `home`: where they fly up from, `off`: seconds since then, `big` as on a map
    birds(out, eye, home, off, t, big) {
      if (off < 0) return;
      out.ink(0x1b2b38);
      const { right, up } = eye;
      for (const b of flock) {
        const age = off - b.d * 0.35;
        if (age < 0) continue;
        const go = 1 - Math.exp(-age * 0.75),
          w = b.a + age * (0.5 + 0.35 * b.d),
          rr = (3 + 10 * go) * b.r;
        const x = cos(w) * rr - 3.5 * go,
          y = 2 + (9 + 6 * b.h) * go + sin(age * 0.9 + b.a) * 0.8;
        const p = [0, 1, 2].map((k) => home[k] + (right[k] * x + up[k] * y) * big);
        const flap = sin(age * b.f * (1.6 - 0.7 * go) + b.a * 5) * 0.75 + 0.12,
          s = 0.62 * big,
          way = -sin(w) < 0 ? -1 : 1;
        const m = (u, v) => [0, 1, 2].map((k) => p[k] + (right[k] * u * way + up[k] * v) * s);
        const wing = (side) => {
          const tip = m(-0.25 + side * 0.22, flap * (side < 0 ? 1 : 0.9)),
            a = m(-0.34, 0),
            c = m(0.3, 0.02);
          out.quad(a, c, tip, tip, [0, 0.6, 0.8]);
        };
        wing(-1);
        wing(1);
        out.quad(m(-0.62, 0.1), m(-0.3, -0.07), m(0.52, 0.02), m(0.2, 0.12), [0, 0.6, 0.8]);
      }
    },
    // snow that is shaken off a roof, `age` seconds ago
    puff(out, right, up, p, age, wide, big) {
      if (age > 1.5) return;
      out.ink(0xffffff, { glow: 0.35 });
      for (let i = 0; i < 26; i++) {
        const [a, b, c, s] = flakes[i],
          way = (i / 25) * 2 - 1,
          x = way * wide * 0.5 + (way * 2.4 + (a - 0.5) * 2) * age * 1.5,
          y = 0.2 + (1.2 + 3.2 * b) * age - 5.4 * age * age,
          q = 0.34 * s * (1 - age / 1.5) * (0.6 + c);
        const m = (u, v) => [0, 1, 2].map((k) => p[k] + (right[k] * (x + u * q) + up[k] * (y + v * q)) * big);
        // a lump of eight corners
        const e = 0.41,
          n = [0, 0.8, 0.6];
        out.quad(m(-1, -e), m(-e, -1), m(e, -1), m(1, -e), n);
        out.quad(m(-1, -e), m(1, -e), m(1, e), m(-1, e), n);
        out.quad(m(-1, e), m(1, e), m(e, 1), m(-e, 1), n);
      }
    },
    // drops that jump off where water falls on something
    splash(out, eye, p, t, big, power = 1) {
      out.ink(0xc9f4fb, { glow: 0.5, gloss: 0.8 });
      const { right, up } = eye;
      for (let i = 0; i < 16; i++) {
        const q = wrap(t * 1.7 + i * 0.377, 1),
          way = flakes[i][0] * 2 - 1,
          x = way * (0.3 + 1.3 * q),
          y = (1.7 + flakes[i][1]) * q * 1.3 - 3.4 * q * q,
          s = 0.11 * (1 - q * 0.6) * power;
        const m = (u, v) => [0, 1, 2].map((k) => p[k] + (right[k] * (x + u * s) + up[k] * (y + v * s)) * big);
        out.quad(m(-1, 0), m(0, -1.3), m(1, 0), m(0, 1.3), [0, 0.7, 0.7]);
      }
    },
  };
}
