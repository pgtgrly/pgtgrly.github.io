/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Oats as big as boulders. One lies under each talk, with a few more fallen against it, and one stands at each post like a milestone.
import { mix, rng } from '../../kit/shape.js';
import { small, still, $ } from '../page.js';
import { feed, starve } from '../mould/food.js';
import { trip, toNet } from './trip.js';
import { way, wide, mile, whose, talks, posts, spots } from './road.js';

const R = rng(23),
  SCALE = small ? 0.62 : 1,
  MANY = 10; // that somebody threw and that still lie about

// x: across. d: along. r: how big. tilt, spin: how it lies. cov: how much of it is under slime. seed: its own number
export const oat = (o) => ({
  cov: 0,
  seed: R() * 0.98 + ((R() * 31) | 0),
  tilt: 0.9,
  spin: 0,
  kin: 0,
  lift: 0,
  ...o,
});

// where the talks' oats lie, the first one nearest: [x, x on a phone, d, d on a phone, r, tilt, spin, its number]
const LIE = [
  [205, 255, 600, 560, 104, 1.05, 0.42, 2.13],
  [-124, -215, 880, 800, 128, 0.92, -0.38, 28.57],
  [-560, 120, 1270, 1120, 118, 1.16, 0.22, 5.82],
  [470, -60, 1130, 1330, 112, 0.84, -0.3, 14.31],
  [-330, 300, 690, 960, 86, 1.1, 0.5, 9.77],
  [130, -330, 1420, 1240, 108, 0.98, 0.12, 22.4],
];
// and what has fallen against them: [which, x, d, r, tilt, spin, its number]
const AGAINST = [
  [0, -74, -74, 58, 0.3, 2.1, 7.31],
  [1, 118, -52, 84, 1.24, 0.72, 20.44],
  [1, -112, -58, 58, 0.24, 0.4, 11.9],
  [2, 150, -44, 86, 0.52, -0.8, 3.27],
  [2, -118, -30, 60, 1.18, -0.9, 25.66],
];
// The columns read left to right. Preserve each oat's little cluster.
const titles = spots(talks);
export const talked = titles.map((el, i) => {
  const [x, px, d, pd, r, tilt, spin, seed] = LIE[i % LIE.length];
  return oat({ el, x: (small ? px : x) * wide, d: small ? pd : d, r: r * SCALE, tilt, spin, seed });
});
export const props = AGAINST.filter(([k]) => talked[k]).map(([k, x, d, r, tilt, spin, seed]) =>
  oat({ x: talked[k].x + x * SCALE, d: talked[k].d + d * SCALE, r: r * SCALE, tilt, spin, seed }),
);
if (!small) {
  for (let first = 0; first < talked.length; first += 3)
    talked
      .slice(first, first + 3)
      .sort((a, b) => a.x - b.x)
      .forEach((o, i) => (o.el = titles[first + i]));
}
export const miles = spots(posts).map((el, i) => {
  const side = i % 2 ? 1 : -1;
  return oat({
    el,
    side,
    d: mile(i),
    x: way(mile(i)) + side * 168 * wide,
    r: small ? 34 : 50,
    tilt: 0.7 + 0.45 * R(),
    spin: (R() - 0.5) * 1.3,
    kin: side > 0 ? 1 : 0,
  });
});
export const named = [...talked, ...miles];
export const standing = [...talked, ...props, ...miles];

// The oat stirs when its link receives focus.
for (const o of named) {
  const a = $('a', o.el);
  for (const [event, on] of [
    ['focus', true],
    ['blur', false],
  ])
    a.addEventListener(event, () => (o.loved = on));
}
// somebody throws one: it falls, and bounces
export const throwOat = (x, d, r) => {
  const kin = whose(x, d),
    o = oat({
      x,
      d,
      r,
      tilt: 0.35 + 0.5 * Math.random(),
      spin: Math.random() * 6.28,
      kin,
      falling: !still,
      v: 0,
      lift: still ? 0 : 190,
    });
  o.f = feed(trip.net, { x: toNet(x), y: d, far: 460, kin, loud: true });
  if (!o.f) return;
  trip.given.push(o);
  if (trip.given.length > MANY) starve(trip.net, trip.given.shift().f);
};
export const stir = (dt) => {
  for (const o of named) {
    if (!o.loved && !o.hop) continue;
    o.hop = Math.min(1, Math.max(0, (o.hop || 0) + (o.loved ? 4 : -4) * dt));
    o.lift = 7 * o.hop * Math.abs(Math.sin(trip.t * 5));
  }
  for (const o of trip.given) {
    if (!o.falling) continue;
    o.v += 620 * dt;
    o.lift -= o.v * dt;
    if (o.lift >= 0) continue;
    o.lift = 0;
    if (o.v > 90) o.v *= -0.28;
    else o.falling = false;
  }
};
// as the shaders want them: the big ones close by, and all the others
export const asList = () => {
  const { d, given } = trip,
    big = [],
    rest = [];
  const put = (list, o) => list.push(o.x, -o.d, o.r, o.seed, o.cov, o.tilt, o.spin, o.lift);
  for (const o of standing)
    if (o.d > d - 60 && o.d < d + 2600) put(o.r > 40 * SCALE && o.d < d + 1500 ? big : rest, o);
  for (const o of given) put(rest, o);
  return { oats: big, flakes: rest };
};
// slime piles up against them: the nearest twelve, as [x, y, r, how much and whose]
export const piles = () => {
  const { d, given } = trip,
    out = new Float32Array(48);
  [...standing, ...given]
    .filter((o) => o.d > d - 150 && o.d < d + 2600 && o.cov > 0.02 && !o.falling)
    .sort((a, b) => a.d - b.d)
    .slice(0, 12)
    .forEach((o, i) =>
      out.set([o.x, -o.d, o.r, (o.kin ? -1 : 1) * mix(0, 1, Math.min(1, o.cov / 0.4))], i * 4),
    );
  return out;
};
