/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name’s own stop: its colours of the day, the tall lamp, and what stands round it.
import { live } from '../live.js';
import { phone } from '../stage.js';
import { part } from '../line/place.js';
import { painter } from '../line/colours.js';
import { across } from '../line/pour.js';
import { stand, lamp } from '../floor/lamps.js';
import { flower, strew } from '../floor/flowers.js';

const PALETTES = [
  ['yellow', 'orange', 'red', 'pink', 'violet'],
  ['blue', 'violet', 'pink', 'orange', 'yellow'],
  ['green', 'yellow', 'orange', 'red'],
  ['pink', 'red', 'orange', 'yellow', 'green'],
  ['violet', 'blue', 'green', 'yellow'],
];
export const today = () => PALETTES[(live.mornings - 1) % PALETTES.length];

export function hero(p) {
  const small = phone(),
    U = live.U,
    n = part('name'),
    xs = n.D.map((d) => d[0]),
    zs = n.D.map((d) => d[1]),
    e = {
      x1: Math.min(...xs) - U * 0.6,
      x2: Math.max(...xs) + U * 0.6,
      z1: Math.min(...zs) - U * 0.6,
      z2: Math.max(...zs) + U * 0.6,
    },
    half = p.w / 2,
    foot = p.h / 2;
  n.fill = painter(across(...today()));
  stand.visible = true;
  if (!small) {
    const lx = e.x1 + U * 2,
      rx = e.x2 - U * 2.7,
      y = e.z2 - U * 2;
    stand.position.set(rx, 0, y + U * 0.1);
    stand.scale.setScalar(0.36);
    lamp(rx, y + U * 0.1, { kind: 'brass', r: 0.36, at: 0.1 });
    lamp(lx, y - U * 0.4, { turn: 0.5, r: 0.052, at: 0.5 });
    lamp(lx + U * 1.9, y + U * 1.3, { turn: 1.2, r: 0.046, at: 1.1 });
    lamp(lx - U * 1.3, y + U * 1.6, { turn: -0.4, r: 0.046, at: 1.7 });
    flower(lx + U * 0.5, y + U * 1.35, 0.034);
    flower(lx - U * 0.25, y + U * 1.95, 0.027);
    flower(rx - U * 2.3, y + U * 0.3, 0.032);
    flower(rx - U * 1.7, y + U * 1, 0.026);
    strew(lx + 0.02, y + 0.08, 46, 0.1);
    strew(rx - 0.06, y + 0.02, 34, 0.09);
    const f = foot - U * 1.1;
    lamp(-half + U * 1.5, f, { turn: 0.2, r: 0.044, lit: 0 });
    lamp(-half + U * 3.4, f + U * 0.1, { turn: -0.3, r: 0.044, lit: 0 });
    lamp(half - U * 3.4, f + U * 0.1, { turn: 0.4, r: 0.044, lit: 0 });
    lamp(half - U * 1.5, f, { turn: -0.2, r: 0.044, lit: 0 });
  } else {
    const q = p.box('.say'),
      top = q.z + q.h / 2,
      room = Math.max(0.3, foot - top),
      y = top + room * 0.66,
      k = Math.min(0.34, room * 0.62);
    stand.position.set(half - k * 0.5, 0, y);
    stand.scale.setScalar(k);
    lamp(half - k * 0.5, y, { kind: 'brass', r: k, at: 0.1, power: 0.8 });
    lamp(half - 0.055, e.z1 + U * 2.6, { turn: -0.5, r: 0.034, at: 0.8, power: 0.7 });
    lamp(-half + 0.055, e.z1 + U * 9.4, { turn: 0.5, r: 0.034, at: 1.4, power: 0.7 });
    lamp(-half + 0.1, y - 0.055, { turn: 0.8, r: 0.046, at: 2 });
    lamp(-half + 0.235, y + 0.02, { turn: -0.2, r: 0.04, at: 2.6, power: 0.8 });
    lamp(-half + 0.1, y + 0.085, { turn: 0.3, r: 0.036, lit: 0 });
    if (room > 0.42) lamp(-half + 0.3, y + 0.12, { turn: -0.4, r: 0.034, lit: 0 });
    flower(-half + 0.165, y + 0.035, 0.028);
    flower(-half + 0.175, y - 0.015, 0.022);
    flower(-half + 0.045, y + 0.025, 0.021);
    flower(half - k * 0.96, y + 0.07, 0.024);
    strew(-half + 0.16, y + 0.02, 44, 0.07, 0.05);
    strew(half - k * 0.8, y + 0.06, 26, 0.07, 0.05);
  }
}
