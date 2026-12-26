/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What makes a camp in a meadow: a woven rug, a low painted table, a small bridge, bushes in flower, and the shade under things.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { arc, lift, spline, swell } from '../paint/brush.js';
import { flower, tuft } from './land.js';
import { wind } from './hair.js';

const TAU = Math.PI * 2;
const W = 0.013;

// dark dry dots on the grass under something w wide
export function shade(B, x, y, w, { colour = P.moss, high = 0.17, strong = 1 } = {}) {
  const l = Array.from({ length: 9 }, (_, i) => [x - w / 2 + (w * i) / 8, y]);
  for (const side of [-1, 1])
    for (const k of [1, 0.6])
      B.dots(l, (q) => high * k * Math.sin(Math.PI * q) ** 0.6, colour, strong, { side });
}
// flowers of one kind growing together
export function clump(B, x, y, s, colour, seed = 1) {
  const r = rng(seed);
  shade(B, x, y + 0.02, s * 2.3, { high: s * 0.22, strong: 0.8 });
  for (let i = 0; i < 9; i++)
    tuft(
      B,
      x + (r() - 0.5) * s * 2,
      y + (r() - 0.6) * s * 0.5,
      s * (0.35 + r() * 0.3),
      i % 2 ? P.moss : P.indigo,
      r,
    );
  const spots = Array.from({ length: 11 }, () => [x + (r() + r() - 1) * s * 0.95, y - r() * s * 0.75]).sort(
    (a, b) => a[1] - b[1],
  );
  for (const [u, v] of spots) {
    B.ink(
      [
        [u, v],
        [u + (r() - 0.5) * 0.04, y + 0.02],
      ],
      0.012,
      P.moss,
    );
    flower(B, u, v, s * (0.17 + r() * 0.07), colour, r);
  }
}
// a round bush with large blossoms
export function bush(
  B,
  x,
  y,
  s,
  { seed = 1, blossom = P.blush, heart = P.rose, dark = P.moss, mid = P.malachite } = {},
) {
  const r = rng(seed);
  shade(B, x, y + 0.02, s * 2.7, { high: s * 0.24 });
  const leaves = Array.from({ length: 34 }, () => {
    const a = Math.PI * (1.02 + 0.96 * r());
    const d = s * Math.sqrt(0.08 + r() * 0.92);
    return [x + Math.cos(a) * d * 1.15, y + Math.sin(a) * d * 0.85, a];
  }).sort((a, b) => a[1] - b[1]);
  B.flat(arc(x, y, s * 0.95, Math.PI, TAU, 14, 0.8), dark);
  for (const [u, v, a] of leaves) {
    const [c, q, l] = [Math.cos(a), Math.sin(a), s * (0.26 + r() * 0.12)];
    const leaf = [
      [0, 0],
      [0.35, -0.24],
      [1, 0],
      [0.35, 0.24],
    ].map(([m, n]) => [u + (m * c - n * q) * l, v + (m * q + n * c) * l]);
    B.flat(leaf, mix(mid, r() < 0.4 ? P.leaf : dark, 0.35 * r() + 0.2));
    B.ink(leaf, W * 0.6, P.indigo, { closed: true });
    B.ink([leaf[0], leaf[2]], W * 0.5, P.leaf);
  }
  for (const [u, v, k] of [
    [-0.55, -0.36, 0.3],
    [0.5, -0.3, 0.32],
    [0, -0.7, 0.34],
    [0.02, -0.16, 0.26],
  ])
    peony(B, x + u * s, y + v * s, k * s, blossom, heart);
}
export function peony(B, x, y, s, colour, heart) {
  for (const [n, d, k, c] of [
    [8, 0.68, 0.42, colour],
    [6, 0.38, 0.38, mix(colour, heart, 0.45)],
    [4, 0.14, 0.3, heart],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + d * 3;
      const [u, v] = [x + Math.cos(a) * s * d, y + Math.sin(a) * s * d * 0.92];
      B.disc(u, v, s * k, c, { n: 10 });
      B.ink(arc(u, v, s * k, a - 1.5, a + 1.5, 7), W * 0.7, P.lac);
    }
  B.disc(x, y, s * 0.14, P.orpiment, { n: 8 });
}

// a rug lying on the grass. x, y: its middle; w, h: how wide and how deep it looks
export function rug(B, x, y, w, h, seed = 1) {
  const at = (u, v) => [
    x + u * (w / 2) * (0.955 + 0.045 * v) + 0.012 * Math.sin(v * 5 + u * 9),
    y + v * (h / 2) + 0.018 * Math.sin(u * 7 + seed),
  ];
  const ring = (a, b, n = 18) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(at(-a + (2 * a * i) / n, -b));
    for (let i = 1; i <= 4; i++) out.push(at(a, -b + (2 * b * i) / 4));
    for (let i = n - 1; i >= 0; i--) out.push(at(-a + (2 * a * i) / n, b));
    for (let i = 3; i > 0; i--) out.push(at(-a, -b + (2 * b * i) / 4));
    return out;
  };
  const edge = ring(1, 1);
  B.dots(
    edge.map(([u, v]) => [u, v + 0.05]),
    0.2,
    P.moss,
    1,
    { side: -1 },
  );
  // fringes
  for (const s of [-1, 1])
    for (let i = 0; i <= 13; i++) {
      const [u, v] = at(s, -0.96 + (i / 13) * 1.92);
      B.ink(
        [
          [u, v],
          [u + s * 0.1, v + 0.015],
          [u + s * 0.19, v + 0.03 * Math.sin(i * 3)],
        ],
        0.018,
        i % 2 ? P.shell : P.straw,
      );
    }
  const [mx, my] = [0.18 / (w / 2), 0.1 / (h / 2)]; // a border's width across and down
  const bands = [[P.lac], [P.orpiment], [P.malachite], [P.straw], [P.azurite]];
  const steps = [0, 0.55, 0.85, 2.0, 2.3];
  bands.forEach(([c], i) => {
    const l = ring(1 - mx * steps[i], 1 - my * steps[i]);
    B.flat(l, c);
    B.ink(l, W * 0.7, P.indigo, { closed: true });
  });
  // the green border carries flowers and dashes by turns, the red one small steps
  const [bx, by] = [1 - mx * 1.42, 1 - my * 1.42];
  const n = Math.round(w * 2.6);
  for (const s of [-1, 1])
    for (let i = 0; i <= n; i++) {
      const [u, v] = at(-bx + (2 * bx * i) / n, s * by);
      if (i % 2)
        B.ink(
          [
            [u - 0.07, v],
            [u, v - 0.025],
            [u + 0.07, v],
          ],
          0.018,
          P.mint,
        );
      else
        for (let k = 0; k < 5; k++)
          B.disc(
            u + Math.cos((k / 5) * TAU) * 0.034,
            v + Math.sin((k / 5) * TAU) * 0.024,
            0.019,
            [P.blush, P.straw, P.minium][i % 3],
            { n: 6 },
          );
    }
  // the blue field: a net of fine lines, and a flower in every mesh
  const [fx, fy] = [1 - mx * 2.7, 1 - my * 2.7];
  const m = Math.max(3, Math.round(w / 1.05));
  for (let i = 0; i < m; i++) {
    const [u0, u1] = [-fx + (2 * fx * i) / m, -fx + (2 * fx * (i + 1)) / m];
    const mid = (u0 + u1) / 2;
    B.ink([at(u0, 0), at(mid, -fy), at(u1, 0), at(mid, fy)], 0.013, P.sky, { closed: true });
    const [x0, y0] = at(mid, 0);
    const c = [P.blush, P.straw, P.mint][i % 3];
    for (let k = 0; k < 8; k++)
      B.disc(
        x0 + Math.cos((k / 8) * TAU) * 0.13,
        y0 + Math.sin((k / 8) * TAU) * 0.075,
        0.05,
        k % 2 ? c : P.chalk,
        { n: 8, squash: 0.62 },
      );
    B.disc(x0, y0, 0.07, P.minium, { n: 9, squash: 0.62 });
    for (const s of [-1, 1])
      if (i) B.disc(...at(u0, s * fy * 0.72), 0.035, P.orpiment, { n: 7, squash: 0.7 });
  }
  B.dots([...edge, edge[0]], 0.1, P.indigo, 0.5);
}

