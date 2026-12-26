/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot is a square wave that stands up: right angles only, and every move is made in steps.
import { clamp } from './kit/shape.js';
import { box } from './signal.js';
import { steps } from './curves.js';

export const HIGH = 3.4;
const beat = (t, n) => Math.floor(t * n) % 2;

// an arm: out from the shoulder, and then up or down. It is drawn as the outline of an L, with a clip for a hand
function arm(side, reach) {
  const way = reach > 0 ? 1 : -1,
    x = (v) => side * v,
    [near, far] = [1.17, 1.41],
    [first, last] = way > 0 ? [far, near] : [near, far],
    out = first === far ? 0.1 : -0.1,
    y = 1.62 + reach,
    tip = y + way * 0.32,
    fork = y + way * 0.12,
    [m1, m2] = first === far ? [1.36, 1.22] : [1.22, 1.36];
  return [
    [x(0.85), 1.5],
    [x(first), 1.5],
    [x(first), y],
    [x(first + out), y],
    [x(first + out), tip],
    [x(m1), tip],
    [x(m1), fork],
    [x(m2), fork],
    [x(m2), tip],
    [x(last - out), tip],
    [x(last - out), y],
    [x(last), y],
    [x(last), 1.74],
    [x(0.85), 1.74],
  ];
}
// Where the hands can be. There is nothing in between, as with everything about him
const REACH = [-0.72, -0.4, 0.34, 0.66, 0.98];
const hand = (v) => REACH[Math.round(clamp(v) * (REACH.length - 1))];

// t: time; left, right: how high each hand is, 0 to 1; look: where the eyes go, -1 to 1; face: calm, glad, shut or wide
export function botch({ t, left = 0, right = 0, look = [0, 0], face = 'calm', tap = false, crouch = 0 }) {
  const down = 0.12 * Math.round(crouch * 2),
    nod = 0.06 * beat(t, 2) - down,
    toe = tap ? 0.12 * beat(t, 4) : 0,
    up = ([x, y]) => [x, y + nod],
    line = steps([
      [-0.92, 0],
      [-0.92, 0.24 + toe],
      [-0.62, 0.24 + toe],
      ...[
        [-0.62, 0.8],
        [-0.85, 0.8],
        ...arm(-1, hand(left)),
        [-0.85, 1.95],
        [-0.2, 1.95],
        [-0.2, 2.1],
        [-0.8, 2.1],
        [-0.8, 3.02],
        [0.2, 3.02],
        [0.2, 3.4],
        [0.44, 3.4],
        [0.44, 3.02],
        [0.8, 3.02],
        [0.8, 2.1],
        [0.2, 2.1],
        [0.2, 1.95],
        [0.85, 1.95],
        ...arm(1, hand(right)).reverse(),
        [0.85, 0.8],
        [0.62, 0.8],
      ].map(up),
      [0.62, 0.24],
      [0.92, 0.24],
      [0.92, 0],
      [0.22, 0],
      up([0.22, 0.8]),
      up([-0.22, 0.8]),
      [-0.22, 0],
      [-0.92, 0],
      [0.92, 0],
    ]),
    more = [{ p: box(-0.62, 2.27 + nod, 1.24, 0.6, 0.03), b: 0.45 }];
  // the eyes: squares, bright because the beam goes over them again and again
  const ex = Math.round(look[0] * 2) * 0.07,
    ey = 2.57 + nod + Math.round(look[1]) * 0.07;
  for (const side of [-1, 1]) {
    const x = side * 0.27 + ex,
      [w, h] = { calm: [0.1, 0.11], glad: [0.12, 0.1], shut: [0.13, 0], wide: [0.14, 0.16] }[face];
    if (face === 'glad')
      more.push({
        p: [
          [x - w, ey - h],
          [x - w, ey + h],
          [x + w, ey + h],
          [x + w, ey - h],
        ],
        b: 2.4,
      });
    else if (face === 'shut')
      more.push({
        p: [
          [x - w, ey],
          [x + w, ey],
        ],
        b: 2.6,
      });
    else {
      const fill = [];
      for (let i = 0; i <= 4; i++) {
        const y = ey - h + (i * h) / 2;
        fill.push([x + (i % 2 ? w : -w), y], [x + (i % 2 ? -w : w), y]);
      }
      more.push({ p: fill, b: 1.5 });
    }
  }
  // what he runs on
  const wave = [],
    shift = Math.floor(t * 6) * 0.07;
  for (let i = 0; i <= 5; i++) {
    const x = -0.56 + i * 0.28 - (shift % 0.28);
    const y = (i + Math.floor(shift / 0.28)) % 2 ? 1.5 : 1.16;
    wave.push([clamp(x, -0.56, 0.56), y + nod], [clamp(x + 0.28, -0.56, 0.56), y + nod]);
  }
  more.push({ p: wave, b: 0.8 });
  return { line, more };
}
