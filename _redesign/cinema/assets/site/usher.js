/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hand-inked animation cels. Every hinge has a local origin, so a step,
// a hat toss and a wave can be in progress together.
import { sin, max, brush, line, oval } from './paintbox.js';
import { brass, rod, star, panel, stamp, cut } from './prop.js';

const coat = '#f83b1c',
  lapel = '#8c1932',
  shadow = '#601c21',
  orange = '#ff8218',
  yellow = '#ffc833',
  cream = '#fff3c9';
const black = '#1f1321',
  grey = '#463446',
  wine = '#8f0b24',
  peach = '#efad6b';

function cap(c) {
  brush(c, 'M-61 -7L-68 -53Q2 -88 61 -54L49 -9Z', wine, black, 8);
  brush(c, 'M-56 -47Q-15 -73 54 -51L45 -18L-53 -14Z', coat);
  brush(c, 'M-58 -25L53 -28L52 -15L-62 -5Z', yellow, black, 3.5);
  brush(c, 'M-60 -5Q-13 -30 62 -16C121 -8 88 24 33 13Q-7 -5 -60 -5Z', black, black, 5);
  brush(c, 'M24 -12Q92 -18 85 4Q59 -9 24 -12Z', grey);
  star(c, 5, -42, 20, 5, cream, shadow, 3);
}
function head(c) {
  // Circular orange shell, two side screws and a sprung aerial.
  line(c, 'M-39 -61L-92 -135L-116 -117L-151 -159', black, 11);
  line(c, 'M-41 -63L-92 -135L-116 -117L-151 -159', yellow, 4.6);
  oval(c, -152, -162, 17, 17, orange, 0, black, 7);
  oval(c, -157, -168, 7, 5, cream, -0.61);
  panel(c, 83, -35, 38, 81, 17, coat, black, 7);
  oval(c, -2, -1, 109, 99, coat, -0.04, black, 9);
  oval(c, 3, -7, 104, 90, orange, -0.06);
  brush(c, 'M-89 -57Q-54 -110 27 -89Q-55 -65 -91 -8Z', yellow);
  oval(c, -76, -59, 21, 8, cream, -0.78);
  panel(c, -119, -33, 32, 84, 15, orange, black, 7);
  panel(c, -113, -19, 14, 54, 7, yellow);
  const mask = 'M-71 -46Q-26 -71 68 -53Q107 -47 100 22Q98 63 54 68Q6 75 -47 62Q-81 56 -82 2Q-82 -35 -71 -46Z';
  brush(c, mask, black, black, 9);
  line(c, mask, yellow, 3.1);
  brush(c, 'M-70 -40Q-30 -60 60 -47Q-28 -43 -66 5Z', grey);
  line(c, 'M38 59Q72 59 84 42', '#b04f3b', 4);
  oval(c, -21, 85, 33, 4, yellow, 0.1);
}
function torso(c) {
  brush(c, 'M-61 -3Q-7 -26 57 -4L67 106L23 118L4 96L-13 119L-70 108Z', coat, black, 8);
  brush(c, 'M-57 -3L-58 103L-19 112L2 92L-15 57Z', lapel);
  brush(c, 'M-48 -4L-14 -24L26 -22L47 -4L7 44Z', cream, black, 5);
  brush(c, 'M6 9L-24 0L-17 30L7 18L29 30L34 0Z', black, black, 4);
  line(c, 'M9 49V91', black, 5);
  for (let i = 0; i < 2; i++) for (const x of [-29, 39]) oval(c, x, 53 + 29 * i, 7, 7, yellow, 0, shadow, 3);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    panel(c, 40, -7, 33, 16, 8, brass, black, 4.8);
    for (let j = 0; j < 4; j++) rod(c, 46 + j * 7, 8, 46 + j * 7, 19, yellow, 3.7);
    c.restore();
  }
}

function glove(c) {
  brush(
    c,
    'M-22 2Q-43 -31 -21 -32Q-22 -57 -1 -46Q14 -58 22 -43Q38 -47 38 -30Q62 -21 37 7Q8 30 -22 2Z',
    peach,
    black,
    7.1,
  );
  brush(
    c,
    'M-12 1Q-39 -38 -24 -28Q-21 -47 -3 -39Q8 -51 21 -36Q39 -41 33 -19Q47 -17 30 1Q13 15 -12 1Z',
    cream,
  );
  line(c, 'M-24 -25Q-8 -33 -3 -14M23 -39L19 -21M2 -38L1 -26', black, 3.7);
  panel(c, -32, 1, 64, 21, 9, cream, black, 6);
}
function shoe(c) {
  brush(c, 'M-22 -16L14 -18Q27 5 55 -2C74 1 76 32 44 31H-20Q-34 17 -22 -16Z', black, black, 5);
  line(c, 'M-19 19Q20 21 66 15', orange, 5);
  oval(c, 40, 6, 15, 3, cream, -0.08);
}

export function usher(rate) {
  return {
    shell: cut(-181, -193, 315, 309, rate, head),
    hat: cut(-77, -88, 183, 124, rate, cap),
    coat: cut(-84, -38, 171, 177, rate, torso),
    hand: cut(-55, -63, 124, 96, rate, glove),
    boot: cut(-38, -33, 117, 77, rate, shoe),
  };
}
function arm(c, b, side, a, u) {
  const elbow = 'M0 0Q' + side * 92 + ' 51 ' + side * 113 + ' -38';
  c.save();
  c.translate(side * 48, 5);
  c.rotate(a * side);
  line(c, elbow, black, 45);
  line(c, elbow, coat, 31);
  line(c, elbow, lapel, 8);
  c.translate(side * 113, -38);
  stamp(c, b.hand, 0, -11, u, 0.91);
  c.restore();
}

export function walk(c, b, t, jump, waving, still) {
  // A two-beat soft shoe. Each heel has its own contact with the stage.
  const step = still ? 0.42 : sin(t * 4.6);
  const dip = 1 - Math.abs(step),
    y = -64 * jump + 8 * dip;
  oval(c, 0, 223, 132 - jump * 28, 16, '#120516a8');
  c.save();
  c.translate(0, y);
  for (const side of [-1, 1]) {
    const f = side * step;
    const x = side * 37 + f * 26,
      high = max(0, f) * 29;
    const path = 'M' + side * 28 + ' 111L' + side * 46 + ' 149L' + x + ' ' + (193 - high - 9 * dip);
    line(c, path, black, 37);
    line(c, path, grey, 18);
    stamp(c, b.boot, x, 188 - high - 9 * dip, side * 0.08 - f * 0.17);
  }
  const q = sin(t * 2.23);
  arm(c, b, -1, 0.71 + 0.17 * step - 1.49 * jump, -0.14);
  arm(c, b, 1, -0.162 + 0.22 * q - waving * 1.01, -0.11 + 0.15 * q);
  stamp(c, b.coat, 0, 2, 0.031 * step);
  c.save();
  c.translate(-6, -83 - 7 * jump);
  c.rotate(0.046 * q - 0.13 * jump);
  stamp(c, b.shell);
  const blink = still ? 1 : Math.min(1, 0.066 + 6 * (1.02 + sin(t * 2.78)));
  for (const x of [-14, 52]) {
    oval(c, x + 6 * q, 5, 14, 30 * blink, cream);
    if (blink > 0.45) oval(c, x + 7 + 6 * q, 1, 5, 17 * blink, '#fffef2');
  }
  stamp(c, b.hat, 4, -88 - jump * 38, 0.086 * step - 0.41 * jump);
  c.restore();
  c.restore();
}
