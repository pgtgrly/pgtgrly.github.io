/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tiny mineral globes with latitude bands, surface grain, a silver limb and reflected light.
import { sin, cos, min, max, PI, TAU, place, oval, random, paper, bloom, line } from './paintbox.js';
import { sphere, light, shade, ivory, gold, turn } from './forge.js';

// Opaque ground, middle pigment and translucent glaze of each sphere.
const enamel = {
  sun: [
    [229, 71, 3],
    [255, 154, 13],
    [255, 246, 133],
  ],
  moon: [
    [5, 9, 21],
    [15, 20, 38],
    [37, 44, 63],
  ],
  teal: [
    [10, 33, 60],
    [9, 148, 155],
    [131, 253, 206],
  ],
  blue: [
    [10, 18, 68],
    [36, 99, 190],
    [188, 233, 220],
  ],
  jade: [
    [9, 43, 56],
    [28, 138, 102],
    [209, 252, 161],
  ],
  ruby: [
    [91, 10, 42],
    [204, 36, 34],
    [255, 169, 91],
  ],
  honey: [
    [112, 31, 18],
    [224, 126, 51],
    [255, 236, 154],
  ],
  pearl: [
    [57, 62, 78],
    [177, 178, 179],
    [252, 241, 217],
  ],
};
const r = random(397);
const field = Float32Array.from({ length: 4096 }, () => r() - 0.5);
// A latitude crosses the same two rows of each noise field. Blend
// their 64 samples once, then interpolate across the globe horizontally.
const rows = new Float32Array(64 * 5);
function latitude(row, y) {
  const j = Math.floor(y);
  const lo = (j & 63) << 6,
    hi = ((j + 1) & 63) << 6;
  const v = y - j;
  for (let i = 0; i < 64; i++) rows[row + i] = field[lo + i] + (field[hi + i] - field[lo + i]) * v;
}
function grain(x, row) {
  const i = Math.floor(x);
  const a = rows[row + (i & 63)];
  return a + (x - i) * (rows[row + ((i + 1) & 63)] - a);
}
// Orthographic projection. Veins follow the globe's surface. The bright
// edge, front light and specular reflections follow its outward normal.
function bake(c, size, kind) {
  const [deep, base, bright] = enamel[kind];
  const sun = kind === 'sun',
    dark = kind === 'moon',
    stone = dark || kind === 'pearl';
  const contour = sun ? [68, 59, 21] : [79, 105, 146];
  const img = c.createImageData(size, size),
    px = img.data;
  const r = size * 0.5 - 1.5;
  for (let j = 1; j < size - 1; j++) {
    const y = (j + 0.5 - size * 0.5) / r;
    const b = Math.asin(y) * 6.7;
    latitude(0, b);
    latitude(64, 2.1 * b);
    latitude(128, 4 * b);
    latitude(192, 8.1 * b);
    latitude(256, 21 * b);
    const unroll = 1 / Math.sqrt(1 - y * y);
    for (let i = 1; i < size - 1; i++) {
      const x = (i + 0.5 - size * 0.5) / r;
      const d = x * x + y * y;
      if (d >= 1) continue;
      const z = Math.sqrt(1 - d);
      const a = Math.asin(x * unroll) * 7.1;
      const low = grain(a, 0) + 0.6 * grain(a * 2.1, 64);
      const medium = grain(4 * a, 128) + grain(a * 8.1, 192) * 0.64;
      const high = grain(a * 21, 256);
      const flow = stone ? 0 : sin(2.65 * b + 0.74 * a + low * 3.82);
      const detail = stone
        ? low * 0.58 + medium * 0.33 + high * 0.27
        : sin(0.51 * b + 0.32 * a) * 0.18 + flow * 0.19 + low * 0.32 + medium * 0.21 + high * 0.18;
      const dot = -0.455 * x - 0.595 * y + 0.662 * z;
      const half = max(0, -0.252 * x - 0.357 * y + 0.899 * z);
      const edge = (1 - z) * (1 - z) * (1 - z);
      const square = half * half,
        fourth = square * square,
        eighth = fourth * fourth;
      const sixteenth = eighth * eighth;
      const fortieth = sixteenth * sixteenth * eighth;
      const shine = stone ? 0 : eighth * fourth * square * 46 + fortieth * fortieth * half * 159;
      const light = sun ? 1 : 0.21 + 0.79 * max(0, dot);
      const burn = sun ? -0.13 + 0.57 * z + 0.19 * dot : 0.02;
      const tone = min(1.76, max(0, 0.81 + burn + detail));
      const at = (j * size + i) * 4;
      const gleam = dark ? 4.8 * dot : shine;
      for (let ch = 0; ch < 3; ch++) {
        const colour =
          tone > 1
            ? base[ch] + (tone - 1) * (bright[ch] - base[ch])
            : deep[ch] + tone * (base[ch] - deep[ch]);
        const rim = edge * contour[ch];
        px[at + ch] = colour * light + gleam + rim;
      }
      px[at + 3] = min(1, r * 0.5 * (1 - d)) * 255;
    }
  }
  c.putImageData(img, 0, 0);
}
export function planet(kind, r, n = 2) {
  // The mineral texture is softer than its machined brass rim.
  // Its resolution stays fixed when turning from portrait to landscape.
  const width = Math.ceil(min(318, 2 * r * min(n, r > 66 ? 0.992 : 1.21)));
  const ball = paper(width, width, (c) => bake(c, width, kind));
  return (c, x = 0, y = 0, k = 1) => {
    const R = r * k;
    c.drawImage(ball, x - R, y - R, 2 * R, 2 * R);
  };
}
let shadeBall;
export function drop(c, x, y, r) {
  shadeBall ??= paper(116, 116, (g) => {
    sphere(g, 58, 58, 58, bloom(g, 58, 58, 58, '#00000bc0', '#00000b9c', '#00000b66', '#00000b00'));
  });
  const d = 2.54 * r;
  c.drawImage(shadeBall, x - 1.06 * r, y - 0.96 * r, d, d);
}
// Only the front half of the rings crosses the planet. Both sizes
// share these two arcs, with a constant-width gold edge.
function semicircle(r) {
  const path = new Path2D();
  path.ellipse(0, 0, r, r * 0.222, 0, 0, PI);
  return path;
}
const belt = semicircle(1.76),
  rim = semicircle(1.98);
export function saturn(c, x, y, r, a, paint) {
  place(c, x, y, a, 1, () => {
    const m = turn(c, 0, 0, gold);
    oval(c, 0, 0, 1.76 * r, 0.392 * r, null, 0, shade, 8.6);
    oval(c, 0, 0, 1.76 * r, 0.392 * r, null, 0, m, 6.6);
    oval(c, 0, 0, 1.98 * r, 0.438 * r, null, 0, ivory, 1.5);
    paint(c);
    c.scale(r, r);
    line(c, belt, shade, 9.2 / r);
    line(c, belt, m, 6.8 / r);
    line(c, rim, ivory, 1.6 / r);
  });
}
export function starfield(c, r, seed, count) {
  const randomStar = random(seed);
  for (let i = 0; i < count; i++) {
    const d = r * Math.sqrt(randomStar()),
      a = randomStar() * TAU;
    const x = d * cos(a),
      y = d * sin(a);
    if (i % 17 === 0) light(c, x, y, 3 + 7 * randomStar(), ivory, 1.6);
    else sphere(c, x, y, 0.4 + randomStar() * 1.6, i % 3 ? '#fff5d4bd' : '#c6f9ffd7');
  }
}
