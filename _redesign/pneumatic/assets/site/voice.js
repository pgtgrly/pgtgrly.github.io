/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of city trumpets and three steam whistles on the same
// pressure tank. A little air is admitted with every passing capsule.
import { paper, oval, cos, sin, max } from './paintbox.js';
import { Duct } from './duct.js';
import { tube, shine, slide } from './glass.js';
import {
  brass,
  copper,
  enamel,
  plate,
  bolt,
  reed,
  rail,
  needle,
  gauge,
  lamp,
  amber,
  night,
  petrol,
  rust,
} from './metal.js';
import { trumpet, speak } from './horn.js';
import { pipe, press, handle, steam } from './plumbing.js';

const BYPASS = new Duct(
  [
    [-380, -64],
    [-380, 255],
    [380, 255],
    [380, -64],
  ],
  48,
  104,
);

function whistles(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    pipe(
      c,
      [
        [74, 77],
        [168, 77],
        [168, -90],
        [244, -90],
      ],
      44,
      58,
    );
    pipe(
      c,
      [
        [160, -70],
        [118, -70],
        [118, -24],
        [168, -24],
      ],
      29,
      19,
    );
    oval(c, 121, -66, 25, 25, brass(c, 96, -84, 49, 44), 0, night, 1.7);
    pipe(
      c,
      [
        [83, 30],
        [206, 30],
        [206, -138],
      ],
      32,
      58,
      true,
    );
    plate(c, 110, -116, 109, 49, copper(c, 0, -116, 0, 49), 10, rust, 1.2);
    rail(c, 106, -111, 116, 12);
    rail(c, 106, -83, 116, 12);
    c.restore();
  }
  for (let j = -1; j <= 1; j++) {
    const x = 64 * j,
      y = j === 0 ? -318 : j === 1 ? -205 : -257;
    reed(c, x - 14, y + 11, 28, 321, brass);
    rail(c, x - 32, y + 121, 64, 28, true);
    plate(c, x - 18, y + 33, 36, 91, night, 5);
    reed(c, x - 23, y - 3, 46, 104, copper);
    for (const d of [0, 13, 66, 89, 121]) rail(c, x - 27, y + d, 54, 12);
    plate(c, x - 17, y + 82, 34, 9, petrol, 4);
    bolt(c, x, y + 45, 8);
  }
}

function body(c) {
  whistles(c);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    plate(c, 273, 74, 61, 243, enamel(c, 266, 0, 66, 0), 9, night, 1.2);
    reed(c, 283, 66, 14, 241, brass);
    rail(c, 257, 286, 95, 18);
    rail(c, 243, 301, 121, 22, true);
    c.restore();
  }
  plate(c, -326, 21, 652, 256, enamel(c, 0, 19, 0, 258), 116, night, 3);
  plate(c, -223, 45, 446, 201, '#102e3c', 59, amber, 2.25);
  rail(c, -207, 57, 414, 24, true);
  rail(c, -231, 183, 462, 17);
  for (let n = -3; n < 4; n++) bolt(c, 53 * n, 68, 7);
  for (const side of [-1, 1]) {
    const x = 251 * side;
    plate(c, x - 22, 17, 44, 253, copper(c, 0, 18, 0, 240), 14, rust, 1);
    for (let n = 0; n < 5; n++) bolt(c, x, 47 + n * 45, 7.5);
    press(c, x + 55 * side, 29, 163, 76);
    pipe(
      c,
      [
        [x + 51 * side, 102],
        [x + 129 * side, 102],
        [x + 129 * side, -42],
      ],
      28,
      59,
    );
    gauge(c, side * 173, 133, 49);
  }
  gauge(c, 0, 31, 109);
}

export function switchboard(sharp) {
  return {
    horns: trumpet(sharp),
    cabinet: paper(
      862,
      718,
      (c) => {
        c.translate(431, 365);
        body(c);
        tube(c, BYPASS);
      },
      sharp,
    ),
    joints: paper(
      867,
      406,
      (c) => {
        c.translate(434, 88);
        shine(c, BYPASS, [0.034, 0.157, 0.28, 0.427, 0.573, 0.72, 0.843, 0.966]);
      },
      sharp,
    ),
    knob: paper(120, 120, (c) => handle(c, 60, 60, 1), sharp),
  };
}
function pulse(c, b, s, t, speed) {
  const a = speed;
  const left = Math.max(0.01, s.side < 0 ? a : a * 0.32);
  const right = Math.max(0.01, s.side > 0 ? a : a * 0.32);
  for (const j of [-1, 0, 1]) {
    const y = j === 0 ? -318 : j === 1 ? -205 : -257;
    steam(c, j * 64, y, j === 0 ? a * 0.96 : j < 0 ? left : right, t + 3 * j + 3, j * 0.68);
  }
  speak(c, b.horns, -241, -124, -1, left, t);
  speak(c, b.horns, 241, -124, 1, right, t);
  needle(c, 0, 31, 108, -0.52 + 0.21 * sin(t * 3.84) + 1.89 * speed);
  for (const j of [-1, 1]) {
    const v = j < 0 ? left : right;
    needle(c, j * 173, 133, 48, -0.22 + 0.38 * sin(t * 2 + j) + v * 1.69);
    lamp(c, j * 83, 143, 11, v > 0.25);
  }
}
export function blow(c, b, s, t, mail) {
  c.drawImage(b.cabinet, -431, -365, 862, 718);
  const d = (t * 281 + s.spool + 522) % BYPASS.length;
  for (let j = 0; j < 2; j++) slide(c, BYPASS, (d + j * BYPASS.length * 0.5) % BYPASS.length, mail[j]);
  c.drawImage(b.joints, -434, -88, 867, 406);
  const speed = max(s.vent, 0.22 * max(0, cos(4 * t)) ** 4);
  pulse(c, b, s, t, speed);
  c.save();
  c.translate(0, 175);
  c.rotate(t * 0.27 + s.spool * 0.027);
  c.drawImage(b.knob, -52, -52, 104, 104);
  c.restore();
}
