/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the page is on the river, and what the river is like there. `u` counts the stops: 1.5 is half way from the second to the
// third. One unit of the river is `k` px of the page. While words are in the window the river moves exactly with them, so that
// what they lie on can't slip. In the open water between two stops it moves faster than the page, and the camera is free.
//
//   const c = course(s)      after each layout
//   c.z(scroll)              which z is in the middle of the window
//   c.spot(x, y)             a place of the page, in px, on the river: [x, z], for things on the level of the words
//   c.table                  the river's shape for the card, WIDE by 2 numbers of four
//   c.shape(z), c.mood(z)    the same, for scripts
//   light(u)                 the light of that hour
import { clip, mix, ease, min, max, abs, sin } from './paintbox.js';

export const HIGH = 15, // units from the words' level up to the eye, as long as words are in the window
  LEVEL = 0.32, // the words lie so high above the water
  WIDE = 512; // samples of the river's shape
const FASTER = 2.6; // times as fast as the page, at most, and only in open water

const steady = (rows) => (u) => {
  let i = 0;
  while (i < rows.length - 2 && u > rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]],
    t = ease((u - a[0]) / (b[0] - a[0]));
  return a
    .slice(1)
    .map((v, k) => (Array.isArray(v) ? v.map((q, j) => mix(q, b[k + 1][j], t)) : mix(v, b[k + 1], t)));
};

// at u: where the middle runs and how wide it is, both in halves of the window, how deep, how steep the banks are
const BED = steady([
  [0, 0, 1.35, 3.4, 0.6],
  [0.3, 0.05, 1.1, 2.6, 0.7],
  [0.6, 0, 1.08, 1.5, 0.8],
  [1, 0, 1.12, 1.5, 0.8],
  [1.35, 0, 1.0, 1.7, 1.4],
  [1.5, 0, 0.8, 2.0, 3.6],
  [1.65, 0, 0.95, 1.7, 1.6],
  [2, 0, 1.08, 1.6, 0.8],
  [2.5, 0, 1.3, 1.9, 0.6],
  [3, 0, 1.12, 1.6, 0.8],
  [3.4, 0, 1.0, 1.9, 1.4],
  [3.6, 0, 1.2, 3, 2],
  [4, 0, 1.6, 4.2, 0.4],
]);
// how rough the water is there by itself, and how much foam it carries
const WILD = steady([
  [0, 0, 0],
  [0.3, 0.12, 0.05],
  [1, 0.1, 0.03],
  [1.3, 0.2, 0.12],
  [1.5, 0.55, 0.34],
  [1.7, 0.2, 0.12],
  [2, 0.09, 0.03],
  [2.5, 0.2, 0.06],
  [3, 0.12, 0.05],
  // the last fall: the pool into which it comes down, its threads, and the edge above. Up there it is still
  [3.3, 0.45, 0.3],
  [3.385, 0.95, 1.0],
  [3.42, 0.8, 2.0],
  [3.485, 0.6, 2.0],
  [3.505, 0.12, 0.1],
  [3.56, 0.03, 0.0],
  [4, 0, 0],
]);

