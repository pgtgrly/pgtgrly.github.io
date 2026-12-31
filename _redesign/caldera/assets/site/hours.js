/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One night and one morning. What gives light changes four times: the fire, the lightning, the furnace, the sun.
//   zenith, horizon, air    the sky overhead, over the sea, and the haze. thick: how much haze is in a metre
//   sunDir, sunCol          at night this is a thin moon
//   fire                    how strong the lava lights what is round it. blaze: the fountain at the top
//   smoke, stars            how much of them there is
import { ease, mix, hypot } from './paintbox.js';

const HOURS = [
  {
    u: 0,
    zenith: [0.012, 0.012, 0.035],
    horizon: [0.085, 0.032, 0.05],
    air: [0.05, 0.016, 0.018],
    thick: 0.0011,
    sunDir: [-0.62, 0.5, 0.62],
    sunCol: [0.075, 0.10, 0.17],
    fire: 1,
    blaze: 1,
    smoke: 1,
    stars: 0.7,
    bright: 1,
    dayl: 0,
    shiver: 0.0016,
  },
  { u: 0.5, thick: 0.0016 },
  { u: 1, zenith: [0.02, 0.018, 0.045], horizon: [0.07, 0.045, 0.085], air: [0.035, 0.022, 0.042], blaze: 0.8, stars: 0.2, thick: 0.0014 },
  { u: 2, zenith: [0.02, 0.018, 0.03], horizon: [0.05, 0.04, 0.05], air: [0.05, 0.03, 0.02], blaze: 0.45 },
  { u: 3, blaze: 0 },
  { u: 4, zenith: [0.10, 0.26, 0.62], horizon: [0.72, 0.62, 0.52], air: [0.42, 0.50, 0.60], sunDir: [-0.82, 0.42, -0.36], sunCol: [3.1, 2.2, 1.35], fire: 0.6, blaze: 0, smoke: 0, stars: 0, dayl: 1, shiver: 0, thick: 0.0009 },
]; // prettier-ignore
for (let i = 1; i < HOURS.length; i++) HOURS[i] = { ...HOURS[i - 1], ...HOURS[i] };
for (const h of HOURS) h.sunDir = h.sunDir.map((v) => v / hypot(...h.sunDir));

export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++;
  const a = HOURS[i],
    b = HOURS[i + 1],
    k = ease((u - a.u) / (b.u - a.u)),
    out = {};
  for (const n in a)
    out[n] = Array.isArray(a[n]) ? a[n].map((v, j) => mix(v, b[n][j], k)) : mix(a[n], b[n], k);
  return out;
}
