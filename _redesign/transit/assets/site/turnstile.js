/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass token slips into the gate and sends the three arms on by one third of a turn.

import { service } from './service.js';

import { PI, TAU, abs, max, sin, cos, random, place, wash, oval, ease } from './paintbox.js';
import {
  black,
  night,
  navy,
  dark,
  ivory,
  white,
  gold,
  honey,
  lime,
  pink,
  blue,
  pale,
  silver,
  orange,
  point,
  box,
  rule,
  studs,
  roundel,
  arrow,
  orbit,
  signal,
  stamp,
  trainIcon,
  barcode,
  print,
  striped,
  halftone,
  grain,
} from './press.js';
const steel = (c, x, y, X, Y) => wash(c, x, y, X, Y, dark, silver, white, silver, dark, navy);
const brass = (c, x, y, X, Y) => wash(c, x, y, X, Y, '#8c4d11', '#fea31e', '#fff2a5', '#f4b92f', '#e87b12');
function token(c) {
  point(c, 0, 11, 104, orange, night, 7.1);
  orbit(c, 0, 7, 94, 46, night, 4.25);
  point(c, 0, 0, 106, brass(c, -89, 91, 72, -86), night, 5.88);
  point(c, 0, 0, 96, null, ivory, 3);
  orbit(c, 0, 0, 78, 28, night, 4.67);
  point(c, 0, 0, 66, brass(c, 52, 63, -42, -41), night, 4.73);
  trainIcon(c, 0, 1, 57, night, honey);
  rule(c, -79, -49, -56, -79, white, 4.3);
  grain(c, -63, -64, 129, 130, random(49), 816, 0.19);
}
function footing(c) {
  oval(c, 13, 336, 496, 42, '#12152a58');
  box(c, -479, 277, 926, 65, 13, navy, black, 7.71);
  rule(c, -449, 315, 414, 315, black, 6.1);
  box(c, 13, -161, 418, 475, 29, steel(c, 0, 0, 439, 5), night, 7.61);
  box(c, 36, -132, 380, 394, 17, ivory, night, 5);
  halftone(c, 56, 71, 344, 184, '#a3bebc', 9.4);
  for (let i = 0; i < 5; i++) {
    const x = 147 + 55 * i;
    rule(c, x, 138, x, 242, silver, 8.38);
    point(c, x, 251, 9.12, dark);
    point(c, x, 248, 6, black);
  }
  studs(c, 83, 288, 310, 6.8, 8, night, black);
  box(c, -310, -34, 541, 350, 21, steel(c, 0, -32, 0, 277), night, 6.41);
  box(c, -309, -32, 540, 128, 6, '#177266', night, 7.13);
  for (const y of [-11, 11, 33, 55, 77]) rule(c, -296, y, 209, y, '#50a883', 3.83);
  box(c, -289, 112, 489, 169, 12, dark, night, 6.9);
  striped(c, -273, 129, 454, 139, '#748995', 16, 0.571);
  box(c, -312, 288, 539, 17, 4, black);
  point(c, -163, 121, 163, night, black, 8.24);
  point(c, -163, 110, 161, steel(c, 46, 140, -119, -42), black, 7.29);
  point(c, -163, 110, 146, night, black, 5.53);
  for (let j = 0; j < 24; j++) {
    const a = (TAU * j) / 24;
    point(c, -163 + 132 * cos(a), 110 + 132 * sin(a), 6.4, j % 3 ? gold : ivory, black, 2.14);
  }
  grain(c, -292, 24, 686, 229, random(691), 17962, 0.064);
}
function cabinet(c) {
  box(c, 103, -328, 322, 419, 31, navy, black, 9);
  box(c, 99, -344, 307, 418, 21, steel(c, 129, -356, 327, -18), night, 7.6);
  box(c, 125, -318, 255, 348, 9, dark, black, 6);
  box(c, 143, -297, 222, 303, 10, black, night, 4.13);
  for (let i = 0; i < 10; i++) rule(c, 159, -275 + i * 28, 349, -275 + i * 28, navy, 2.93);
  for (const d of [-1, 1]) {
    const x = 252 + d * 126;
    point(c, x, -321, 7.3, night, silver, 2.63);
    point(c, x, 31, 7.3, night, silver, 2.63);
  }
  for (const x of [133, 350]) signal(c, x, 50, 9.3, true, lime);
  rule(c, 146, -49, 362, -49, black, 37.1);
  rule(c, 146, -39, 362, -39, pale, 4.67);
}
function dial(c) {
  for (let i = 0; i < 3; i++) {
    place(c, 0, 0, (i * TAU) / 3, 1, () => {
      box(c, -27, -287, 54, 242, 22, black, black, 6.7);
      box(c, -28, -291, 56, 246, 22, steel(c, -27, 0, 27, 0), black, 5.32);
      for (const y of [-137, -268]) {
        box(c, -32, y, 64, 40, 7, brass(c, -27, 0, 27, 0), black, 5.54);
        rule(c, -27, y + 19, 27, y + 19, night, 3.35);
      }
      rule(c, -6, -163, -6, -219, white, 5.23);
      signal(c, 0, -273, 10.84, true, [gold, lime, pink][i]);
    });
  }
  point(c, 0, 0, 112, brass(c, -100, 0, 119, 0), night, 7.27);
  point(c, 0, 0, 91, navy, night, 6.53);
  for (let i = 0; i < 3; i++) {
    const a = PI * 0.5 + (i * TAU) / 3;
    signal(c, 74 * cos(a), 74 * sin(a), 8.11, true, pale);
  }
  point(c, 0, 0, 53, ivory, black, 6.63);
  roundel(c, 0, 0, 37, pink, night);
}
// A metal ticket chute above the wheel. The date on the paper is
// the very same date as on the active stub in the rack.
function rollers(c) {
  box(c, -449, -164, 404, 248, 18, steel(c, -449, -164, -45, -164), black, 7.6);
  box(c, -436, -148, 378, 211, 9, '#0e6e5e', night, 5.2);
  for (let j = 0; j < 8; j++) rule(c, -417, -127 + 23 * j, -77, -127 + 23 * j, '#50a683', 4.57);
  for (const x of [-411, -89]) {
    box(c, x - 15, -135, 33, 169, 5, navy, black, 3.61);
    studs(c, x - 6, -73, 13, 4, 2, ivory, night);
  }
  box(c, -459, -184, 422, 27, 6, navy, black, 5);
  slot(c);
}
function slot(c) {
  rule(c, -429, -174, -68, -174, black, 13);
  rule(c, -450, -158, -43, -158, night, 18);
  rule(c, -450, -158, -43, -158, silver, 9);
  rule(c, -450, -162, -43, -162, white, 3.38);
  for (const x of [-442, -55]) {
    signal(c, x, -168, 8, true, x === -55 ? pink : lime);
    box(c, x - 8, -119, 20, 385, 7, steel(c, x - 9, 0, x + 9, 0), night, 4.25);
  }
}
function postmark(day) {
  return print(373, 191, (c) => {
    box(c, -172, -76, 345, 164, 8, '#12193183');
    box(c, -179, -86, 348, 169, 8, ivory, night, 5.4);
    for (let i = 0; i < 14; i++) {
      const x = -162 + 24 * i;
      point(c, x, -84, 6.4, night);
    }
    box(c, -162, -60, 315, 124, 0, null, blue, 3.18);
    barcode(c, -149, 50, 291, 18, 2542);
    stamp(c, day, 0, -15, 52, blue, 292, 'center', true);
  });
}
function odometer() {
  const digits = print(39, 46, (c, i) => stamp(c, String(i), 0, 2, 44, night, 33), 1.227, 10);
  return (c, count, k) => {
    box(c, 125, -66, 255, 34, 5, dark, black, 5.7);
    rule(c, 145, -51, 359, -51, black, 8.8);
    box(c, 111, -21, 284, 75, 9, navy, night, 6.7);
    box(c, 123, -12, 260, 55, 4, black, night, 2.9);
    for (let j = 0; j < 5; j++) {
      const x = 139 + j * 47;
      const unit = 10 ** (4 - j);
      const value = Math.floor((count + 10000) / unit) % 10;
      box(c, x, -8, 39, 46, 2, j === 4 ? gold : ivory);
      if (k >= 1 || (count + 10000) % unit) digits(c, x + 19.5, 15, value);
      else {
        c.save();
        c.beginPath();
        c.rect(x, -8, 39, 46);
        c.clip();
        digits(c, x + 19.5, 15 - 46 * k, (value + 9) % 10);
        digits(c, x + 19.5, 61 - 46 * k, value);
        c.restore();
      }
      rule(c, x, 16, x + 39, 16, night, 1.48);
    }
  };
}
function deliver(c, slips, n, k) {
  if (!slips.length) return;
  c.save();
  c.beginPath();
  c.rect(-479, -386, 471, 217);
  c.clip();
  if (k < 1) {
    const move = ease(k * 1.42);
    const alpha = c.globalAlpha;
    c.globalAlpha *= 1 - move;
    place(c, -246 - 45 * move, -239 - 141 * move, -0.081 - 0.153 * move, 1, () => {
      slips[(n + slips.length - 1) % slips.length](c);
    });
    c.globalAlpha = alpha;
  }
  const u = ease((k - 0.193) / 0.807);
  place(c, -246, -77 - u * 162 - 16 * sin(u * PI), -0.085 * u, 1, () => {
    slips[n % slips.length](c);
  });
  c.restore();
}
export function turnstile() {
  const { names, call } = service('day');
  const tickets = names.map(postmark);
  const aperture = odometer();
  const heavy = print(
    1086,
    793,
    (c) => {
      if (tickets.length) rollers(c);
      footing(c);
      cabinet(c);
    },
    0.97,
  );
  const wheel = print(622, 622, dial, 1.08);
  const coin = print(243, 253, token, 1.08);
  let start = -50,
    count = 0,
    from = 0;
  const angle = (s) => (s.calm ? count : from + (count - from) * ease((s.t - start - 0.33) / 0.97));
  return {
    press(s) {
      from = angle(s);
      start = s.t;
      count++;
      if (tickets.length) call(count % tickets.length);
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const age = s.t - start,
        next = s.calm ? count % 2 : sin(PI * ease(age / 1.38));
      const u = s.calm ? 0 : ease(age / 0.58);
      heavy(c);
      deliver(c, tickets, count, s.calm ? 1 : ease((age - 0.18) / 0.814));
      const px = 252,
        py = -173 + 4.31 * sin(t * 2.27);
      c.save();
      c.beginPath();
      c.rect(137, -330, 248, 290);
      c.clip();
      for (let i = 0; i < 2; i++) {
        const Y = py + (u - i) * 272;
        if (Y < -391 || Y > 98) continue;
        place(c, px, Y, 0.105 * sin(t * 2) + 0.527 * u + 0.26 * next, 1, () => {
          c.scale(max(0.042, abs(cos(PI * 2 * u))), 1);
          coin(c);
        });
      }
      c.restore();
      aperture(c, count, s.calm ? 1 : ease((age - 0.247) / 0.42));
      const spin = (angle(s) * TAU) / 3 + 0.26;
      place(c, -163, 110, spin, 0.964, () => wheel(c));
      signal(c, 325, 179, 52, true, next > 0.36 ? lime : gold);
      arrow(c, 325, 179, 21, -0.785, night);
      if (next > 0.26) {
        const v = next * 41;
        for (let j = 0; j < 5; j++) {
          const a = 0.84 * PI + j * 0.527;
          rule(
            c,
            px + 133 * cos(a),
            py + 133 * sin(a),
            px + (v + 133) * cos(a),
            py + (v + 133) * sin(a),
            gold,
            8.63,
          );
        }
      }
    },
  };
}
