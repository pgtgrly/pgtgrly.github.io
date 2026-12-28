/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A trained tree on three wires. Raffia ties secure the grafts while the shears close around a shoot.

import { PI, sin, cos, random, place, wash, brush, line, oval, ease } from './paintbox.js';
import { pine, ink, bark, shade, spot, hoop, dash, box, shoot, print, pool, scattering } from './palette.js';
import { drift } from './canopy.js';

const branches = [
  [-1, -207, 237],
  [1, -202, 224],
  [-1, -56, 334],
  [1, -44, 361],
  [-1, 112, 363],
  [1, 104, 342],
];
function support(c) {
  for (let d of [-1, 1]) {
    const x = d * 355;
    box(
      c,
      x - 18,
      -237,
      36,
      571,
      8,
      wash(c, x - 18, 0, x + 19, 0, '#683816', '#9f6732', '#bc874b', '#804622', '#512e17'),
      bark,
      4,
    );
    dash(c, x - 11, -218, x - 11, 321, '#d59a5c', 2.4);
    dash(c, x + 4, -212, x + 6, 319, '#713916a3', 3.7);
    for (let j = 0; j < 3; j++) {
      const y = j * 154 - 217;
      box(
        c,
        x - 24,
        y - 12,
        48,
        26,
        5,
        wash(c, x - 19, y, x + 22, y, '#1d423b', '#5c8370', '#a7ac71', '#395745'),
        shade,
        3,
      );
      hoop(c, x, y, 8.5);
    }
    box(c, x - 23, -241, 46, 17, 6, pine, ink, 3);
    hoop(c, x, -256, 19);
  }
  for (let j = 0; j < 3; j++) {
    const y = -219 + j * 155;
    dash(c, -358, y, 358, y, shade, 6);
    dash(c, -358, y - 1, 358, y - 1, '#e9c68e', 3);
  }
  // Stretch the top rail over the wire hooks. Brass-and-iron scrolls
  // cover the ends of the two diagonal struts.
  const rail = wash(c, -348, 0, 349, 0, '#25412e', '#477c4e', '#a5a55a', '#2d6437', '#153625');
  line(c, 'M-355 -230Q-336 -369 0 -366Q328 -373 355 -230', pine, 17);
  line(c, 'M-355 -230Q-336 -369 0 -366Q328 -373 355 -230', rail, 11);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    const scroll = 'M352 -251C362 -303 302 -337 285 -297C265 -256 325 -257 306 -289M367 309Q389 333 418 332';
    line(c, scroll, pine, 12);
    line(c, scroll, '#8fa55d', 5.7);
    hoop(c, 304, -286, 9.8);
    line(c, 'M355 134Q352 207 244 233', pine, 19.8);
    line(c, 'M355 134Q352 207 244 233', rail, 11.6);
    line(c, 'M355 134Q352 207 244 233', '#cfca6e', 2);
    line(c, 'M348 183C399 146 435 201 405 228Q382 252 379 216', pine, 10);
    line(c, 'M348 183C399 146 435 201 405 228Q382 252 379 216', '#88a25c', 5);
    box(c, 329, 303, 51, 26, 4, rail, pine, 2);
    box(c, 321, 322, 68, 23, 5, rail, pine, 3);
    hoop(c, 354, 316, 8.4);
    box(c, 393, 324, 43, 13, 5, rail, pine, 2.6);
    hoop(c, 416, 329, 6.7);
    c.restore();
  }
  // A low garden box of pegged hardwood, wide enough for one tree.
  brush(c, 'M-283 264L-237 202H233L285 264Z', '#7c4e25', shade, 4);
  oval(c, -9, 253, 235, 47, '#4c3021');
  const soil = random(83216);
  for (let j = 0; j < 271; j++) {
    const x = 445 * (soil() - 0.5);
    const y = 243 + (soil() - 0.3) * 42;
    spot(c, x, y, 2 + 5 * soil(), j % 2 ? '#78412a' : '#3c2413');
  }
}
function tub(c) {
  const plank = new Path2D('M-301 249L-273 371H272L301 249Z');
  brush(
    c,
    plank,
    wash(c, -284, 217, 269, 374, '#65280f', '#b34e24', '#da7942', '#a34322', '#652807'),
    shade,
    4,
  );
  c.save();
  c.clip(plank);
  for (let j = 0; j < 13; j++) dash(c, -292 + j * 50, 245, -277 + j * 47, 381, bark, 4);
  scattering(c, 187, 12592, 666, 766, 0.14);
  c.restore();
  for (let y of [272, 342]) {
    const x = y === 272 ? 301 : 282;
    box(
      c,
      -x,
      y - 12,
      2 * x,
      24,
      4,
      wash(c, -x, y, x, y, '#193f2d', '#699465', '#c4b372', '#40633d', '#0e3327'),
      pine,
      4,
    );
    for (let j = 0; j <= 6; j++) hoop(c, ((j - 3) * (x - 28)) / 3, y, 7);
  }
}
function graft(c, x, y) {
  place(c, x, y, -0.03, 1, () => {
    for (let j = -1; j <= 1; j++) {
      dash(c, j * 7 - 5, -19, j * 7 + 4, 17, bark, 9);
      dash(c, j * 7 - 5, -19, j * 7 + 4, 17, '#f6d083', 4);
    }
    line(c, 'M-7 0Q-43 -26 -29 8Q-15 18 9 0Q36 -19 31 6Q26 16 -3 1L23 27', bark, 4.1);
    line(c, 'M-7 0Q-43 -26 -29 8Q-15 18 9 0Q36 -19 31 6Q26 16 -3 1L23 27', '#efbd78', 1.9);
  });
}
function shoots(c, plant) {
  const rand = random(7865);
  shoot(c, [-11, 265, 11, 129, -8, -94], 61);
  shoot(c, [6, 212, -10, 43, 12, -246], 31);
  shoot(c, [6, -146, 11, -270, -97, -304], 17);
  for (let j = 0; j < 9; j++) {
    const x = (rand() - 0.5) * 118;
    plant.leaf(c, x, -275 - rand() * 51, rand() * TAU * (j % 2 ? 1 : -1), 68 + rand() * 55, j);
  }
  for (let j = 0; j < 7; j++) plant.leaf(c, -13, 241, -PI * (0.11 + j * 0.13), 81 + rand() * 128, j);
  for (let [d, y, L] of branches) {
    const x = L * d;
    shoot(c, [0, y + 56, 13 * d, y, x * 0.47, y + 7], 27);
    shoot(c, [x * 0.23, y + 11, x * 0.68, y - 19, x, y], 22);
    shoot(c, [x * 0.78, y + 3, x, y, x + d * 31, y - 92], 9, true);
    for (let n = 0; n < 13; n++) {
      const k = 0.28 + rand() * 0.77;
      const z = x * k;
      const up = -rand() * 31;
      const a = d < 0 ? -PI + 0.42 + rand() * 1.11 : -0.31 - rand() * 1.42;
      plant.leaf(c, z, y + up, a, 74 + rand() * 88, (jitter(z) + n) % 6, 0.91 + rand() * 0.32);
      if (n % 3 === 0) plant.leaf(c, z + 5, y + 0.23 * up, a + 2.18 * d, 72 + rand() * 54, 3);
    }
    plant.flower(c, x * 0.59, y - 32, 41, 0.26 * L);
    plant.flower(c, x * 0.57 - d * 33, y + 3, 25, 0.68);
    plant.flower(c, x * 0.31, y - 71, 32, 0.51);
    graft(c, x * 0.38, y);
  }
}
const TAU = 2 * PI;
const jitter = (x) => Math.abs(Math.round(x));

