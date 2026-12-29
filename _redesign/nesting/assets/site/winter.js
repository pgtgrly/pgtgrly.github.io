/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// There is a house in the last cup. The windows change through the
// same four carved panes. Light on the snow comes from the open door.
import { sin, cos, min, paper, brush, line, wash, bloom, ease, oval } from './paintbox.js';
import { deep, night, ilex, grass, cherry, scarlet, chalk, gold, brass, gilt, grain } from './petals.js';
import { blossom } from './stems.js';
import { fir, flakes } from './stagecraft.js';
import { small, lower, action } from './turning.js';
import { shade } from './shelf.js';
const snow = '#fffbea',
  frost = '#a8d1d1',
  sapphire = '#12305b',
  ink = '#170c26';
const lamp = action(1.08);
let sky, cup, house, child;
const stars = Array.from({ length: 47 }, (_, i) => [
  270 * Math.cos(i * 89.2),
  0.25 + 0.75 * (((i * 51) % 31) / 30),
  (i * 99.152) % 368,
]);
function moon(c, x, y) {
  const g = bloom(c, x, y, 132, '#fff4a5d2', '#ffdc6a5d', '#ffc30000');
  oval(c, x, y, 132, 132, g);
  oval(c, x, y, 43, 43, '#ffda64', 0, gold, 4);
  oval(c, x + 6, y - 4, 38, 38, snow);
  for (const [a, b, r] of [
    [-14, 20, 8],
    [22, -7, 10],
    [8, 16, 6],
    [-4, -29, 4],
  ])
    oval(c, x + a, y + b, r, r, '#fcd89e');
}
function forest(c) {
  c.translate(422, 344);
  const lid = 'M-353 119Q-396-51-297-182Q-165-352 0-309Q190-354 304-177Q396-36 354 119Z';
  line(c, lid, deep, 34);
  line(c, lid, gilt(c, -310, -206, 303, -61), 23);
  brush(c, lid, wash(c, 0, -318, 0, 123, '#26153e', sapphire, '#206b93', '#68beb5'), night, 6);
  c.clip(new Path2D(lid));
  flakes(c, -377, -319, 744, 438, 129);
  moon(c, -133, -229);
  for (let j = 0; j < 11; j++) {
    const x = (j - 5) * 78,
      k = 1.26 + 0.48 * cos(j * 9);
    fir(c, x, 55, k, true);
  }
  brush(c, 'M-368 67 Q-290-8-93 38 Q37-46 383 65V174H-387Z', frost, snow, 9);
  for (const [x, y, k] of [
    [-316, 79, 1.23],
    [282, 39, 1.45],
    [342, 96, 1.59],
    [-261, 54, 1.67],
    [-159, 69, 1.43],
    [0, 56, 1.26],
  ]) {
    fir(c, x, y, k);
  }
  brush(c, 'M-381 74Q-256 32-73 91Q112 8 383 97V163H-389Z', snow, frost, 5);
  grain(c, -375, -341, 746, 463, 0.45);
}
function facade(c) {
  c.translate(240, 254);
  const wall = 'M-142 120V-47L0-162L142-47V120Z';
  brush(c, wall, wash(c, -137, -27, 96, 137, '#b52829', scarlet, '#a32427'), deep, 11);
  c.save();
  c.clip(new Path2D(wall));
  for (let i = -5; i < 6; i++) {
    const y = 20 * i;
    line(c, 'M-168 ' + y + ' h338', deep, 7);
    line(c, 'M-168 ' + (y + 5) + ' h338', '#ffb357', 4);
  }
  grain(c, -145, -142, 291, 274, 0.9);
  c.restore();
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    for (let j = -1; j <= 4; j++) {
      const y = j * 24 + 5;
      oval(c, 142, y, 16, 12, gilt(c, 122, y + 3, 163, y + 9), 0, deep, 4);
      oval(c, 142, y, 6, 5, brass);
    }
    // On both sides a wooden pelmet sits just clear of the sill.
    brush(c, 'M58-2Q47-18 67-23L90-39L118-22L138-20L124-3V78H58Z', gilt(c, 50, -28, 127, 74), deep, 6);
    brush(c, 'M68 68V4H114V68Z', ink, deep, 3);
    brush(c, 'M44 73Q91 60 128 72Q143 81 122 91H62Q38 85 44 73Z', snow, sapphire, 4);
    c.restore();
  }
  brush(c, 'M-33 120V32Q-27-13-1-13Q32-12 35 29V120Z', gilt(c, -38, -20, 31, 113), deep, 5);
  brush(c, 'M-22 120V34Q-16-1 0 2Q21 2 24 31V120Z', night, deep, 5);
  brush(c, 'M64-103L78-184H135L125-65Z', cherry, deep, 8);
  brush(c, 'M65-169L67-192H151L138-169Z', scarlet, deep, 5);
  brush(c, 'M63-190Q39-220 100-219Q167-225 158-191Q117-174 63-190Z', snow, sapphire, 5);
  brush(
    c,
    'M-192-13L-59-132Q-18-159 0-192Q20-158 58-131L192-13L160 2L0-128L-160 2Z',
    gilt(c, -172, -136, 172, -52),
    deep,
    9,
  );
  brush(
    c,
    'M-204-37Q-141-57-121-98L-38-178Q0-248 37-180Q111-133 151-70L208-37Q197 16 162-24L126-59Q113-52 93-90Q68-101 32-141L0-166Q-62-130-83-89Q-107-65-117-62Q-138-34-161-25Q-190 18-204-37Z',
    snow,
    sapphire,
    6,
  );
  line(c, 'M-170-35L-1-181L174-29', frost, 6);
  oval(c, 0, -72, 37, 37, deep, 0, gold, 6);
  oval(c, 0, -72, 28, 28, night, 0, brass, 5);
  blossom(c, 0, -146, 0.49, 0.31, 1);
}
function lights(c, k) {
  const light = wash(c, 0, -86, 0, 124, '#ffcf52', chalk, '#ff6f18');
  const cold = wash(c, 1, 5, 0, 64, sapphire, '#3388ae');
  for (let j = 0; j < 3; j++) {
    const x = j === 0 ? 0 : j === 1 ? 91 : -91,
      y = x ? 34 : -72;
    c.save();
    c.translate(x, y);
    for (let n = 0; n < 2; n++) {
      c.globalAlpha = n ? ease((k - j * 0.1) * 1.46) : 1;
      const ink = n ? light : cold;
      if (x) {
        c.fillStyle = ink;
        c.fillRect(-20, -28, 40, 56);
      } else oval(c, 0, 0, 25, 25, ink);
    }
    c.globalAlpha = 1;
    line(c, 'M-25 0H25 M0-28V28', deep, 6);
    c.globalAlpha = k;
    oval(c, 0, 0, 72, 72, bloom(c, 0, 0, 71, '#fff8bdbb', '#ff7d1344', '#ffe11d00'));
    c.restore();
  }
  const open = ease((k - 0.16) * 1.21);
  if (open) {
    c.save();
    c.globalAlpha *= open;
    brush(c, 'M-22 117V34Q-16-1 0 2Q21 2 24 31V117Z', light);
    brush(c, 'M-22 117H24L62 131Q17 134-80 130Z', '#ffd25e98');
    c.restore();
  }
  c.save();
  c.translate(-23, 0);
  c.scale(1 - open * 0.86, 1);
  brush(c, 'M0 117V32Q5 4 23 5Q41 5 45 31V117Z', ilex, deep, 4);
  line(c, 'M11 25V111 M22 19V111 M32 25V111', grass, 3);
  oval(c, 37, 65, 6, 6, gold);
  c.restore();
}
function prepare(s) {
  if (cup) return;
  const d = s.low ? 0.72 : 1.05;
  sky = paper(844, 504, forest, d);
  house = paper(480, 405, facade, d);
  child = small(2, s.low ? 0.34 : 0.47, true);
  cup = paper(700, 415, (c) => lower(c, 1), d);
}
function smoke(c, t, k) {
  if (k <= 0) return;
  for (let j = 0; j < 4; j++) {
    const u = (t * 0.42 + j * 0.25) % 1;
    c.save();
    c.globalAlpha *= 0.69 * (1 - u) * k;
    oval(c, 53 + u * 36, -190 - u * 96, 6 + 19 * u, 11 + 8 * u, snow, 0.26);
    c.restore();
  }
}
export const winter = {
  prepare,
  tap(s) {
    lamp.turn(s);
  },
  draw(s) {
    const c = s.c,
      t = s.calm ? 0 : s.t,
      k = lamp.at(s);
    prepare(s);
    shade(c, 0, 268, 403, 57, 0.88);
    c.drawImage(sky, -422, -344, 844, 504);
    c.drawImage(cup, -395, 81, 790, 219);
    oval(c, 0, 108, 337, 21, snow, 0, chalk, 3);
    shade(c, -34, 117, 217, 13, 0.8);
    c.save();
    c.translate(-48, 5);
    c.drawImage(house, -240, -254, 480, 405);
    lights(c, k);
    c.restore();
    smoke(c, t, k);
    shade(c, 229, 119, 112, 21);
    child(c, 220, 119, 0.288, 0.041 + 0.03 * sin(t * 2) - 0.17 * k);
    for (const [x, u, off] of stars) {
      const y = ((off + t * (36 + 24 * u) + 115 * k) % 368) - 252;
      const drift = sin(t + u * 7.6) * 45 + 28 * k;
      c.save();
      c.globalAlpha *= 0.8 * min(1, (116 - y) / 36, (y + 252) / 54);
      oval(c, x + drift, y, 1.5 + 2.8 * u, 1.5 + 2.8 * u, snow);
      c.restore();
    }
  },
};
