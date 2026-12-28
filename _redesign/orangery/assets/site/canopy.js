/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A heavy fruiting bough above the title. The leaves and their laden stems swing from different pivots.

import { TAU, sin, cos, min, random, ease, place, wash, brush } from './paintbox.js';
import { pool, print, shoot, drop, cream, portrait } from './palette.js';
import { lettering } from './lettering.js';

const limbs = [
  [426, -454, 78, -358, 77, 199, 44],
  [326, -390, 188, -224, -126, -208, 34],
  [227, -347, 4, -431, -251, -284, 32],
  [129, -175, 184, -19, 340, -34, 25],
  [112, -136, -14, -151, -121, 83, 23],
  [127, -85, -93, 75, 68, 261, 19],
  [188, -252, 318, -227, 293, -101, 19],
  [-17, -209, -107, -244, -212, -136, 17],
  [70, 49, 227, 123, 171, 286, 22],
  [53, 128, -112, 119, -151, 236, 14],
  [117, 145, 182, 325, 72, 369, 13],
];
const produce = [
  [31, -267, 98, -0.38],
  [-182, -92, 83, -0.42],
  [214, -74, 99, 0.3],
  [-70, 102, 127, -0.26],
  [136, 167, 92, 0.42],
  [67, 338, 73, -0.11],
];
function twigs(c, plant) {
  const r = random(528387);
  for (let k = 0; k < 2; k++) {
    for (const [j, part] of limbs.entries()) {
      const [, , u, v, X, Y, size] = part;
      if (k === 1) shoot(c, part, size, j > 6);
      for (let i = 0; i < (k ? 4 : 8); i++) {
        const z = r(),
          x = X * z + u * (1 - z),
          y = Y * z + v * (1 - z);
        const a = Math.atan2(Y - v, X - u) + 1.31 * (2 * r() - 1);
        const L = (56 + r() * 118) * (k ? 0.87 : 1.24);
        plant.leaf(c, x, y, a, L, Math.floor(r() * 5), 0.57 + r() * 0.58);
      }
    }
  }
  for (const [x, y, r] of produce) {
    shoot(c, [x + 26, y - r * 1.68, x - 8, y - r * 1.34, x, y - r * 0.73], 9, true);
    plant.leaf(c, x, y - r * 0.8, -2.67, r * 1.21, 2);
    plant.leaf(c, x, y - r * 0.8, 0.12, r * 1.12, 0);
  }
}
function citrus(plant) {
  const shade = print(1016, 1098, (c) => twigs(c, plant), 0.91);
  const shadow = print(172, 158, (c) => pool(c, 0, 0, 85, '#0a241bb9', 0.91), 0.88);
  const florets = [
    [-229, -261, 42],
    [112, -349, 42],
    [-210, -24, 41],
    [-199, 157, 39],
    [240, 111, 44],
    [-46, 244, 39],
    [143, 325, 33],
  ];
  const bouquets = florets.map(([x, y, r], j) => [
    x,
    y,
    print(
      5 * r,
      4 * r,
      (c) => {
        plant.leaf(c, 0, 0, 0.8 + j * 3.13, 2.36 * r, 4);
        plant.leaf(c, 0, 0, 4.54 + j * 0.58, 1.85 * r, 3);
        plant.flower(c, 0, 0, r, 0.73 * j, 0);
        plant.flower(c, -r, r * 0.64, r * 0.77, 1.21 * j, 1);
        plant.flower(c, 0.61 * r, -r * 0.84, r * 0.83, 1.62 * j, 1);
      },
      1,
    ),
  ]);
  return (c, t, lift) => {
    const air = 0.021 * sin(0.93 * t) + 0.059 * lift;
    place(c, 0, -413, air, 1, () => {
      c.translate(0, 413);
      shade(c);
      for (let j = 0; j < produce.length; j++) {
        const [x, y, r, a] = produce[j];
        const sway = 0.042 * sin(t * 1.18 + j * 0.814) - air * 0.63;
        const grow = 1 + 0.046 * lift;
        place(c, x, y - r, sway, grow, () => {
          place(c, 22, r * 1.38, 0, (r * 1.26) / 85, () => shadow(c));
          plant.fruit(c, 0, r, r, j === 3 ? 0 : j, a);
          plant.leaf(c, -2, r * 0.105, a - 3.26, r * 1.53, j % 3, 0.9);
          if (j % 2 === 1) drop(c, -0.37 * r, 0.61 * r, 0.099 * r);
          if (j % 3 === 2) plant.leaf(c, 6, r * 0.104, a + 0.41, r * 0.91, 3, 0.76);
        });
      }
      for (const [j, [x, y, spray]] of bouquets.entries()) {
        place(
          c,
          x,
          y,
          0.16 * sin(0.93 * t + j) + 0.21 * lift,
          0.87 + 0.12 * sin(0.84 * t + 0.4 * j) + 0.17 * lift,
          () => spray(c),
        );
      }
    });
  };
}
export function petal(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    brush(
      c,
      'M0 0C-8 -1 -17 -13 -9 -19C-2 -30 11 -22 6 -9Q3 -1 0 0Z',
      wash(c, -9, -13, 9, -7, '#cbae67', cream, '#fff'),
      '#edcc99',
      1,
    );
  });
}
export function drift(c, t, w, h, strength) {
  for (let j = 0; j < 22 * strength; j++) {
    const a = (j * 0.341 + t * 0.197) % 1,
      x = (((j * 0.759) % 1) - 0.5) * w;
    const y = h * (a - 0.5);
    c.save();
    c.globalAlpha *= 0.92 * ease(a * 8) * ease((1 - a) * 6);
    petal(c, x + 0.058 * w * sin(TAU * a + j * 0.6), y, t * 2.86 + j, 0.77 + 0.42 * sin(t + j));
    c.restore();
  }
}
const flights = [
  [363, 161, 92, -1],
  [-442, -228, 72, 1],
  [157, -242, 56, -1],
  [-312, 176, 82, 1],
  [513, -47, 51, -1],
  [-401, 113, 42, 1],
];
export function canopy(plant, bee) {
  const fruit = citrus(plant),
    letter = lettering(plant);
  let last = -23,
    n = 0;
  return {
    press(s) {
      last = s.t;
      n++;
    },
    draw(s, w, h) {
      const { c } = s;
      const t = s.calm ? 0 : s.t;
      const thin = portrait(s);
      const u = s.t - last;
      const lift = s.calm ? n % 2 : ease(u / 0.65) * (1 - ease((u - 1.93) / 2.88));
      const shake = lift * (s.calm ? 0.52 : sin(u * 6.71));
      const k = thin ? min(w / 1094, h / 702) : min(w / 1660, h / 646);
      const x = thin ? 0 : -0.163 * w;
      const Y = (thin ? 0.002 : -0.012) * h;
      const a = thin ? min(0.61, w / 791, h / 963) : min(1.24, w / 2132, h / 757);
      if (thin) {
        place(c, 0.376 * w, -0.414 * h, -0.83, a, () => fruit(c, t, shake));
        place(c, -0.5 * w, 0.401 * h, 2.7, a * 0.86, () => fruit(c, t + 1, shake));
        place(c, -0.424 * w, -0.471 * h, -1.69, a * 0.69, () => fruit(c, t + 3, shake));
      } else {
        place(c, 0.378 * w, h * 0.044, 0.187, a * 1.29, () => fruit(c, t, shake));
        place(c, -0.53 * w, -0.394 * h, -2.84, 0.76 * a, () => fruit(c, t + 1, shake));
      }
      place(c, x, Y, 0, k, () => {
        letter(c, t, lift);
        drift(c, t, 1120, 680, 0.23 + 0.68 * lift);
      });
      if (thin) place(c, 0.537 * w, 0.431 * h, 0.93, a * 0.69, () => fruit(c, t + 4, shake));
      place(c, x, Y, 0, k, () => {
        for (let j = 0; j < flights.length; j++) {
          if (j > 1 && lift < 0.05) continue;
          const [X, Y, r, d] = flights[j];
          const q = t * (1.57 + j * 0.14) + j * 1.713;
          const flight = lift * (s.calm ? 1 : sin(u * 2.54 + j));
          const x = X + (54 + 177 * flight) * cos(q) + d * lift * 74;
          const y = Y + (49 + 104 * flight) * sin(q * 1.58) + 18 * sin(q * 2.6);
          const z = j > 1 ? r * lift : r;
          bee(c, x, y - 0.5 * r, 0.18 * sin(q) + d * 0.23, z, t + j, d);
        }
      });
    },
  };
}
