/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a four-legged animal runs: the angles of its bones all through one bound, and the shape of a leg made from them.
import { lengths, spline } from '../paint/brush.js';
import { sides } from './hair.js';

export const JOINT = 7; // how many points of a leg's line lie between two joints
const clamp = (v) => Math.max(0, Math.min(1, v));
const mixn = (a, b, k) => a + (b - a) * k;

/* A leg through one bound, from the moment it lands. Each row: when, then how its bones hang, in degrees: 0 is straight down, more is forward.
   Hind: thigh, shin, cannon, foot. Fore: upper arm, forearm, cannon, foot */
const HIND = [
  [0.0, 58, 6, 34, 62],
  [0.14, 34, -26, 2, 40],
  [0.28, 4, -50, -36, -30],
  [0.38, -12, -62, -58, -96],
  [0.5, 4, -86, -30, -112],
  [0.64, 40, -78, 14, -70],
  [0.8, 66, -40, 38, -10],
  [0.92, 70, -6, 44, 40],
];
const FORE = [
  [0.0, 2, 44, 42, 74],
  [0.13, -24, 6, 2, 44],
  [0.27, -40, -34, -38, -14],
  [0.38, -36, -30, -92, -140],
  [0.52, -14, 24, -104, -160],
  [0.68, 8, 62, -46, -112],
  [0.82, 16, 70, 34, -4],
  [0.92, 12, 58, 52, 52],
];
const RAD = Math.PI / 180;
// the bones at moment f, passing smoothly through the rows. spread: 1 is a full gallop, less is an easy one
export const stride = (kind, f, spread = 1) => {
  const rows = kind === 'hind' ? HIND : FORE;
  const p = ((f % 1) + 1) % 1;
  const n = rows.length;
  let i = n - 1;
  while (i && rows[i][0] > p) i--;
  const row = (j) => rows[((j % n) + n) % n];
  const when = (j) => row(j)[0] + Math.floor(j / n);
  const k = (p - when(i)) / (when(i + 1) - when(i));
  const [k2, k3] = [k * k, k * k * k];
  return [1, 2, 3, 4].map((c) => {
    const [a, b, d, e] = [row(i - 1)[c], row(i)[c], row(i + 1)[c], row(i + 2)[c]];
    const v = 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k2 + (3 * b - a - 3 * d + e) * k3);
    const mid = rows[1][c];
    return (mid + (v - mid) * spread) * RAD;
  });
};

// root: where it hangs from; bones: how long; flesh: half as thick as the leg is at each joint; tip: how far the body leans
export function limb(root, angles, bones, flesh, tip = 0) {
  const pts = [root];
  bones.forEach((l, i) => {
    const a = angles[i] - tip;
    const [x, y] = pts.at(-1);
    pts.push([x + Math.sin(a) * l, y + Math.cos(a) * l]);
  });
  const line = spline(pts, { n: JOINT });
  const L = lengths(line);
  const stops = pts.map((_, i) => L[Math.min(line.length - 1, i * JOINT)] / L.at(-1));
  const width = (k) => {
    let i = 0;
    while (i < stops.length - 2 && k > stops[i + 1]) i++;
    const q = clamp((k - stops[i]) / (stops[i + 1] - stops[i] || 1));
    // flesh sits high on each bone and is gone well before the next joint
    const e = i < 2 ? q ** 0.8 * (1.8 - 0.8 * q) : q * q * (3 - 2 * q);
    const knob = (j, w) => w * flesh[3] * Math.exp(-(((k - stops[j]) * 24) ** 2));
    return mixn(flesh[i], flesh[i + 1], clamp(e)) + knob(3, 0.3) + knob(2, 0.18);
  };
  const [p, q] = sides(line, width);
  return { pts, line, p, q };
}
