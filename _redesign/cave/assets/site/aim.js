/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the lamp ought to be: with the pointer or the finger, beside whatever the words point at, or at rest; never in front of
// the words.
import * as T from './kit/three.min.js';
import { clamp, mix } from './page.js';
import { apps } from './apps.js';
import { where } from './tour.js';
import { boxes } from './writing.js';

export const hand = { x: 0, y: 0, on: false }; // in pixels
export const look = { at: null }; // { x, y, z } on the wall, while a link in the words is pointed at
export const goal = new T.Vector3();
const rest = { x: 0, y: 0, z: 0 };
export function aim(L, e, land, t) {
  const v = clamp(where(), 0, L.at.length - 1);
  const [a, b, f] = [L.at[Math.floor(v)].lamp, L.at[Math.ceil(v)].lamp, v % 1];
  for (const k of ['x', 'y', 'z']) rest[k] = mix(a[k], b[k], f * f * (3 - 2 * f));
  if (apps.app && !apps.app.spell?.length) {
    const studio = clamp(1 - 2 * Math.abs(v - 1));
    rest.x += 0.14 * L.at[1].pic.w * studio;
    rest.y -= 0.048 * studio;
  }
  const to = look.at ?? rest;
  const free = !look.at && hand.on;
  let [x, y] = free
    ? [hand.x, hand.y]
    : [
        L.W / 2 + (to.x + 0.07 * Math.sin(t * 0.5) - e.x) * e.s,
        L.H / 2 - (to.y + 0.03 * Math.sin(t * 0.83) - e.y) * e.s,
      ];
  const big = L.at[1].s * 0.075; // half as wide as the lamp is on the screen
  for (const b of boxes()) {
    const [l, r, a, z] = [b.left - big - 14, b.right + big + 14, b.top - big - 8, b.bottom + big * 1.6];
    if (x < l || x > r || y < a || y > z) continue;
    const ways = [
      [l - x, 0],
      [r - x, 0],
      [0, a - y],
      [0, z - y],
    ].filter(([p, q]) => x + p > big && x + p < L.W - big && y + q > big * 1.4 && y + q < L.H - big);
    const [dx, dy] = ways.sort((p, q) => Math.abs(p[0] + p[1]) - Math.abs(q[0] + q[1]))[0] ?? [0, 0];
    x += dx;
    y += dy;
  }
  goal.set(e.x + (x - L.W / 2) / e.s, e.y - (y - L.H / 2) / e.s, 0);
  goal.z = land.high(goal.x, goal.y) * 0.8 + to.z;
  // it stands nearer to us than the wall, so it has to be nearer the middle to be seen there
  const k = 1 - goal.z / e.far;
  goal.x = e.x + (goal.x - e.x) * k;
  goal.y = e.y + (goal.y - e.y) * k - 0.03;
}
