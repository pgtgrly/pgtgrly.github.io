/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot, as a heap of ember sand: a big head that is mostly a dark screen, two tall eyes, a bent wick with a flame on it.
import { M } from '../look/stuff.js';
import { clamp, mix } from '../kit/shape.js';

export const TALL = 128;
export const OWN = {
  shell: [M.sand, 30, 0.12, 0.92],
  dark: [M.sand, 42, 0, 0.3],
  light: [M.sand, 10, 0.4, 1],
  belly: [M.sand, 236, 0.3, 1],
  joint: [M.scrap, 0, 0.3, 1],
};
const from = ([x, y], angle, long) => [x + Math.sin(angle) * long, y + Math.cos(angle) * long]; // 0 hangs straight down

export function eyes(b, { look = [0, 0], how = 'open' }, gap, w, h) {
  const [x, y] = look;
  for (const s of [-1, 1]) {
    const cx = s * gap + x;
    if (how === 'happy')
      b.limb(
        'glow',
        [
          [cx - w * 0.95, y + h * 0.16],
          [cx, y - h * 0.2],
          [cx + w * 0.95, y + h * 0.16],
        ],
        w * 0.62,
      );
    else if (how === 'shut') b.block('glow', cx - w * 0.85, y - w * 0.2, w * 1.7, w * 0.5, w * 0.2);
    else {
      const big = how === 'wide' ? 1.25 : 1;
      b.block('glow', cx - (w * big) / 2, y - (h * big) / 2, w * big, h * big, w * 0.42);
    }
  }
}

/* pose: arms [[shoulder, elbow], [shoulder, elbow]] in radians from hanging down, bob, lean, nod, step (walking), look, how, mug (how full), squat.
   Hands back where the tip of the wick and the mug are, in units */
export function draw(
  b,
  { arms, bob = 0, lean = 0, nod = 0, step = 0, look, how, mug = 0, squat = 0, sway = 0 },
) {
  const y = bob + squat * 9;
  b.clear();
  // legs
  for (const s of [-1, 1]) {
    const lift = Math.max(0, Math.sin(step + (s > 0 ? Math.PI : 0))) * 7;
    b.limb(
      'dark',
      [
        [s * 9, -20 + y],
        [s * 11, -6 - lift],
      ],
      11,
    );
    b.block('shell', s * 12 - 10, -11 - lift, 20, 11, 5);
  }
  // the body, and the arm that is behind
  b.place(0, y, lean);
  const shoulder = (s) => [s * 19, -38];
  const arm = (i) => {
    const s = i ? 1 : -1;
    const [a, bend] = arms[i];
    const elbow = from(shoulder(s), a * s, 13);
    const hand = from(elbow, bend * s, 13);
    b.limb('shell', [shoulder(s), elbow, hand], 10, 9);
    b.oval('light', ...hand, 6.6);
    return hand;
  };
  b.oval('shell', 0, -30, 22, 21);
  b.oval('belly', 0, -28, 13, 13.5);
  arm(0);
  // the head
  const neck = [Math.sin(lean) * -52, y - 50];
  b.place(neck[0], neck[1], lean + nod);
  const tip = [-22 + sway, -66];
  b.limb(
    'joint',
    [
      [-15, -44],
      [-17, -54],
      [tip[0], tip[1] + 7],
    ],
    4,
  );
  b.block('shell', tip[0] - 5.5, tip[1] - 2, 11, 11, 2.5);
  for (const s of [-1, 1]) {
    b.oval('dark', s * 37, -20, 10, 13);
    b.oval('light', s * 40, -20, 5, 7);
  }
  b.block('shell', -37, -48, 74, 54, 21);
  b.block('light', -30, -43, 60, 43, 14);
  b.block('screen', -27, -40, 54, 37, 11);
  b.place(neck[0], neck[1] - 21.5, lean + nod);
  eyes(b, { look, how }, 12.5, 7.4, 19);
  b.place(0, y, lean);
  const hand = arm(1);
  if (mug) cup(b, hand, mug);
  const s = b.flip ? -1 : 1;
  const c = Math.cos(lean + nod);
  const d = Math.sin(lean + nod);
  return {
    wick: [s * (neck[0] + tip[0] * c - (tip[1] - 4) * d), neck[1] + tip[0] * d + (tip[1] - 4) * c],
    mug: [s * (hand[0] + 2), y + hand[1] - 16],
  };
}
function cup(b, [x, y], full) {
  b.limb(
    'mug',
    [
      [x + 9, y - 9],
      [x + 15, y - 6],
      [x + 14, y + 1],
      [x + 9, y + 3],
    ],
    3,
  );
  b.block('mug', x - 8, y - 14, 18, 19, 3);
  b.block('coffee', x - 5.5, y - 14, 13, mix(1, 4, clamp(full)), 1);
}
export const STAND = { arms: [[0.3, 0.1], [0.3, 0.1]], look: [0, 0], how: 'open' }; // prettier-ignore
