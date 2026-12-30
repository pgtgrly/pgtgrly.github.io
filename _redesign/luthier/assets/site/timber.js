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

// Soft noise that closes at the edges: `a` by `b` hills on the tile. Given a height it returns the whole row of dots at once
function hills(a, b, seed) {
  const dice = random(seed),
    v = Float32Array.from({ length: a * b }, dice),
    near = new Uint16Array(TILE),
    part = new Float32Array(TILE),
    line = new Float32Array(a + 1),
    row = new Float32Array(TILE);
  for (let x = 0; x < TILE; x++) {
    const p = (x / TILE) * a,
      s = p - floor(p);
    near[x] = floor(p);
    part[x] = s * s * (3 - 2 * s);
  }
  return (y) => {
    const q = y * b,
      j = floor(q),
      t = q - j,
      f = t * t * (3 - 2 * t),
      j0 = (j % b) * a,
      j1 = ((j + 1) % b) * a;
    for (let i = 0; i < a; i++) line[i] = v[j0 + i] + (v[j1 + i] - v[j0 + i]) * f;
    line[a] = line[0];
    for (let x = 0; x < TILE; x++) row[x] = line[near[x]] + (line[near[x] + 1] - line[near[x]]) * part[x];
    return row;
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
  // the waves of maple lean this way and that: rows of them, ready for the loop below
  const waves = Array.from({ length: S }, (_, y) => wave(y / S).slice());
  yield;
  for (let y = 0; y < S; y++) {
    const v = y / S,
      sway = 0.004 * sin(TAU * v),
      to = wander(v),
      f = fine(v),
      g = finer(v),
      r = ripple(v),
      l = lean(v),
      c = cloud(v),
      p = pore(v);
    let ring = 0;
    for (let x = 0; x < S; x++) {
      const k = (y * S + x) * 4;
      const a = ((x / S + 0.012 * (to[x] - 0.5) + sway + 1) % 1) * whole;
      while (ring && edges[ring] > a) ring--;
      while (edges[ring + 1] < a) ring++;
      const t = (a - edges[ring]) / (edges[ring + 1] - edges[ring]);
      const h = t / 0.94,
        late = t > 0.94 ? 1 - (t - 0.94) / 0.06 : h * h * h * h * h * h;
      dots[k] = 255 * clip(late * hard[ring] * (0.8 + 0.4 * f[x]) + 0.06 * t);
      const w = waves[(y + S + Math.round(0.045 * S * (l[x] - 0.5))) % S][x];
      dots[k + 1] = 255 * clip(0.5 + 1.15 * (w - 0.5) + 0.35 * (r[x] - 0.5));
      dots[k + 2] = 255 * clip(0.5 + 0.55 * (f[x] - 0.5) + 0.5 * (g[x] - 0.5));
      dots[k + 3] = 255 * clip(0.55 + 0.6 * (c[x] - 0.5) - (p[x] > 0.86 ? 0.35 : 0));
    }
    if (y % 48 === 47) yield;
  }
  return dots;
}
