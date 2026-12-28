/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two mountain porters. One blows the whistle and the other tugs the cord.
import { brush, oval, line, place, sin, wash } from './paintbox.js';
import { box, circle, pen, bolt, badge, polygon, black, ivory, gold, red, navy } from './press.js';

const paint = '#fd772f',
  bright = '#ffbf58',
  dark = '#ba3924';
const brass = '#d28f33',
  blue = '#145666',
  glass = '#8ec8c3';
function eye(c, x, y, h, t) {
  const blink = Math.abs((t % 5.34) - 3.32) < 0.071;
  const k = blink ? 0.13 : 1;
  oval(c, x, y, h * 0.235, h * 0.56 * k, '#60e2d88a');
  oval(c, x + 1, y, h * 0.163, h * 0.49 * k, '#c3ffdd');
  if (!blink) oval(c, x + 1, y - h * 0.27, h * 0.125, h * 0.176, '#fff8df');
}
function cap(c, x, y, scale, a) {
  place(c, x, y, a, scale, () => {
    brush(c, 'M-78 3L-95 -21Q-110 -40 -85 -50Q12 -85 96 -48Q103 -44 96 -29L76 2Z', navy, black, 5);
    brush(c, 'M-85 -28Q-102 -47 -48 -52L39 -60Q12 -54 -21 -35L-54 -14Z', '#206272');
    brush(c, 'M-76 -18Q18 -2 81 -17L76 7L-73 12Z', red, black, 3);
    brush(c, 'M-77 -1Q11 9 74 -6L99 -4Q96 26 52 25Q-64 13 -77 -1Z', black);
    line(c, 'M-52 2Q49 17 87 4', gold, 4);
    badge(c, 15, -24, 20, gold, navy);
    bolt(c, -65, -7, 4);
    bolt(c, 74, -10, 4);
  });
}

