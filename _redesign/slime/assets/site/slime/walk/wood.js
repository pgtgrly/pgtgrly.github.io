/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: out of food, it stands up on stalks, and the heads let go of their spores.
import { clamp, rng, smooth } from '../../kit/shape.js';
import { small } from '../page.js';
import { trip, throwUp } from './trip.js';
import { see } from './lens.js';
import { way, FOREST, END } from './road.js';

const NEAREST = [
    [-330, 270, 142],
    [232, 285, 150],
    [-190, 400, 104],
    [330, 390, 126],
    [-122, 520, 92],
    [152, 560, 100],
  ], // the ones in front: across, on from the end, how high
  MANY = small ? 90 : 170,
  GROUND = 0.155; // where the ground is on the screen by then, below the middle
const BEAD = 2,
  DROP = 3; // two more kinds of small thing: see things.glsl.js

let bodies = null,
  gone = false; // the first cloud
// does its head keep clear of the words in the middle?
const clear = (b) => {
  const { W, H } = trip,
    f = H * 1.22,
    z = b.d - END,
    r = ((b.h * b.w * 1.3) / z) * f,
    x = ((b.x - way(END + 40) * 0.92) / z) * f,
    y = H * GROUND - ((b.h * 1.08 - 64) / z) * f;
  return Math.abs(x) - r - ((b.h * 0.2) / z) * f > W * (small ? 0.5 : 0.29) || H * 0.5 + y - r > H * 0.37;
};
export const wood = () => {
  if (bodies) return bodies;
  const r = rng(31);
  bodies = NEAREST.map(([x, z, h]) => {
    const b = {
      x: way(END + 40) * 0.92 + x * (small ? 0.5 : 1),
      d: END + z,
      h: h * (small ? 0.74 : 1),
      s: r(),
      w: 0.2 + 0.07 * r(),
      late: r(),
    };
    for (let k = 0; k < 12 && !clear(b); k++) b.h *= 0.93;
    return b;
  });
  for (let i = 0; i < 3000 && bodies.length < MANY; i++) {
    const d = END + 240 + 1500 * Math.pow(r(), 1.5),
      x = way(d) + (r() - 0.5) * (small ? 900 : 2300) * (0.35 + (0.65 * (d - END)) / 1700),
      onWay = Math.abs(x - way(d)) < (small ? 34 : 70) + 26 * r();
    if (onWay || bodies.some((o) => Math.hypot(o.x - x, o.d - d) < (small ? 30 : 46))) continue;
    const s = r(),
      h = (small ? 62 : 82) * (0.55 + 0.95 * s * s + 0.25 * r()),
      b = { x, d, h, s: r(), w: 0.19 + 0.1 * r(), late: r() };
    if (clear(b)) bodies.push(b);
  }
  return bodies;
};
// how far it has stood up
const up = (b) =>
  smooth(0, 1, (trip.d - (FOREST - 640) - b.late * 260 - clamp(b.d - END, 0, 900) * 0.18) / 420);
export const puff = (b, n = 16) =>
  throwUp(b.x, b.d, b.h * 1.15, {
    n,
    fast: [46, 30],
    up: [14, 60],
    big: [1.6, 3.4],
    life: [5, 5],
    falls: false,
  });
const cloud = () => {
  for (const [k, n] of [
    [4, 130],
    [5, 70],
    [2, 60],
  ])
    throwUp(wood()[k].x, wood()[k].d - 10, wood()[k].h * 1.15, {
      n,
      fast: [150, 90],
      up: [10, 50],
      big: [1.1, 2.4],
      life: [8, 8],
      falls: false,
    });
};
export const breathe = (dt) => {
  const { d } = trip;
  if (d < FOREST) gone = false;
  else if (d > END - 60 && !gone) {
    gone = true;
    cloud();
  }
  if (d > FOREST + 100 && Math.random() < dt * 1.6) puff(wood()[(Math.random() * wood().length) | 0], 12);
};
// a finger among the heads. true when there were some
export const shake = (x, y) => {
  if (trip.d < FOREST - 250) return false;
  const near = wood()
    .map((b) => ({ b, p: see([b.x, -b.d, b.h]) }))
    .filter(({ p }) => p[2] > 60)
    .map(({ b, p }) => ({ b, off: Math.hypot(p[0] - x, p[1] - y) }))
    .sort((a, b) => a.off - b.off);
  if (!(near[0]?.off < 260)) return false;
  near.slice(0, 5).forEach(({ b }) => puff(b, 14));
  return true;
};
// drops on the ground between them
const drops = [];
const roll = rng(77);
for (let i = 0; i < 26; i++) {
  const d = END - 260 + roll() * 900;
  drops.push([
    way(d) + (roll() - 0.5) * (small ? 420 : 900),
    d,
    1.6 + 7 * (0.15 + 0.85 * Math.pow(roll(), 3)),
  ]);
}
export const asList = () => {
  const { d } = trip,
    out = { bodies: [], few: [], beads: [] };
  for (const [x, D, r] of drops) if (D > d + 320 && D < d + 900) out.beads.push(x, -D, r, 0.5, 1, 1, DROP, 0);
  if (d < FOREST - 700) return out;
  const ripe = smooth(FOREST - 500, END, d);
  for (const b of wood()) {
    const z = b.d - d,
      u = z < 20 ? 0 : up(b);
    if (u < 0.01) continue;
    const list = z < 620 && out.bodies.length < 8 * 46 ? out.bodies : out.few;
    list.push(b.x, -b.d, b.h, b.s, u, b.w, smooth(1.2, 2.2, b.s * 1.4 + ripe), 0);
    if ((b.s * 53) % 1 < 0.4 && z < 900)
      out.beads.push(b.x, -b.d, b.h, b.s, u, b.w, BEAD, 0.35 + ((b.s * 131) % 1) * 2.45);
  }
  return out;
};