export function course({ frames, W, H }) {
  const lane = lanes(W > H);
  const k = min(W / 7.6, H / 12.5),
    half = W / k / 2,
    last = frames.at(-1),
    end = last.end + H;
  // px of the page, and the z that is in the middle of the window then
  const px = [],
    zs = [],
    us = [];
  let z = 0;
  const STEP = 16;
  // open water: from the last word of a stop to the first of the next one
  const open = frames.slice(0, -1).map((f, i) => [i ? f.end + H * 0.86 : H * 0.1, i === frames.length - 2 ? frames[i + 1].top + H * 0.2 : frames[i + 1].top - H * 0.86]); // prettier-ignore
  for (let y = -H; y <= end; y += STEP) {
    px.push(y);
    zs.push(z);
    us.push(at(y));
    const gap = open.find(([a, b]) => y > a && y < b),
      t = gap ? (y - gap[0]) / (gap[1] - gap[0]) : 0;
    z += (STEP / k) * (1 + (FASTER - 1) * 4 * t * (1 - t) * (gap ? 1 : 0));
  }
  function at(y) {
    for (let i = 0; i < frames.length - 1; i++) {
      if (y <= frames[i].end) return i;
      if (y < frames[i + 1].top) return i + (y - frames[i].end) / (frames[i + 1].top - frames[i].end);
    }
    return frames.length - 1;
  }
  const where = (y) => {
    const i = min(px.length - 2, max(0, Math.floor((y - px[0]) / STEP)));
    return mix(zs[i], zs[i + 1], (y - px[i]) / STEP);
  };
  // the river begins in the middle of the first window
  const from = where(0);
  for (let i = 0; i < zs.length; i++) zs[i] -= from;
  const first = zs[0] - 40,
    long = zs.at(-1) + 30 - first,
    table = new Float32Array(WIDE * 2 * 4);
  let j = 0;
  for (let i = 0; i < WIDE; i++) {
    const q = first + (long * (i + 0.5)) / WIDE;
    while (j < zs.length - 2 && zs[j + 1] < q) j++;
    const u = mix(us[j], us[j + 1], clip((q - zs[j]) / (zs[j + 1] - zs[j]))),
      [c, w, d, b] = BED(u);
    table.set([c * half, w * max(half, 3.6), d, b], i * 4);
    table.set([...WILD(u), lane(u, q) * half, u], (WIDE + i) * 4);
  }
  const row = (r) => (q) => {
    const i = min(WIDE - 1.001, max(0, ((q - first) / long) * WIDE - 0.5)),
      a = Math.floor(i),
      t = i - a,
      o = (r * WIDE + a) * 4;
    return [0, 1, 2, 3].map((n) => mix(table[o + n], table[o + 4 + n], t));
  };
  return {
    k,
    H,
    half,
    first,
    long,
    table,
    z: where,
    // a box of the page, measured from the top of its stop
    box: (f, b) => {
      const mid = where(f.top),
        x = (px) => (px - W / 2) / k,
        zz = (py) => mid + (py - H / 2) / k;
      return { x0: x(b.x), x1: x(b.x + b.w), z0: zz(b.y), z1: zz(b.y + b.h) };
    },
    shape: row(0),
    mood: row(1),
  };
}

// where the koi keeps to, in halves of the window: beside what the words lie on, and a winding way between
const lanes = (wide) => {
  const at = steady([[0, 0], [0.12, 0], [0.86, wide ? 0.42 : 0.79], [1.12, wide ? 0.42 : 0.79], [1.5, 0.05], [1.86, wide ? -0.68 : -0.79], [2.12, wide ? -0.68 : -0.79], [2.5, 0], [2.86, wide ? 0.42 : 0.79], [3.1, wide ? 0.42 : 0.79], [3.4, 0], [4, 0]]); // prettier-ignore
  return (u, z) => {
    const free = min(1, 4 * abs((u % 1) * (1 - (u % 1)))) * clip((3.4 - u) * 4) * clip(u * 4);
    return at(u)[0] + free * 0.22 * sin(z * 0.21);
  };
};

