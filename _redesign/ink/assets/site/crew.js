/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, the studio's robot and robot dog, each a few pulls of a wet brush. They are painted again for every
// moment, so they can blink, look round and run while the ink is still wet.
//
// Both are drawn on a square of their own: feet at 0, 0, about 1 high, y going up as minus. `at` is where that square stands
// on the sheet and `s` how big it is.
import { GOLD, SUMI, clamp, ink, mix } from './paint.js';
import { dim, disc } from './pictures.js';

const ORANGE = ink('#e8642a'),
  TEAL = ink('#2a7d79'),
  GLOW = ink('#dff0d2'),
  BONE = ink('#e9e2c8');
const bare = { soft: -0.06, resist: 1, k: 1 }; // paper wiped clean, for something pale on top of something dark
const wet = { at: 0, take: 0 };

// a square to paint on: P gives a place on it, and `by` turns the whole of it about the feet
const ground = (x, y, s, dir = 1, by = 0) => {
  const c = Math.cos(by),
    n = Math.sin(by);
  return (a, b, p = 1) => [x + (a * c - b * n) * s * dir, y + (a * n + b * c) * s, p];
};
const spot = (S, P, a, b, r, s, o) => {
  const [x, y] = P(a, b);
  disc(S, x, y, r * s, { ...wet, ...o });
};
const shade = (S, x, y, w, c) =>
  S.stroke(
    [
      [x - w, y, 0.2],
      [x, y + 3, 1],
      [x + w * 1.2, y, 0.2],
    ],
    { w: w * 0.3, c, k: 0.16, soft: 0.7, ...wet },
  );
// a pair of eyes on a dark face: two short upright strokes, two lines when shut, two little roofs when happy
const eyes = (S, P, s, at, size, { blink, happy, look }) => {
  const o = { c: GLOW, dry: 0, step: 1, ...wet };
  for (const m of [-1, 1]) {
    const x = at[0] + m * size * 1.15 + look[0] * size * 0.55,
      y = at[1] + look[1] * size * 0.4,
      line = happy
        ? [
            P(x - size * 0.6, y + size * 0.35, 0.8),
            P(x, y - size * 0.4),
            P(x + size * 0.6, y + size * 0.35, 0.8),
          ]
        : blink > 0.5
          ? [P(x - size * 0.55, y), P(x + size * 0.55, y)]
          : [P(x, y - size * 0.6), P(x, y + size * 0.6)],
      w = s * size * (happy || blink > 0.5 ? 0.36 : 0.62);
    S.stroke(line, { w: w * 1.25, ...bare, ...wet, step: 1 });
    S.stroke(line, { ...o, w });
  }
};

// mood: { t, look: [-1..1, -1..1], happy, walk: 0..1 (how much of a step), wave: 0..1 }
const blinking = (t, from) => ((t + from) % 4.1 > 3.95 ? 1 : 0);

