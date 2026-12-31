/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What all that walks on hooves and paws has in common: the same sixteen bones, and the order of the feet.
// 0 body  1, 2 neck  3 head  4 jaw  5, 6 ears  7 tail  8, 9 left front leg  10, 11 right front  12, 13 left hind  14, 15 right hind
import { sin, cos, max, min, TAU } from '../paintbox.js';

export function skeleton({ body, neck, mid, head, jaw, ear, tail, front, knee, hind, hock }) {
  const side = (p, s) => [p[0] * s, p[1], p[2]];
  return [
    [-1, ...body],
    [0, ...neck],
    [1, ...mid],
    [2, ...head],
    [3, ...jaw],
    [3, ...ear],
    [3, ...side(ear, -1)],
    [0, ...tail],
    [0, ...front],
    [8, ...knee],
    [0, ...side(front, -1)],
    [10, ...side(knee, -1)],
    [0, ...hind],
    [12, ...hock],
    [0, ...side(hind, -1)],
    [14, ...side(hock, -1)],
  ];
}

// `stride`: how far a leg swings. `bend`: how far neck, its middle and the head go down when it eats or drinks.
// `splay`: how far the front legs go apart for that, and how far the body sinks
export function walker({ stride = 0.34, bend = [0.9, 0.4, 0.2], splay = 0, nod = 0.05, tilt = 0 }) {
  return (
    turns,
    { t = 0, go = 1, see = [0, 0], down = 0, run = 0, open = 0, time = 0, seed = 0, tail = 0, back = 0 },
  ) => {
    turns.fill(0);
    const set = (b, x, y = 0, z = 0) => {
      turns[b * 3] = x;
      turns[b * 3 + 1] = y;
      turns[b * 3 + 2] = z;
    };
    const leg = (upper, lower, phase, hind, side) => {
      const a = (t + phase) * TAU,
        swing = sin(a) * stride * go * (1 + run * 0.9),
        lift = max(0, cos(a)) * go * (1 + run * 0.7);
      const out = hind ? 0 : splay * down * side;
      set(upper, -swing + (hind ? 0 : splay * down * -0.35), 0, out);
      set(lower, hind ? lift * 0.5 + max(0, -sin(a)) * 0.15 * go : lift * 0.85);
    };
    // walking: one foot after the other, both of a side together. Running: hind legs, then front legs
    leg(12, 13, 0, true, 1);
    leg(8, 9, 0.75 - 0.27 * run, false, 1);
    leg(14, 15, 0.5 - 0.4 * run, true, -1);
    leg(10, 11, 0.25 + 0.35 * run, false, -1);
    const beat = t * TAU;
    set(
      0,
      0.014 * sin(beat * 2) * go + 0.13 * run * sin(beat + 0.6) + down * tilt + back,
      0,
      0.02 * sin(beat) * go * (1 - run),
    );
    const up = 1 - down;
    set(
      1,
      bend[0] * down + (nod * sin(beat * 2 + 0.6) * go - see[1] * 0.4) * up + 0.02 * sin(time * 0.9),
      see[0] * 0.35 * up,
    );
    set(2, bend[1] * down - see[1] * 0.3 * up, see[0] * 0.3 * up);
    set(
      3,
      bend[2] * down - see[1] * 0.4 * up - nod * sin(beat * 2 + 0.6) * go * 0.6,
      see[0] * 0.45 * up + 0.04 * sin(time * 0.7),
    );
    set(4, open);
    // an ear every few seconds
    const beatOf = (k) => max(0, sin(time * k + seed * 40)) ** 24;
    set(5, 0, -0.55 * beatOf(0.83), 0.12 * sin(time * 0.6));
    set(6, 0, 0.55 * beatOf(1.07), -0.12 * sin(time * 0.6));
    set(7, tail - 0.5 * run, 0, 0.35 * sin(time * 1.9 + seed * 9) * max(0.25, sin(time * 0.4 + seed * 5)));
    return turns;
  };
}
export const curve = (points, n) => {
  // a smooth line through points, for tails, horns and necks
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = (i / (n - 1)) * (points.length - 1),
      j = min(points.length - 2, Math.floor(k)),
      f = k - j,
      [p, q, r, s] = [points[max(0, j - 1)], points[j], points[j + 1], points[min(points.length - 1, j + 2)]];
    out.push(q.map((v, d) => 0.5 * (2 * v + (r[d] - p[d]) * f + (2 * p[d] - 5 * v + 4 * r[d] - s[d]) * f * f + (3 * v - p[d] - 3 * r[d] + s[d]) * f ** 3))); // prettier-ignore
  }
  return out;
};
