/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, woven. She is a mango, the oldest figure on Indian cloth, that has grown a head and four legs. Its curl is her tail.
// She is also the shuttle: whenever the weft has to go somewhere, she carries it.
import { Pen } from './draw.js';

export const SIZE = [112, 84];
const EDGE = [5, 6]; // room for a turned head and a wagging tail
export const ONLY = ['teal', 'orange', 'ivory', 'night', 'gold', 'frost', 'rust'];

function legs(pen, p, pair) {
  const at = pair ? [38, 66] : [46, 74]; // the near pair, the far pair
  at.forEach((a, k) => {
    const [dx, up] = p.feet?.[pair * 2 + k] ?? [0, 0],
      f = [a + dx, 70 - up];
    pen.limb(
      [[a, 50 + (p.y ?? 0)], [a + dx * 0.35, 60 - up * 0.4 + (p.y ?? 0) * 0.5], f],
      pair ? 'ivory' : 'teal',
      'orange',
      4.4,
    );
    pen.shape(
      [
        [f[0] - 3, f[1] - 4],
        [f[0] + 3, f[1] - 4],
        [f[0] + 4.4, f[1] + 3.4],
        [f[0] - 7.4, f[1] + 3.4],
      ],
      'orange',
    );
  });
}

function mango(pen, p) {
  const t = p.tail ?? 0,
    y = p.y ?? 0,
    at = (points) =>
      points
        .map(([a, b]) => `${a > 73 ? (a + ((40 - b) / 40) * t).toFixed(1) : a} ${(b + y).toFixed(1)}`)
        .join(' '),
    curl = [
      [
        [28, 28],
        [46, 25],
        [58, 28],
      ],
      [
        [67, 30],
        [73.5, 26],
        [74, 15],
      ],
      [
        [74.5, 2],
        [86, -3],
        [94, 1],
      ],
      [
        [104, 6],
        [103, 21],
        [94, 22],
      ],
      [
        [87, 22.5],
        [84.5, 17],
        [87.5, 13],
      ],
      [
        [90, 16],
        [95, 14.5],
        [94, 11],
      ],
      [
        [92, 6.5],
        [85, 8],
        [85, 15],
      ],
      [
        [85, 23],
        [90, 31],
        [86, 42],
      ],
      [
        [82, 53],
        [74, 57.5],
        [62, 58],
      ],
      [
        [44, 60],
        [28, 56],
        [28, 42],
      ],
    ];
  pen.path(`M${at([[28, 42]])}${curl.map((c) => `C${at(c)}`).join('')}Z`, 'teal', 2.8);
  // the lines inside a mango follow its edge
  pen.path(
    `M34 ${43 + y}C34 ${32 + y} 48 ${31 + y} 58 ${34 + y}C70 ${37 + y} 79 ${34 + y} 83 ${28 + y}C83 ${42 + y} 76 ${51 + y} 61 ${52 + y}C46 ${54 + y} 34 ${52 + y} 34 ${43 + y}Z`,
    'ivory',
    0,
  );
  pen.path(
    `M36.4 ${43 + y}C36.4 ${34.6 + y} 49 ${33.4 + y} 58 ${36.4 + y}C68 ${39.4 + y} 76 ${37 + y} 80 ${33.6 + y}C79 ${42 + y} 73 ${48.6 + y} 61 ${49.6 + y}C47 ${51 + y} 36.4 ${49.6 + y} 36.4 ${43 + y}Z`,
    'teal',
    0,
  );
  for (const [a, b, r] of [
    [45, 42.6, 4.4],
    [55, 43, 3],
    [63.5, 43.4, 2.4],
    [71, 42, 1.8],
  ]) {
    pen.diamond(a, b + y, r, 'gold');
    if (r > 2.6) pen.diamond(a, b + y, r * 0.4, 'rust');
  }
}

function head(pen, p) {
  const [u, v] = p.head ?? [0, 0],
    y = (p.y ?? 0) + v,
    a = u;
  // the neck, and a collar with a bell
  pen.limb(
    [
      [36, 40 + (p.y ?? 0)],
      [25 + a, 28 + y],
    ],
    'teal',
    'teal',
    11,
  );
  pen.limb(
    [
      [27 + a * 0.5, 40 + y],
      [37 + a * 0.5, 30 + y],
    ],
    'orange',
    'gold',
    3.4,
  );
  pen.disc(26 + a * 0.5, 42.6 + y, 2.6, 'gold', 2);
  // she keeps a bobbin on top of her head
  pen.rect(20.4 + a, 6 + y, 2, 8, 'night');
  pen.box(16.6 + a, 2 + y, 9.6, 7, 'orange', 0, 2.2);
  for (const k of [3.4, 5.8]) pen.rect(17 + a, k + y, 8.8, 1, 'gold');
  const flop = p.ear ?? 0;
  pen.path(
    `M31 ${12 + y}C${40 + flop} ${10 + y - flop * 0.6} ${43 + flop} ${22 + y - flop} ${38 + flop * 1.3} ${33 + y - flop * 1.6}C${34 + flop * 0.5} ${28 + y - flop} 31 ${24 + y} 31 ${12 + y}Z`,
    'orange',
    2.6,
  );
  pen.box(8 + a, 12 + y, 27, 21, 'teal', 4);
  // muzzle
  pen.box(1.6 + a, 24 + y, 15, 10 + (p.open ? 1 : 0), 'ivory', 2);
  pen.rect(1 + a, 23.4 + y, 4.6, 3.8, 'night');
  if (p.open) pen.rect(4 + a, 30.6 + y, 9, 3, 'rust');
  else pen.rect(6 + a, 30.4 + y, 9, 1.3, 'night');
  pen.box(9.6 + a, 14.6 + y, 20, 10, 'night', 0, 0);
  pen.eyes(19 + a, 19.4 + y, 4.6, 3.6, 5.6, p.eyes ?? 'open', p.look ?? 0);
}

export function fetch(x, p, k = 1) {
  if (p.right) {
    x.translate(SIZE[0], 0);
    x.scale(-1, 1);
  }
  x.translate(...EDGE);
  const pen = new Pen(x, k);
  legs(pen, p, 0);
  mango(pen, p);
  legs(pen, p, 1);
  head(pen, p);
}
// where her teeth are, in threads from the corner of her box
export const mouth = (p) => {
  const [u, v] = p.head ?? [0, 0],
    a = EDGE[0] + 5 + u;
  return [p.right ? SIZE[0] - a : a, EDGE[1] + 31 + (p.y ?? 0) + v];
};