function arm(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    circle(c, 0, 0, 24, navy, black, 4);
    box(c, -16, -60, 32, 58, bright, 8, black, 4);
    for (let i = 0; i < 5; i++) pen(c, dark, 2.8, -13, -16 - i * 8, 11, -16 - i * 8);
    box(c, -23, -76, 45, 41, paint, 17, black, 4);
    bolt(c, 0, -50, 8);
    for (let i = -1; i < 2; i++) {
      box(c, -8 + i * 13, -98 + (i === 0 ? -6 : 0), 15, 41, bright, 8, navy, 3);
    }
    box(c, -22, -66, 21, 28, paint, 8, black, 3);
  });
}
function robot(c, t, shout, turn) {
  c.save();
  c.translate(-157, 66);
  const x = sin(t * 1.6) * 3;
  const tilt = 0.055 * sin(t * 1.63) - shout * 0.19;
  const jump = shout * 20;
  // Orange enamel body in a railway waistcoat.
  box(c, -71, -40, 138, 121, blue, 38, black, 6);
  pen(c, gold, 6, -28, -43, 0, -3, 31, -43);
  for (let j = 0; j < 4; j++) bolt(c, -1, 2 + j * 17, 5);
  box(c, -38, -68, 76, 43, '#425064', 10, navy, 5);
  for (let j = 0; j < 4; j++) pen(c, black, 5, -31, -34 - j * 8, 33, -34 - j * 8);
  // A brass signal whistle.
  arm(c, 81, 16, 0.48 + turn * 0.36, 0.96);
  place(c, x, -115 - jump, tilt, 1, () => {
    pen(c, black, 10, -60, -61, -89, -111, -123, -135);
    pen(c, brass, 4, -61, -61, -89, -111, -123, -135);
    circle(c, -125, -138, 15, red, black, 4);
    circle(c, -130, -143, 5, ivory);
    box(c, -119, -26, 239, 66, dark, 24, black, 6);
    box(c, -120, -17, 236, 35, bright, 20);
    for (const d of [-1, 1]) bolt(c, d * 111, 4, 7);
    box(c, -104, -85, 207, 161, wash(c, -81, -70, 86, 72, bright, paint, dark), 72, black, 6);
    box(c, -83, -54, 178, 113, '#eb4e25', 51);
    box(c, -82, -55, 176, 112, wash(c, -60, -65, 30, 81, '#11606a', black, '#06192e'), 50, navy, 5);
    line(c, 'M-69 -9Q-66 -43 -27 -44L2 -44', '#4c9496', 4);
    brush(c, 'M-26 -51L10 -51L-45 48Q-63 40 -72 22Z', '#c6f3cf0d');
    for (const i of [-1, 1]) eye(c, 18 + i * 34 + turn * 6, -2, 55, t);
    for (const i of [-1, 1]) bolt(c, 65 * i, 54, 4);
    cap(c, 3, -70, 0.865, 0.04);
    // Small brass mouthpiece tucked below the screen.
    place(c, 74, 51, -0.22, 0.97, () => {
      box(c, -7, -8, 61, 16, brass, 3, black, 3);
      box(c, 28, -15, 25, 28, gold, 6, navy, 3);
      box(c, 32, -24, 17, 14, ivory, 2, navy, 2);
      box(c, 31, -22, 19, 4, black);
      circle(c, 43, 2, 6, navy);
      pen(c, ivory, 2, -1, -4, 24, -4);
    });
  });
  arm(c, -89, 38, -0.52 - 0.48 * shout + 0.13 * sin(t * 3), 1.06);
  c.restore();
}
function dog(c, t, shout, turn) {
  c.save();
  c.translate(161, 76);
  const angle = 0.038 * sin(t * 2.57) + shout * 0.21;
  place(c, 55, -8, sin(t * 7) * 0.22 - 0.18 - shout * 0.21, 1, () => {
    line(c, 'M0 10Q24 -69 86 -66Q128 -64 116 -102Q101 -132 83 -111', black, 12);
    line(c, 'M0 10Q24 -69 86 -66Q128 -64 116 -102Q101 -132 83 -111', ivory, 5);
    circle(c, 83, -111, 10, red, navy, 4);
  });
  oval(c, 17, 4, 88, 66, ivory, 0, navy, 6);
  oval(c, 31, 0, 41, 56, blue, 0.84);
  box(c, -62, -31, 45, 86, ivory, 18, black, 5);
  box(c, -81, -42, 111, 25, paint, 11, black, 5);
  circle(c, -46, -15, 12, gold, black, 3);
  bolt(c, -46, -14, 5);
  place(c, -31, -88 - shout * 28, angle, 1, () => {
    oval(c, -51, -45, 22, 54, blue, -0.4, black, 5);
    box(c, -82, -66, 167, 125, wash(c, 0, -60, 50, 33, '#fff9db', '#f2dcaa', '#b09e76'), 51, navy, 6);
    box(c, -90, -37, 122, 74, '#0a3647', 36, black, 4);
    line(c, 'M-79 -11Q-74 -29 -52 -30', glass, 3);
    for (let j = 0; j < 2; j++) eye(c, -54 + j * 48 + turn * 5, -2, 34, t + 2.6);
    // A leather ear and a short projecting muzzle.
    place(c, 64, -40, 0.25 + 0.16 * sin(t * 3.78) - shout * 0.55, 1, () => {
      brush(c, 'M-24 -4Q3 -28 21 -8C42 37 89 96 29 97Q-7 85 -24 -4Z', blue, black, 5);
      line(c, 'M12 7Q21 49 44 68', '#488c85', 5);
      bolt(c, -1, 0, 8);
    });
    box(c, -94, 15, 73, 43, ivory, 19, navy, 4);
    oval(c, -69, 21, 20, 12, black, -0.12);
    oval(c, -74, 18, 6, 2.6, glass, -0.1);
    for (let j = 0; j < 3; j++) circle(c, -52 + j * 8, 33 + (j % 2) * 5, 2.4, navy);
    pen(c, navy, 3, -68, 29, -65, 43, -56, 45);
    if (shout > 0.13) oval(c, -62, 50, 11, 12 * shout, red, 0, navy, 3);
    cap(c, -5, -59, 0.66, 0.055);
  });
  for (const i of [-40, 53]) {
    box(c, i - 17, 0, 39, 62, ivory, 18, navy, 4);
    box(c, i - 24, 24, 53, 34, ivory, 13, navy, 4);
    pen(c, '#88795a', 3, i - 5, 43, i - 5, 56);
    pen(c, '#88795a', 3, i + 7, 43, i + 7, 56);
  }
  c.restore();
}
function penguin(c, t, shout) {
  place(c, -20, 40 - shout * 34, sin(t * 2) * 0.065, 0.88, () => {
    oval(c, 0, 0, 53, 71, navy, 0, black, 4);
    oval(c, 0, 17, 38, 53, ivory);
    for (const d of [-1, 1]) {
      oval(c, d * 16, -22, 17, 23, ivory);
      circle(c, d * 15, -23, 5, black);
      oval(c, d * 52, 11, 10, 34, black, d * (0.43 + shout * 0.95));
    }
    polygon(c, gold, [-15, -8, 0, -15, 15, -8, 0, 4], navy, 2);
    box(c, -46, 11, 92, 14, red, 5, black, 3);
    box(c, 16, 15, 20, 42, red, 5);
    for (let i = 0; i < 6; i++) pen(c, ivory, 2.8, -36 + i * 14, 12, -31 + i * 14, 24);
  });
}
export function crew(c, s, action, change) {
  robot(c, s.t, action, change);
  dog(c, s.t, action, change);
  if (s.app?.guest === 'fizz') penguin(c, s.t, action);
}