/* ---- the light of the day ---- */
// way to the sun, its light, the sky above, the sky near the horizon, what the water itself glows with, what it swallows, leaves
const DAY = [
  // a still pool before the day comes
  [0, [0.10, 0.8, -0.60], [0.78, 0.74, 0.92], [0.012, 0.03, 0.075], [0.07, 0.11, 0.24], [0.0012, 0.0065, 0.012], [1.5, 0.95, 0.72], [0.004, 0.007, 0.012], 0.1, 0.6, 1.25, 1.0, 1.08], // prettier-ignore
  [0.26, [0.10, 0.8, -0.60], [0.8, 0.76, 0.92], [0.016, 0.04, 0.09], [0.1, 0.14, 0.26], [0.002, 0.012, 0.018], [1.3, 0.7, 0.55], [0.004, 0.009, 0.014], 0.2, 0.6, 1.25, 1.0, 1.08], // prettier-ignore
  // the sun comes over the trees
  [0.45, [-0.52, 0.72, -0.46], [1.86, 1.55, 1.08], [0.20, 0.40, 0.62], [0.70, 0.78, 0.74], [0.006, 0.085, 0.085], [0.75, 0.16, 0.15], [0.012, 0.03, 0.016], 0.95, 0.35, 0.9, 1.0, 1.12], // prettier-ignore
  [1, [-0.42, 0.82, -0.38], [1.86, 1.64, 1.28], [0.26, 0.50, 0.76], [0.66, 0.80, 0.82], [0.006, 0.105, 0.115], [0.62, 0.12, 0.11], [0.012, 0.03, 0.016], 1.0, 0.3, 0.86, 0.9, 1.12], // prettier-ignore
  // the gorge: green shade, and light in it that has come through leaves
  [1.5, [-0.25, 0.94, -0.22], [1.95, 1.85, 1.15], [0.12, 0.26, 0.30], [0.42, 0.62, 0.50], [0.006, 0.062, 0.050], [0.9, 0.24, 0.32], [0.006, 0.022, 0.012], 1.0, 0.55, 1.0, 1.1, 1.12], // prettier-ignore
  // late in the day everything is gold
  [2, [0.60, 0.62, -0.50], [2.42, 1.46, 0.59], [0.22, 0.32, 0.44], [0.95, 0.70, 0.42], [0.035, 0.070, 0.045], [0.42, 0.22, 0.42], [0.03, 0.026, 0.012], 1.0, 0.35, 0.88, 1.0, 1.14], // prettier-ignore
  [2.5, [0.70, 0.42, -0.58], [2.73, 1.36, 0.43], [0.20, 0.22, 0.34], [1.15, 0.66, 0.32], [0.055, 0.055, 0.025], [0.40, 0.30, 0.62], [0.035, 0.022, 0.012], 1.0, 0.35, 0.86, 1.1, 1.14], // prettier-ignore
  [3, [0.66, 0.36, -0.66], [2.48, 0.9, 0.38], [0.17, 0.15, 0.34], [1.05, 0.46, 0.36], [0.050, 0.030, 0.040], [0.55, 0.42, 0.42], [0.03, 0.014, 0.018], 0.9, 0.35, 0.9, 1.1, 1.14], // prettier-ignore
  // the last red, and spray
  [3.45, [0.6, 0.3, -0.74], [1.5, 0.62, 0.42], [0.09, 0.08, 0.26], [0.42, 0.24, 0.4], [0.014, 0.014, 0.04], [0.8, 0.6, 0.5], [0.012, 0.008, 0.02], 0.5, 0.35, 1.05, 1.2, 1.12], // prettier-ignore
  // the moon is up already, high over the edge: what leaps there has its shadow right under it
  [3.54, [0.16, 0.92, -0.26], [1.0, 0.72, 0.86], [0.035, 0.04, 0.15], [0.13, 0.11, 0.24], [0.003, 0.007, 0.022], [1.1, 0.75, 0.6], [0.006, 0.006, 0.014], 0.3, 0.3, 1.1, 1.2, 1.14], // prettier-ignore
  // night, and above the fall the water stands still
  [3.75, [-0.105, 0.8, -0.25], [0.72, 0.74, 1.0], [0.008, 0.018, 0.05], [0.045, 0.075, 0.17], [0.0008, 0.004, 0.009], [1.6, 1.05, 0.8], [0.003, 0.005, 0.01], 0.08, 0.5, 1.25, 1.2, 1.06], // prettier-ignore
  [4, [-0.105, 0.8, -0.25], [0.72, 0.74, 1.0], [0.008, 0.018, 0.05], [0.045, 0.075, 0.17], [0.0008, 0.004, 0.009], [1.6, 1.05, 0.8], [0.003, 0.005, 0.01], 0.08, 0.5, 1.25, 1.2, 1.06], // prettier-ignore
];
const hour = steady(DAY);
export function light(u) {
  const [sun, sunCol, zenith, horizon, scatter, absorb, leafy, net, leaves, exposure, corner, colour] =
      hour(u),
    n = Math.hypot(...sun);
  return { sunDir: sun.map((v) => v / n), sunCol, zenith, horizon, scatter, absorb, leafy, net, leaves, grade: [exposure, corner, 0, colour] }; // prettier-ignore
}
export { steady };
