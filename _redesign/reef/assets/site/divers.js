/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two divers tend the hinged halves. A bent wire tail works like a little propeller.
import { place, sin, cos, wash, bloom, oval, line, brush, clip } from './paintbox.js';
import { bubble, bubbles } from './tide.js';

const deep = '#071e38',
  sea = '#055060',
  gold = '#ffd354',
  ivory = '#fff6d6',
  teardrop = '#92fff5';
const orange = (c, x, y, k) =>
  bloom(c, x - k * 0.41, y - k * 0.61, k * 1.79, '#fff28d', '#ff9233', '#f44d17', '#b32e38', '#54244b');
const teal = (c, x, y, k) =>
  bloom(c, x - k * 0.36, y - k * 0.54, k * 1.68, '#6bffee', '#14989e', '#025163', '#082446');
function arm(c, wide, x, y, u, v, tx, ty) {
  const shape = new Path2D();
  shape.moveTo(x, y);
  shape.quadraticCurveTo(u, v, tx, ty);
  line(c, shape, deep, wide + 7);
  line(c, shape, sea, wide);
  line(c, shape, '#4fc3b8', wide * 0.34);
}
function glove(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    oval(c, 0, 0, 19, 17, orange(c, 0, 0, 18), -0.28, deep, 3);
    oval(c, 14, -6, 13, 7, orange(c, 14, -6, 9), -0.28, deep, 3);
    line(c, 'M-6 -1L8 -5M-2 7L10 3', '#a73736', 2.1);
  });
}
function eyes(c, w, h, t, focus) {
  const blink = clip((cos(t * 2.1) - 0.979) * 47);
  for (const d of [-1, 1]) {
    const x = w * d + 5 * focus;
    oval(
      c,
      x,
      0,
      w * 0.49,
      h * (1 - blink * 0.94),
      bloom(c, x - 1, -4, 31, '#fff', '#e8fff0', '#68fff0'),
      0,
      '#88ffff66',
      2.2,
    );
  }
}
function visor(c, x, y, k, t, focus) {
  place(c, x, y, 0, k, () => {
    const glass =
      'M-67 -18Q-67 -44 -42 -48Q-4 -53 42 -48Q68 -46 69 -21L69 21Q69 45 45 47Q0 53 -43 46Q-69 43 -68 20Z';
    brush(c, glass, wash(c, -46, -53, 26, 42, '#136b80', deep, '#081327', deep, sea), '#ffe599', 6.5);
    line(c, glass, deep, 2.89);
    eyes(c, 25, 27, t, focus);
    line(c, 'M-53 -23Q-52 -35 -36 -36L-13 -37', '#e1ffff8b', 6.2);
  });
}
function dome(c, x, y, r) {
  oval(
    c,
    x,
    y,
    r,
    r,
    bloom(c, x + 5, y + 17, r * 1.32, '#acffff00', '#68faff04', '#72ddfc35', '#d7fffeaf'),
    0,
    '#dbfdfa',
    3.9,
  );
  oval(c, x - r * 0.42, y - r * 0.76, r * 0.29, r * 0.079, '#fffdeba6', -0.48);
  oval(c, x - r * 0.71, y - r * 0.47, r * 0.074, r * 0.138, '#fffffa', 0.57);
  oval(c, x + r * 0.79, y + r * 0.29, r * 0.046, r * 0.24, '#d2fff7b7', 0.33);
}
function bot(c, t, lift, splash) {
  const nod = sin(t * 2.06),
    reach = lift * 0.65 + splash * 0.35;
  // Orange tank, two flippers and a jointed arm behind the helmet.
  place(c, -54, 86, -0.34, 1, () => {
    oval(c, 0, 0, 32, 62, teal(c, 0, 0, 44), 0, deep, 4.6);
    line(c, 'M-28 -17H22M-28 22H25', '#e8dcaa', 8.72);
  });
  for (let i = 0; i < 2; i++) {
    const x = i ? 26 : -16;
    const yy = 184 + 18 * sin(t * 4.28 + i * 3.14);
    arm(c, 17, x, 114, x - 12, 154, x - 42, yy);
    place(c, x - 42, yy, 0.56 + sin(t * 4.28 + i * 3.14) * 0.27, 1, () => {
      brush(c, 'M10 -8Q13 13 -25 24L-62 49L-74 32L-84 16L-33 6L-11 -16Z', orange(c, -20, 14, 28), deep, 4);
      line(c, 'M-21 14L-67 30', '#ffdf68', 5);
    });
  }
  arm(c, 18, -39, 63, -88, 86, -97, 136);
  glove(c, -97, 136, 1.82);
  const b = 'M-48 55L44 49L56 96Q51 141 12 142L-23 140Q-58 131 -54 83Z';
  brush(c, b, orange(c, 3, 85, 56), deep, 5);
  oval(c, 13, 101, 32, 27, ivory, 0, '#c93930', 3);
  oval(c, 13, 101, 25, 21, teal(c, 13, 101, 23));
  for (let k = 0; k < 3; k++) oval(c, 1 + k * 12, 101, 3.77, 3.77, k === 1 ? gold : teardrop);
  const hand = -10 - 51 * reach + nod * 3;
  arm(c, 19, 49, 74, 117, 61, 162, hand);
  oval(c, 54, 76, 20, 19, orange(c, 54, 76, 20), 0, deep, 4.3);
  glove(c, 162, hand, -0.69);
  place(c, -2, -28 + nod * 3, 0.052 * nod - 0.086 * reach, 1, () => {
    line(c, 'M-13 -62L-14 -95L17 -107L16 -128', deep, 7.6);
    line(c, 'M-13 -62L-14 -95L17 -107L16 -128', gold, 3.1);
    oval(c, 16, -129, 12, 12, orange(c, 16, -129, 13), 0, deep, 3);
    oval(c, 0, 0, 92, 81, orange(c, 0, 0, 89), 0, deep, 5);
    oval(c, -82, 0, 19, 33, orange(c, -82, 0, 24), 0, deep, 3.5);
    visor(c, 13, 0, 1.027, t, 1);
    dome(c, 0, 0, 105);
  });
  bubbles(c, -72, -103, t, 5, 120);
}
function dog(c, t, lift, splash) {
  const nod = cos(t * 2.49),
    kick = sin(t * 4.17);
  const rise = 0.49 * lift + 0.51 * splash;
  const tail = 37 * sin(t * 6 + rise * 3);
  const wire = new Path2D();
  wire.moveTo(41, 74);
  wire.quadraticCurveTo(115, 75, 102, -13);
  wire.lineTo(129 + tail * 0.18, -33 + tail * 0.4);
  wire.lineTo(114 + tail * 0.29, -77 + tail * 0.43);
  line(c, wire, deep, 8.8);
  line(c, wire, teardrop, 3.1);
  bubble(c, 114 + tail * 0.29, -77 + tail * 0.43, 11);
  for (let i = 0; i < 2; i++) {
    const x = i ? 27 : -9,
      y = 141 + (i ? -1 : 1) * 15 * kick;
    arm(c, 12, x + 4, 86, x + 50, 135, x + 34, y);
    oval(c, x + 32, y, 19, 13, ivory, 0.32, deep, 3.82);
  }
  oval(c, 0, 63, 69, 55, wash(c, 0, 14, 10, 123, ivory, '#ffffef', '#c2e2de'), 0.24, deep, 4.5);
  oval(c, 30, 59, 28, 36, teal(c, 30, 59, 32), 0.5);
  for (const i of [0, 1]) {
    const x = i ? -123 : -91,
      y = (i ? 12 : 92) - rise * 31 + (i ? -5 : 4) * kick;
    arm(c, 15, -35, 62, -63, 83 - i * 43, x, y);
    oval(c, x, y, 20, 14, ivory, -0.37, deep, 3.8);
  }
  line(c, 'M-68 16Q-52 34 7 31', deep, 28);
  line(c, 'M-68 16Q-52 34 7 31', '#fc6123', 20);
  oval(c, -46, 44, 13, 15, gold, 0, deep, 3);
  place(c, -33, -43 + nod * 4, -0.17 + rise * 0.18 + nod * 0.062, 1, () => {
    oval(
      c,
      0,
      0,
      76,
      71,
      wash(c, -13, -73, 27, 79, '#fffee4', '#eedfbd', '#fffbd5', '#87c8c5'),
      0,
      deep,
      4.2,
    );
    visor(c, -17, -6, 0.83, t + 0.9, -1);
    oval(c, -63, 35, 39, 21, ivory, -0.14, deep, 3.4);
    oval(c, -89, 28, 17, 11, teal(c, -89, 28, 13), -0.11, deep, 2.9);
    line(c, 'M-66 38Q-48 49 -44 35', deep, 3.15);
    place(c, 42, -42, -0.31 - 0.19 * kick, 1, () => {
      brush(c, 'M0 0Q48 -24 50 51C55 118 -7 107 0 73Q10 31 -12 16Z', teal(c, 8, 25, 53), deep, 3.92);
    });
    dome(c, -7, 0, 94);
  });
  bubbles(c, 3, -134, t + 0.38, 5, 134);
}
export function divers(c, t, lift, wake) {
  place(
    c,
    -327 - 8 * sin(t * 1.8),
    -23 - 67 * lift - 29 * wake + 13 * sin(t * 1.5),
    -0.17 + 0.05 * sin(t * 1.23),
    1,
    () => bot(c, t, lift, wake),
  );
  place(
    c,
    333 + 9 * sin(t * 1.31),
    -19 - 47 * lift - 18 * wake + 13 * cos(t * 1.76),
    0.19 - 0.065 * cos(t * 1.33),
    0.99,
    () => dog(c, t, lift, wake),
  );
}

