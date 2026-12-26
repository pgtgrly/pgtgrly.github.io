/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What plants are put together from: a leaf with its veins, a stem, a petal, roots.
import { blend } from './dyes.js';
import { clamp, dice, mix, smooth, TAU } from './sums.js';

// how wide a leaf is on the way from its stalk to its tip
export const SHAPES = {
  lance: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.9),
  egg: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.58)), 0.72),
  spoon: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 1.5)), 0.8) * 0.96 + 0.05 * Math.sin(Math.PI * v),
  heart: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.42)), 0.62),
  blade: (v) => Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)), 0.6),
};

// a leaf. from: where its stalk ends. way: which way it points on the paper. bend: how much that changes on the way to the tip.
// tilt: how far it comes out of the paper. fold: how deep the middle lies. teeth, lobes: what is cut out of its edge
export function leaf(f, o) {
  const {
    from,
    way,
    long,
    wide,
    bend = 0,
    tilt = 0.12,
    dip = 0.5,
    fold = 0.3,
    roll = 0,
    shape = 'lance',
    teeth = 0,
    deep = 0.08,
    lobes = 0,
    joint = 0,
    us = 20,
    vs = 40,
    stalk = 0,
    colours = ['leaf', 'verdigris'],
    tone = 1.2,
    grows,
    ...rest
  } = o;
  const N = vs;
  const mid = [[...from]];
  const ways = [];
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    ways.push([way + bend * v, tilt - dip * 1.6 * v]);
    if (i < N) {
      const [a, t] = ways[i];
      const p = mid[i];
      const l = long / N;
      mid.push([
        p[0] + Math.cos(a) * Math.cos(t) * l,
        p[1] + Math.sin(a) * Math.cos(t) * l,
        p[2] + Math.sin(t) * l,
      ]);
    }
  }
  const width = SHAPES[shape];
  const edge = (v) => {
    let w = v < stalk ? 0.03 : width(clamp((v - stalk) / (1 - stalk)));
    if (lobes)
      w *= 1 - 0.5 * Math.pow(0.5 + 0.5 * Math.cos((v - stalk) * TAU * lobes), 1.5) * smooth(1, 0.7, v);
    if (teeth) w *= 1 - deep * (((v * teeth) % 1) + 0.1);
    return Math.max(0.004, w * wide);
  };
  f.skin({
    us,
    vs: N,
    joint,
    flip: true,
    at: (u, v) => {
      const i = Math.round(v * N);
      const p = mid[i];
      const [a] = ways[i];
      const s = u * 2 - 1;
      const w = edge(v) * s;
      const wave = 0.05 * wide * Math.sin(v * 19 + s * 2) * Math.abs(s);
      const up = Math.abs(w) * fold + wave;
      const c = Math.cos(roll);
      return [p[0] - Math.sin(a) * w * c, p[1] + Math.cos(a) * w * c, p[2] + up + w * Math.sin(roll)];
    },
    skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * ((long / wide) * 11) - Math.abs(u - 0.5) * 12],
    run: [0.32, 1, 1, 0.1],
    kind: 8,
    tone,
    dye: (u, v) =>
      blend(
        blend(colours[0], colours[1], 0.25 + 0.5 * v + 0.3 * Math.sin(u * 7 + v * 5)),
        colours[2] ?? 'gamboge',
        smooth(0.75, 1, Math.abs(u - 0.5) * 2) * 0.35 + 0.2 * smooth(0.8, 1, v),
      ),
    grows: grows ? (u, v) => mix(grows[0], grows[1], v * 0.85 + Math.abs(u - 0.5) * 0.3) : 0,
    ...rest,
  });
  return { tip: mid[N] };
}

// a woody shoot with knots, scars and little pits
export function shoot(
  f,
  { path, seed = 1, knots = 9, rings = 160, sides = 26, dye = ['sepia', 'soot'], ...rest },
) {
  const r = dice(seed);
  const at = Array.from({ length: knots }, (_, i) => (i + 0.35 + 0.3 * r()) / knots);
  f.tube({
    path,
    rings,
    sides,
    section: (a, t) => {
      let k = 1 + 0.035 * Math.sin(a * 5 + t * 30) + 0.03 * Math.sin(a * 3 - t * 57);
      for (const n of at)
        k +=
          0.34 * Math.exp(-Math.pow((t - n) * knots * 5.5, 2)) +
          0.05 * Math.exp(-Math.pow((t - n) * knots * 14, 2));
      return k;
    },
    dye: (u, v) =>
      blend(blend(dye[0], dye[1], 0.35 + 0.35 * Math.sin(v * 41 + u * 9)), 'leaf', 0.25 * smooth(0.55, 1, v)),
    kind: 3,
    run: [1, 0.12, 0, 1],
    tone: 1.08,
    ...rest,
  });
  return at;
}

// a bud: scales over each other, closed to a point
export function bud(f, { at, way, long, joint = 0, colours = ['leaf', 'madder'], grows }) {
  const [c, s] = [Math.cos(way), Math.sin(way)];
  const p = (d, w) => [at[0] + c * long * d, at[1] + s * long * d, at[2], long * w];
  f.tube({
    path: [p(0, 0.1), p(0.2, 0.27), p(0.45, 0.32), p(0.75, 0.2), p(1, 0.01)],
    joint,
    rings: 26,
    sides: 18,
    section: (a, t) => 1 + 0.07 * Math.sin(a * 3 + t * 12),
    dye: (u, v) => blend(colours[0], colours[1], 0.2 + 0.7 * v),
    kind: 1,
    grows: grows ? (u, v) => mix(grows[0], grows[1], v) : 0,
  });
}
