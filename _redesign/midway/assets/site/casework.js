/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The case of the band organ. Painted pearwood, fluted brass, and two
// enamel hoops around the skins of the drums.
import { paper, oval, line, brush, wash, bloom, place, sin, cos, PI, TAU, abs } from './paintbox.js';
import {
  ink,
  oak,
  brass,
  ruby,
  ivory,
  shaft,
  gold,
  velvet,
  teal,
  bulb,
  plume,
  bar,
  stake,
  jewel,
  rosette,
  flare,
} from './gilt.js';

const arch =
  'M-289 203V-138Q-299 -180 -304 -197Q-261 -179 -204 -205C-184 -238 -128 -232 -102 -257Q-56 -295 0 -294Q56 -295 102 -257C128 -232 184 -238 204 -205Q261 -179 304 -197Q299 -180 289 -138V203Z';
const front =
  'M-236 -44V-158Q-201 -149 -170 -172C-158 -195 -127 -196 -109 -204Q-47 -254 0 -253Q47 -254 109 -204C127 -196 158 -195 170 -172Q201 -149 236 -158V-44Z';
const rail = 'M-289 -32H289L277 -12H-277Z';
function tyre(c, x) {
  const y = 227,
    R = 72;
  oval(c, x, y, R + 5, R + 1, ink);
  oval(c, x, y, R - 2, R - 5, ruby, 0, brass, 4);
  oval(c, x, y, R - 13, R - 16, ink, 0, oak, 4);
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    place(c, x, y, a, 1, () => {
      bar(c, 0, -4, 59, 8, gold(c, -4, 8), oak, 0.9, 2);
      oval(c, 61, 0, 4.2, 4.2, ivory);
    });
  }
  jewel(c, x, y, 24, '#247d87');
}

function cart(c) {
  for (const x of [-211, 211]) tyre(c, x);
  bar(c, -281, 193, 562, 37, teal(c, 190, 47), ink, 3, 9);
  bar(c, -311, 192, 622, 21, gold(c, 192, 24), oak, 2, 9);
  bar(c, -315, 185, 630, 8, ivory, oak, 1.6, 4);
  for (let i = -8; i <= 8; i++) {
    const x = i * 31;
    if (i % 2) jewel(c, x, 221, 6);
    else bulb(c, x, 221, 5);
  }
  for (const x of [-284, 284]) {
    bar(c, x - 16, 197, 32, 48, shaft(c, x - 14, 28), oak, 1.5, 13);
    rosette(c, x, 222, 20, '#157384');
  }
}

function body(c) {
  c.save();
  c.translate(0, 9);
  brush(c, arch, ink, ink, 13);
  c.restore();
  brush(c, arch, velvet(c, -322, 414), oak, 5);
  line(c, arch, brass, 5);
  brush(c, front, wash(c, -258, 0, 258, 0, ink, '#71203b', '#291631', '#71203b', ink), oak, 22);
  line(c, front, gold(c, -227, 240), 13);
  line(c, front, ink, 3);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    stake(c, 269, -174, 21, 350);
    for (let i = 0; i < 13; i++) {
      const y = -133 + i * 21;
      line(c, 'M258 ' + y + 'l22 14', oak, 2);
      line(c, 'M258 ' + y + 'l22 11', ivory, 1.6);
    }
    stake(c, 22, -10, 24, 193);
    bar(c, 106, -9, 143, 190, teal(c, -8, 182), ink, 2, 12);
    bar(c, 119, 5, 116, 164, velvet(c, -12, 212), brass, 3, 32);
    place(c, 243, 182, PI, 1, () => plume(c, 0, 0, 0.85));
    plume(c, 173, -182, 0.79, -0.27);
    c.save();
    c.translate(150, -216);
    c.rotate(-0.32);
    c.scale(-0.77, 0.77);
    plume(c, 0, 0);
    c.restore();
    rosette(c, 176, -210, 23, '#169092');
    rosette(c, 254, -177, 15, ruby);
    c.restore();
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * 19,
      y = -261 + 0.0028 * x * x;
    bulb(c, x, y, 3.7);
  }
}

