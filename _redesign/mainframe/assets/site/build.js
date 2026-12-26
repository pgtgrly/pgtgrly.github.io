/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Short words for building models out of parts: everything is put down relative to one place.
import { place, reach, rod, times } from './joints.js';

export const PAINT = {
  black: [0.012, 0.012, 0.018],
  night: [0.035, 0.03, 0.06],
  steel: [0.42, 0.44, 0.5],
  ivory: [0.72, 0.66, 0.54],
  beige: [0.56, 0.5, 0.4],
  orange: [0.9, 0.2, 0.03],
  teal: [0.02, 0.3, 0.3],
  violet: [0.12, 0.07, 0.22],
  red: [0.6, 0.03, 0.05],
};
export const GLOW = {
  orange: [1, 0.33, 0.055],
  green: [0.42, 1, 0.1],
  cyan: [0.05, 0.62, 1],
  violet: [0.5, 0.2, 1],
  red: [1, 0.09, 0.3],
  amber: [1, 0.56, 0.17],
  pale: [0.75, 1, 0.8],
  ivory: [1, 0.86, 0.66],
};

export function bench(at = [0, 0, 0], face = 0) {
  const base = place(at, [0, face, 0]);
  const parts = [];
  const put =
    (shape) =>
    (where, half, coat, o = {}) => {
      const p = {
        shape,
        half: Array.isArray(half) ? half : [half, half, half],
        round: 0.05,
        kind: 'paint',
        rough: 0.45,
        coat,
        ...o,
        m: times(base, place(where, o.turn)),
      };
      parts.push(p);
      return p;
    };
  // a line of rods through some points
  const line = (points, thick, coat, o = {}) =>
    points.slice(1).map((b, i) => {
      const { m, long } = rod(reach(base, points[i]), reach(base, b));
      const p = {
        shape: 'stick',
        half: [thick, long + thick * 0.4, thick],
        round: 0,
        kind: 'light',
        glow: 2,
        coat,
        ...o,
        m,
      };
      parts.push(p);
      return p;
    });
  return {
    parts,
    base,
    box: put('box'),
    can: put('can'),
    bowl: put('bowl'),
    line,
    world: (p) => reach(base, p),
  };
}

// a rope that hangs between two points
export const sag = (a, b, deep, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [0, 1, 2].map((d) => a[d] + (b[d] - a[d]) * k - (d === 1 ? deep * 4 * k * (1 - k) : 0));
  });

// the mug that is always put down where it should not be: coffee, a handle, and steam that never quite stops
export function mug(b, [x, y, z], s) {
  return [
    b.can([x, y + 0.5 * s, z], [0.36 * s, 0.5 * s, 0.36 * s], GLOW.ivory, {
      kind: 'lit',
      glow: 0.8,
      round: 0.06 * s,
    }),
    b.can([x, y + 0.97 * s, z], [0.29 * s, 0.05 * s, 0.29 * s], [0.05, 0.02, 0.008], {
      round: 0.01,
      rough: 0.08,
      glow: 0.2,
    }),
    ...b.line(
      [
        [x + 0.34 * s, y + 0.75 * s, z],
        [x + 0.62 * s, y + 0.7 * s, z],
        [x + 0.62 * s, y + 0.35 * s, z],
        [x + 0.34 * s, y + 0.25 * s, z],
      ],
      0.075 * s,
      GLOW.ivory,
      { kind: 'lit', glow: 0.9, shape: 'box', round: 0.07 * s },
    ),
  ];
}
