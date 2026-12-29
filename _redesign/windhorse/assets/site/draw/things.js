/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things of the studio: a cracked iron pot with a fuse, printing blocks with letters, a small canvas laced in its frame, and a penguin on a cloud.
import { P, mix } from '../paint/pigments.js';
import { arc, spline, swell } from '../paint/brush.js';
import { write } from '../kit/strokes.js';
import { loops } from '../marks.js';
import { tongue } from './fire.js';
import { box } from './book.js';
import { heap, billow, TONES } from './cloud.js';

const TAU = Math.PI * 2;
const W = 0.014;

// the pot: round, black, cracked. fuse: how much of it is left, 1 to 0; lit: is it burning
export function pot(B, { fuse = 1, lit = false, t = 0, swellUp = 0 } = {}) {
  const r = 0.62 * (1 + swellUp);
  const iron = mix(P.soot, P.indigo, 0.5);
  B.dots(arc(0, 0, r, 0, TAU, 30), 0.2, P.indigo, 0.6, { side: -1 });
  B.disc(0, 0, r, iron, { n: 34 });
  B.dots(arc(0, 0, r * 0.96, Math.PI * 1.05, Math.PI * 1.75, 16), r * 0.4, P.sky, 0.55, { side: 1 });
  B.dots(arc(0, 0, r, -0.4, Math.PI * 0.9, 20), r * 0.34, P.soot, 0.9, { side: 1 });
  B.gold(arc(0, 0, r * 0.86, 0, TAU, 34), W * 0.6);
  B.ink(arc(0, 0, r, 0, TAU, 34), W * 1.2, P.soot);
  // the crack, with the fire showing through
  const crack = [
    [-0.06, -0.58],
    [0.08, -0.34],
    [-0.1, -0.14],
    [0.12, 0.08],
    [-0.02, 0.26],
    [0.08, 0.44],
  ].map(([u, v]) => [(u * r) / 0.62, (v * r) / 0.62]);
  B.ink(crack, (k) => 0.045 * (1 - k * 0.7), P.lac);
  B.ink(crack, (k) => 0.026 * (1 - k * 0.7), P.orpiment);
  for (const [i, u, v] of [
    [1, 0.3, -0.3],
    [2, -0.34, -0.02],
    [3, 0.36, 0.2],
  ])
    B.ink([crack[i], [u, v]], (k) => 0.024 * (1 - k), P.orpiment);
  // two eyes
  for (const s of [-1, 1]) {
    B.disc(s * 0.27, 0.05, 0.085, P.chalk, { n: 14, squash: 1.2 });
    B.disc(s * 0.27 + 0.02, 0.07, 0.042, P.soot, { n: 10 });
  }
  // the neck and the fuse
  const neck = box(-0.17, -r - 0.12, 0.17, -r + 0.08);
  B.flat(neck, P.slate);
  B.dots([...neck, neck[0]], 0.08, P.soot, 0.7);
  B.ink(neck, W, P.soot, { closed: true });
  const cord = spline(
    [
      [0, -r - 0.1],
      [0.04, -r - 0.34],
      [0.24, -r - 0.46],
      [0.36, -r - 0.7],
    ],
    { n: 9 },
  );
  const n = Math.max(2, Math.round(cord.length * fuse));
  B.ink(cord.slice(0, n), 0.04, P.lac);
  B.ink(cord.slice(0, n), 0.027, P.straw);
  for (let i = 2; i < n - 1; i += 2)
    B.ink(
      [
        [cord[i][0] - 0.03, cord[i][1] + 0.02],
        [cord[i][0] + 0.03, cord[i][1] - 0.02],
      ],
      W * 0.6,
      P.earth,
    );
  // its spark has six arms, as an asterisk has
  const [x, y] = cord[n - 1];
  const s = lit ? 0.24 + 0.05 * Math.sin(t * 40) : 0.13;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + (lit ? t * 5 : 0.26);
    B.ink(
      [
        [x, y],
        [x + Math.cos(a) * s, y + Math.sin(a) * s],
      ],
      (k) => 0.045 * (1 - k * 0.5),
      P.lac,
    );
    B.ink(
      [
        [x, y],
        [x + Math.cos(a) * s, y + Math.sin(a) * s],
      ],
      (k) => 0.03 * (1 - k * 0.5),
      lit ? P.orpiment : P.minium,
    );
  }
  return [x, y];
}