// The robot carries a brush nearly as long as he is tall, over his shoulder. When he is happy he holds it up
export function botch(
  S,
  x,
  y,
  s,
  { t = 0, look = [0, 0], happy = false, walk = 0, dir = 1, shadow = SUMI } = {},
) {
  const step = Math.sin(t * 11) * walk,
    P = ground(x, y - Math.abs(step) * s * 0.03, s, dir, step * 0.05 + (happy ? Math.sin(t * 9) * 0.03 : 0)),
    sway = Math.sin(t * 1.7) * 0.012,
    o = { dry: 0.35, ...wet };
  shade(S, x, y, s * 0.27, shadow);
  // the brush he carries: a bamboo stem, a collar and a wet black tip
  const up = happy ? 1 : 0,
    hold = [mix(0.25, 0.33, up), mix(-0.27, -0.5, up)],
    lean = mix(0.62, 0.12, up) + sway,
    along = (d, p) => P(hold[0] + Math.sin(lean) * d, hold[1] - Math.cos(lean) * d, p);
  S.stroke([along(-0.3, 0.7), along(0.1, 0.8), along(0.46, 0.8)], {
    ...o,
    w: s * 0.04,
    c: ink('#a9803a'),
    dry: 0.15,
    seed: 4,
  });
  S.stroke([along(0.44, 1), along(0.53, 1)], { ...o, w: s * 0.075, c: ORANGE, dry: 0, flat: 1 });
  S.stroke([along(0.53, 0.75), along(0.62, 1), along(0.72, 0.55), along(0.82, 0.05)], {
    ...o,
    w: s * 0.13,
    c: SUMI,
    dry: 0.1,
    seed: 2,
  });
  // legs and feet
  for (const m of [-1, 1]) {
    const lift = Math.max(0, m * step) * 0.07;
    S.stroke([P(m * 0.085, -0.17, 0.9), P(m * 0.095, -0.05 - lift)], {
      ...o,
      w: s * 0.085,
      c: dim(SUMI, 0.8),
      dry: 0.1,
    });
    S.stroke([P(m * 0.1 - 0.055, -0.03 - lift, 0.8), P(m * 0.1 + 0.07, -0.028 - lift)], {
      ...o,
      w: s * 0.09,
      c: SUMI,
      dry: 0.1,
      seed: 5 + m,
    });
  }
  // the arm behind, the body in one pull, its pale round front
  S.stroke([P(-0.17, -0.36, 0.8), P(-0.27, -0.25), P(-0.25, -0.15, 0.7)], {
    ...o,
    w: s * 0.095,
    c: dim(ORANGE, 1.1),
    seed: 7,
  });
  S.stroke([P(0, -0.41), P(0.005, -0.3), P(0, -0.19)], {
    ...o,
    w: s * 0.4,
    c: ORANGE,
    flat: 1,
    dry: 0.28,
    seed: 3,
  });
  spot(S, P, 0.01, -0.28, 0.095, s, bare);
  spot(S, P, 0.01, -0.28, 0.085, s, { c: ink('#f3d08a'), k: 0.55, soft: 0.15 });
  // the arm that holds the brush
  S.stroke([P(0.17, -0.37, 0.8), P(mix(0.27, 0.3, up), mix(-0.31, -0.42, up)), P(hold[0], hold[1], 0.8)], {
    ...o,
    w: s * 0.095,
    c: ORANGE,
    seed: 8,
  });
  spot(S, P, hold[0], hold[1], 0.05, s, { c: SUMI, k: 1, soft: -0.2 });
  // the bent antenna with its square tip
  S.stroke([P(-0.13, -0.86, 0.8), P(-0.17, -0.97, 0.7), P(-0.13 + sway * 3, -1.06, 0.7)], {
    ...o,
    w: s * 0.03,
    c: SUMI,
    dry: 0,
  });
  S.stroke([P(-0.175 + sway * 3, -1.09), P(-0.095 + sway * 3, -1.095)], {
    ...o,
    w: s * 0.085,
    c: GOLD,
    flat: 1,
    dry: 0.1,
  });
  // ears, then the head: three flat pulls from left to right, and a wet black face
  for (const m of [-1, 1])
    S.stroke([P(m * 0.355, -0.73), P(m * 0.36, -0.6)], {
      ...o,
      w: s * 0.11,
      c: dim(SUMI, 0.85),
      dry: 0.1,
      seed: 9 + m,
    });
  for (const [h, w, k] of [
    [-0.79, 0.27, 5],
    [-0.65, 0.32, 1],
    [-0.52, 0.27, 6],
  ])
    S.stroke([P(-w, h, 0.95), P(0, h - 0.008), P(w, h, 0.95)], {
      ...o,
      w: s * 0.19,
      c: ORANGE,
      flat: 1,
      dry: 0.22,
      seed: k,
    });
  for (const h of [-0.72, -0.6])
    S.stroke([P(-0.225, h), P(0.225, h)], { ...o, w: s * 0.155, c: SUMI, flat: 1, dry: 0, seed: 2 + h });
  eyes(S, P, s, [0, -0.66], 0.095, { blink: blinking(t, 0), happy, look });
}

