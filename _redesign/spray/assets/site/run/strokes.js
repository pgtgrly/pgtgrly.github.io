/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor’s hand does to the wall.
import { now } from './now.js';
import { TAU } from '../spray/gl.js';
import { W, H, small, $, any, say } from './room.js';
import { drawn, hand } from './sheets.js';
import { bits } from './alive.js';
import { base, forget } from './layers.js';
import { pour, blankSheet, fill } from './stuck.js';

export const wallOf = () => (hand.walls[now.piece] ||= []),
  ready = () => {
    base(now.piece);
    fill(now.piece);
    if (!drawn[now.piece]) {
      blankSheet(now.piece);
      drawn[now.piece] = 1;
    }
  },
  X = (x) => Math.round((x / W) * 1e4),
  Y = (y) => Math.round((y / now.B.ground) * 1e4),
  note = (s) => {
    $('#say').textContent = s;
  };
export function paint(dt) {
  hand.rain = now.air.rain > 0.5;
  say.air(now.air.rain, now.lamp * now.air.top);
  if (hand.runs.length) hand.flow(Math.min(dt, 0.06));
  if (hand.out.length) {
    ready();
    pour(now.piece);
    const b = hand.box;
    if (b)
      now.patch = now.patch
        ? [
            Math.min(now.patch[0], b[0]),
            Math.min(now.patch[1], b[1]),
            Math.max(now.patch[2], b[2]),
            Math.max(now.patch[3], b[3]),
          ]
        : [...b];
    hand.box = null;
    forget(now.piece);
  }
}
export const chip = (x, y, rgb, v, s) => {
  const a = any() * TAU,
    w = v * (0.3 + any());
  bits.push({
    x,
    y,
    vx: Math.cos(a) * w,
    vy: Math.sin(a) * w - v * 0.4,
    a: any() * 6,
    va: (any() - 0.5) * 14,
    f: any() * 6,
    vf: (any() - 0.5) * 22,
    s: s * (small ? 0.7 : 1),
    n: Math.floor(any() * 4),
    rgb,
    life: 9,
    floor: now.B.ground + any() * (H - now.B.ground) * 0.5 + 4,
  });
  if (bits.length > 220) bits.shift();
};
export const dust1 = (x, y, r, v, rgb, a, life = 1.4) => {
  const g = any() * TAU,
    w = v * any();
  bits.push({ x, y, r, vr: r * 1.5, vx: Math.cos(g) * w, vy: Math.sin(g) * w, rgb, a, life });
};
