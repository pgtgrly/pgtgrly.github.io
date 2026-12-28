/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A platform bell opens the coach doors and rolls the destination flaps over.

import { PI, TAU, abs, sin, ease, random, place, wash, line, brush } from './paintbox.js';
import {
  night,
  black,
  white,
  ivory,
  dark,
  blue,
  navy,
  pink,
  pale,
  gold,
  orange,
  silver,
  box,
  rule,
  point,
  arrow,
  roundel,
  halftone,
  striped,
  signal,
  studs,
  print,
  grain,
} from './press.js';
import { apps } from './apps.js';
import { crew } from './crew.js';
import { lamp, ceiling } from './indicators.js';

function tunnel(c) {
  box(c, -603, -306, 1206, 684, 8, night, black, 6.4);
  box(c, -568, -268, 1136, 508, 19, wash(c, 0, -229, 37, 256, '#061728', '#195478', '#0c213d'), black, 8.6);
  for (let j = 0; j < 10; j++) {
    const x = -635 + j * 140;
    const y = 144 - 40 * (j % 3) - 187;
    box(c, x, y, 111, 262, 0, '#111b35a6');
    for (let k = 0; k < 5; k++) box(c, x + 17 + 20 * k, y + 18, 10, 19, 1, k % 2 ? pale : gold);
    box(c, x + 21, y - 8, 81, 8, 0, night);
    rule(c, x + 46, y - 8, x + 46, y - 26, night, 4);
  }
  for (const y of [-182, -160, 135, 194]) rule(c, -602, y, 602, y, black, 11);
  halftone(c, -531, 129, 1062, 91, '#545d74', 13, 0.36);
}
function carriage(c) {
  // The doors open in front of this view through the carriage.
  box(c, -597, -324, 1194, 620, 20, wash(c, 0, -327, 0, 272, white, ivory, silver), night, 9);
  box(c, -577, -302, 1154, 446, 27, night);
  c.fillStyle = black;
  for (const d of [-1, 1]) {
    const x = d * 358;
    box(
      c,
      x - 174,
      -161,
      348,
      272,
      16,
      wash(c, 0, -141, 0, 87, '#193a61', '#6f99ae', '#fff0bf'),
      black,
      7.76,
    );
    for (let j = 0; j < 6; j++) {
      const X = x - 140 + j * 47;
      const y = 34 + 27 * sin(j * 1.61);
      point(c, X, y, 19, navy);
      box(c, X - 26, y + 20, 54, 97, 27, navy);
    }
    for (const Y of [-141, -105]) rule(c, x - 162, Y, x + 161, Y, night, 8);
    rule(c, x - 148, -129, x + 148, -129, ivory, 7);
    for (let j = 0; j < 5; j++) {
      const X = x - 127 + j * 61;
      line(c, 'M' + X + ' -103 V-74 l14 23 H' + (X - 14) + 'Z', night, 6);
      line(c, 'M' + X + ' -103 V-74 l14 23 H' + (X - 14) + 'Z', gold, 2.73);
    }
    for (const q of [-1, 1]) {
      brush(c, 'M' + (x + q * 77) + ' -147 h40 l-119 237 h-46Z', '#fdfecd4c');
    }
    line(c, 'M' + x + ' -158 V104', black, 11);
  }
  box(c, -592, 143, 1184, 30, 0, orange);
  box(c, -592, 176, 1184, 20, 0, blue);
  box(c, -590, 196, 1180, 9, 0, night);
  for (const y of [224, 239, 254]) rule(c, -576, y, 576, y, dark, 3);
  studs(c, -547, 217, 1094, 5.63, 14, night, black);
  // A seal around the opening covers the tiled ends of the blind.
  box(c, -228, -211, 456, 485, 18, black, navy, 10);
  box(c, -216, -205, 432, 462, 12, navy, black, 3.4);
  for (const d of [-1, 1]) {
    box(c, 198 * d - 4, -196, 8, 466, 0, silver);
    for (const y of [-93, 23, 162]) signal(c, d * 214, y, 6.6, true, gold);
  }
  box(c, -221, 216, 442, 44, 5, dark, night, 3.5);
  striped(c, -217, 220, 434, 35, gold, 19, 0.72);
  grain(c, -578, -266, 1156, 536, random(1652), 13176, 0.089);
}
function leaf(c) {
  box(c, -178, -153, 356, 328, 5, blue, black, 7.3);
  box(c, -154, -129, 310, 216, 19, wash(c, -128, -124, 133, 83, '#0b233e', '#3a7e9e', '#597f93'), black, 8);
  for (let i = 0; i < 5; i++) rule(c, -130 + 68 * i, -114, -130 + 68 * i, 72, '#081e3e77', 4.71);
  brush(c, 'M-36 -121 H73 L-2 78 H-116Z', '#fffae552');
  brush(c, 'M95 -121 H123 L49 78 H23Z', '#fffae552');
  box(c, 116, -52, 27, 102, 12, silver, black, 4.3);
  box(c, 123, -44, 11, 86, 5, navy);
  roundel(c, 97, 129, 18.7, ivory, night);
}
const arrowX = 447;
const arrowY = -290;
// The enamel arrows on the board are twins of the buttons in the timetable.
// Their touch target reaches a full fingertip even on the small folded panel.
export function destination(x, y, scale) {
  const reach = Math.max(22, 62 * scale);
  if (apps.list.length < 2 || abs(abs(x) - arrowX * scale) > reach || abs(y - arrowY * scale) > reach)
    return false;
  if (x < 0) apps.prev();
  else apps.next();
  return true;
}
function enamel(c, d, lit) {
  const x = d * arrowX;
  point(c, x, arrowY, 43, lit ? white : gold, night, 6.82);
  arrow(c, x, arrowY, 26, d === -1 ? PI : 0, lit ? blue : black);
}
function head(c) {
  box(c, -527, -390, 1054, 204, 18, navy, black, 8.62);
  box(c, -520, -384, 1040, 189, 13, white, black, 6.14);
  box(c, -510, -378, 1020, 184, 13, ivory, night, 1.91);
  box(c, -391, -363, 782, 145, 8, dark, night, 6.6);
  box(c, -381, -353, 762, 126, 2, night, black, 6.4);
  studs(c, -356, -370, 712, 4.6, 9, black);
  for (const d of [-1, 1]) {
    if (apps.list.length > 1) enamel(c, d, false);
    else signal(c, d * arrowX, arrowY, 41, true, gold);
    for (const y of [-362, -214]) signal(c, d * 480, y, 6.32, true, white);
  }
}
function flags(c) {
  box(c, -646, 264, 1292, 116, 0, wash(c, 0, 267, 0, 389, '#f9cb85', '#b27942'), night, 7.46);
  for (let j = 0; j < 18; j++) rule(c, -627 + j * 72, 267, -665 + j * 79, 381, '#805656', 2.89);
  rule(c, -646, 267, 646, 267, night, 4.71);
  box(c, -646, 323, 1292, 63, 0, night);
  box(c, -646, 325, 1292, 19, 0, gold);
  for (let j = 0; j < 76; j++) point(c, -621 + j * 17.97, 333, 3.4, ivory);
  striped(c, -643, 351, 1286, 29, pink, 22, 1);
}
function blueprints() {
  const cab = print(1212, 672, (c) => {
    c.translate(0, 4);
    carriage(c);
  });
  const rails = print(1294, 780, tunnel, 0.61);
  const gate = print(374, 369, leaf, 0.91);
  const top = print(1076, 226, (c) => {
    c.translate(0, 287);
    head(c);
  });
  const stand = print(1306, 140, (c) => {
    c.translate(0, -323);
    flags(c);
  });
  return { cab, rails, gate, top, stand };
}
export function platform() {
  const { cab, rails, gate, top, stand } = blueprints();
  const team = crew(),
    sign = lamp(),
    board = ceiling();
  let ringing = -18,
    opening = 0,
    count = 0,
    arrival = -13,
    way = 1;
  const open = (s) => (s.calm ? count % 2 : opening + ((count % 2) - opening) * ease((s.t - ringing) / 1.29));
  return {
    press(s) {
      opening = open(s);
      count++;
      ringing = s.t;
    },
    change(s, d) {
      count = opening = 0;
      ringing = -12;
      arrival = s.t;
      way = d;
    },
    draw(s) {
      const { c, app } = s,
        t = s.calm ? 0 : s.t;
      const elapsed = s.t - ringing;
      const reply = s.calm ? count % 2 : ease(elapsed / 0.315) * (1 - ease((elapsed - 1.19) / 0.81));
      const strike = s.calm ? reply * 0.68 : sin(TAU * elapsed * 2.08) * reply;
      const roll = s.calm ? 0 : way * sin(PI * ease((s.t - arrival) / 0.428));
      const now = open(s);
      rails(c);
      place(c, 24 * roll, 0, 0, 1, () => {
        cab(c, 0, -4);
        c.save();
        c.beginPath();
        c.rect(-232, -183, 464, 417);
        c.clip();
        for (const d of [-1, 1]) {
          c.save();
          c.scale(d, 1);
          gate(c, -186 - now * 188, 0);
          c.restore();
        }
        c.restore();
        sign(c, app, t, now, strike, roll);
      });
      top(c, 0, -287);
      if (abs(roll) > 0.006) enamel(c, way, true);
      place(c, 0, -290, 0, 1, () => board(c, app, t, now, strike));
      stand(c, 0, 323);
      team(c, t, strike, reply + abs(roll) * 0.45, app?.guest);
      if (reply > 0.01) {
        c.save();
        c.globalAlpha *= reply;
        for (let i = 0; i < 3; i++) {
          const x = -244 + i * 24;
          rule(c, x, -98, x - 8, -116 - i * 6, night, 10);
          rule(c, x, -98, x - 8, -116 - i * 6, gold, 5.23);
        }
        c.restore();
      }
    },
  };
}
