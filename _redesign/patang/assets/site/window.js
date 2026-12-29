/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A green parakeet at a projecting jharokha. The loop around the letter
// stays on its beak while the two wooden screens pivot on the jambs.
import { PI, sin, cos, oval, place, line, brush, wash, paper } from './paintbox.js';
import { slab, ray, jali } from './pol.js';
import { gold, ink, ivory, red, oak, black, plum, jade, butter, pink, firki } from './terrace.js';
import { pull } from './thread.js';
import { flower } from './paper.js';
const lime = '#c7eb28',
  grass = '#168347',
  teal = '#00596d';
function lintel(c) {
  const shape =
    'M-260 230V-83Q-259-109-221-119Q-229-167-171-164Q-166-195-123-190Q-96-217-70-210L0-252L70-210Q96-217 123-190Q166-195 171-164Q229-167 221-119Q259-109 260-83V230Z';
  slab(c, -298, -252, 596, 479, ink);
  slab(c, -298, -235, 596, 479, oak);
  brush(c, shape, wash(c, -50, -221, 145, 202, '#141734', '#2b213e', '#8d2842'), ink, 22);
  line(c, shape, gold, 6);
  const letters = ['M-196-109V214', 'M196-109V214'];
  for (const s of letters) line(c, s, '#221d34', 7);
  for (const z of [-1, 1]) {
    c.save();
    c.scale(z, 1);
    slab(c, 232, -161, 53, 390, ink);
    slab(c, 242, -161, 36, 390, wash(c, 242, 0, 278, 0, red, gold, '#e55e22', plum));
    brush(c, 'M225-194H294V-132Q261-105 235-132Z', red, ink, 4);
    for (const y of [-129, -101, 128, 162]) {
      slab(c, 224, y, 69, 19, ink);
      slab(c, 225, y + 2, 68, 9, gold);
      slab(c, 225, y + 12, 68, 4, red);
    }
    for (let i = 0; i < 5; i++) {
      const y = -63 + 42 * i;
      place(c, 260, y, 0, 1, () => brush(c, 'M0-17L14 0L0 17L-14 0Z', jade, ink, 2.4));
      oval(c, 260, y, 5, 5, ivory);
    }
    flower(c, 201, -190, 0.63, true);
    c.restore();
  }
  brush(c, 'M-354-223L-300-283H300L354-223Z', red, ink, 7);
  for (let j = -13; j <= 13; j++) {
    ray(c, j * 22, -275, j * 25, -229, plum, 8);
    ray(c, j * 22 - 3, -273, j * 25 - 5, -231, '#f57231', 6);
  }
  slab(c, -362, -225, 724, 25, ink);
  slab(c, -362, -221, 724, 8, gold);
  for (let j = -12; j <= 12; j++) {
    const x = j * 28;
    brush(c, 'M' + x + ' -220l-11 4l11 20l11-20Z', jade, ink, 2);
    oval(c, x, -213, 6, 5, j % 2 ? gold : butter);
  }
  flower(c, 0, -250, 1.04);
  for (const x of [-277, 277]) flower(c, x, -248, 0.62, true);
  slab(c, -339, 204, 678, 79, ink);
  slab(c, -348, 203, 696, 28, red);
  slab(c, -348, 205, 696, 8, ivory);
  for (let j = -15; j <= 15; j++) {
    const x = j * 21;
    slab(c, x - 5, 235, 10, 32, gold);
    oval(c, x, 249, 8, 7, oak, 0, ivory, 2);
  }
  slab(c, -361, 263, 722, 14, red);
  slab(c, -350, 261, 700, 6, gold);
}
function screen(c) {
  slab(c, -6, -7, 167, 353, ink);
  for (let j = 0; j < 2; j++) jali(c, 0, j * 167, 151, 170, j);
  slab(c, 147, -4, 12, 348, ink);
  slab(c, 145, -2, 7, 344, gold);
  oval(c, 137, 161, 14, 14, ink, 0, red, 4);
}
function bird(c) {
  const limeWash = wash(c, 20, -94, 140, 104, '#e6f34b', '#86d32a', '#15a541');
  // Long, graduated tail and rose ring.
  brush(
    c,
    'M-87 7Q-189 45-343 49Q-290 94-109 95Z',
    wash(c, -345, 32, -119, 102, teal, '#2bc9a7', grass),
    ink,
    5,
  );
  brush(c, 'M-67 38Q-168 83-285 115Q-227 140-91 90Z', jade, ink, 5);
  line(c, 'M-306 61L-121 58M-227 112L-93 65', lime, 4);
  brush(c, 'M-88-24Q-21-97 101-68Q151-24 84 65Q19 138-149 66Z', limeWash, ink, 5.6);
  for (let j = 0; j < 3; j++) line(c, 'M' + (-3 + j * 19) + ' 52q4 12 14 7', grass, 3.5);
  brush(c, 'M-11-66Q53-13 99-44Q101-20 91-11Q23 23-11-32Z', pink, ink, 4);
  brush(c, 'M2-63Q53-4 103-47L86-24Q42 3 8-33Z', black);
  brush(c, 'M-25-58Q-9-146 75-152Q142-142 136-74Q137-56 103-35Q25-3-25-58Z', limeWash, ink, 5);
  brush(c, 'M-9-82Q31-152 111-124Q30-161-9-82Z', '#e8ff71');
  line(c, 'M7-52Q25-29 71-32', jade, 4);
  oval(c, 84, -98, 24, 24, ivory, 0, ink, 4);
  oval(c, 88, -98, 17, 17, '#ffad20');
  oval(c, 91, -98, 12, 12, black);
  oval(c, 95, -105, 4, 4, ivory);
  brush(c, 'M116-83Q142-33 163-50L146-84Z', plum, ink, 4);
  brush(
    c,
    'M130-111Q184-106 162-42Q157-78 109-76Z',
    wash(c, 121, -115, 161, -55, '#ff9425', red, '#ac1235'),
    ink,
    5,
  );
  oval(c, 141, -95, 4, 3, ink);
  line(c, 'M148-99Q164-90 161-80', butter, 3);
}
function wing(c) {
  brush(
    c,
    'M28-9C21-45-19-78-94-33Q-182 18-230 31Q-195 44-161 44Q-48 64-7 36Q28 22 28-9Z',
    wash(c, -133, -41, -41, 58, lime, '#57b632', teal),
    ink,
    5,
  );
  for (let j = 0; j < 4; j++) {
    brush(
      c,
      'M-41 ' +
        (-31 + 15 * j) +
        'q-44 38 -' +
        (146 - 11 * j) +
        ' ' +
        (57 - 10 * j) +
        'q87 10 ' +
        (146 - 11 * j) +
        ' ' +
        (-57 + 10 * j) +
        'Z',
      j === 3 ? teal : grass,
      '#c7f465',
      2,
    );
  }
  for (let j = 0; j < 8; j++) {
    const x = j * 21;
    line(c, 'M' + (-10 - x * 0.59) + ' ' + (-17 + 0.24 * x) + 'q5 24 24 5', lime, 3);
  }
}
function letter(c) {
  ray(c, 0, -26, 0, 3, ink, 6);
  ray(c, 0, -26, 0, 3, ivory, 3);
  slab(c, -72, 0, 145, 92, ink);
  slab(c, -68, 4, 137, 84, ivory);
  line(c, 'M-64 83L0 34L64 83', '#ae662d', 2.5);
  brush(c, 'M-70 4L-7 57Q0 61 7 57L70 4Z', '#f9d87b', oak, 3);
  oval(c, 0, 56, 15, 14, red, 0, oak, 2);
  line(c, 'M-8 56L0 49L8 56L0 64Z', butter, 3);
}
function books(c) {
  for (let j = 0; j < 3; j++) {
    c.save();
    c.translate(j * 9, 32 - j * 32);
    brush(c, 'M-104-13H103V15H-102Q-121 1-104-13Z', j % 2 ? jade : red, ink, 4);
    slab(c, -68, -7, 165, 16, ivory);
    slab(c, -58, 2, 155, 3, '#ca883c');
    for (let k = 0; k < 2; k++) slab(c, -96 + 17 * k, -11, 8, 23, gold);
    c.restore();
  }
  brush(
    c,
    'M-36-45Q-56-109-30-103Q4-114 17-128Q53-129 39-45Z',
    wash(c, -20, -120, 26, -54, teal, jade, '#07556e'),
    ink,
    5,
  );
  slab(c, -36, -129, 70, 24, ink);
  slab(c, -39, -128, 78, 9, gold);
  line(c, 'M-24-91Q-34-77-24-61', ivory, 5);
  ray(c, 0, -120, 48, -221, ink, 12);
  ray(c, 2, -122, 49, -219, '#e29626', 7);
  flower(c, 8, -72, 0.35);
}
let parts;
function prepare(s) {
  const k = s.low ? 0.74 : 1.13;
  parts ??= [
    [lintel, 748, 594, 374, 303],
    [screen, 178, 379, 11, 25],
    [bird, 540, 294, 350, 162],
    [wing, 279, 142, 240, 72],
    [books, 248, 305, 119, 242],
  ].map(([paint, w, h, x, y]) => {
    const a = paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        paint(c);
      },
      k,
    );
    return (c) => c.drawImage(a, -x, -y, w, h);
  });
}
const message = pull(0.63);
export const windowSeat = {
  prepare,
  tap: message.tap,
  draw(s) {
    prepare(s);
    const { c, t } = s;
    const [rail, shutter, winged, feathers, desk] = parts;
    const k = message.at(s),
      p = message.impulse(s),
      h = message.phase(s);
    rail(c);
    for (const d of [-1, 1]) {
      c.save();
      c.translate(223 * d, -124);
      c.transform((0.51 + 0.52 * k) * d, 0.35 - 0.25 * k, 0, 1, 0, 0);
      shutter(c);
      c.restore();
    }
    const angle = 0.048 * cos(t * 1.86) - k * 0.086;
    const X = 43 - 35 * k,
      Y = 22 - 126 * k - 68 * p;
    for (let i = 0; i < 2; i++) {
      const u = X - 43 + 68 * i;
      ray(c, u, Y + 56, u - 10, Y + 109, ink, 11);
      for (let j = 0; j < 3; j++) ray(c, u - 9, Y + 91, u + 9 * j - 21, Y + 112, ink, 6);
    }
    place(c, X, Y, angle, 0.91, () => {
      winged(c);
      const lift = sin(h * PI) * (0.82 + 0.46 * sin(t * 16));
      place(c, -14, -14, 0.03 + lift + 0.47 * k, 0.93, () => feathers(c));
      place(c, 164, -29, 0.082 * sin(t * 1.81) + p * 0.22, 0.99, () => letter(c));
    });
    ray(c, -129, 127, 153, 127, ink, 24);
    ray(c, -129, 124, 153, 124, '#c76d32', 12);
    ray(c, -128, 120, 151, 120, ivory, 3);
    ray(c, 101, 133, 101, 210, ink, 16);
    ray(c, 97, 138, 97, 199, '#ea7a3b', 4);
    for (let i = 0; i < 2; i++) {
      const u = X - 53 + 68 * i;
      for (let j = 0; j < 3; j++) {
        ray(c, u + 9 * j - 20, Y + 88, u + 9 * j - 19, Y + 106, ink, 7);
        ray(c, u + 9 * j - 21, Y + 90, u + 9 * j - 20, Y + 103, '#eb892e', 4);
      }
    }
    place(c, -190, 158, 0, 0.79, () => desk(c));
    firki(c, 233, 147, 0.84, t * 0.13 + k, 0.08);
  },
};