// a wooden printing block, one unit wide, with a letter cut into its face
export function block(B, letter, which) {
  const wood = mix(P.clay, P.earth, 0.25);
  const face = [P.straw, P.blush, P.mint, P.pale, P.lilac][which % 5];
  const d = 0.13;
  const [front, top, side] = [
    box(-0.44, -0.42, 0.44, 0.46),
    [
      [-0.44, -0.42],
      [-0.44 + d, -0.42 - d],
      [0.44 + d, -0.42 - d],
      [0.44, -0.42],
    ],
    [
      [0.44, -0.42],
      [0.44 + d, -0.42 - d],
      [0.44 + d, 0.46 - d],
      [0.44, 0.46],
    ],
  ];
  B.dots([...front, front[0]], 0.16, P.indigo, 0.5, { side: -1 });
  B.flat(side, P.earth);
  B.flat(top, mix(P.clay, P.straw, 0.4));
  B.ink(side, W * 0.8, P.soot, { closed: true });
  B.ink(top, W * 0.8, P.soot, { closed: true });
  B.flat(front, wood);
  B.dots([...front, front[0]], 0.09, P.earth, 0.7);
  B.flat(box(-0.35, -0.33, 0.35, 0.37), face);
  B.dots([...box(-0.35, -0.33, 0.35, 0.37), [-0.35, -0.33]], 0.07, P.earth, 0.5);
  B.ink(box(-0.35, -0.33, 0.35, 0.37), W * 0.6, P.lac, { closed: true });
  const w = write(letter, { height: 0.44 });
  const k = Math.min(1, 0.46 / (w.box.w || 1));
  for (const s of w.strokes) {
    const l = s.map(([u, v]) => [u * k, 0.02 - v]);
    B.ink(l, 0.058, P.indigo);
    for (const [u, v] of [l[0], l.at(-1)]) B.disc(u, v, 0.058, P.indigo, { n: 9 });
  }
  B.ink(front, W, P.soot, { closed: true });
}