// a low table, painted and gilt. y: where it stands. Returns the height of its top
export function table(B, x, y, w, high) {
  shade(B, x, y, w * 1.25, { colour: P.indigo, high: 0.14 });
  const top = y - high;
  const d = 0.24;
  const box = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  const face = box(x - w / 2 + 0.05, top + 0.1, x + w / 2 - 0.05, y - 0.05);
  B.flat(face, (_, v) => mix(P.cinnabar, P.lac, (v - top) / high));
  B.dots([...face, face[0]], 0.12, P.soot, 0.7);
  B.ink(face, W, P.soot, { closed: true });
  const n = 3;
  for (let i = 0; i < n; i++) {
    const [a, b] = [
      x - w / 2 + 0.14 + (i * (w - 0.28)) / n,
      x - w / 2 + 0.14 + ((i + 1) * (w - 0.28)) / n - 0.05,
    ];
    const panel = box(a, top + 0.19, b, y - 0.17);
    B.flat(panel, [P.azurite, P.malachite, P.azurite][i]);
    B.dots([...panel, panel[0]], 0.07, P.indigo, 0.7);
    B.gold(panel, W * 1.2, { closed: true });
    const [u, v] = [(a + b) / 2, (top + 0.19 + y - 0.17) / 2];
    for (const s of [-1, 1])
      B.gold(
        wind(u, v + 0.05, s > 0 ? -0.5 : Math.PI + 0.5, 0.36, s * -4.4, { n: 12, tight: 1.5 }),
        lift(0.024, 0.3),
      );
    B.disc(u, v - 0.02, 0.04, P.minium, { n: 9 });
  }
  // a scalloped skirt and feet
  for (const s of [-1, 1]) {
    const foot = [
      [x + s * (w / 2 - 0.05), y - 0.2],
      [x + s * (w / 2 + 0.03), y],
      [x + s * (w / 2 - 0.2), y],
      [x + s * (w / 2 - 0.16), y - 0.1],
    ];
    B.flat(foot, P.lac);
    B.ink(foot, W, P.soot, { closed: true });
  }
  const lid = [
    [x - w / 2 - 0.04, top + 0.08],
    [x - w / 2 + 0.1, top - d + 0.08],
    [x + w / 2 - 0.1, top - d + 0.08],
    [x + w / 2 + 0.04, top + 0.08],
  ];
  B.flat(lid, mix(P.cinnabar, P.minium, 0.35));
  B.dots([...lid, lid[0]], 0.09, P.lac, 0.7);
  B.gold(
    lid.map(([u, v], i) => [u + (i < 2 ? 0.08 : -0.08), v + (i === 0 || i === 3 ? -0.05 : 0.04)]),
    W * 0.8,
    { closed: true },
  );
  B.ink(lid, W, P.soot, { closed: true });
  const rim = box(x - w / 2 - 0.04, top + 0.08, x + w / 2 + 0.04, top + 0.15);
  B.flat(rim, P.orpiment);
  B.ink(rim, W, P.soot, { closed: true });
  return top - d * 0.45;
}

