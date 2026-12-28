/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A revolving rete over a blue star map. The hand points the way while a spark traces each figure.

import { sin, cos, PI, TAU, ease, bloom, place, line, brush, wash } from './paintbox.js';
import {
  gold,
  rose,
  silver,
  pearl,
  lake,
  garnet,
  shade,
  shadow,
  night,
  ivory,
  bone,
  sphere,
  sparkle,
  turn,
  lens,
  rim,
  bolt,
  arm,
  light,
  graduations,
  marks,
  striation,
  sheet,
  rosette,
} from './forge.js';
import { starfield } from './planets.js';
import { transmission } from './wheels.js';

const skies = [
  // A swallow banking, a hound at a run, a sailing ship and a key.
  [
    [-196, 43],
    [-142, -13],
    [-92, -19],
    [-128, -151],
    [-17, -89],
    [36, -31],
    [151, -52],
    [110, -9],
    [171, 64],
    [54, 37],
    [-28, 94],
    [-119, 111],
    [-60, 30],
    [-112, 16],
    [-196, 43],
  ],
  [
    [-148, -34],
    [-106, -59],
    [-99, -117],
    [-65, -127],
    [-33, -81],
    [-58, -42],
    [76, -21],
    [154, -72],
    [169, -48],
    [126, 7],
    [92, 9],
    [142, 93],
    [115, 99],
    [36, 44],
    [-26, 39],
    [-141, 102],
    [-169, 91],
    [-95, 22],
    [-103, -14],
    [-148, -34],
  ],
  [
    [-173, 76],
    [-37, 49],
    [-38, -152],
    [134, -18],
    [81, 24],
    [-31, 42],
    [-46, 8],
    [-159, 35],
    [-50, -122],
    [-40, 60],
    [176, 75],
    [101, 126],
    [-104, 117],
    [-173, 76],
  ],
  [
    [-146, 13],
    [-192, -37],
    [-163, -102],
    [-91, -118],
    [-51, -68],
    [-62, -20],
    [139, 93],
    [129, 118],
    [78, 97],
    [64, 123],
    [34, 106],
    [47, 75],
    [-93, 0],
    [-146, 13],
  ],
];
function scale(c) {
  sphere(c, 0, 5, 354, shadow);
  sphere(c, 0, 0, 348, turn(c, 0, 0), shade, 8);
  striation(c, 343, 187, 738);
  rim(c, 0, 0, 338, 18);
  sphere(c, 0, 0, 322, night, ivory, 3.1);
  rosette(c, 0, 0, 294, 90, 0.049, 26, '#9c722c', 2.18);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    place(c, 0, 0, a, 1, () => {
      arm(c, -37, -290, 37, -290, 24, rose);
      lens(c, 0, -291, 16, i % 2 ? garnet : lake);
      bolt(c, -33, -290, 7, 0.24);
      bolt(c, 33, -290, 7, 0.24);
    });
  }
  rim(c, 0, 0, 263, 14, silver);
  sphere(c, 0, 0, 254, bloom(c, -36, -71, 348, '#153e62', '#152548', '#08152d', '#031124'));
  starfield(c, 245, 893, 643);
  const pigment = '#ffdd9273';
  c.save();
  c.beginPath();
  c.arc(0, 0, 251, 0, TAU);
  c.clip();
  for (let j = 0; j < 12; j++) {
    const r = 251 - j * 19;
    sphere(c, 0, 119 - j * 2, r, null, pigment, 1.11);
  }
  for (let j = 0; j < 23; j++) {
    const a = (j * TAU) / 23;
    const path = new Path2D();
    path.moveTo(0, -119);
    path.quadraticCurveTo(119 * cos(a), 119 * sin(a), 354 * cos(a), 354 * sin(a));
    line(c, path, '#65d3db55', 1.36);
  }
  sphere(c, 0, 0, 178, null, '#f2c470aa', 1.82);
  c.restore();
  marks(c, 230, 17, 180, 5, ivory, 1.44);
}
function needle(c) {
  rim(c, 0, 0, 223, 7);
  for (const d of [1, -1]) {
    place(c, 0, 0, d === 1 ? 0 : PI, 1, () => {
      brush(c, 'M-9 -341H8L19 -289L5 -232L-16 -251Z', turn(c, 0, -310, rose), shade, 4);
      arm(c, 0, -213, 0, -366, 26);
      lens(c, 0, -358, 16, garnet);
      lens(c, 0, -291, 21, lake);
      brush(
        c,
        'M-19 -223H19L0 -178Z',
        wash(c, -16, -220, 14, -205, shade, ivory, '#77451a', bone),
        shade,
        2.8,
      );
    });
  }
}
function guide(c) {
  arm(c, -373, 0, -318, 0, 49);
  arm(c, 318, 0, 373, 0, 49);
  for (const d of [1, -1]) {
    lens(c, d * 357, 0, 31, pearl);
    rim(c, d * 390, 0, 68, 18, rose);
    arm(c, d * 378, -111, d * 439, 19, 28);
    lens(c, d * 378, -111, 14, lake);
  }
}
function ink(shape, shown) {
  let x = shape[0][0],
    y = shape[0][1],
    target = shown * (shape.length - 1);
  const thread = new Path2D();
  thread.moveTo(x, y);
  for (let i = 1; i < shape.length; i++) {
    const [X, Y] = shape[i];
    const amount = Math.max(0, Math.min(1, target - (i - 1)));
    x += (X - x) * amount;
    y += (Y - y) * amount;
    thread.lineTo(x, y);
    if (amount < 1) break;
  }
  return { thread, x, y, target };
}
function trace(c, shape, shown, t, full) {
  const { thread, x, y, target } = shown === 1 ? full : ink(shape, shown);
  line(c, thread, '#031329', 12);
  line(c, thread, '#53effba6', 8.6);
  line(c, thread, '#d5feff', 3.8);
  for (const [j, [x, y]] of shape.entries()) {
    const lit = j <= target;
    sphere(c, x, y, lit ? 9 : 5, lit ? '#d8ffff' : ivory, lit ? '#14899b' : '#713711', 1.7);
    if (lit) light(c, x, y, 16 + 6 * cos(j * 3.38 + t * 2.44), bone, 1.29);
  }
  if (shown < 1) sparkle(c, x, y, 37, false, -0.36 * t);
}
export function rete() {
  const ticks = graduations(325, 11, 252, 7);
  const divisions = graduations(327, 18, 18, 1);
  const threads = skies.map((shape) => ink(shape, 1));
  const chart = sheet(739, 739, scale, 1.13);
  const index = sheet(476, 782, needle);
  const casework = sheet(956, 238, guide, 1, 1, -23);
  const clock = transmission(
    [
      [-1, 0, 58, 8, gold, lake],
      [0, 0.5, 21, 7, rose, pearl],
      [0, 2.63, 21, 7, rose, pearl],
    ],
    5.52,
    0.97,
  );
  let last = -7,
    j = 0,
    from = 0.216;
  const direction = (s) => {
    const t = s.calm ? 0 : s.t;
    return (
      0.216 +
      0.15 * sin(t * 0.692) +
      (j * PI) / 4 +
      (s.calm ? 0 : (from - 0.216 - (j * PI) / 4) * (1 - ease((s.t - last) / 1.06)))
    );
  };
  return {
    press(s) {
      from = direction(s) - 0.15 * sin(0.692 * s.t);
      last = s.t;
      j++;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const selected = skies[j % skies.length];
      const progress = s.calm ? 1 : ease((s.t - last) / 2.44);
      const a = direction(s);
      clock(c, -288, 73, -0.47 * a);
      clock(c, 288, -73, 0.47 * a);
      casework(c);
      chart(c);
      place(c, 0, 0, 0.049 * t - 0.53 * a, 1, () => {
        line(c, divisions, shade, 2.11);
        line(c, ticks, ivory, 1.82);
      });
      place(c, 0, 0, a, 1, () => index(c));
      place(c, 0, 0, 0.087 * sin(t * 0.27) + 0.038 * sin(t * 0.73), 0.93, () =>
        trace(c, selected, progress, t, threads[j % threads.length]),
      );
      sparkle(c, 319 * sin(a), -319 * cos(a), 21 + 7 * sin(3 * t));
    },
  };
}
