/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One day, from the bottom to the top. Each hour says what colour the sky was dipped in and what light there is; between two hours they
// run into each other.
import { clamp, mix, smooth } from './gl.js';

// sun: where it stands, as an angle; high: how far down light comes over the crests; front: what light falls on the side towards us;
// peak: the mountain ahead, where it stands, how high, and how wide its foot is
const HOURS = [
  {
    u: 0, // first light
    sun: [0.06, 0.02],
    high: 0.2,
    light: [3.2, 1.95, 1.05],
    air: [0.12, 0.17, 0.37],
    front: [0.018, 0.028, 0.08],
    dips: [0.98, 0.79, 0.45, 0.95, 0.55, 0.3, 0.68, 0.27, 0.25, 0.27, 0.17, 0.3, 0.07, 0.09, 0.24],
    expose: 1.06,
  },
  {
    u: 0.3, // going down between the hills
    sun: [0.1, 0.04],
    high: 0.2,
    light: [2.2, 1.3, 0.8],
    air: [0.13, 0.17, 0.36],
    front: [0.03, 0.034, 0.08],
    dips: [0.95, 0.7, 0.45, 0.85, 0.45, 0.34, 0.5, 0.24, 0.32, 0.2, 0.15, 0.34, 0.06, 0.08, 0.24],
    expose: 1.1,
  },
  {
    u: 0.82, // the valley is still asleep
    sun: [-0.1, 0.24],
    high: 0.3,
    light: [0.5, 0.62, 1],
    air: [0.05, 0.085, 0.21],
    front: [0.022, 0.032, 0.085],
    dips: [0.42, 0.6, 0.9, 0.24, 0.38, 0.74, 0.13, 0.22, 0.55, 0.08, 0.13, 0.4, 0.05, 0.07, 0.28],
    expose: 1.15,
  },
  {
    u: 1.15,
    sun: [-0.1, 0.22],
    high: 0.3,
    light: [0.55, 0.62, 0.95],
    air: [0.055, 0.09, 0.21],
    front: [0.022, 0.032, 0.085],
    dips: [0.5, 0.6, 0.85, 0.28, 0.4, 0.74, 0.15, 0.22, 0.55, 0.08, 0.13, 0.4, 0.05, 0.07, 0.28],
    expose: 1.15,
  },
  {
    u: 1.85, // morning, across the gorge
    sun: [0.16, 0.1],
    high: 0.25,
    light: [3.3, 2.3, 1.15],
    air: [0.28, 0.36, 0.55],
    front: [0.075, 0.07, 0.1],
    dips: [1, 0.92, 0.66, 1, 0.8, 0.45, 0.96, 0.62, 0.42, 0.72, 0.5, 0.55, 0.36, 0.36, 0.6],
    expose: 1,
  },
  {
    u: 3, // noon on the stones
    sun: [0.12, 0.42],
    high: 0.5,
    light: [1.5, 1.4, 1.15],
    air: [0.36, 0.46, 0.64],
    front: [0.09, 0.1, 0.14],
    dips: [0.95, 0.93, 0.84, 0.66, 0.84, 0.92, 0.34, 0.62, 0.86, 0.17, 0.44, 0.76, 0.09, 0.27, 0.6],
    expose: 0.98,
  },
  {
    u: 4, // snow, with the sun just gone behind the ridge
    sun: [0.24, 0.16],
    high: 0.3,
    light: [0.85, 0.42, 0.44],
    air: [0.078, 0.105, 0.27],
    front: [0.026, 0.032, 0.08],
    dips: [1, 0.78, 0.62, 0.96, 0.5, 0.56, 0.62, 0.36, 0.66, 0.3, 0.27, 0.62, 0.12, 0.16, 0.46],
    expose: 1.12,
  },
  {
    u: 4.85, // the top
    sun: [0, 0.08],
    high: 0.2,
    light: [3.3, 2.6, 1.4],
    air: [0.6, 0.48, 0.4],
    front: [0.14, 0.115, 0.11],
    dips: [1, 0.97, 0.84, 1, 0.9, 0.62, 1, 0.8, 0.42, 0.99, 0.66, 0.34, 0.94, 0.48, 0.34],
    expose: 1.05,
  },
  {
    u: 5.12,
    sun: [0, 0.07],
    high: 0.2,
    light: [3.3, 2.6, 1.4],
    air: [0.6, 0.48, 0.4],
    front: [0.14, 0.115, 0.11],
    dips: [1, 0.97, 0.84, 1, 0.9, 0.62, 1, 0.8, 0.42, 0.99, 0.66, 0.34, 0.94, 0.48, 0.34],
    expose: 1.05,
  },
  {
    u: 5.32, // the sun goes
    sun: [0, -0.04],
    high: 0.2,
    light: [2.2, 0.9, 0.5],
    air: [0.16, 0.13, 0.28],
    front: [0.05, 0.04, 0.09],
    dips: [0.98, 0.5, 0.3, 0.8, 0.3, 0.32, 0.4, 0.18, 0.36, 0.14, 0.12, 0.34, 0.05, 0.06, 0.22],
    expose: 1.05,
  },
  {
    u: 5.52, // and night again
    sun: [0, -0.3],
    high: 0.2,
    light: [0.05, 0.04, 0.08],
    air: [0.03, 0.04, 0.1],
    front: [0.012, 0.014, 0.035],
    dips: [0.3, 0.3, 0.6, 0.2, 0.22, 0.52, 0.12, 0.15, 0.42, 0.08, 0.11, 0.34, 0.06, 0.08, 0.28],
    expose: 1,
  },
  {
    u: 5.8,
    sun: [0, -0.6],
    high: 0.2,
    light: [0, 0, 0],
    air: [0.012, 0.016, 0.045],
    front: [0.004, 0.005, 0.012],
    dips: [0.2, 0.2, 0.5, 0.16, 0.18, 0.46, 0.12, 0.14, 0.42, 0.08, 0.11, 0.34, 0.06, 0.08, 0.28],
    expose: 1,
  },
];
export const DARK = { light: [0, 0, 0], air: [0.006, 0.008, 0.022], front: [0.002, 0.0025, 0.007] };

const blend = (a, b, k) =>
  Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : typeof a === 'number' ? mix(a, b, k) : a;
export function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++;
  const [a, b] = [HOURS[i], HOURS[i + 1]];
  const k = smooth(0, 1, clamp((u - a.u) / (b.u - a.u)));
  const out = {};
  for (const n of Object.keys(a)) out[n] = blend(a[n], b[n], k);
  return out;
}
// before anything has started there is no day at all: k goes from 0, nothing, to 1, the hour as it is
export function dawn(h, k) {
  for (const n of Object.keys(DARK)) h[n] = blend(DARK[n], h[n], k);
  return h;
}

// where on the way round the end is, and what is left to be seen there: stars, then the stars as lamps on a river, then a thread
export function round(u) {
  return {
    stars: smooth(5.3, 5.56, u) * (1 - 0.45 * smooth(5.93, 5.985, u)),
    river: smooth(5.66, 5.94, u),
    over: smooth(5.46, 5.74, u) * Math.PI,
    look: smooth(5.2, 5.56, u),
    thread: smooth(5.88, 5.98, u),
  };
}
