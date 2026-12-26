/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the moon is made of, as flat sides: fifteen plates and a core that fit together into a ball, rocks, and splinters.
// A flat side is [x, y, z, how far out]. Lengths are in radii of the moon. Everything here is worked out once.
import { rng } from '../kit/shape.js';
import { about, add, D, dot, mul, unit } from '../space/vec.js';

const chance = rng(41);
const any = () => unit([chance() - 0.5, chance() - 0.5, chance() - 0.5]);

/* the map of the ground: a flat sheet that keeps every shape (x to the right, y ahead), touching the ball where you land */
export const onBall = (x, y) => {
  const s = (x * x + y * y) / 4;
  return [x / (1 + s), (1 - s) / (1 + s), -y / (1 + s)];
};

/* the middles of the plates: degrees from where you land, degrees round */
const middles = [
  [2, 200],
  [23, 8],
  [21, 74],
  [26, 140],
  [24, 214],
  [22, 292],
  [52, 30],
  [55, 88],
  [54, 150],
  [56, 214],
  [50, 268],
  [54, 326],
  [100, 60],
  [104, 180],
  [102, 300],
  [168, 20],
].map(([down, round]) => {
  const a = (down + (chance() - 0.5) * 7) * D;
  const b = (round + (chance() - 0.5) * 16) * D;
  return [Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)];
});

/* who is next to whom: many places on the ball are asked for their two nearest middles */
function neighbours() {
  const near = middles.map(() => new Set());
  for (let i = 0; i < 9000; i++) {
    const z = chance() * 2 - 1;
    const a = chance() * 6.2832;
    const r = Math.sqrt(1 - z * z);
    const close = middles.map((s) => dot(s, [r * Math.cos(a), z, r * Math.sin(a)]));
    let first = 0;
    let second = 1;
    close.forEach((x, j) => {
      if (x > close[first]) {
        second = first;
        first = j;
      } else if (j !== first && (x > close[second] || second === first)) second = j;
    });
    near[first].add(second);
    near[second].add(first);
  }
  return near;
}
const near = neighbours();
export const plates = middles.map((s, i) => ({
  s,
  axis: any(),
  turn: 1 + chance() * 1.4,
  // half way to each neighbour, and a floor
  sides: [
    ...[...near[i]].slice(0, 11).map((j) => [...unit(add(middles[j], s, -1)), 0]),
    [...mul(s, -1), -(0.5 + chance() * 0.1)],
  ],
}));
export const core = middles.slice(0, 12).map((s) => [...s, 0.47]);

/* a rock: twelve cuts at places spread over an egg of a by b by c */
function boulder(seed, a, b, c) {
  const q = rng(seed);
  return Array.from({ length: 12 }, (_, i) => {
    const z = 1 - (i + 0.5) / 6;
    const r = Math.sqrt(1 - z * z);
    const n = unit([
      r * Math.cos(i * 2.4) + (q() - 0.5) * 0.5,
      z + (q() - 0.5) * 0.4,
      r * Math.sin(i * 2.4) + (q() - 0.5) * 0.5,
    ]);
    return [...n, Math.hypot(n[0] * a, n[1] * b, n[2] * c) * (0.8 + 0.16 * q())];
  });
}

/* a clear slab, 2a wide, 2b high, 2c thick, with broken corners */
export function plank(seed, a, b, c) {
  const q = rng(seed);
  const off = (k) => k * (q() - 0.5);
  const sides = [
    [1, off(0.1), off(0.25), a],
    [-1, off(0.1), off(0.25), a],
    [off(0.05), 1, off(0.3), b],
    [off(0.05), -1, off(0.3), b],
    [0, 0, 1, c],
    [off(0.1), off(0.4), -1, c],
  ].map(([x, y, z, far]) => [...unit([x, y, z]), far]);
  for (const [sx, sy] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    const n = unit([sx * (b + 0.15 * q() * b), sy * (a * (0.35 + 0.5 * q())), 0.15 * c]);
    const bite = b * (0.1 + 0.3 * q()) * Math.abs(n[0]) * 1.2;
    sides.push([...n, Math.abs(n[0]) * a + Math.abs(n[1]) * b - bite + Math.abs(n[2]) * c]);
  }
  const lip = (0.8 * b + 0.7 * c) / 1.063;
  sides.push([...unit([0.015, 0.8, 0.7]), lip - c * 0.26], [...unit([-0.012, -0.8, 0.7]), lip - c * 0.22]);
  return sides;
}

/* rocks that lie about where you land: across, ahead, how large */
export const stones = [
  [0.215, 0.205, 0.024],
  [-0.235, 0.235, 0.034],
  [-0.255, 0.16, 0.01],
  [0.33, 0.29, 0.05],
  [-0.075, 0.262, 0.011],
  [0.12, 0.245, 0.008],
  [-0.17, 0.125, 0.0065],
  [0.175, 0.118, 0.0045],
].map(([x, y, size], i) => {
  const u = onBall(x, y);
  return {
    u,
    size,
    sides: boulder(70 + i, size * 1.15, size * (0.7 + 0.3 * chance()), size),
    turned: about(any(), chance() * 6),
    on: middles.reduce((best, v, j) => (dot(v, u) > dot(middles[best], u) ? j : best), 0), // the plate it lies on
  };
});

/* and splinters that come out from between the plates */
export const splinters = Array.from({ length: 16 }, (_, i) => {
  const size = 0.018 + 0.07 * chance() * chance();
  return {
    way: unit([(chance() - 0.5) * 1.5, 0.9, -chance() * 0.9 - 0.1]),
    size,
    sides: boulder(200 + i, size * 1.2, size * 0.8, size * 0.75),
    axis: any(),
    pace: 0.5 + chance() * 1.1,
    spin: 0.3 + chance(),
    late: chance() * 0.3,
  };
});
