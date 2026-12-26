/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// White water: foam curls in the same line as the clouds, wherever a fall runs against rock.
import { rng } from '../kit/shape.js';
import { P, mix } from '../paint/pigments.js';
import { lengths, lift, spline } from '../paint/brush.js';
import { billow, heap } from './cloud.js';
import { EARTH, crag } from './land.js';
import { wind } from './hair.js';

const FOAM = { rim: P.chalk, body: mix(P.pale, P.chalk, 0.62), fold: P.sky, line: P.azurite };
const puff = (B, x, y, r, seed) =>
  billow(B, heap(x, y, r, seed, { n: 6, squash: 0.8 }), FOAM, {
    line: 0.011,
    shadow: 0.2,
    gold: 0,
    seed,
    curl: 0.85,
    wind: 0.5,
  });

// course: the middle of the fall; width: half of it, as (0..1 down its length); ledges: where a rock stands in the water
export function foam(B, line, width, { seed = 1, every = 0.62, ledges = [], piece } = {}) {
  const r = rng(seed);
  const course = spline(line, { n: 12 });
  const L = lengths(course);
  const all = L.at(-1);
  const at = (d) => {
    const i = Math.max(
      1,
      L.findIndex((l) => l >= d),
    );
    const [a, b] = [course[i - 1], course[i]];
    return [
      a[0] + (b[0] - a[0]) * ((d - L[i - 1]) / (L[i] - L[i - 1] || 1)),
      a[1] + (b[1] - a[1]) * ((d - L[i - 1]) / (L[i] - L[i - 1] || 1)),
    ];
  };
  // which way the water runs there
  const way = (d) => {
    const [p, q] = [at(Math.max(0, d - 0.08)), at(Math.min(all, d + 0.08))];
    return Math.atan2(q[1] - p[1], q[0] - p[0]);
  };
  // long threads in the water that wind themselves up against the bank
  for (let d = 0.4, i = 0; d < all - 0.9; d += every * 0.6, i++) {
    const [x, y] = at(d);
    const a = way(d);
    const w = width(d / all);
    const s = i % 2 ? 1 : -1;
    if (i % 4 === 0) piece?.(x, y);
    const o = s * w * (0.02 + r() * 0.3);
    const l = wind(x - Math.sin(a) * o, y + Math.cos(a) * o, a, w * (1.7 + r()), s * (4.4 + r()), {
      n: 16,
      tight: 3.4,
    });
    B.ink(l, lift(0.034, 0.35), P.azurite, { strong: 0.9 });
    B.ink(l, lift(0.022, 0.35), P.chalk);
  }
  // foam along the rock: a run of curls that grow smaller as the water carries them
  for (const s of [-1, 1])
    for (let d = 0.3 + r() * 0.5, i = 0; d < all - 0.7; i++) {
      const n = 3 + Math.floor(r() * 4);
      const big = (0.13 + r() * 0.08) * Math.min(1, 0.55 + width(d / all));
      const lobes = [];
      piece?.(...at(d));
      for (let k = 0; k < n; k++) {
        const [x, y] = at(Math.min(all, d));
        const a = way(d);
        const q = big * (1 - (k / n) * 0.62);
        const o = s * (width(d / all) + q * 0.1);
        lobes.push({ x: x - Math.sin(a) * o, y: y + Math.cos(a) * o, r: q, curl: k % 2 === 0 });
        if (k < 2)
          lobes.push({
            x: x - Math.sin(a) * (o - s * q * 0.9) + Math.cos(a) * q * 0.5,
            y: y + Math.cos(a) * (o - s * q * 0.9) + Math.sin(a) * q * 0.5,
            r: q * 0.62,
            curl: true,
          });
        d += q * 1.25;
      }
      billow(B, lobes, FOAM, { line: 0.011, shadow: 0, gold: 0, seed: i * 7 + s + seed, wind: 0.5 });
      d += every * (0.35 + r() * 0.9);
    }
  for (const [d, k] of ledges) {
    const [x, y] = at(d);
    piece?.(x, y);
    crag(B, x + k * 0.14, y + 0.16, 0.44, 0.52, EARTH, { seed: Math.round(d * 10), line: 0.012 });
    for (const [u, v, s] of [
      [-0.26, 0.2, 0.17],
      [0.22, 0.24, 0.19],
      [-0.02, 0.33, 0.21],
    ])
      puff(B, x + k * 0.14 + u, y + v, s, Math.round(d * 7 + u * 90));
  }
}
// where it lands: a fan of foam, and spray in dry dots over it
export function landing(B, x, y, wide, { seed = 3, high = 2 } = {}) {
  const r = rng(seed);
  for (const [k, h] of [
    [1.7, high],
    [1.1, high * 0.7],
    [0.7, high * 0.45],
  ]) {
    const l = Array.from({ length: 11 }, (_, i) => [x + (i / 5 - 1) * wide * k, y + 0.1]);
    B.dots(l, (q) => h * Math.sin(Math.PI * q) ** 0.7, P.chalk, 1, { side: -1 });
  }
  for (let i = 0; i < 9; i++) {
    const q = i / 4 - 1;
    const a = -Math.PI / 2 + q * 1.15;
    const l = wind(x + q * wide * 0.5, y - 0.1, a, 0.8 + r() * 0.5, q < 0 ? -4.4 : 4.4, {
      n: 15,
      tight: 2.4,
    });
    B.ink(l, lift(0.05, 0.35), P.azurite);
    B.ink(l, lift(0.034, 0.35), P.chalk);
  }
  for (let i = 0; i < 9; i++) {
    const q = i / 4 - 1;
    puff(
      B,
      x + q * wide,
      y + 0.05 + 0.16 * (i % 2),
      (0.34 - 0.12 * Math.abs(q)) * (0.85 + r() * 0.3),
      40 + i,
    );
  }
}