// a small canvas stretched and laced in a wooden frame, on two legs. s: half the canvas
export function frame(B, s, legs = 1.75) {
  const o = s * 1.32;
  const bar = 0.11;
  const wood = (a, b) => {
    const l = [a, [(a[0] + b[0]) / 2 + 0.01, (a[1] + b[1]) / 2 + 0.01], b];
    B.dots(l, bar * 2, P.indigo, 0.5);
    B.ink(l, bar, P.soot);
    B.ink(l, bar - W, mix(P.clay, P.earth, 0.35));
    B.dots(l, bar - W, P.earth, 0.9);
    B.ink(
      l.map(([u, v]) => [u - 0.03, v - 0.03]),
      W * 0.5,
      P.earth,
    );
  };
  wood([-o * 0.8, o * 0.9], [-o * 1.06, o * legs]);
  wood([o * 0.8, o * 0.9], [o * 1.06, o * legs]);
  // laces, from the cloth to the bars
  const n = 9;
  for (let i = 0; i < n; i++) {
    const k = -1 + ((i + 0.5) / n) * 2;
    for (const [a, b] of [
      [
        [k * s, -s],
        [(k + 0.11) * o * 0.94, -o],
      ],
      [
        [k * s, s],
        [(k + 0.11) * o * 0.94, o],
      ],
      [
        [-s, k * s],
        [-o, (k + 0.11) * o * 0.94],
      ],
      [
        [s, k * s],
        [o, (k + 0.11) * o * 0.94],
      ],
    ])
      B.ink([a, b], 0.016, P.shell);
  }
  wood([-o * 1.1, -o], [o * 1.1, -o]);
  wood([-o * 1.1, o], [o * 1.1, o]);
  wood([-o, -o * 1.1], [-o, o * 1.1]);
  wood([o, -o * 1.1], [o, o * 1.1]);
  for (const [u, v] of [
    [-o, -o],
    [o, -o],
    [-o, o],
    [o, o],
  ])
    for (const d of [-0.05, 0, 0.05])
      B.ink(
        [
          [u - 0.13, v + d - 0.05],
          [u + 0.13, v + d + 0.05],
        ],
        0.02,
        P.straw,
      );
  B.flat(box(-s, -s, s, s), P.shell);
  B.dots([...box(-s, -s, s, s), [-s, -s]], 0.06, P.earth, 0.5);
}
// the app's own picture on it, painted from its outline
export function sign(B, app, s, which, path = loops(app, 2)) {
  const [sky, body, dark, edge] = [
    [P.azurite, P.orpiment, P.minium, P.lac],
    [P.malachite, P.blush, P.rose, P.indigo],
    [P.cinnabar, P.straw, P.orpiment, P.lac],
    [P.violet, P.mint, P.leaf, P.indigo],
    [P.orpiment, P.sky, P.azurite, P.indigo],
  ][which % 5];
  const m = s * 0.94;
  B.flat(box(-m, -m, m, m), (_, y) => mix(sky, P.chalk, Math.max(0, y / m) * 0.3));
  B.dots([...box(-m, -m, m, m), [-m, -m]], s * 0.24, P.indigo, 0.6);
  // A little filigree around the painting echoes its movement.
  for (const side of [-1, 1]) {
    const wave = app.motion === 'pour',
      round = app.motion === 'orbit',
      pull = app.motion === 'attract';
    const stripe = (j) => {
      const q = j / 26;
      const x = wave
        ? q * 0.9 - 0.45
        : pull
          ? 0.7 + 0.09 * Math.sin(Math.PI * q)
          : round
            ? 0.59 + 0.17 * Math.cos(Math.PI * (q - 0.5))
            : 0.74;
      const y = wave ? -0.79 + 0.04 * Math.cos(q * 16) : 0.68 - q * 1.35;
      return [x * s * side, y * s * (wave ? side : 1)];
    };
    const line = Array.from({ length: 27 }, (_, i) => stripe(i));
    B.gold(line, W * 0.85);
    for (const i of [0, 26]) {
      const [x, y] = line[i];
      B.gold(arc(x, y, s * 0.034, 0, TAU, 8), W * 0.85);
    }
  }
  const all = path.map((l) => l.map(([x, y]) => [x * s * 1.5, -y * s * 1.5]));
  const within = ([x, y], loop) => {
    let on = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++)
      if (
        loop[i][1] > y !== loop[j][1] > y &&
        x < ((loop[j][0] - loop[i][0]) * (y - loop[i][1])) / (loop[j][1] - loop[i][1]) + loop[i][0]
      )
        on = !on;
    return on;
  };
  const size = (l) => Math.max(...l.map((p) => p[0])) - Math.min(...l.map((p) => p[0]));
  for (const l of [...all].sort((a, b) => size(b) - size(a))) {
    const hole = all.filter((o) => o !== l && within(l[0], o)).length % 2;
    if (!hole) B.dots([...l, l[0]], s * 0.14, P.indigo, 0.6, { side: way(l) > 0 ? -1 : 1 });
    B.flat(l, hole ? sky : (_, y) => mix(body, dark, Math.max(0, Math.min(1, y / s + 0.5)) * 0.7));
    if (!hole) B.dots([...l, l[0]], s * 0.16, dark, 0.8, { side: way(l) > 0 ? 1 : -1 });
    B.ink(l, W * 1.2, edge, { closed: true });
    if (!hole)
      B.gold(
        l.map(([x, y], i) => [
          x + (l[((i + l.length / 2) % l.length) | 0][0] - x) * 0.05,
          y + (l[((i + l.length / 2) % l.length) | 0][1] - y) * 0.05,
        ]),
        W * 0.5,
        { closed: true },
      );
  }
  for (const [x, y, r, k] of [
    [-0.62, 0.74, 0.24, 1],
    [0.6, 0.78, 0.2, 2],
  ])
    billow(B, heap(x * s, y * s, r * s, 3 + k, { n: 6 }), TONES[(which + k) % 5], {
      line: W * 0.8,
      gold: 0.12,
      seed: k,
    });
  B.gold(box(-m, -m, m, m), W, { closed: true });
  B.ink(box(-m, -m, m, m), W, edge, { closed: true });
}
const way = (l) =>
  l.reduce((s, p, i) => s + p[0] * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * p[1], 0);

