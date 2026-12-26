/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hours: what colour the light is, and where it comes from.
import { clamp, mix } from '../kit/shape.js';
import { still } from '../page.js';
import { w } from '../world.js';

const NIGHT = {
  sun: [0.16, 0.24, 0.46],
  over: [0.012, 0.02, 0.07],
  low: [0.05, 0.075, 0.17],
  disc: [0.55, 0.65, 0.9],
  land: [0.006, 0.009, 0.016],
  lamp: 1,
  dark: 1,
};
// the sun's light, the sky overhead, the sky low down, the sun itself, the land; how much candles are needed; how dark it is
const DAY = [
  { at: 0, ...NIGHT },
  {
    ...NIGHT,
    at: 4.8,
    over: [0.02, 0.035, 0.1],
    low: [0.1, 0.12, 0.22],
    disc: [0.5, 0.6, 0.8],
    land: [0.01, 0.012, 0.02],
    dark: 0.8,
  },
  {
    at: 6,
    sun: [3.4, 1.7, 0.8],
    over: [0.2, 0.3, 0.62],
    low: [1.25, 0.7, 0.42],
    disc: [5, 2.4, 1],
    land: [0.05, 0.05, 0.06],
    lamp: 0.5,
    dark: 0,
  },
  {
    at: 8,
    sun: [5.2, 4.1, 2.7],
    over: [0.3, 0.52, 0.98],
    low: [1.12, 1.02, 0.86],
    disc: [6, 4.6, 3],
    land: [0.1, 0.15, 0.06],
    lamp: 0,
    dark: 0,
  },
  {
    at: 12,
    sun: [5.8, 5.3, 4.4],
    over: [0.34, 0.6, 1.1],
    low: [1.12, 1.12, 1.08],
    disc: [5, 4.6, 4],
    land: [0.12, 0.2, 0.07],
    lamp: 0,
    dark: 0,
  },
  {
    at: 16,
    sun: [5.6, 4.6, 3.1],
    over: [0.32, 0.54, 1.0],
    low: [1.12, 1.04, 0.9],
    disc: [6, 4.8, 3.2],
    land: [0.12, 0.17, 0.06],
    lamp: 0,
    dark: 0,
  },
  {
    at: 18.4,
    sun: [5.2, 2.5, 0.95],
    over: [0.22, 0.28, 0.62],
    low: [1.5, 0.74, 0.34],
    disc: [7, 3, 1],
    land: [0.07, 0.06, 0.05],
    lamp: 0.45,
    dark: 0,
  },
  {
    at: 19.8,
    sun: [1.0, 0.42, 0.34],
    over: [0.07, 0.08, 0.28],
    low: [0.62, 0.26, 0.3],
    disc: [1.6, 0.6, 0.5],
    land: [0.02, 0.02, 0.04],
    lamp: 1,
    dark: 0.2,
  },
  { at: 21, ...NIGHT },
  { at: 24, ...NIGHT },
];
const turn = (h) => ((h % 24) + 24) % 24;

export function hour(h) {
  h = turn(h);
  const i = DAY.findLastIndex((d) => d.at <= h),
    [a, b] = [DAY[i], DAY[i + 1] ?? DAY[0]],
    k = (h - a.at) / (b.at - a.at),
    out = {};
  for (const key of Object.keys(a))
    out[key] = Array.isArray(a[key]) ? a[key].map((v, n) => mix(v, b[key][n], k)) : mix(a[key], b[key], k);
  return out;
}
// where the sun is at an hour, in degrees round and up; after dark the moon takes the same road
export function road(h) {
  h = turn(h);
  const day = h > 5.2 && h < 20.2,
    u = day ? (h - 5.2) / 15 : ((h - 20.2 + 24) % 24) / 9;
  return [mix(-46, 46, u), 21 + (day ? 34 : 26) * Math.sin(u * Math.PI)];
}
// the daylight hour when the sun is nearest to a place in the sky
export function nearest(az, el) {
  let best = [1e9, w.hour];
  for (let h = 5.4; h < 20.1; h += 0.05) {
    const [a, e] = road(h),
      d = Math.abs(a - az) + Math.abs(e - el) * 0.15;
    if (d < best[0]) best = [d, h];
  }
  return best[1];
}
export function clock(h) {
  const m = (Math.round(h * 4) * 15) % 1440,
    H = Math.floor(m / 60);
  return `${((H + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`;
}
// the sun goes straight to where this hour has it
export const jump = () => {
  [w.az, w.el] = road(w.hour);
};
export function pass(dt) {
  if (w.held) return;
  if (w.goal !== null) {
    const d = ((w.goal - w.hour + 36) % 24) - 12;
    w.hour = turn(w.hour + Math.sign(d) * Math.min(Math.abs(d), dt * 7));
    if (Math.abs(d) < 0.05 || still) {
      w.hour = w.goal;
      w.goal = null;
    }
  } else if (!still && w.flow) {
    // the night is short, and while you read the light hardly moves
    const speed = w.near ? 0.012 : w.hour > 20.4 || w.hour < 4.6 ? 0.13 : 0.055;
    w.hour = turn(w.hour + dt * speed);
  }
  const [az, el] = road(w.hour);
  w.az += (az - w.az) * clamp(dt * (Math.abs(az - w.az) > 30 ? 9 : 3));
  w.el += (el - w.el) * clamp(dt * 3);
}
