/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is cut into each side of the note. All in page pixels, centre of the note at 0,0, up is up.
import words from '../words.js';
import { TAU, rng } from './gl.js';
import { NB } from './burin.js';
export const lin = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2);
};
// lace bands: [cx, cy, radius, swing, petals, curves, second petals, amount(0-.99) + twist, line width, ink (0 iris, 1 across it, 2 third), strength]
// A pass under the loupe reads the same burin cuts as the note.
const cuts = new WeakMap();
export function bands(list) {
  if (cuts.has(list)) return cuts.get(list);
  const A = new Float32Array(NB * 4),
    B = new Float32Array(NB * 4),
    C = new Float32Array(NB * 4);
  list.slice(0, NB).forEach((l, i) => {
    A.set(l.slice(0, 4), i * 4);
    B.set(l.slice(4, 8), i * 4);
    C.set(l.slice(8, 11), i * 4);
  });
  const made = { A, B, C };
  cuts.set(list, made);
  return made;
}
// a rosette: rings of lace from the middle out, every ring's numbers drawn from the seed
export function rosette(x, y, R, seed, { rings = 4, hole = 0.12, w = 0.9, ink = 0, a = 0.8 } = {}) {
  const r = rng(seed),
    out = [];
  const base = 5 + Math.floor(r() * 5);
  for (let i = 0; i < rings; i++) {
    const f = hole + ((1 - hole) * (i + 0.5)) / rings,
      mid = R * f,
      swing = ((R * (1 - hole)) / rings) * (0.62 + 0.25 * r()),
      n = base * (1 + Math.floor(r() * 3)) + (i % 2 ? base : 0),
      N = Math.max(3, Math.round((mid * TAU) / n / (6.2 + r() * 3)));
    out.push([
      x,
      y,
      mid,
      swing,
      n,
      N,
      base * (r() < 0.5 ? 1 : 2),
      r() * 0.32 + (r() < 0.3 ? Math.floor(r() * 3) : 0),
      w,
      (i + ink) % 2 === 0 ? ink : 1 - ink,
      a,
    ]);
  }
  return out;
}
const V = (...a) => a;
export function front(W, H, small, seed, n, ledger) {
  // where the name, the animal and the lace go
  const w = W / 2,
    h = H / 2;
  if (small) {
    const cap = ledger ? Math.min(W * 0.21, H * 0.139) : Math.min(W * 0.235, H * 0.11),
      y = ledger ? h - cap - 54 : h - 104 - cap - 12,
      u = ledger ? 1.19 : Math.min(1, (H - 310) / 510), // on a short phone the animal is smaller, or it would hide the name
      at = ledger ? -H * 0.117 : y - cap * 1.8 - 90 * u,
      A = (a, b, z) => V(a * u, at + (b + 29) * u, z);
    return {
      lines: words.name.trim().toUpperCase().split(/\s+/),
      width: W * (ledger ? 0.944 : 0.8),
      cap,
      lead: cap * 0.3,
      x: 0,
      y,
      arch: 9,
      fat: 0.8,
      deep: 11,
      octo: {
        k: (W / 378) * 0.74 * u,
        at: V(8 * u, at, 6),
        lean: -0.18,
        side: [1, -1, -1, 1, -1, -1, 1, 1],
        r0: [25, 23, 25, 25, 23, 26, 26, 26],
        arms: [
          [
            A(-14, -88, 0),
            A(-90, -78, 12),
            A(-140, -10, 22),
            V(-w + 52, at + (70 + 29) * u, 26),
            V(-w + 40, at + (130 + 29) * u, 28),
            V(-w + 66, at + (160 + 29) * u, 28),
            V(-w + 86, at + (138 + 29) * u, 28),
            V(-w + 72, at + (120 + 29) * u, 28),
          ],
          [
            A(-6, -60, -20),
            A(-70, 40, -40),
            A(-86, 120, -45),
            V(-50, y - cap * 0.66, -40),
            V(-30, y + 6 * u, 20),
            V(-54, y + 16 * u, 32),
            V(-62, y - 2 * u, 32),
          ],
          [
            A(20, -60, -20),
            A(110, 30, -40),
            A(120, 110, -45),
            V(94, y - cap * 0.7, -40),
            V(100, y + 4 * u, 20),
            V(128, y + 14 * u, 32),
            V(136, y - 6 * u, 32),
          ],
          [
            A(26, -88, 0),
            A(100, -86, 12),
            A(150, -20, 22),
            V(w - 44, at + (40 + 29) * u, 26),
            V(w - 36, at + (104 + 29) * u, 28),
            V(w - 62, at + (134 + 29) * u, 28),
            V(w - 80, at + (112 + 29) * u, 28),
            V(w - 64, at + (96 + 29) * u, 28),
          ],
          [
            A(20, -92, 10),
            A(96, -130, 24),
            A(150, -112, 26),
            A(168, -70, 26),
            A(148, -48, 26),
            A(130, -64, 26),
          ],
          [
            A(-10, -92, 10),
            A(-90, -132, 24),
            A(-150, -118, 26),
            A(-166, -74, 26),
            A(-144, -54, 26),
            A(-128, -72, 26),
          ],
          [A(-4, -92, 14), A(-34, -146, 28), A(-90, -168, 28), A(-128, -150, 28), A(-112, -130, 28)],
          [A(14, -92, 14), A(44, -148, 28), A(98, -170, 28), A(130, -152, 28), A(116, -134, 28)],
        ],
      },
      scarab: V(w - 62, -h + Math.max(222, H * 0.275), 0.4),
      strip: V(w - 9999, 0, 0, 0),
      quiet: [V(0, -h + 146, w - 50, 74)],
      lace: [
        ...rosette(0, H * 0.06, W * 0.62, seed, { rings: 5, hole: 0.1, a: 0.62 }),
        ...rosette(-w * 0.1, -h * 0.62, W * 0.34, seed + 5, { rings: 3, a: 0.4 }),
      ],
    };
  }
  const cap = Math.min(H * 0.275, W * 0.172),
    y = h * 0.4,
    tw = W * 0.8;
  return {
    lines: [words.name.toUpperCase()],
    width: tw,
    cap,
    lead: 0,
    x: -W * 0.018,
    y,
    arch: H * 0.036,
    fat: 1.2,
    deep: Math.min(24, W * 0.018),
    octo: {
      k: (H / 760) * 0.98,
      at: V(W * 0.1, -H * 0.165, 6),
      lean: -0.24,
      side: [-1, -1, -1, 1, -1, 1, -1, 1],
      r0: [28, 25, 25, 28, 25, 30, 30, 29],
      arms: (() => {
        const X = W * 0.1,
          Y = -H * 0.165,
          u = H / 760,
          L = y - cap * 0.5,
          T = y + cap * 0.5 + H * 0.03;
        return [
          [
            V(X - 34 * u, Y - 96 * u, 4),
            V(X - 150 * u, Y - 60 * u, 18),
            V(X - 300 * u, Y + 48 * u, 28),
            V(-w * 0.6, L - 40 * u, 32),
            V(-w * 0.8, L - 26 * u, 34),
            V(-w * 0.895, L + 34 * u, 36),
            V(-w * 0.84, L + 88 * u, 38),
            V(-w * 0.785, L + 62 * u, 38),
            V(-w * 0.8, L + 38 * u, 38),
          ],
          [
            V(X - 24 * u, Y - 70 * u, -26),
            V(X - 120 * u, Y + 40 * u, -44),
            V(-w * 0.235, L - 6 * u, -50),
            V(-w * 0.215, y, -50),
            V(-w * 0.245, T + 4 * u, -26),
            V(-w * 0.29, T + 26 * u, 26),
            V(-w * 0.335, T - 8 * u, 38),
            V(-w * 0.315, T - 40 * u, 38),
            V(-w * 0.29, T - 28 * u, 38),
          ],
          [
            V(X, Y - 60 * u, -26),
            V(X - 70 * u, Y + 90 * u, -46),
            V(w * 0.055, L + 10 * u, -50),
            V(w * 0.055, y + 30 * u, -50),
            V(w * 0.075, T + 16 * u, -20),
            V(w * 0.125, T + 34 * u, 28),
            V(w * 0.165, T - 2 * u, 38),
            V(w * 0.14, T - 30 * u, 38),
            V(w * 0.12, T - 14 * u, 38),
          ],
          [
            V(X + 34 * u, Y - 96 * u, 4),
            V(X + 150 * u, Y - 78 * u, 18),
            V(X + 280 * u, Y + 20 * u, 28),
            V(w * 0.72, L - 34 * u, 32),
            V(w * 0.81, L - 4 * u, 36),
            V(w * 0.845, L + 58 * u, 38),
            V(w * 0.8, L + 92 * u, 38),
            V(w * 0.765, L + 62 * u, 38),
            V(w * 0.785, L + 44 * u, 38),
          ],
          [
            V(X + 24 * u, Y - 70 * u, -26),
            V(X + 130 * u, Y + 40 * u, -44),
            V(w * 0.435, L - 10 * u, -50),
            V(w * 0.455, y, -50),
            V(w * 0.46, T + 6 * u, -22),
            V(w * 0.415, T + 32 * u, 28),
            V(w * 0.37, T + 2 * u, 38),
            V(w * 0.39, T - 24 * u, 38),
          ],
          [
            V(X + 24 * u, Y - 104 * u, 14),
            V(X + 130 * u, Y - 176 * u, 28),
            V(X + 250 * u, Y - 170 * u, 30),
            V(X + 300 * u, Y - 104 * u, 30),
            V(X + 258 * u, Y - 62 * u, 30),
            V(X + 224 * u, Y - 92 * u, 30),
            V(X + 244 * u, Y - 112 * u, 30),
          ],
          [
            V(X - 24 * u, Y - 104 * u, 14),
            V(X - 110 * u, Y - 172 * u, 28),
            V(X - 176 * u, Y - 140 * u, 30),
            V(X - 176 * u, Y - 84 * u, 30),
            V(X - 138 * u, Y - 78 * u, 30),
            V(X - 136 * u, Y - 104 * u, 30),
          ],
          [
            V(X, Y - 104 * u, 20),
            V(X + 14 * u, Y - 190 * u, 32),
            V(X + 84 * u, Y - 222 * u, 34),
            V(X + 134 * u, Y - 196 * u, 34),
            V(X + 112 * u, Y - 164 * u, 34),
          ],
        ];
      })(),
    },
    scarab: V(w * 0.7, -h * 0.52, 1.05),
    strip: V(w * 0.885, 0, 19, h),
    quiet: [V(-w * 0.6, -h * 0.5, w * 0.3, h * 0.24)],
    lace: [
      ...rosette(W * 0.1, -H * 0.06, H * 0.6, seed, { rings: 6, hole: 0.08, a: 0.95, w: 1.05 }),
      ...rosette(-w * 0.72, h * 0.46, H * 0.22, seed + 3, { rings: 3, a: 0.8, ink: 1 }),
      ...rosette(w * 0.72, -h * 0.54, H * 0.24, seed + 9, { rings: 3, a: 0.8, ink: 1 }),
    ],
  };
}

