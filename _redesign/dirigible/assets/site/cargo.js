/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cable geometry for a counterweighted lift with two crew, a crank and a travelling shipment.
import { place, line, brush, oval, wash, sin, cos, ease } from './paintbox.js';
import {
  mount,
  box,
  rod,
  navy,
  smoke,
  red,
  ivory,
  shade,
  gilt,
  wheel,
  stud,
  metal,
  pennant,
  flare,
  porthole,
} from './foundry.js';
import { mechanic, companion } from './crew.js';
import { freight } from './freight.js';

function gantry(c) {
  for (const d of [-1, 1]) {
    const x = d * 415;
    rod(c, x, 230, x, -292, 19, true);
    rod(c, x - 31 * d, 230, x - 31 * d, -292, 11);
    rod(c, x, 215, x - d * 119, 259, 17, true);
    rod(c, x, 205, x - d * 148, 281, 15);
    for (let i = 0; i < 12; i++) {
      rod(c, x, -254 + 40 * i, x - d * 32, -214 + 40 * i, 6, true);
      stud(c, x, -254 + 40 * i, 4);
    }
    rod(c, x, -133, x - 134 * d, -263, 14);
    rod(c, x, -179, x - 92 * d, -268, 9, true);
    rod(c, x, -133, x - 134 * d, -263, 7, true);
    for (let i = 0; i <= 3; i++) stud(c, x - i * d * 42, -136 - i * 41, 5.8);
    box(c, x - 19, -215, 36, 63, metal(c, -215, 63), navy, 7);
    porthole(c, x, -183, 15, true);
  }
  const girder = wash(c, 0, -282, 0, -233, '#e66d43', red, '#832821', '#b54826');
  box(c, -455, -288, 910, 54, girder, navy, 7, 4);
  rod(c, -454, -285, 454, -285, 10);
  rod(c, -461, -236, 461, -236, 13, true);
  for (let i = 0; i < 28; i++) {
    const x = -444 + i * 32;
    brush(c, 'M' + x + ' -275h29l-14 25Z', shade, navy, 2.4);
    stud(c, x + 1, -251, 3);
  }
  box(c, -434, 212, 868, 53, metal(c, 212, 53, true), navy, 6, 5);
  for (let i = 0; i < 13; i++) {
    const x = -417 + 65 * i;
    box(c, x, 225, 53, 28, navy, navy, 11);
    line(c, 'M' + x + ' 233h51', smoke, 2.2);
    stud(c, x - 4, 239, 5);
  }
  box(c, -466, 206, 932, 15, metal(c, 206, 15), navy, 3, 4);
  box(c, -344, 271, 688, 25, red, navy, 11, 4);
  for (let i = -7; i <= 7; i++) {
    box(c, i * 43 - 16, 274, 32, 17, shade, navy, 6);
    stud(c, i * 43, 282, 6.5);
  }
  for (const d of [-1, 1]) {
    rod(c, d * 191, 195, d * 191, 210, 21, true);
    stud(c, d * 191, 190, 9.4);
    rod(c, d * 424, 117, d * 477, 117, 12, true);
    rod(c, d * 472, 117, d * 472, 199, 12);
    rod(c, d * 472, 199, d * 420, 199, 12);
  }
  // Railing behind the crew.
  for (let i = 0; i < 12; i++) {
    const x = -355 + i * 64;
    rod(c, x, 121, x, 206, 6, true);
  }
  rod(c, -412, 115, 412, 115, 9);
  rod(c, -412, 153, 412, 153, 4);
}
function windsock(c, t) {
  rod(c, 310, -80, 310, -226, 7, true);
  rod(c, 260, -108, 370, -108, 8);
  // A small passenger holds the top end of the signal line.
  const blue = '#175778';
  place(c, 290, -147, 0.06 * sin(2.4 * t), 1, () => {
    oval(c, 0, -23, 46, 60, blue, 0, navy, 3);
    oval(c, -5, -22, 34, 45, ivory);
    for (const d of [-1, 1]) {
      oval(c, d * 44, -18, 11, 29, blue, d * (0.78 + 0.26 * sin(t * 6)), navy, 2);
      oval(c, d * 12 - 6, -41, 6, 9, navy);
      oval(c, d * 14, 35, 15, 9, gilt, 0, navy, 2);
    }
    brush(c, 'M-21 -32L9 -32L-7 -17Z', gilt, navy, 2);
    box(c, -42, -9, 84, 11, red, navy, 6, 2.6);
    box(c, -38, -88, 64, 18, red, navy, 8, 3);
    stud(c, -4, -79, 4);
  });
  pennant(c, 310, -225, 0.43 + 0.1 * sin(3.2 * t), 1.42);
}
function lines(c, x, y, a) {
  // Fixed anchors, a pull chain and the two runs of continuous cable.
  for (const d of [-1, 1]) {
    const endX = x + 149 * d * cos(a) + 116 * sin(a),
      endY = y - 116 * cos(a) + 149 * d * sin(a);
    rod(c, d * 135, -266, endX, endY, 9, true);
    rod(c, d * 174, -266, endX, endY, 6);
    stud(c, endX, endY, 10);
    rod(c, d * 165, -255, d * 352, -255, 6);
  }
  line(c, 'M-170 -263L-254 83L-243 119M-153 -261L-227 91L-215 129', shade, 4.1);
  line(c, 'M-168 -263L-252 83L-241 119M-151 -261L-225 91L-213 129', gilt, 1.6);
}
function crank(c, angle) {
  const x = -225,
    y = 140;
  rod(c, x, y, x - 19, 202, 19, true);
  rod(c, x, y, x + 21, 208, 27, true);
  wheel(c, x, y, 55, angle);
  rod(c, x, y, x + 34 * cos(angle), y + 34 * sin(angle), 13);
  stud(c, x + 34 * cos(angle), y + 34 * sin(angle), 9);
}
export function cargo() {
  const steel = mount(998, 642, gantry, 1.09);
  const casework = freight();
  const bot = mechanic(),
    dog = companion();
  let switched = -99,
    began = -99,
    direction = 1,
    raised = false,
    from = 0,
    cracked = 0;
  function travel(t, initial, duration, still) {
    const end = +raised;
    return still ? end : initial + (end - initial) * ease((t - began) / duration);
  }
  return {
    haul(s) {
      // A second tug may reverse direction before the crate has arrived.
      from = travel(s.t, from, 0.66, s.calm);
      cracked = travel(s.t, cracked, 1.24, s.calm);
      raised = !raised;
      began = s.t;
    },
    change(s, d) {
      from = cracked = 0;
      raised = false;
      direction = d;
      switched = s.t;
      began = -99;
    },
    draw(s) {
      const { c, t, app, calm } = s;
      const dt = t - began;
      const jump = t - switched;
      const height = travel(t, from, 0.66, calm);
      const opening = travel(t, cracked, 1.24, calm);
      const call = calm ? height : Math.max(1 - ease(dt / 1.45), 1 - ease(jump / 1.05));
      const tug = calm ? 0 : direction * (1 - ease(jump / 0.74));
      const swing = calm ? 0 : 0.028 * sin(t * 1.15) + tug * 0.116 * cos(jump * 10);
      const x = calm ? 0 : sin(t * 1.24) * 9 - 47 * tug;
      const y = -9 - height * 72 - (calm ? 0 : 7 * cos(t * 1.76) + 32 * Math.abs(tug) * sin(9 * jump));
      const drive = height * 5.76 + tug * 3.8 + (calm ? 0.21 : 0.21 * sin(t * 1.3));
      steel(c);
      if (app?.guest === 'fizz') windsock(c, t);
      lines(c, x, y, swing);
      for (const d of [-1, 1]) {
        wheel(c, d * 157, -256, 59, d * drive, 9);
        wheel(c, d * 65, -255, 33, -d * drive * 1.72, 6);
        wheel(c, d * 427, -256, 45, -d * drive * 1.34);
        flare(c, d * 415, -183, 21 + call * 23);
      }
      place(c, x, y, swing, 1, () => casework(s, height, opening));
      const axle = drive - 0.64;
      crank(c, axle);
      place(c, -325, 208, 0, 1, () => bot(c, t, height, call, axle));
      place(c, 302, 206, 0, 1.06, () => dog(c, t, swing - height * 0.67, call));
      if (call > 0.28) {
        for (let j = 0; j < 3; j++) {
          const a = -2.51 + j * 0.44;
          const r = 65 + (calm ? 0 : Math.abs(sin(t * 8)) * 18);
          const fromX = 233 + r * cos(a),
            fromY = 48 + r * sin(a);
          const toX = fromX + call * cos(a) * 27,
            toY = fromY + call * sin(a) * 27;
          const path = new Path2D();
          path.moveTo(fromX, fromY);
          path.lineTo(toX, toY);
          line(c, path, navy, 11);
          line(c, path, ivory, 5);
        }
      }
    },
  };
}