function tube(c, x, w, h, silver) {
  const bottom = -30,
    y = bottom - h;
  const pipe = silver
    ? wash(c, x - w / 2, 0, x + w / 2, 0, night, '#7dbed0', '#fffad2', '#f8eee3', '#c6947c', '#456385', ink)
    : shaft(c, x - w * 0.5, w);
  bar(c, x - w * 0.5, y, w, h, pipe, ink, 1.3, 2);
  oval(c, x, y, w * 0.51, w * 0.2, oak, 0, brass, 1.1);
  oval(c, x, y, w * 0.4, w * 0.13, '#201129');
  bar(c, x - w * 0.5 - 1, y + 4, w + 2, 4, gold(c, y + 4, 4), oak, 0.75);
  const d = y + h * (silver ? 0.65 : 0.37);
  bar(c, x - w * 0.4, d, w * 0.8, 7, ink, oak, 1, 1);
  line(c, 'M' + (x - w * 0.4) + ' ' + (d + 7) + 'h' + w * 0.8, ivory, 1.45);
}
const night = '#162048';
function pipes(c) {
  for (let i = -10; i <= 10; i++) {
    const h = 203 - abs(i) * 10 + (1 - (abs(i) % 2)) * 3;
    tube(c, i * 21, 19.5, h, false);
  }
  for (let i = -11; i <= 11; i++) {
    const h = 42 + 28 * (1 + 0.68 * cos((i * PI) / 6));
    tube(c, i * 19, 15, h, true);
  }
  brush(c, rail, gold(c, -32, 26), oak, 2);
  bar(c, -301, -43, 602, 15, teal(c, -44, 16), brass, 2, 5);
  for (let i = -12; i <= 12; i++) jewel(c, i * 24, -35, 4.5, i % 2 ? ruby : '#0c7485');
}

function lyre(c) {
  // The tuning pegs turn inwards like two fern tips.
  c.save();
  c.translate(0, -288);
  oval(c, 0, 9, 48, 41, teal(c, -37, 72), 0, gold(c, -45, 82), 5);
  brush(c, 'M-22 24L-15 37H15L22 24Z', gold(c, 20, 19), oak, 2);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    plume(c, 30, -6, 0.87, -0.38);
    const d = 'M10 24C39 24 20 -15 25 -27C16 -26 17 -16 24 -16M22 -25Q32 -32 37 -19';
    line(c, d, oak, 12);
    line(c, d, brass, 8);
    line(c, d, ivory, 1.6);
    c.restore();
  }
  bar(c, -23, -12, 46, 5, gold(c, -13, 6), oak, 0.75, 1);
  for (let i = -2; i <= 2; i++) line(c, 'M' + i * 6 + ' -9V24', ivory, 1.8);
  flare(c, 0, -31, 12);
  c.restore();
}

function drum(c, x) {
  const y = 83;
  oval(c, x, y + 9, 89, 87, oak, 0, ink, 3);
  oval(c, x, y, 87, 87, gold(c, y - 90, 180), 0, ink, 1.5);
  oval(c, x, y, 78, 78, teal(c, y - 82, 164), 0, oak, 2);
  oval(
    c,
    x,
    y,
    66,
    66,
    bloom(c, x - 17, y - 17, 98, '#fffce1', '#ffe699', '#f3bf55', '#ce632b'),
    0,
    brass,
    3,
  );
  oval(c, x, y, 55, 55, null, 0, oak, 1.2);
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18;
    oval(c, x + 72 * cos(a), y + 72 * sin(a), 3.5, 3.5, ivory);
  }
  const stamp = new Path2D();
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      r = i % 2 ? 21 : 47;
    stamp.lineTo(x + r * cos(a), y + r * sin(a));
  }
  stamp.closePath();
  brush(c, stamp, velvet(c, y - 44, 88), oak, 2);
  jewel(c, x, y, 19, '#10334d');
  flare(c, x, y, 11);
}

function slot(c) {
  bar(c, -100, -5, 200, 185, ink, brass, 5, 10);
  bar(c, -83, 9, 166, 147, wash(c, -78, 0, 77, 0, oak, ink, ink, oak), ruby, 2, 6);
  for (const x of [-80, 80]) stake(c, x, 2, 10, 163);
  for (const y of [12, 97]) bar(c, -73, y - 9, 146, 18, gold(c, y - 11, 19), oak, 1.5, 6);
  bar(c, -67, 115, 134, 50, ink, oak, 2, 4);
}

export function casework(sharp) {
  return paper(
    650,
    652,
    (c) => {
      c.translate(325, 340);
      cart(c);
      body(c);
      pipes(c);
      lyre(c);
      for (const x of [-192, 192]) drum(c, x);
      slot(c);
    },
    sharp,
  );
}
