/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip over the blog, a post and a page that is not there: silk, sky, snow, and cloud for the horse to run on.
import { P, mix } from '../paint/pigments.js';
import { bank } from '../draw/cloud.js';
import { BLUE, GREEN, SNOW, cones, mountain } from '../draw/land.js';
import { sun } from '../draw/fire.js';
import { mount } from '../draw/mount.js';

const SILK = [0.72, 0.95]; // how much of it is silk, on a wide window and on a narrow one

export function band({ B, F, narrow, w, h }) {
  const W = w + 2;
  const foot = h - 0.55;
  B.next(0, 0, { late: 0 });
  B.flat(
    [
      [-W, 0],
      [W, 0],
      [W, h + 1],
      [-W, h + 1],
    ],
    (_, y) => mix(P.azurite, P.sky, y < 1 ? 0 : 1),
  );
  const x = narrow ? 1.9 : w * 0.52;
  B.next(x, h * 0.55, { late: 0.9, depth: -0.6 });
  sun(B, x, h * 0.54, narrow ? 1.05 : 1.2);
  B.next(-w * 0.45, h * 0.6, { late: 0.1, depth: -0.4 });
  mountain(B, -w * 0.5, foot + 0.3, narrow ? 3.6 : 5.6, h * 0.5, SNOW, { seed: 3, n: narrow ? 7 : 11 });
  B.next(0, foot, { late: 0.2, depth: -0.2 });
  const n = Math.round(w * 1.1);
  cones(
    B,
    Array.from({ length: n }, (_, i) => ({
      x: -w + (2 * w * (i + 0.5)) / n,
      y: foot + 0.48, // below the torn edge, or the sky shows under them
      w: 2.2 + ((i * 7) % 5) * 0.2,
      h: 0.8 + ((i * 5) % 7) * 0.12,
      look: i % 3 === 1 ? BLUE : GREEN,
    })),
    { seed: 5 },
  );
  const many = Math.round(w * 1.25);
  const clouds = Array.from({ length: many }, (_, i) => ({
    x: -w + (2 * w * (i + 0.3)) / many + 0.3 * Math.sin(i * 5),
    y: foot + 0.16 * Math.sin(i * 2.3),
    r: 0.62 + 0.18 * Math.sin(i * 3.7),
    tone: (i * 3 + 1) % 5,
    tails: i % 2 ? [] : [[i % 4 ? 0.4 : -0.4, 0.22, i % 4 ? 2.2 : -2.2, 0.34]],
  }));
  bank(
    B,
    clouds.filter((_, i) => i % 2),
    { next: (c, i) => B.next(c.x, c.y, { late: 0.35 + (i % 4) * 0.1, depth: 0.1, sway: 0.03 }) },
  );
  bank(
    F,
    clouds.filter((_, i) => !(i % 2)).map((c) => ({ ...c, y: c.y + 0.34 })),
    { next: (c, i) => F.next(c.x, c.y, { late: 0.45 + (i % 4) * 0.1, depth: 0.7, sway: 0.03 }) },
  );
  B.next(0, 0, { late: 0 });
  mount(B, W, -3, SILK[narrow ? 1 : 0]);
  return { home: [x, h * 0.55, narrow ? 0.42 : 0.5, narrow ? 0.4 : 1.2], still() {} };
}
