/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One night, in six moments: from nine in the evening to sunrise. Scrolling turns the hours.
import { mix, smooth } from './kit/shape.js';

// top, hor: the sky above and at the end of the street. lamp: the street lamps. win: how many windows are lit. sun: height, strength.
// rain. lum, fog: how bright the mist is by itself, and its colour. glow: how much it takes from the street behind it. ex: exposure
const HOURS = [
  {
    top: [0.004, 0.017, 0.072],
    hor: [0.05, 0.115, 0.3],
    lamp: [1.5, 0.74, 0.26],
    win: 0.62,
    sun: [-0.02, 0.1],
    rain: 0.75,
    lum: 0.115,
    fog: [0.4, 0.84, 1.75],
    glow: 0.4,
    ex: 1,
  },
  {
    top: [0.003, 0.005, 0.02],
    hor: [0.026, 0.02, 0.078],
    lamp: [1.5, 0.74, 0.28],
    win: 0.62,
    sun: [-0.3, 0],
    rain: 0.95,
    lum: 0.1,
    fog: [0.62, 0.72, 1.7],
    glow: 0.5,
    ex: 1,
  },
  {
    top: [0.004, 0.004, 0.012],
    hor: [0.036, 0.016, 0.046],
    lamp: [1.35, 0.66, 0.25],
    win: 0.46,
    sun: [-0.3, 0],
    rain: 1.1,
    lum: 0.095,
    fog: [0.86, 0.6, 1.5],
    glow: 0.5,
    ex: 1,
  },
  {
    top: [0.007, 0.009, 0.022],
    hor: [0.034, 0.042, 0.08],
    lamp: [1.35, 0.72, 0.3],
    win: 0.3,
    sun: [-0.3, 0],
    rain: 1.5,
    lum: 0.085,
    fog: [0.6, 0.98, 1.4],
    glow: 0.45,
    ex: 1,
  },
  {
    top: [0.018, 0.038, 0.15],
    hor: [0.25, 0.13, 0.23],
    lamp: [0.95, 0.55, 0.26],
    win: 0.2,
    sun: [-0.04, 0.22],
    rain: 0.18,
    lum: 0.15,
    fog: [0.95, 0.72, 1.4],
    glow: 0.38,
    ex: 0.95,
  },
  {
    top: [0.24, 0.42, 0.82],
    hor: [1.3, 0.76, 0.38],
    lamp: [0.02, 0.015, 0.01],
    win: 0.03,
    sun: [0.095, 1],
    rain: 0,
    lum: 0.27,
    fog: [0.95, 0.97, 1.12],
    glow: 0.4,
    ex: 0.84,
  },
];

export function hour(u) {
  const i = Math.min(4, Math.floor(u)),
    f = smooth(0.15, 0.85, u - i),
    out = {};
  for (const k in HOURS[0]) {
    const a = HOURS[i][k],
      b = HOURS[i + 1][k];
    out[k] = Array.isArray(a) ? a.map((v, j) => mix(v, b[j], f)) : mix(a, b, f);
  }
  return out;
}
