/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A winter lake, drawn as a continuous band around the tea bowl.
// The front looks through the two headlands towards the snowy peak.
import { proof, line, place, brush, random, sin, oval, wash } from './paintbox.js';
import { cobalt, dark, red, milk, gold } from './brushwork.js';

function summit(c, r) {
  brush(
    c,
    'M-277 98Q-127 76 -20 -70L-11 -65L0 -69L21 -67L28 -61Q103 51 268 96Z',
    wash(c, 0, -69, 0, 91, '#344876', '#6987a1', '#adbdc0'),
    cobalt,
    2,
  );
  for (let i = 0; i < 55; i++) {
    const x = r() * 42 - 17,
      h = x < 0 ? -1 : 1;
    const y = r() * 22 - 41;
    const end = h * r() * 169;
    line(
      c,
      'M' + x + ' ' + y + 'Q' + x + ' ' + (y + 42) + ' ' + end + ' 91',
      i % 4 ? '#1233555f' : '#e9efe4ad',
      r() * 1.83 + 1,
    );
  }
  brush(
    c,
    'M-114 28Q-52 -25 -20 -70L-11 -65L0 -69L21 -67L28 -61Q69 -5 97 21L60 -4L66 9L35 -23L42 6L18 -25L23 20L7 -31L-5 2L-8 -31L-27 -6L-24 -28L-85 18L-65 -5Z',
    milk,
    cobalt,
    1.4,
  );
  line(c, 'M-101 18Q-36 -43 -20 -70L-11 -65L0 -69L21 -67L28 -61Q51 -23 89 14', dark, 2.5);
}
function pine(c, r, tint) {
  brush(c, 'M-4 0Q3 -28 -5 -44L-4 -74Q7 -52 4 -34L6 0Z', dark);
  for (let j = 0; j < 7; j++) {
    const side = j % 2 ? 1 : -1;
    const y = -16 - j * 10;
    const x = (27 - j * 3) * side;
    line(c, 'M0 ' + (y + 9) + 'L' + x + ' ' + y, dark, 2.6);
    for (let k = 0; k < 5; k++) {
      const a = (r() - 0.5) * (47 - 3 * j),
        b = r() * 8;
      oval(c, x + a, y - b, 10 + r() * 6, 4.2, tint, (r() - 0.5) * 0.5);
    }
    line(c, 'M' + (x - 11) + ' ' + (y - 8) + 'l18 -3', gold, 1.7);
  }
}
function boat(c, colour) {
  brush(c, 'M-46 4Q-18 7 49 1L31 14L-28 16Z', dark);
  line(c, 'M-43 3Q3 6 48 1', gold, 3);
  line(c, 'M-8 -61V7', dark, 2.9);
  brush(c, 'M-5 -59Q10 -50 30 -49Q42 -21 36 -5Q17 -2 -1 -9Q1 -36 -5 -59Z', colour, dark, 1.8);
  for (let j = 0; j < 5; j++) line(c, 'M0 ' + (j * 8 - 50) + 'l32 6', '#a5723f', 1.1);
  line(c, 'M-9 -61L-34 0', cobalt, 1.6);
  line(c, 'M-39 20H27M-14 27L45 25', cobalt, 2.1);
}
export function scenery() {
  return proof(1824, 376, (c) => {
    const r = random(817);
    c.fillStyle = wash(c, 0, 0, 0, 342, '#ecca91', milk, '#efe6cd', '#c2d3cf', milk);
    c.fillRect(0, 0, 1824, 376);
    for (const x of [348, 1027, 1588]) {
      oval(c, x, 111, 54, 54, red);
      for (let i = 0; i < 19; i++)
        oval(c, x + (r() - 0.5) * 78, 89 + r() * 68, 6 + r() * 11, 0.8, '#ffdda46f');
    }
    for (let j = 0; j < 32; j++) {
      const x = r() * 1860,
        y = 44 + r() * 114;
      oval(c, x, y, 54 * r() + 23, 1.65, gold);
      oval(c, x + 44, y + 7, 47 * r() + 12, 1, '#917a51');
    }
    for (const x of [226, 853, 1460]) place(c, x, 128, -0.017, 1, () => summit(c, r));
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < 3; i++) {
        let p = 'M0 254';
        for (let j = 0; j <= 62; j++) {
          const x = j * 10;
          const y =
            151 + layer * 19 + 30 * sin(x * 0.012 + 4.2) + 13 * sin(x * 0.029 + layer * 0.87) + r() * 12;
          p += 'L' + x + ' ' + y;
        }
        place(c, 608 * i, 0, 0, 1, () =>
          brush(c, p + 'V272H0Z', ['#aca881', '#648893', '#244e70'][layer], dark, 1.1),
        );
      }
    }
    c.fillStyle = wash(c, 0, 211, 0, 359, '#a6c2c3', '#e2e8da', '#244d72');
    c.fillRect(0, 211, 1824, 165);
    for (let j = 0; j < 410; j++) {
      const x = r() * 1824,
        y = 212 + 120 * r();
      oval(c, x, y, r() * 23 + 3, 0.55 + r() * 0.91, [gold, milk, cobalt][j % 3], 0.025 * sin(y));
    }
    for (const x of [630, 1117, 1650, 44]) {
      const side = x === 630 ? 1 : -1;
      brush(c, 'M' + (x - 122) + ' 272l82 -21l58 -8l92 20Z', dark);
      for (let i = 0; i < 8; i++)
        place(c, x + side * i * 13 - 39, 261 + i * 0.34, 0.12 * sin(i), 1.69 - i * 0.154, () =>
          pine(c, r, i % 2 ? cobalt : dark),
        );
    }
    for (const [x, y, k] of [
      [788, 266, 0.743],
      [938, 301, 1.17],
      [1397, 254, 0.93],
      [306, 271, 0.74],
    ])
      place(c, x, y, 0, k, () => boat(c, milk));
    for (let i = 0; i < 7; i++)
      place(c, 1089 - 31 * i, 68 + sin(i * 1.7) * 17, 0.33, 0.32 + r() * 0.56, () => {
        brush(c, 'M-16 -6Q-8 -7 0 0Q8 -10 19 -7Q6 -5 0 5Q-8 -3 -16 -6Z', dark);
      });
    for (const y of [12, 353]) {
      c.fillStyle = dark;
      c.fillRect(0, y - 11, 1824, 22);
      for (const h of [-7, 7]) {
        c.fillStyle = gold;
        c.fillRect(0, y + h, 1824, 2.5);
      }
      for (let j = 0; j < 76; j++) oval(c, j * 24, y, 4.3, 3.4, milk);
    }
  });
}
