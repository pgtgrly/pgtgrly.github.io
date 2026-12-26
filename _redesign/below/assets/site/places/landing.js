/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Not a stop: the landing at the head of the blog, of every post and of the page that isn't there. The same sheets, a handful of them,
// at the foot of a stair in the garden. On the page that isn't there Fetch has dug a hole, just to make sure.
import { FOCUS } from '../place.js';
import { lamppost } from '../things/iron.js';

const LILAC = [0.9, 0.78, 0.98];

// `v`: { w, h }: the size of the strip in units, `lost`: the page isn't there. `x`: where the lamp stands, `size`: its size
export const landing = (place, v, { x, lost, size }) => {
  const X = v.w / 2;
  const ground = -v.h / 2 + 1.05;
  const s = (z, title) => place.sheet(z, title);
  let q;
  q = s(-5, 'leaves against the glass');
  q.put(['creeper', 3, 4], X * 0.98, v.h / 2 + 0.6, { s: 0.55, sway: -0.3 });
  q.put(['fern', 17, { many: 6 }], -X * 1.02, -v.h / 2 - 0.5, { s: 0.7, sway: 0.5, turn: 0.2 });
  q = s(0, 'the bough');
  const long = 8.4;
  q.put(['bough', long], x + 0.4, ground, {});
  q.put(['lamppost'], x, ground, { s: size });
  q.lamp(x + lamppost.lantern[0] * size, ground + lamppost.lantern[1] * size, 4.6);
  q.put(['moss', 5, { wide: 2.6 }], x + 3.1, ground, { s: 0.6, hue: 1, moss: true });
  q.put(['bellflower', 9, 2], x - 2.6, ground, { s: 0.62, sway: 0.25, moss: true });
  if (lost) q.put(['luggage'], x + 3.4, ground, { s: 0.6 });
  q = s(0.8, 'behind it');
  q.put(['fern', 8, { many: 9 }], x + 1.9, ground + 0.05, { s: 0.55, sway: 0.4 });
  for (const [z, at, y, what, seed, k] of [
    [3, 0.66, 1.4, 'planter', 2, 0.75],
    [4.6, -0.7, 0.9, 'hoop', 6, 0.8],
    [6, 0.18, 2, 'hoop', 9, 0.8],
    [8, 0.92, 0.2, 'planter', 5, 0.95],
    [10, -0.36, 1.6, 'planter', 2, 1],
    [13, 0.5, 1.2, 'hoop', 6, 1.2],
  ])
    s(z, 'hanging gardens').put([what, seed], at * X, y, { s: k, sway: -0.05 });
  q = s(7, 'light');
  q.shaft(x + 1, 5.4, 2.4, 14, -0.3, LILAC, 0.42).mist(0, -3, v.w * 2.4, 3, 0.55);
  q = s(9, 'the sides');
  q.put(['cliff', 29], -X * 1.04, -4.6, { s: 1.2, foot: [-3, 3] });
  q.put(['cliff', 5], X * 1.04, -4.6, { s: 1.2, flip: true, foot: [-3, 3] });
  q = s(14, 'houses');
  q.put(['house', 47], -X * 0.72, -2.4, { s: 1.1, foot: [-1, 2] });
  q.put(['arches', 4], X * 0.3, v.h > 8 ? -2.8 : -1.2, { s: 1.1, foot: [1, 3] });
  q = s(19, 'further');
  q.put(['skyline', 3], 0, -1, { s: 2.2, foot: [0.4, 2] });
  place.motes(-3, 14, 36, v.w, v.h, LILAC);
  return { ground, stand: x + 0.75, far: FOCUS };
};