// The dog's tail is a brush. `tail` (0..1) lifts it to write; `ear` flies back when she runs
export function fetch(
  S,
  x,
  y,
  s,
  { t = 0, look = [0, 0], happy = false, run = 0, tail = 0, dir = 1, shadow = SUMI } = {},
) {
  const gait = t * 17,
    bounce = Math.abs(Math.sin(gait)) * run * 0.07,
    P = ground(x, y - bounce * s, s, dir, Math.sin(gait * 1) * 0.04 * run),
    wag = Math.sin(t * (happy ? 15 : 4)) * (happy ? 0.07 : 0.035) * (1 - run),
    o = { dry: 0.35, ...wet };
  shade(S, x, y, s * 0.36, shadow);
  // the tail: a thin dark curve that ends in a full, wet tip
  const root = P(-0.29, -0.42, 0.7),
    bend = P(mix(-0.47, -0.44, tail), mix(-0.5, -0.62, tail), 0.8),
    tip = [mix(-0.5, -0.4, tail) + wag, mix(-0.8, -1.02, tail)];
  S.stroke([root, bend, P(tip[0], tip[1], 0.7)], { ...o, w: s * 0.045, c: TEAL, dry: 0.1 });
  S.stroke(
    [
      P(tip[0] - 0.004, tip[1] + 0.05, 0.8),
      P(tip[0] + 0.004, tip[1] - 0.04),
      P(tip[0] + 0.02 + wag, tip[1] - 0.14, 0.05),
    ],
    { ...o, w: s * 0.12, c: SUMI, dry: 0.05, seed: 3 },
  );
  // legs: the far pair is paler. Standing, or thrown forward and back
  for (const [a, far, m] of [
    [-0.2, 1, 1],
    [0.2, 1, -1],
    [-0.26, 0, -1],
    [0.14, 0, 1],
  ]) {
    const throwing = Math.sin(gait + (m > 0 ? 0 : 1.4)) * 0.17 * run;
    S.stroke(
      [
        P(a, -0.28, 0.9),
        P(a + throwing * 0.5, -0.14, 0.75),
        P(a + throwing + 0.02, -0.02 - Math.max(0, throwing) * 0.3),
      ],
      {
        ...o,
        w: s * 0.105,
        c: dim(far ? TEAL : SUMI, far ? 0.75 : 0.9),
        dry: 0.2,
        seed: a + 4,
      },
    );
  }
  // the back in one dark pull, bone colour below it, and the plus on the hip
  S.stroke([P(-0.29, -0.4, 0.95), P(-0.02, -0.42), P(0.23, -0.43, 0.95)], {
    ...o,
    w: s * 0.29,
    c: TEAL,
    dry: 0.35,
    seed: 6,
  });
  S.stroke([P(-0.2, -0.31, 0.7), P(0.16, -0.32, 0.8)], { ...bare, ...wet, w: s * 0.1 });
  S.stroke([P(-0.2, -0.31, 0.7), P(0.16, -0.32, 0.8)], { ...o, w: s * 0.1, c: BONE, dry: 0.3 });
  for (const [p, q] of [
    [P(-0.23, -0.42), P(-0.13, -0.42)],
    [P(-0.18, -0.47), P(-0.18, -0.37)],
  ])
    S.stroke([p, q], { ...bare, ...wet, w: s * 0.03, step: 1 });
  // neck and orange collar
  S.stroke([P(0.2, -0.47, 0.9), P(0.28, -0.62)], { ...o, w: s * 0.17, c: TEAL, dry: 0.15 });
  S.stroke([P(0.155, -0.53, 0.8), P(0.33, -0.49)], { ...bare, ...wet, w: s * 0.07 });
  S.stroke([P(0.15, -0.53, 0.8), P(0.335, -0.49)], { ...o, w: s * 0.065, c: ORANGE, dry: 0.1 });
  // the head: paper left bare with a line round it, a black face, a nose
  const nod = Math.sin(t * 2.1) * 0.008 + look[1] * 0.02,
    H = (a, b, p) => P(0.24 + (a - 0.24) * 1.16, -0.66 + (b + 0.66) * 1.16 + nod, p),
    skull = [
      H(0.12, -0.86, 0.5),
      H(0.3, -0.92, 0.9),
      H(0.5, -0.86, 0.8),
      H(0.6, -0.72, 0.9),
      H(0.52, -0.62, 0.7),
      H(0.3, -0.6, 0.8),
      H(0.14, -0.66, 0.6),
      H(0.115, -0.8, 0.4),
    ];
  for (const h of [-0.82, -0.7])
    S.stroke([H(0.2, h), H(0.46 + (h > -0.75 ? 0.08 : 0), h)], { ...bare, ...wet, w: s * 0.2 });
  S.stroke([H(0.2, -0.66, 0.6), H(0.5, -0.67)], { ...o, w: s * 0.1, c: BONE, dry: 0.3, k: 0.8 });
  S.stroke(skull, { ...o, w: s * 0.034, c: SUMI, dry: 0.25, seed: 8 });
  S.stroke([H(0.31, -0.785), H(0.475, -0.785)], { ...o, w: s * 0.155, c: SUMI, flat: 1, dry: 0, seed: 1 });
  eyes(S, H, s, [0.395, -0.79], 0.05, { blink: blinking(t, 1.7), happy, look });
  spot(S, H, 0.6, -0.735, 0.036, s, { c: SUMI, k: 1.1, soft: -0.2 });
  // the ear, one fat drop, and the antenna
  const fly = run * 0.16;
  S.stroke(
    [H(0.2, -0.88, 0.7), H(0.13 - fly, -0.8 - fly * 0.6), H(0.11 - fly * 1.7, -0.63 - fly * 1.6, 0.85)],
    { ...o, w: s * 0.17, c: dim(TEAL, 1.25), dry: 0.12, seed: 2 },
  );
  S.stroke([H(0.36, -0.91, 0.7), H(0.365, -1.0, 0.6)], { ...o, w: s * 0.026, c: SUMI, dry: 0 });
  S.stroke([H(0.33, -1.025), H(0.4, -1.027)], { ...o, w: s * 0.07, c: ORANGE, flat: 1, dry: 0.1 });
}
export const tailTip = (x, y, s, dir) => [x - 0.4 * s * dir, y - 1.14 * s];

// where to look: towards the hand when there is one, otherwise idly about
export const glance = (pt, x, y, t) => {
  const dx = pt.in ? pt.x - x : Math.sin(t * 0.4) * 200 - 60,
    dy = pt.in ? pt.y - y : 0,
    d = Math.hypot(dx, dy) + 80;
  return [clamp(dx / d, -1, 1), clamp(dy / d, -1, 1)];
};
