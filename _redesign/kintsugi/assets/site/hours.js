/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of every place on the page, and the lens. One lamp hangs on a cord. It is let down as the evening goes on, and in
// the end it goes out.
//   lamp, lampCol       where it hangs and how bright. Its light is as strong as that 300 away from it
//   skyLow, skyHigh     the window. bounce: what comes back from the walls
//   gap, level, swell   the great crack: how wide, how high the gold stands in it under the glaze, and how it bulges
//   deepCol             how much light the gold gives, inside the crack
//   fill, pen, ember    how far gold has run, how far the name is written, how it glows in the dark
//   card                the light on the pieces with words. gleam: what the gold throws on Botch and Fetch
//   focus, open, soft   where the lens is sharp, how little of it is, how blurred the room behind is
import { ease, mix } from './paintbox.js';

const HOURS = [
  {
    u: 0,
    lamp: [-170, 330, 230],
    lampCol: [1.7, 0.98, 0.46],
    skyLow: [0.88, 0.76, 0.86],
    skyHigh: [0.26, 0.5, 1.3],
    bounce: [0.06, 0.035, 0.028],
    deepCol: 0,
    bright: 0.92,
    soft: 1.6,
    focus: 392,
    open: 0.0045,
    glow: 0.05,
    gap: 7,
    level: -14.4,
    swell: 0,
    fill: 0,
    pen: 0,
    ember: 0,
    night: 0,
    gleam: 0,
    dust: 1,
    card: [0.98, 0.92, 0.84],
  },
  { u: 0.5, focus: 160, open: 0.004, lamp: [-120, 300, 190] },
  { u: 1, focus: 280, open: 0.005, skyLow: [1.5, 1.15, 1.45], skyHigh: [0.4, 0.8, 2.0], lampCol: [1.25, 0.7, 0.32], lamp: [90, 330, 160], card: [0.86, 0.92, 1.05] },
  { u: 1.45, focus: 90, open: 0.005, lamp: [0, 250, 160], deepCol: 0.8 },
  { u: 1.75, focus: 16, open: 0.0011, deepCol: 1.25, lampCol: [0.75, 0.42, 0.2], skyLow: [1.0, 0.85, 1.1], skyHigh: [0.42, 0.75, 1.7], card: [1.02, 0.93, 0.8] },
  { u: 2, focus: 16, lamp: [20, 230, 200] },
  { u: 2.3, focus: 18, level: -12, gap: 6.4, deepCol: 1.35, gleam: 0.5 },
  { u: 2.6, focus: 150, open: 0.0025, gleam: 0.6, level: -0.6, gap: 3, deepCol: 0.9, lamp: [0, 200, 330], lampCol: [1.6, 0.72, 0.26], fill: 0 },
  { u: 2.85, level: 0, swell: 0.7, gap: 1.8, deepCol: 0, fill: 60, skyLow: [1.3, 0.55, 0.5], skyHigh: [0.2, 0.3, 0.95], bounce: [0.05, 0.04, 0.06] },
  { u: 3, focus: 150, open: 0.004, gleam: 0.5, lamp: [0, 168, 330], lampCol: [1.7, 0.7, 0.24], fill: 110, card: [1.05, 0.88, 0.76] },
  { u: 3.35, focus: 150, gleam: 0.5, fill: 170, lamp: [0, 120, 330], lampCol: [0.4, 0.2, 0.13], skyLow: [0.72, 0.36, 0.66], skyHigh: [0.16, 0.22, 0.72], bounce: [0.05, 0.035, 0.08], ember: 0.45, card: [0.8, 0.68, 0.72] },
  { u: 3.6, focus: 260, lampCol: [0.05, 0.02, 0.01], skyLow: [0.03, 0.035, 0.07], skyHigh: [0.016, 0.03, 0.085], bounce: [0.002, 0.003, 0.007], ember: 0.7, night: 0.7, pen: 0.1, gleam: 0.22 },
  { u: 4, focus: 366, open: 0.005, lampCol: [0, 0, 0], ember: 1.15, night: 1, pen: 1.1, gleam: 0.42, skyLow: [0.05, 0.07, 0.15], skyHigh: [0.02, 0.045, 0.13], dust: 0.4 },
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
  return out;
}
