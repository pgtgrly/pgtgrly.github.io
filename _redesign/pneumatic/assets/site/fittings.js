/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a plumber brings: bells, collars, clips. All brass, copper and lacquer.
import { mix, PI, TAU } from './paintbox.js';

export const BRASS = ['#ffd27a', { rough: 0.2, metal: 1 }],
  COPPER = ['#f0a070', { rough: 0.26, metal: 1 }],
  STEEL = ['#cfd8dc', { rough: 0.3, metal: 1 }];

// a matrix that stands on the pipe: across it, along it, towards the visitor
export const on = ({ p, t, n, a }, along = 1) => [
  a[0], along * t[0], along * n[0], p[0],
  a[1], along * t[1], along * n[1], p[1],
  a[2], along * t[2], along * n[2], p[2],
]; // prettier-ignore

// it opens upwards, from the pipe's width to `r`. The inside is lacquered
export function bell(c, from, r, long, { inside = '#e8452c', sides = 36 } = {}) {
  const line = [],
    back = [],
    n = 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      w = mix(from * 1.04, r, t ** 2.7 * 0.86 + t * 0.14);
    line.push([w, long * t]);
    back.unshift([w * 0.955, long * t + 0.5]);
  }
  c.paint(...BRASS).lathe(line, sides);
  // the rolled lip
  const lip = r * 0.045;
  c.lathe(Array.from({ length: 9 }, (_, i) => [r + lip * 1.2 * Math.sin((i / 8) * PI), long + lip - lip * Math.cos((i / 8) * PI) * 1.0]), sides); // prettier-ignore
  c.paint(inside, { rough: 0.3, gloss: 1 });
  c.lathe(back.map(([w, h], i) => [w, i ? h : long + lip * 2]), sides, { airs: back.map((_, i) => 1 - 0.95 * (i / n) ** 0.7) }); // prettier-ignore
  c.paint('#1c0503', { rough: 1 }).at([0, long * 0.2, 0], () => c.rod(from * 0.98, 1, 20));
}

// where two pieces of pipe meet: a ring with bolts
export function collar(c, r, { bolts = 6, long = 11, colour = COPPER } = {}) {
  const w = r * 1.34;
  c.paint(...colour).lathe(
    [[r, -long], [r * 1.14, -long], [r * 1.14, -3], [w, -3], [w, -3], [w, 3], [w, 3], [r * 1.14, 3], [r * 1.14, long], [r, long]], // prettier-ignore
    28,
  );
  c.paint(...BRASS);
  for (let i = 0; i < bolts; i++) {
    const a = ((i + 0.5) / bolts) * TAU;
    c.at([Math.sin(a) * r * 1.24, 0, Math.cos(a) * r * 1.24], () => c.rod(r * 0.085, 11, 6));
  }
}

// a clip that holds the pipe to the wall
export function clip(c, r, z) {
  c.paint(...COPPER).lathe([[r * 1.08, -5], [r * 1.12, -5], [r * 1.12, 5], [r * 1.08, 5]], 24); // prettier-ignore
  c.at([0, 0, -z / 2 - r * 0.4], () => c.box(r * 0.5, 9, z - r * 0.8, 1));
  c.at([0, 0, -z + 3], () => c.box(r * 1.9, 16, 5, 2));
}
