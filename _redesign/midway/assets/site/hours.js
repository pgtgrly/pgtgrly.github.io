/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The evening, from the last glow in the west to the hour when only the lamps are left.
//   zenith, horizon, west   the sky overhead, along the roofs, and what the sun left behind
//   air, thick              haze: its colour, and how much of it there is in a metre
//   power                   how strong the lamps are, against the sky
//   stars, clouds           how much of them is seen. haze: the light of the fair over the roofs
//   glowing                 the light on dust. dark: how black shadows are. card: the light on the boards with words
import { ease, mix } from './paintbox.js';

const HOURS = [
  {
    u: 0,
    zenith: [0.022, 0.05, 0.19],
    horizon: [0.52, 0.14, 0.13],
    west: [2.6, 0.72, 0.1],
    air: [0.27, 0.095, 0.12],
    thick: 0.0036,
    power: 1.05,
    stars: 0.12,
    clouds: 1,
    fairLight: 0.12,
    bright: 1.05,
    dark: 0.26,
    glowing: 0.055,
    card: [1.05, 0.98, 0.96],
  },
  { u: 0.5, zenith: [0.028, 0.04, 0.18], horizon: [0.44, 0.105, 0.18], west: [2.1, 0.44, 0.1], air: [0.24, 0.07, 0.13] },
  { u: 1, zenith: [0.022, 0.034, 0.15], horizon: [0.2, 0.09, 0.25], west: [0.85, 0.2, 0.16], air: [0.13, 0.07, 0.18], stars: 0.4, power: 1.15, clouds: 0.9, fairLight: 0.15 },
  { u: 2, zenith: [0.012, 0.026, 0.105], horizon: [0.05, 0.075, 0.2], west: [0.16, 0.09, 0.16], air: [0.045, 0.05, 0.12], stars: 0.75, power: 1.2, clouds: 0.75, bright: 1.1 },
  { u: 3, zenith: [0.005, 0.01, 0.036], horizon: [0.022, 0.03, 0.08], west: [0.03, 0.02, 0.05], air: [0.022, 0.022, 0.045], stars: 1, power: 1.2, clouds: 0.5, fairLight: 0.12, bright: 1.15 },
  { u: 4, zenith: [0.003, 0.005, 0.016], horizon: [0.012, 0.014, 0.032], west: [0, 0, 0], air: [0.012, 0.009, 0.014], power: 1.15, thick: 0.003 },
]; // prettier-ignore
for (let i = 1; i < HOURS.length; i++) HOURS[i] = { ...HOURS[i - 1], ...HOURS[i] };
const still = { westDir: [-0.93, 0.05, 0.36].map((v, i, a) => v / Math.hypot(...a)), moon: [0.86, 0.33, -0.38].map((v, i, a) => v / Math.hypot(...a)) }; // prettier-ignore

export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++;
  const a = HOURS[i],
    b = HOURS[i + 1],
    k = ease((u - a.u) / (b.u - a.u)),
    out = { ...still };
  for (const n in a)
    out[n] = Array.isArray(a[n]) ? a[n].map((v, j) => mix(v, b[n][j], k)) : mix(a[n], b[n], k);
  return out;
}
