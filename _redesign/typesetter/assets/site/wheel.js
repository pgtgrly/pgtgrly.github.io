/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A numbered rack steps the composing wheel past a polished sight. The tooth on the rim points to the next face.
import { place, wash, brush, line, oval, ease, clip, TAU, PI, sin, cos, min } from './paintbox.js';
import {
  impression,
  seat,
  block,
  screw,
  rod,
  nut,
  scratch,
  black,
  nickel,
  gold,
  red,
  green,
  NIGHT,
} from './iron.js';
import { setType } from './poster.js';

const COUNT = 24;
function drum(piece) {
  return impression(618, 618, (c) => {
    c.translate(309, 309);
    oval(c, 0, 9, 288, 288, '#080908');
    oval(c, 0, 0, 289, 289, wash(c, -160, -250, 244, 205, ...nickel), 0, NIGHT, 4);
    oval(c, 0, 0, 278, 278, wash(c, -114, -254, 52, 270, ...black), 0, NIGHT, 1.2);
    oval(c, 0, 0, 184, 184, wash(c, -102, -164, 74, 175, ...gold), 0, '#81501b', 3);
    oval(c, 0, 0, 164, 164, wash(c, -82, -155, 33, 163, '#152e2b', '#256155', '#173328'), 0, '#121f19', 2.1);
    for (let i = 0; i < COUNT; i++)
      place(c, 0, 0, (i * TAU) / COUNT, 1, () => {
        const plate = 'M-23 -190L-32 -271H32L23 -190Z';
        brush(c, plate, wash(c, -20, -253, 30, -255, ...gold), NIGHT, 1.4);
        piece(c, i, 0, -231, 52, 74, true);
        if (i % 3 === 0) {
          nut(c, 0, -143, 11, gold, 0.28);
          oval(c, 0, -112, 15, 15, '#030e0b', 0, '#498672', 1.6);
        } else screw(c, 0, -152, 5.6, i * 0.78, gold);
        scratch(c, -18, -187, 38, 14, 19, i * 7 + 1);
      });
  });
}
function carriage() {
  return impression(794, 342, (c) => {
    c.translate(397, 173);
    seat(c, -388, -107, 776, 223, 23, '#447e6a', '#0d2a23', 9);
    seat(c, -374, -95, 748, 197, 18, '#215144', '#071e18', 5);
    rod(c, -358, -44, 716, 86, black);
    for (const side of [-1, 1]) {
      for (const y of [-69, 75]) screw(c, 352 * side, y, 9, 0.52, gold);
      for (let j = 0; j < 3; j++) rod(c, side * 324 - 6 + j * side * 9, -46, 7, 94, nickel);
      nut(c, 351 * side, 0, 17, gold);
    }
    const armour = 'M-113 -71L-71 -111H71L113 -71V71L71 111H-71L-113 71Z';
    brush(c, armour, wash(c, -67, -113, 37, 123, ...gold), NIGHT, 4);
    oval(c, 0, 0, 95, 95, wash(c, 66, -81, -28, 91, ...black), 0, '#583710', 4.7);
    oval(c, 0, 0, 79, 79, wash(c, 37, -63, 16, 76, '#dfbd81', '#fff5d8', '#edd8a6'), 0, '#57451d', 2);
    for (const x of [-1, 1]) for (const y of [-1, 1]) screw(c, x * 71, y * 69, 6, x * y * 0.73);
  });
}
export function composing(wheel, cases) {
  const { piece, type } = cases(),
    dial = drum(piece);
  const hold = carriage();
  let at = -9,
    steps = 0,
    latched = 0;
  const advance = (t) => {
    const u = t / 3.85;
    return Math.floor(u) + ease(((u % 1) - 0.81) / 0.175);
  };
  const RUN = 1.24;
  let kick = 0;
  function wind(u) {
    return latched + (steps - latched) * ease(u) + kick * u * (1 - u) * (1 - u);
  }
  function tap(s) {
    const u = s.calm ? 1 : clip((s.t - at) / RUN);
    const q = wind(u);
    // Carry the rim speed through a second tap. The spring has a stop.
    kick = min(12, 6 * (steps - latched) * u * (1 - u) + kick * (1 - u) * (1 - 3 * u));
    latched = q;
    steps = min(steps + 5, Math.ceil(q) + 10);
    at = s.t;
  }
  function draw(s) {
    const { c } = s,
      t = s.calm ? 0 : s.t;
    const u = s.calm ? 1 : clip((t - at) / RUN);
    const q = wind(u) + advance(t);
    const angle = (-q * TAU) / COUNT;

    wheel(c, 0, -259, 117, 128, -angle * 2.23);
    wheel(c, 1, 275, 104, 109, -angle * 2.62);
    wheel(c, 0, 183, -162, 147, angle * 2.06);
    // The drum turns, the shadow of its circular rim stays put.
    const shade = c.createRadialGradient(7, 14, 270, 7, 14, 316);
    shade.addColorStop(0, '#01110ddb');
    shade.addColorStop(0.47, '#01110d85');
    shade.addColorStop(1, '#01110d00');
    oval(c, 7, 14, 316, 316, shade);
    place(c, 0, 0, angle, 1, () => c.drawImage(dial, -309, -309, 618, 618));
    c.drawImage(hold, -397, -173, 794, 342);
    // A pair of spring pawls. The follower flexes at the tip of each tooth.
    const click = Math.abs(sin(PI * q)) ** 5;
    for (const d of [-1, 1]) {
      place(c, d * (171 + click * 6), -18, 0, 1, () => {
        rod(c, -38, -22, 76, 46, nickel);
        for (let i = 0; i < 7; i++) rod(c, -36 + i * 10, -23, 4, 48, black);
        nut(c, 0, 1, 15, gold, angle * d);
      });
    }
    place(c, 0, -176 + 8 * click, 0, 1, () => {
      brush(c, 'M-21 41L-22 1L0 -22L22 1L21 41Z', wash(c, -18, -12, 23, -16, ...red), NIGHT, 2.4);
      nut(c, 0, 7, 11, nickel, angle);
      line(c, 'M-10 31H10', '#fee8b5', 2);
    });
    // The sight shows the two neighbouring faces as the rack advances.
    c.save();
    c.beginPath();
    c.arc(0, 0, 77, 0, TAU);
    c.clip();
    const n = Math.floor(q);
    for (let i = n; i <= n + 1; i++) {
      const x = (i - q) * 138;
      if (Math.abs(x) > 124) continue;
      const ch = type[(i % COUNT) % type.length];
      setType(c, ch, 1 + x, 3, '1I'.includes(ch) ? 51 : 87, 98, '#852312');
    }
    c.globalAlpha = 0.37;
    oval(c, -17, -41, 49, 21, '#fff8e9', -0.34);
    c.restore();
    for (const d of [-1, 1])
      place(c, 311 * d, -2, 0.07 * cos(t + 0.21), 1, () => {
        block(c, -15, -82, 30, 164, 10, wash(c, -15, -12, 18, -12, ...green), NIGHT, 2);
        screw(c, 0, -69, 8, 0.2);
        screw(c, 0, 68, 8, 0.63);
      });
  }
  return { draw, tap };
}
