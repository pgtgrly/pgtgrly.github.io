/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day outside, for every place on the page: a clear morning, noon behind the cloth of a tent, late gold, and a last red sun.
//   sun, sunCol        the way to it, and how bright it is
//   skyLow, skyHigh    the sky over the hills, and overhead. earth: what comes back from the ground
//   cloud, cloudy      the colour of the clouds, and how few there are
//   haze               how thick the air is. bright: how much light the lens lets in. glow: how much bright things shine over
//   focus, open        what is sharp, and how blurred the far distance is
//   inside             the light within the steel: warm from below, and blue from the slit
import { ease, mix } from './paintbox.js';
import { unit } from './eye.js';

const HOURS = [
  {
    u: 0,
    sun: [0.42, 0.6, -0.7],
    sunCol: [2.7, 2.1, 1.34],
    skyLow: [0.5, 0.7, 0.92],
    skyHigh: [0.05, 0.19, 0.62],
    earth: [0.24, 0.18, 0.1],
    cloud: [1.15, 1.1, 1.05],
    cloudy: 0.5,
    haze: 0.0011,
    bright: 0.92,
    glow: 0.06,
    focus: 60,
    open: 0.0015,
    stars: 0,
    wind: 0.8,
    warm: [1.0, 0.62, 0.26],
    cold: [0.3, 0.5, 0.85],
  },
  { u: 1, sun: [0.5, 0.55, -0.62] },
  { u: 2, sun: [0.2, 0.75, 0.5] },
  { u: 2.6, sun: [-0.62, 0.36, -0.62], sunCol: [3.1, 1.85, 0.8], skyLow: [0.86, 0.66, 0.44], skyHigh: [0.07, 0.19, 0.5], earth: [0.24, 0.16, 0.09], cloud: [1.35, 0.95, 0.62], haze: 0.0013 },
  { u: 3.2, sun: [-0.2, 0.2, -0.95], sunCol: [3.3, 1.35, 0.4], skyLow: [1.15, 0.46, 0.16], skyHigh: [0.09, 0.11, 0.36], earth: [0.2, 0.11, 0.08], cloud: [1.3, 0.5, 0.3], haze: 0.0017 },
  { u: 4, sun: [-0.6, 0.16, 0.8], sunCol: [0.55, 0.22, 0.2], skyLow: [0.46, 0.2, 0.33], skyHigh: [0.025, 0.045, 0.19], earth: [0.04, 0.03, 0.06], cloud: [0.6, 0.25, 0.32], haze: 0.002, stars: 0.8 },
]; // prettier-ignore
for (let i = 1; i < HOURS.length; i++) HOURS[i] = { ...HOURS[i - 1], ...HOURS[i] };

export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++;
  const a = HOURS[i],
    b = HOURS[i + 1],
    k = ease((u - a.u) / (b.u - a.u)),
    out = {};
  for (const n in a)
    out[n] = Array.isArray(a[n]) ? a[n].map((v, j) => mix(v, b[n][j], k)) : mix(a[n], b[n], k);
  out.sun = unit(out.sun);
  return out;
}