// Fizz, who drops the letters: a small penguin sitting on a cloud
export function penguin(B, { t = 0, drop = 0 } = {}) {
  billow(B, heap(0, 0.62, 0.62, 5, { n: 8 }), TONES[1], { line: W, gold: 0.12, seed: 4 });
  const sway = 0.06 * Math.sin(t * 2);
  const at = ([u, v]) => [u + (0.5 - v) * sway, v];
  const loop = (pts) => spline(pts.map(at), { closed: true, n: 5 });
  const coat = mix(P.indigo, P.deep, 0.4);
  for (const s of [-1, 1]) {
    const a = 0.5 + 0.35 * Math.sin(t * 6) * drop + drop * 0.9;
    const wing = loop([
      [s * 0.3, -0.12],
      [s * (0.44 + 0.16 * a), 0.06 - 0.2 * a],
      [s * (0.46 + 0.28 * a), 0.26 - 0.42 * a],
      [s * 0.34, 0.2],
    ]);
    B.flat(wing, coat);
    B.ink(wing, W, P.indigo, { closed: true });
  }
  const body = loop([
    [0, -0.56],
    [0.27, -0.42],
    [0.32, -0.14],
    [0.38, 0.16],
    [0.28, 0.42],
    [0, 0.48],
    [-0.28, 0.42],
    [-0.38, 0.16],
    [-0.32, -0.14],
    [-0.27, -0.42],
  ]);
  B.flat(body, coat);
  B.dots([...body, body[0]], 0.12, P.sky, 0.45);
  const belly = loop([
    [0, -0.4],
    [0.14, -0.46],
    [0.24, -0.3],
    [0.2, -0.1],
    [0.27, 0.16],
    [0.18, 0.38],
    [0, 0.42],
    [-0.18, 0.38],
    [-0.27, 0.16],
    [-0.2, -0.1],
    [-0.24, -0.3],
    [-0.14, -0.46],
  ]);
  B.flat(belly, P.chalk);
  B.dots([...belly, belly[0]], 0.08, P.pale, 0.8);
  B.ink(belly, W * 0.6, P.indigo, { closed: true });
  B.ink(body, W * 1.1, P.indigo, { closed: true });
  for (const s of [-1, 1]) {
    const [x, y] = at([s * 0.11, -0.28]);
    B.disc(x, y, 0.036, P.soot, { n: 9 });
    B.disc(x + 0.01, y - 0.012, 0.012, P.chalk, { n: 6 });
    const f = loop([
      [s * 0.06, 0.44],
      [s * 0.24, 0.42],
      [s * 0.26, 0.52],
      [s * 0.08, 0.53],
    ]);
    B.flat(f, P.minium);
    B.ink(f, W * 0.8, P.lac, { closed: true });
  }
  const beak = [
    [-0.07, -0.22],
    [0.07, -0.22],
    [0, -0.12],
  ].map(at);
  B.flat(beak, P.orpiment);
  B.ink(beak, W * 0.8, P.lac, { closed: true });
}

// a burst of cloud in five colours, with fire in it. k: 0 just begun, 1 gone
export function burst(B, size, k, t) {
  const grow = 1 - (1 - Math.min(1, k * 2.2)) ** 3;
  const thin = Math.max(0, (k - 0.45) / 0.55);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.2;
    if (k < 0.7)
      tongue(
        B,
        Math.cos(a) * size * 0.5 * grow,
        Math.sin(a) * size * 0.4 * grow,
        size * (0.9 + 0.3 * (i % 2)) * grow * (1 - k),
        size * 0.2 * (1 - k),
        a,
        i % 2 ? 1 : -1,
        { t, line: W },
      );
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + (i % 2) * 0.4;
    const d = size * (0.75 + 0.25 * (i % 3)) * grow * (1 + thin * 0.5);
    const r = size * (0.42 - 0.03 * (i % 3)) * grow * (1 - thin) ** 0.7;
    if (r > 0.06)
      billow(B, heap(Math.cos(a) * d, Math.sin(a) * d * 0.72, r, 3 + i, { n: 7 }), TONES[i % 5], {
        line: W,
        gold: 0.12,
        seed: i,
        shadow: 0,
      });
  }
}
export { swell };
// The butter lamp which stands on the low table between games.
export function lamp(B, t) {
  const gold = (p) => {
    B.flat(p, (_, y) => mix(P.straw, P.orpiment, Math.min(1, Math.abs(y))));
    B.ink(p, W, P.lac, { closed: true });
  };
  gold([
    [-0.12, -0.36],
    [0.12, -0.36],
    [0.09, -0.2],
    [0.28, -0.07],
    [0.28, 0],
    [-0.28, 0],
    [-0.28, -0.07],
    [-0.09, -0.2],
  ]);
  gold(
    spline(
      [
        [-0.46, -0.62],
        [-0.3, -0.38],
        [0, -0.31],
        [0.3, -0.38],
        [0.46, -0.62],
        [0, -0.64],
      ],
      { closed: true, n: 5 },
    ),
  );
  B.gold(
    [
      [-0.4, -0.59],
      [0.4, -0.59],
    ],
    W * 2,
  );
  tongue(B, 0, -0.6, 0.74, 0.207, -Math.PI / 2, 1, { t });
}
