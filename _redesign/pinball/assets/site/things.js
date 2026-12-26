/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What can be pressed on the table, and what lies under the pointer.
import { BOMB, LANTERN, PERCH, REELS, SAUCER, bumpers, flippers, ramps, targets } from './table.js';
import { stand } from './figures.js';

const THINGS = [
  { what: 'bomb', p: [BOMB.x, BOMB.y, BOMB.z], r: 1.35 },
  { what: 'lantern', p: [LANTERN.x, LANTERN.y + 0.9, LANTERN.z], r: 1.05 },
  ...stand.map(([x, z], i) => ({ what: 'pair', i, p: [x, 2.6, z], r: 1.35 })),
  { what: 'pair', i: 2, p: [PERCH[0], 2.1, PERCH[1]], r: 0.9 },
  ...bumpers.map((b, i) => ({ what: 'bumper', i, p: [b.x, 1.5, b.z], r: 1.5 })),
  ...targets.map((t, i) => ({ what: 'target', i, p: [t.x, 0.6, t.z], r: 0.62 })),
  ...flippers.map((f, i) => ({ what: 'bat', i, p: [f.x + f.side * 1.4, 0.6, f.z + 0.6], r: 1.6 })),
  ...ramps.map((r, i) => ({ what: 'ramp', i, p: [r.x, 2.4, 0.9], r: 0.85 })),
  { what: 'drums', p: [REELS.x, 0, REELS.z], r: 1.4 },
  { what: 'hole', p: [SAUCER.x, 0, SAUCER.z], r: 0.7 },
];

// u, v: 0 to 1 across the window. extra: more things, such as the ball
export function find(view, u, v, extra = []) {
  const [w, h] = [innerWidth, innerHeight];
  let best = null;
  let least = 1;
  for (const thing of [...extra, ...THINGS]) {
    const [a, b] = view.spot(thing.p);
    const [c, d] = view.spot(thing.p.map((q, k) => q + view.right[k] * thing.r));
    const size = Math.hypot((c - a) * w, (d - b) * h);
    const far = Math.hypot((u - a) * w, (v - b) * h) / Math.max(size, 14);
    if (far < least) [best, least] = [thing, far];
  }
  return best;
}
// the place on the wood, or at some height over it
export function wood(view, u, v, high = 0) {
  const d = view.ray(u, v);
  if (d[1] > -0.02) return null;
  const t = (high - view.eye[1]) / d[1];
  return [view.eye[0] + d[0] * t, high, view.eye[2] + d[2] * t];
}