// a small arched bridge. Returns how high its planks are at x (0 beside it)
export const arch = (x, mid, half, rise) =>
  Math.abs(x - mid) < half ? rise * Math.cos(((x - mid) / half) * Math.PI * 0.5) ** 0.9 : 0;
export function bridge(B, x, y, half, rise, front = false) {
  const line = (up, k = 1) =>
    Array.from({ length: 15 }, (_, i) => {
      const u = x + (i / 7 - 1) * half * k;
      return [u, y - arch(u, x, half * 1.001, rise) - up];
    });
  if (!front) {
    const [a, b] = [line(0.26), line(-0.1)];
    B.dots(b, 0.3, P.indigo, 0.8);
    B.flat([...a, ...b.slice().reverse()], (u) =>
      mix(P.clay, P.earth, 0.35 + 0.25 * Math.abs(Math.sin(u * 9))),
    );
    for (let i = 1; i < 14; i++) B.ink([a[i], b[i]], W * 0.7, P.soot);
    B.ink(a, W, P.soot);
    B.ink(b, W * 1.4, P.soot);
  }
  // rails: posts with round heads, red bars between them
  const base = front ? -0.08 : 0.26;
  const [low, high] = [line(base + 0.2, 0.96), line(base + 0.4, 0.96)];
  for (const l of [low, high]) {
    B.ink(l, 0.036, P.lac);
    B.ink(l, 0.022, P.cinnabar);
  }
  for (let i = 1; i < 14; i += 3) {
    const [u, v] = line(base, 0.96)[i];
    B.ink(
      [
        [u, v + 0.02],
        [u, v - 0.5],
      ],
      0.048,
      P.lac,
    );
    B.ink(
      [
        [u, v + 0.02],
        [u, v - 0.5],
      ],
      0.034,
      i % 2 ? P.azurite : P.malachite,
    );
    B.disc(u, v - 0.55, 0.066, P.orpiment, { n: 11 });
    B.ink(arc(u, v - 0.55, 0.066, 0, TAU, 11), W * 0.8, P.lac);
  }
}
export { spline, swell };