// n: how many wheels the machine has
export function studio(W, H, small, seed, n = 5, ledger) {
  const long = 5 / Math.max(5, n);
  // on a phone the picture takes what the words leave of the height
  const w = ledger ? Math.min(W, H * 0.91) : small ? Math.min(W, (H * 0.475 - 80) / 0.84) : W;
  const a = small ? w * 0.1 * long : Math.min(H * 0.108, W * 0.062 * long);
  const [bx, by, R] = small
    ? [-w * 0.2, H / 2 - 36 - w * 0.225, w * 0.225]
    : [-W * 0.3, H * 0.175, Math.min(H * 0.225, W * 0.135)];
  const wide = a * (n * 1.02 + 2.44); // with its frame and its plate
  const wx = (small ? -w * 0.01 : -W * 0.205) - a * 0.76;
  const wy = small ? by - R - w * 0.03 - a * 1.14 : -H * 0.235;
  const roof = wy + a * 1.14;
  const s = small ? w * 0.15 : Math.min(H * 0.165, W * 0.1);
  const ends = wx + (a * (n * 1.02 + 0.02)) / 2;
  const [x2, y2, r2] = small ? [W * 0.1, -H * 0.22, W * 0.6] : [W * 0.27, -H * 0.06, H * 0.52];
  return {
    mark: V(bx, by, R),
    wheels: V(wx, wy, a),
    wide,
    botch: V(bx + R + s * 0.62, roof, s),
    dog: a * 1.28,
    coin: a * 1.2,
    split: V(roof - a * 0.06, roof - a * 0.02),
    side: V(ends + a * 0.2, wx),
    quiet: small ? [V(0, -H * 0.2, W * 0.5, H * 0.25)] : [V(W * 0.245, H * 0.02, W * 0.19, H * 0.4)],
    sets: [0, 1, 2, 3, 4].map((k) => [
      ...rosette(bx, by, R * (small ? 1.9 : 2.1), seed + 40 + k * 17, {
        rings: small ? 4 : 5,
        hole: 0.3,
        a: 0.95,
        w: 1.1,
      }),
      ...rosette(x2, y2, r2, seed + 71 + k * 13, { rings: 4, hole: 0.1, a: 0.6 }),
    ]),
  };
}
export function light(W, H, small, seed, n, ledger) {
  const w = W / 2;
  return {
    moth: ledger
      ? V(0, H * 0.025, W * 0.96)
      : small
        ? V(0, H * 0.17, W * 0.86)
        : V(-W * 0.1, H * 0.03, H * 0.82),
    thread: small ? -w + 58 : W * 0.125,
    quiet: small ? [V(0, -H * 0.26, W * 0.5, H * 0.16)] : [V(W * 0.3, 0, W * 0.17, H * 0.36)],
    lace: [
      ...rosette(small ? 0 : -W * 0.1, small ? H * 0.17 : H * 0.03, small ? W * 0.62 : H * 0.56, seed + 21, {
        rings: 2,
        hole: 0.72,
        a: 0.55,
      }),
    ],
  };
}
export function dark(W, H, small, seed) {
  return {
    quiet: small ? [V(0, -H * 0.16, W * 0.5, H * 0.3)] : [V(-W * 0.26, 0, W * 0.22, H * 0.42)],
    lace: [...rosette(W * 0.2, H * 0.05, Math.min(W, H) * 0.5, seed + 33, { rings: 5, a: 0.5 })],
  };
}
export function tiny(W, H, small, seed) {
  return {
    quiet: [],
    lace: [...rosette(0, 0, Math.max(W, H) * 0.52, seed + 55, { rings: 9, hole: 0.05, a: 0.95, w: 1.1 })],
  };
}
export function last(W, H, small, seed, n, ledger, clear = H) {
  const u = ledger ? 1.12 : Math.max(0.14, Math.min(W / 378, (H - 215) / 610, (clear - 24) / 405));
  return {
    press: small ? V(0, H / 2 - 34 - 226 * u, u * 0.62) : V(-W * 0.225, -H * 0.01, (H / 760) * 1.02),
    quiet: small ? [V(0, -H * 0.25, W * 0.5, H * 0.17)] : [V(W * 0.27, 0, W * 0.19, H * 0.34)],
    lace: [
      ...rosette(small ? 0 : -W * 0.225, small ? H / 2 - 230 * u : 0, small ? 208 * u : H * 0.52, seed + 81, {
        rings: 5,
        hole: 0.1,
        a: 0.9,
        w: 1.05,
      }),
      ...rosette(
        small ? W * 0.3 : W * 0.3,
        small ? -H * 0.3 : -H * 0.02,
        small ? W * 0.3 : H * 0.42,
        seed + 90,
        { rings: 4, a: 0.5, ink: 1 },
      ),
    ],
  };
}