// A copper hook and a bevelled steel blade share a pin. Each handle
// continues its blade on the other side of the pivot.
function blade(c, index) {
  const metal = wash(
    c,
    -83,
    -21,
    -21,
    24,
    ...(index
      ? ['#203b3a', '#8aada1', '#fbfbee', '#71978a', '#bfc8c6']
      : ['#60330b', '#e99649', '#ffe3a8', '#a44823', '#cc8c48']),
  );
  brush(
    c,
    index ? 'M15 10Q-55 23 -146 0Q-104 -29 13 -13Z' : 'M8 11Q-104 34 -123 -30Q-68 9 16 -17Z',
    metal,
    ink,
    4.1,
  );
  line(c, index ? 'M4 -9Q-81 -22 -132 0' : 'M-5 3Q-76 19 -114 -17', '#fdf9df', 3.7);
  const shaft = 'M-5 0Q9 4 54 20Q106 34 138 26';
  line(c, shaft, ink, 23);
  line(c, shaft, metal, 15);
  const grip = 'M54 20Q107 35 146 29';
  line(c, grip, ink, 42);
  line(c, grip, wash(c, 110, 12, 113, 48, '#ef7435', '#c34212', '#8d2d11'), 34);
  line(c, 'M60 11Q116 26 143 20', '#ffb152', 4.3);
  for (let j = 0; j < 7; j++)
    dash(c, 67 + 11 * j, 24 + 4 * sin(j * 0.38), 65 + 11 * j, 33 + 7 * sin(j * 0.38), shade, 3.8);
  hoop(c, 43, 18, 9.2);
}
function shears() {
  const slats = print(350, 135, blade, 1.16, 2);
  return (c, x, y, a, force) => {
    place(c, x, y, a, 1.02, () => {
      for (const d of [-1, 1])
        place(c, 0, 0, d * (0.27 - 0.305 * force), 1, () => {
          c.scale(1, d);
          slats(c, 0, 0, d > 0 ? 1 : 0);
        });
      hoop(c, 0, 0, 21);
      dash(c, -10, 0, 10, 0, bark, 4.25);
    });
  };
}
export function espalier(plant) {
  const snips = shears();
  const back = print(
    1042,
    855,
    (c) => {
      support(c);
      shoots(c, plant);
      tub(c);
      shoot(c, [351, 75, 383, 34, 388, 11], 11, true);
      plant.leaf(c, 376, 37, -0.55, 84, 4, 0.82);
    },
    1.03,
  );
  const crown = print(
    253,
    189,
    (c) => {
      c.translate(-46, 66);
      shoot(c, [0, 0, 73, -47, 48, -119], 8, true);
      plant.leaf(c, 44, -88, -0.47, 81, 0);
      plant.flower(c, 60, -80, 43, 1.17);
    },
    1.12,
  );
  const stem = (c, x, y, a, z) => place(c, x, y, a, z, () => crown(c, 46, -66));
  let last = -20,
    n = 0;
  return {
    press(s) {
      last = s.t;
      n++;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const elapsed = s.t - last;
      const cut = s.calm ? n % 2 : ease(elapsed / 0.28) * (1 - ease((elapsed - 1.01) / 0.78));
      const shut = s.calm ? cut : ease((elapsed - 0.223) / 0.146) * (1 - ease((elapsed - 0.8) / 0.631));
      const rest = s.calm ? cut : ease((elapsed - 0.352) / 0.066) * (1 - ease((elapsed - 2.39) / 1.31));
      const wind = 0.059 * sin(0.87 * t);
      pool(c, 0, 372, 384, '#3423197f', 0.097);
      back(c);
      for (let j = 0; j < branches.length; j++) {
        const [d, y, L] = branches[j];
        const x = (L * 0.75 + 16) * d;
        const size = 57 + 8 * cos(j * 0.75);
        place(c, x, y - 23, wind + cut * 0.136 * sin(j * 2.53), 1 - 0.05 * rest, () => {
          line(c, 'M0 -12Q-25 0 -4 11', '#4f7f31', 7.1);
          plant.fruit(c, 0, size, size, j, 0.21);
          plant.leaf(c, -7, 16, d > 0 ? 0.03 : PI - 0.34, 96, 2, 0.92);
        });
      }
      if (rest < 0.991) stem(c, 388, 13, wind, 1 - rest);
      if (s.calm && cut) stem(c, 312, 329, 1.37, 0.94);
      else if (elapsed > 0.354 && elapsed < 1.79) {
        const v = Math.min(1, (elapsed - 0.354) / 0.937);
        const x = 388 - 57 * v + 21 * sin(v * 3.6);
        const y = 13 + 317 * v * v;
        const a = 1.49 * v + 0.59 * sin(v * PI);
        c.save();
        c.globalAlpha *= 1 - ease((elapsed - 1.34) / 0.45);
        stem(c, x, y, a, 1 - 0.17 * v);
        c.restore();
      }
      snips(c, 365 + 55 * cut, 193 - 69 * cut, 1.43 - 0.154 * cut + 0.03 * sin(1.26 * t), shut);
      if (rest) drift(c, t, 761, 688, 0.39 * rest);
    },
  };
}
