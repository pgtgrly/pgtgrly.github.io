/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The conductor rings a brass handbell. The inspector wags his sprung wire tail.

import { sin, cos, max, place, line, brush, oval, wash } from './paintbox.js';
import {
  night,
  navy,
  ivory,
  white,
  black,
  gold,
  honey,
  pink,
  orange,
  copper,
  pale,
  point,
  box,
  rule,
  studs,
  signal,
  roundel,
  print,
} from './press.js';

const body = '#ff7812',
  teal = '#075061',
  shade = '#34253d';
function hat(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    brush(c, 'M-83 -18 L-108 -45 Q-36 -78 99 -49 L87 -13 L80 7 C35 24 -39 23 -83 6Z', navy, night, 7);
    line(c, 'M-83 -20 Q-27 -4 85 -20', gold, 8.2);
    brush(c, 'M-71 -8 Q4 15 103 -8 Q119 16 83 24 Q-16 44 -64 11Z', black, night, 4);
    line(c, 'M-59 8 Q-1 34 89 16', '#566995', 4);
    point(c, 0, -31, 23, ivory, night, 4);
    roundel(c, 0, -31, 14, pink, night);
  });
}
function arm(c, x, y, X, Y, r, colour) {
  rule(c, x, y, X, Y, black, r * 2.64);
  rule(c, x, y, X, Y, colour, r * 2);
  rule(c, x, y - r * 0.3, X, Y - r * 0.3, '#fff8ba8b', r * 0.57);
  for (let j = 1; j < 6; j++) {
    const u = j / 6;
    const a = x + (X - x) * u,
      b = y + (Y - y) * u;
    point(c, a, b, r * 0.639, '#00000029');
  }
  signal(c, X, Y, r * 1.12, true, colour);
}
function botHead(c) {
  rule(c, -75, -59, -103, -114, black, 13);
  rule(c, -103, -114, -86, -152, black, 13);
  line(c, 'M-75 -59 L-103 -114 L-86 -152', gold, 5);
  point(c, -85, -152, 15, pink, black, 5);
  point(c, -89, -157, 4, white);
  box(c, -135, -38, 267, 73, 23, darkOrange, black, 8);
  box(c, -112, -93, 225, 193, 55, wash(c, -56, -92, 39, 80, honey, body, orange), night, 8);
  line(c, 'M-104 21 V-45 Q-104 -80 -67 -84 H57', white, 4.5);
  box(c, -94, -62, 198, 134, 43, night, shade, 4.5);
  box(c, -86, -53, 184, 115, 37, black, '#244672', 3.4);
  brush(c, 'M-76 30 L-11 -51 H43 L-43 59 H-56 Q-75 57 -76 30', '#33658365');
  for (const d of [-1, 1]) {
    point(c, d * 89, 69, 4.85, gold, black, 1.75);
    studs(c, d * 70 - 8, 85, 16, 2.7, 3, night);
  }
  hat(c, 7, -85, -0.042, 1);
}
const darkOrange = '#ab4014';
function botCoat(c) {
  for (const d of [-1, 1]) {
    const x = d * 43;
    const foot = x + (d < 0 ? -9 : 13);
    arm(c, x, -91, foot, -26, 17, darkOrange);
    box(c, foot - 31, -34, 69, 39, 16, navy, night, 6);
    rule(c, foot - 31, 1, foot + 34, 1, black, 8.2);
    rule(c, foot + 13, -25, foot + 23, -25, ivory, 4);
  }
  box(c, -73, -181, 151, 119, 27, navy, black, 7);
  brush(c, 'M-55 -181 L9 -116 L62 -181 Z', white, night, 4.2);
  brush(c, 'M-6 -178 H16 L10 -151 L19 -131 L4 -114 L-10 -131 L-3 -151Z', pink, black, 3.58);
  line(c, 'M-63 -162 L-18 -117 L-36 -106 L0 -72', gold, 3.8);
  line(c, 'M66 -162 L24 -117 L43 -106 L9 -72', gold, 3.8);
  box(c, 28, -119, 39, 19, 1, ivory, black, 2.74);
  rule(c, 33, -109, 59, -109, night, 3.2);
  roundel(c, -37, -132, 15, gold, white);
  studs(c, -16, -93, 37, 5.83, 3, gold, night);
}
function bell(c) {
  rule(c, 0, -77, 0, 2, black, 23);
  rule(c, 0, -77, 0, 2, darkOrange, 13);
  point(c, 0, -71, 16, gold, black, 5);
  point(c, 0, 81, 19, copper, black, 5);
  brush(
    c,
    'M-53 65 Q-32 54 -34 13 Q-31 -18 0 -18 Q30 -18 33 13 Q32 51 53 65Z',
    wash(c, -49, 0, 46, 0, copper, honey, gold, darkOrange),
    night,
    6.38,
  );
  rule(c, -55, 66, 55, 66, night, 18);
  rule(c, -55, 66, 55, 66, gold, 7);
  line(c, 'M-21 37 Q-22 3 -10 0', white, 7);
  rule(c, -30, 47, 30, 47, night, 4.32);
}
function glove(c, x, y, r) {
  point(c, x, y, r, body, black, 5.7);
  box(c, x - r, y - r * 0.6, r * 2, r * 1.48, r * 0.52, copper, black, 4.42);
  for (const d of [-1, 1])
    rule(c, x + d * r * 0.37, y - r * 0.43, x + d * r * 0.37, y + r * 0.31, darkOrange, 4.38);
}
function eyes(c, x, y, gap, h, k, act) {
  for (const d of [-1, 1]) {
    const X = x + d * gap;
    if (act > 0.44) {
      line(
        c,
        'M' + (X - 15 * k) + ' ' + y + ' q' + 15 * k + ' ' + -31 * k + ' ' + 30 * k + ' 0',
        ivory,
        10.3 * k,
      );
    } else {
      box(c, X - 11 * k, y - h * 0.5, 22 * k, h, 11 * k, '#ffed9c');
      box(c, X - 7 * k, y - h * 0.5 + 2, 14 * k, max(1, h * 0.71), 7 * k, white);
    }
  }
}
function robot(draw, c, t, pulse, answer) {
  const bounce = -answer * 25 - (1 + sin(3.1 * t)) * 5.14;
  place(c, 0, bounce, 0, 1, () => {
    arm(c, -76, -155, -109, -116, 20, orange);
    arm(c, -109, -116, -77, -84, 18, darkOrange);
    draw.uniform(c, 0, -88);
    glove(c, -77, -87, 25);
    const hip = 7 * sin(t * 3.2) - 12 * answer;
    place(c, hip, -258 + 4 * sin(t * 2.26), 0.092 * sin(t * 1.89) - answer * 0.17, 1, () => {
      draw.cap(c, 0, -33);
      const shut = sin(t * 2.97) > 0.985;
      eyes(c, 12 + 9 * cos(t * 1.39), 8, 39, shut ? 5 : 56, 1, answer);
    });
    const X = 157 + 22 * answer,
      Y = -139 - 104 * answer;
    arm(c, 77, -147, 99, -86 - 60 * answer, 15, darkOrange);
    arm(c, 99, -86 - 60 * answer, X, Y, 15, copper);
    place(c, X, Y, pulse * 0.92 - 0.35, 0.87, () => draw.bell(c, 0, 22));
    glove(c, X, Y - 5, 22);
  });
}
function dogHead(c) {
  box(c, -104, -77, 190, 150, 43, ivory, night, 7.19);
  box(c, -101, -52, 151, 92, 31, teal, night, 6.36);
  box(c, -93, -44, 136, 77, 24, black, navy, 3);
  brush(c, 'M-58 -41 H-24 L-67 29 H-83Z', '#3559759e');
  box(c, -123, 26, 110, 54, 23, ivory, black, 6);
  oval(c, -105, 34, 26, 15, teal, -0.1, black, 4);
  oval(c, -117, 30, 8, 3.72, white, -0.23);
  line(c, 'M-94 53 Q-81 69 -64 53', black, 5);
  hat(c, -16, -71, 0.142, 0.79);
}
function ear(c) {
  brush(
    c,
    'M-28 -58 Q10 -71 27 -45 C62 -13 56 56 21 62 Q-10 68 -15 34 Q-20 -8 -36 -23 Q-51 -47 -28 -58Z',
    teal,
    black,
    7,
  );
  line(c, 'M-28 -46 Q-6 -55 20 -34 Q35 -17 40 8', '#2f8891', 5.24);
  signal(c, -11, -39, 11.16, true, copper);
}
function fetch(draw, c, t, bounce, answer) {
  const hip = 14 * sin(t * 2.2) - 31 * answer;
  const y = -90 - 15 * answer;
  place(c, 84, y + 7, 0.32 * sin(t * 8) - answer * 0.74, 1, () => {
    line(c, 'M0 0 Q53 2 48 -33 Q45 -67 32 -78 L52 -104', night, 10);
    line(c, 'M0 0 Q53 2 48 -33 Q45 -67 32 -78 L52 -104', pale, 3.8);
    point(c, 54, -105, 15, copper, night, 5.5);
  });
  for (const x of [37, -33, 66, -82]) {
    const off = x < 0 ? -15 * answer : 22 * answer;
    arm(c, x, y, x + off, -17, 13, x === 37 || x === -33 ? teal : ivory);
    box(c, x - 24 + off, -33, 43, 33, 10, ivory, night, 4.9);
  }
  box(c, -95, y - 61, 189, 123, 54, ivory, night, 7);
  box(c, -6, y - 58, 85, 115, 48, teal);
  box(c, -103, y - 64, 105, 36, 16, body, night, 5.21);
  rule(c, -95, y - 50, -14, y - 50, copper, 6);
  signal(c, -89, y - 37, 17, true, gold);
  place(c, -46 + hip, y - 108 - 24 * answer, -0.084 + 0.053 * cos(t * 2) + 0.19 * answer, 1, () => {
    draw.dog(c, -14, -15);
    eyes(c, -34, -5, 30, sin(t * 2.6) > 0.98 ? 4 : 37, 0.78, answer);
    place(c, 71, -51, -0.21 + 0.12 * sin(t * 4) + bounce * 0.29, 1, () => draw.ear(c, 9, 42));
  });
}
// A small porter with a green flag. His arm pivots beneath the cap,
// and the loose corner of the flag follows his wrist a beat later.
function porter(c) {
  for (const d of [-1, 1]) {
    place(c, d * 21, -5, d * 0.13, 1, () => oval(c, 0, 0, 19, 9, copper, 0, night, 4.6));
  }
  brush(c, 'M-45 -41 Q-49 -107 0 -109 Q49 -107 45 -41 Q54 -6 0 -7 Q-50 -6 -45 -41Z', teal, black, 5);
  oval(c, 0, -39, 30, 29, ivory);
  for (const d of [-1, 1]) {
    const x = d * 14;
    oval(c, x, -72, 18, 21, white);
    oval(c, x + 3, -75, 4.9, 9, black);
    point(c, x + 3, -80, 2.8, white);
  }
  brush(c, 'M-17 -60 Q0 -74 17 -60 L3 -49Z', gold, black, 3.2);
  box(c, -40, -51, 80, 13, 5, pink, night, 3.6);
  box(c, -27, -42, 14, 23, 3, pink, night, 3.3);
  signal(c, 18, -43, 8.7, true, gold);
  hat(c, -4, -99, 0.074, 0.417);
}
function flag(c, draw, t, wave, answer) {
  for (const d of [-1, 1]) {
    place(c, d * 32, -46, d * (0.14 + 0.051 * sin(t * 2.78) + answer * 0.61), 1, () => {
      if (d > 0) {
        // Lantern green by day and night, with a rolled ivory hem.
        const dip = 5 * sin(t * 4.31) + 9 * wave;
        const flag = new Path2D();
        flag.moveTo(25, -41);
        flag.bezierCurveTo(37, -45, 49, -36, 66, -39 + dip);
        flag.lineTo(66, -7 + dip);
        flag.bezierCurveTo(49, -3, 38, -13, 25, -7);
        flag.closePath();
        brush(c, flag, '#09c874', black, 4);
        rule(c, 26, -46, 26, 22, night, 9);
        rule(c, 26, -45, 26, 20, honey, 4);
        point(c, 26, -49, 5, honey, night, 2);
        rule(c, 60, -34 + dip, 60, -13 + dip, ivory, 3.1);
      }
      oval(c, 18 * d, 2, 11, 26, teal, d * 1.02, black, 4);
    });
  }
  draw(c, 0, -63);
}
export function crew() {
  const draw = {
    cap: print(
      296,
      296,
      (c) => {
        c.translate(0, 33);
        botHead(c);
      },
      1.16,
    ),
    uniform: print(
      192,
      208,
      (c) => {
        c.translate(0, 88);
        botCoat(c);
      },
      1.12,
    ),
    bell: print(141, 207, bell, 1.13),
    dog: print(
      264,
      256,
      (c) => {
        c.translate(14, 15);
        dogHead(c);
      },
      1.18,
    ),
    ear: print(132, 142, ear),
  };
  let fizz;
  return (c, t, wave, answer, guest) => {
    oval(c, -322, 305, 169 - 15 * answer, 14, '#35192777');
    oval(c, 346, 305, 156, 13, '#35192777');
    if (guest === 'fizz') {
      fizz ??= print(
        119,
        148,
        (ctx) => {
          ctx.translate(0, 63);
          porter(ctx);
        },
        1.27,
        1,
        2,
      );
      oval(c, 21, 312, 57, 11, '#35192777');
      place(c, 21, 309 - 17 * answer, -0.036 * sin(t * 3.14) - wave * 0.106, 1, () =>
        flag(c, fizz, t, wave, answer),
      );
    }
    place(c, -330, 308, 0, 1.04, () => robot(draw, c, t, wave, answer));
    place(c, 353, 304, 0, 1.13, () => fetch(draw, c, t, wave, answer));
  };
}
