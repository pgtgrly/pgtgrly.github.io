/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is inside every plank here: one square of numbers that goes on at its other side. Four of them for each dot:
//   red    the years: pale wood of spring that darkens into the hard line of autumn, and stops there
//   green  the waves of maple: which way the fibres dip, 0.5 is straight on
//   blue   fine streaks along the fibres
//   alpha  slow clouds of colour, and pores
// The tree grew upwards (v), its years go from left to right (u). 7 ms on an M2 for 512 by 512.
import { random, sin, TAU, clip } from './paintbox.js';
const { floor } = Math;

export const TILE = 512,
  YEARS = 26; // in one tile

// soft noise that closes at the edges: `a` by `b` hills on the tile
function hills(a, b, seed) {
  const dice = random(seed),
    v = Float32Array.from({ length: a * b }, dice);
  return (x, y) => {
    const p = x * a,
      q = y * b,
      i = floor(p),
      j = floor(q),
      s = p - i,
      t = q - j,
      e = s * s * (3 - 2 * s),
      f = t * t * (3 - 2 * t);
    const i0 = ((i % a) + a) % a,
      i1 = (i0 + 1) % a,
      j0 = (((j % b) + b) % b) * a,
      j1 = ((((j + 1) % b) + b) % b) * a;
    const m = v[j0 + i0] + (v[j0 + i1] - v[j0 + i0]) * e,
      n = v[j1 + i0] + (v[j1 + i1] - v[j1 + i0]) * e;
    return m + (n - m) * f;
  };
}
export function* timber() {
  const S = TILE,
    dots = new Uint8Array(S * S * 4),
    dice = random(1737);
  const edges = [0];
  for (let i = 0; i < YEARS; i++) edges.push(edges.at(-1) + 0.6 + dice() ** 2 * 1.2);
  const whole = edges.at(-1),
    hard = edges.map(() => 0.62 + 0.38 * dice());
  const wander = hills(3, 4, 5),
    wave = hills(3, 17, 11),
    ripple = hills(7, 41, 12),
    lean = hills(4, 5, 13),
    fine = hills(180, 14, 14),
    finer = hills(400, 40, 15),
    cloud = hills(4, 3, 16),
    pore = hills(256, 34, 17);
  for (let y = 0; y < S; y++) {
    const v = y / S;
    let ring = 0;
    for (let x = 0; x < S; x++) {
      const u = x / S,
        k = (y * S + x) * 4;
      const across = (((u + 0.012 * (wander(u, v) - 0.5) + 0.004 * sin(TAU * v)) % 1) + 1) % 1,
        a = across * whole;
      while (ring && edges[ring] > a) ring--;
      while (edges[ring + 1] < a) ring++;
      const t = (a - edges[ring]) / (edges[ring + 1] - edges[ring]);
      const f = fine(u, v),
        g = finer(u, v),
        late = t > 0.94 ? 1 - (t - 0.94) / 0.06 : (t / 0.94) ** 6;
      dots[k] = 255 * clip(late * hard[ring] * (0.8 + 0.4 * f) + 0.06 * t);
      const w = wave(u, v + 0.045 * (lean(u, v) - 0.5));
      dots[k + 1] = 255 * clip(0.5 + 1.15 * (w - 0.5) + 0.35 * (ripple(u, v) - 0.5));
      dots[k + 2] = 255 * clip(0.5 + 0.55 * (f - 0.5) + 0.5 * (g - 0.5));
      const p = pore(u, v);
      dots[k + 3] = 255 * clip(0.55 + 0.6 * (cloud(u, v) - 0.5) - (p > 0.86 ? 0.35 : 0));
    }
    if (y % 24 === 23) yield;
  }
  return dots;
}
