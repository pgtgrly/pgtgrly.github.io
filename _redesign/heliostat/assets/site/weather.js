/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hours of the page and what the moon does to them. Before sunrise, sunrise, morning, noon, afternoon; then the light
// turns cold and sharp, and goes out.
import { clip, ease, mix } from './paintbox.js';

const HOURS = [
  // before sunrise
  {
    zenith: [0.012, 0.022, 0.066],
    middle: [0.03, 0.05, 0.125],
    horizon: [0.15, 0.1, 0.15],
    stone: [0.045, 0.05, 0.1],
    chill: [0.01, 0.011, 0.03],
    bounce: [0.02, 0.02, 0.04],
    sand: [0.035, 0.04, 0.075],
    far: [0.05, 0.06, 0.12],
    near: [0.022, 0.028, 0.06],
    sunlit: 0,
    shade: 70,
    stars: 0.9,
    edge: 0.05,
    glare: 0.05,
  },
  // sunrise: the first stop
  {
    zenith: [0.085, 0.11, 0.27],
    middle: [0.66, 0.3, 0.4],
    horizon: [1, 0.58, 0.24],
    stone: [0.12, 0.09, 0.13],
    chill: [0.026, 0.016, 0.042],
    bounce: [0.16, 0.08, 0.05],
    sand: [0.2, 0.135, 0.13],
    far: [0.36, 0.24, 0.31],
    near: [0.16, 0.11, 0.18],
    sunlit: 0.75,
    shade: 13,
    stars: 0.1,
    edge: 0.5,
    glare: 0.42,
  },
  // morning
  {
    zenith: [0.1, 0.24, 0.47],
    middle: [0.45, 0.54, 0.64],
    horizon: [1, 0.79, 0.53],
    stone: [0.23, 0.155, 0.145],
    chill: [0.036, 0.022, 0.05],
    bounce: [0.2, 0.115, 0.06],
    sand: [0.52, 0.37, 0.25],
    far: [0.42, 0.42, 0.52],
    near: [0.26, 0.23, 0.31],
    sunlit: 0.95,
    shade: 10,
    stars: 0,
    edge: 0.34,
    glare: 0.4,
  },
  // noon
  {
    zenith: [0.085, 0.31, 0.6],
    middle: [0.36, 0.61, 0.81],
    horizon: [0.88, 0.87, 0.8],
    stone: [0.335, 0.215, 0.165],
    chill: [0.034, 0.028, 0.058],
    bounce: [0.22, 0.13, 0.065],
    sand: [0.74, 0.52, 0.33],
    far: [0.42, 0.52, 0.66],
    near: [0.3, 0.32, 0.42],
    sunlit: 1,
    shade: 7,
    stars: 0,
    edge: 0.24,
    glare: 0.35,
  },
  // afternoon, up in the air
  {
    zenith: [0.07, 0.27, 0.57],
    middle: [0.31, 0.57, 0.8],
    horizon: [0.98, 0.86, 0.68],
    stone: [0.31, 0.19, 0.145],
    chill: [0.03, 0.026, 0.058],
    bounce: [0.2, 0.115, 0.06],
    sand: [0.7, 0.48, 0.31],
    far: [0.4, 0.49, 0.65],
    near: [0.27, 0.28, 0.4],
    sunlit: 1,
    shade: 6,
    stars: 0,
    edge: 0.3,
    glare: 0.4,
  },
  // the last stop, if there were no moon
  {
    zenith: [0.06, 0.2, 0.45],
    middle: [0.29, 0.47, 0.68],
    horizon: [0.95, 0.76, 0.56],
    stone: [0.25, 0.2, 0.31],
    chill: [0.03, 0.032, 0.075],
    bounce: [0.18, 0.1, 0.055],
    sand: [0.6, 0.42, 0.3],
    far: [0.36, 0.42, 0.57],
    near: [0.22, 0.22, 0.33],
    sunlit: 1,
    shade: 6,
    stars: 0,
    edge: 0.34,
    glare: 0.5,
  },
];
// while the sun is covered: night above, and sunset all round the edge of the sky
const DARK = {
  zenith: [0.008, 0.013, 0.045],
  middle: [0.026, 0.036, 0.1],
  horizon: [0.62, 0.27, 0.13],
  stone: [0.055, 0.052, 0.085],
  chill: [0.009, 0.011, 0.034],
  bounce: [0.012, 0.01, 0.018],
  sand: [0.05, 0.045, 0.07],
  far: [0.05, 0.05, 0.1],
  near: [0.02, 0.022, 0.05],
  sunlit: 0,
  shade: 6,
  stars: 1,
  edge: 0.3,
  glare: 0,
};
const COLD = [0.6, 0.8, 1.16];
const NAMES = Object.keys(DARK);

const between = (a, b, t) => (typeof a === 'number' ? mix(a, b, t) : a.map((v, i) => mix(v, b[i], t)));

// `u`: where the page is. `dawn`: 0 before sunrise, 1 after it. `part`: how much of the sun is left, 1 to 0
export function weather(u, dawn, part) {
  const k = clip(u / 4) * 4 + 1,
    i = Math.min(HOURS.length - 2, Math.floor(k)),
    out = {};
  // how the light goes: slowly at first, then all at once
  const low = 1 - part,
    dim = mix(1, 0.46, ease(low * 1.02) ** 1.4),
    gone = ease((low - 0.86) / 0.14) ** 1.6;
  for (const name of NAMES) {
    let v = between(HOURS[i][name], HOURS[i + 1][name], ease(k - i));
    if (dawn < 1)
      v = between(HOURS[0][name], v, name === 'horizon' || name === 'glare' ? ease(dawn * 1.25) : ease(dawn));
    if (low > 0 && name !== 'shade' && name !== 'stars') {
      const c = ease(low * 1.15);
      v = typeof v === 'number' ? v * dim : v.map((x, j) => x * dim * mix(1, COLD[j], c));
    }
    out[name] = gone > 0 ? between(v, DARK[name], gone) : v;
  }
  return out;
}

// How much of the sun is left when a moon of the size `r` stands `d` away from its middle. In parts of the sun's radius
export function left(d, r) {
  if (d >= 1 + r) return 1;
  if (d <= Math.abs(r - 1)) return r >= 1 ? 0 : 1 - r * r;
  const a = Math.acos((d * d + 1 - r * r) / (2 * d)),
    b = Math.acos((d * d + r * r - 1) / (2 * d * r));
  const lens = a + r * r * b - 0.5 * Math.sqrt((-d + 1 + r) * (d + 1 - r) * (d - 1 + r) * (d + 1 + r));
  return 1 - lens / Math.PI;
}