// A third swimmer surfaces from the lower valve with the new word.
export function guest(c, t, open) {
  const stroke = sin(4.3 * t);
  place(c, -199 + 7 * sin(1.7 * t), 119 - 81 * open + 7 * stroke, 0.14 + 0.08 * stroke, 0.94 * open, () => {
    for (const d of [-1, 1]) {
      oval(c, d * 40, 9, 12, 29, deep, d * 0.81 + stroke * 0.41, teardrop, 1.5);
      oval(c, d * 16, 40, 15, 10, orange(c, d * 16, 40, 16), -0.25 * d, deep, 2.8);
    }
    oval(c, 0, -1, 39, 47, teal(c, 0, -18, 37), 0, deep, 4);
    brush(
      c,
      'M0 -21C-14 -38 -35 -22 -29 -1Q-25 8 -28 18C-32 47 32 47 28 18Q25 8 29 -1C35 -22 14 -38 0 -21Z',
      wash(c, 0, -23, 0, 42, '#fffbe4', '#fffce6', '#a4dce3'),
    );
    for (const d of [-1, 1]) {
      oval(c, 13 * d, -11, 5, 7, deep);
      oval(c, 13 * d + 1, -14, 1.7, 1.9, '#fff');
      oval(c, 19 * d, 1, 6, 3.5, '#ffa06d');
    }
    brush(c, 'M-11 0Q0 -9 11 0L0 9Z', orange(c, 0, 0, 13), deep, 2.1);
    brush(c, 'M-32 11Q0 25 32 11Q34 25 0 26Q-34 25 -32 11Z', '#ea3836', deep, 2.1);
    line(c, 'M-18 19Q-3 24 18 19', '#ffdc8d', 1.7);
    dome(c, 0, -1, 57);
    bubbles(c, -27, -32, t, 3, 89);
  });
}
