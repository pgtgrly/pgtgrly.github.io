/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late afternoon on the far side of the arch, with a changing tide.
import { TAU, sin, cos, oval, bloom, wash, line, brush, place } from './paintbox.js';
import { cubic, courses, field, plate, lay } from './artisan.js';
import {
  ink,
  night,
  pomp,
  rose,
  sand,
  clay,
  saffron,
  gold,
  pale,
  shell,
  lapis,
  grout,
  wave,
  pool,
  surf,
  jade,
  olive,
  deep,
  madder,
} from './stones.js';
import { arches, portico } from './arches.js';
import { roundel } from './stones.js';

const opening = new Path2D('M-241 277V-28A241 240 0 0 1 241 -28V277Z');
function island(p, c) {
  field(p, 'M-241 118V-48Q-172 -64 -133 5L-63 31L-53 76L18 119Z', [-242, -62, 266, 188], ink, 13, deep, 6);
  field(p, 'M-245 122V46L-190 23L-134 37 L-96 68L-31 85L9 122Z', [-246, 20, 260, 106], pool, 12, night, 4);
  for (const [j, [x, y, w, h]] of [
    [-211, -42, 73, 105],
    [-142, 4, 51, 53],
    [-104, 27, 30, 44],
  ].entries()) {
    c.fillStyle = j % 2 ? pale : shell;
    c.fillRect(x - w * 0.5, y, w, h);
    c.strokeStyle = grout;
    c.lineWidth = 3.1;
    c.strokeRect(x - w * 0.5, y, w, h);
    brush(
      c,
      'M' + (x - w * 0.61) + ' ' + y + 'L' + x + ' ' + (y - w * 0.42) + 'L' + (x + w * 0.6) + ' ' + y + 'Z',
      pomp,
      madder,
      4,
    );
    for (let i = 0; i < 2; i++) {
      const X = x + w * (i * 0.43 - 0.29);
      c.fillStyle = night;
      c.fillRect(X, y + 9, w * 0.16, h * 0.25);
    }
    c.fillStyle = ink;
    c.fillRect(x - w * 0.116, y + h * 0.65, w * 0.232, h * 0.35);
  }
  for (const [x, y, r] of [
    [-188, -11, 0.83],
    [-135, 26, 1],
    [-87, 74, 0.68],
    [-207, 49, 0.9],
  ]) {
    place(c, x, y, -0.04, r, () => {
      courses(
        p,
        cubic(0, -139, -8, -114, -42, 29, 0, 9),
        cubic(0, -139, 12, -75, 23, 26, 0, 9),
        9,
        [olive, deep, jade],
        night,
        3.4,
      );
    });
  }
}
function rays(p, c) {
  for (let j = 0; j < 24; j++) {
    c.rotate(TAU / 24);
    const r = j % 2 === 1 ? 117 : 147;
    p.tile([-12, -84], [0, -r], [14, -83], [0, -78], j % 2 ? rose : gold);
  }
  roundel(p, 88, (i) => (i % 4 ? saffron : pale), 12, madder);
  p.arc(76, 87, shell, 42);
  p.arc(49, 65, gold, 28);
}
function hull(p, c) {
  const a = cubic(-99, 0, -26, 11, 54, 4, 106, -8);
  const b = cubic(-99, 0, -70, 53, 69, 47, 106, -8);
  courses(p, a, b, 12, [madder, pomp, saffron, night], night, 5);
  line(c, 'M0 3 L8 -143', madder, 9);
  line(c, 'M4 0 L11 -143', pale, 4);
  brush(c, 'M9 -142L53 -129L8 -114Z', pomp, madder, 5);
}
function sail(p) {
  courses(
    p,
    cubic(0, -117, 38, -71, 58, -48, 74, -11),
    cubic(-2, -115, 1, -73, 4, -37, -8, -9),
    10,
    [shell, pale, sand, pale],
    grout,
    4,
  );
}

function sea(p, c) {
  c.fillStyle = deep;
  c.fillRect(-266, 0, 532, 213);
  for (let j = 0; j < 15; j++) {
    const rail = (k) => (t) => [-258 + 516 * t, 13 * k + 3 * sin(t * 7 + j * 0.84)];
    p.run(
      rail(j),
      rail(j + 1),
      23 + (j % 3),
      () => (p.r() < 0.33 ? lapis : p.r() < 0.76 ? pool : wave),
      0.08,
    );
  }
}
function marble(p, c) {
  const tiers = [
    [-442, 229, 137, 24, sand],
    [305, 229, 137, 24, sand],
    [-437, 253, 874, 26, clay],
    [-453, 278, 906, 20, gold],
    [-468, 298, 936, 24, sand],
  ];
  for (const [x, y, w, h, tone] of tiers) {
    c.fillStyle = night;
    c.fillRect(x - 5, y - 3, w + 10, h + 6);
    p.run(
      (t) => [x + w * t, y],
      (t) => [x + w * t, y + h],
      Math.ceil(w / 59),
      tone,
    );
  }
  line(c, 'M-471 323H472', night, 7);
}
function stoneSky(p, c) {
  c.save();
  c.clip(opening);
  for (let i = -22; i <= 8; i++) {
    const rail = (k) => (t) => [-247 + 494 * t, k * 14 + 3.5 * sin(t * 8 + i * 0.61)];
    p.run(rail(i), rail(i + 1), 24 + Math.abs(i % 3), (j) => (j % 7 ? wave : surf), 0.13);
  }
  c.restore();
}
export function harbour(rate) {
  return {
    ...arches(rate),
    hill: plate(-252, -175, 282, 311, rate, island),
    water: plate(-256, -3, 512, 202, rate, sea),
    sky: plate(-250, -282, 500, 400, rate, stoneSky),
    sunset: plate(-154, -154, 308, 308, rate, rays),
    boat: plate(-119, -159, 238, 222, rate, hull),
    sail: plate(-24, -129, 119, 135, rate, sail),
    steps: plate(-485, 220, 974, 119, rate, marble),
  };
}

function glints(c, x, t) {
  for (let j = 0; j < 81; j++) {
    const u = j * 0.118;
    const xx = x + (23 + 4 * u) * sin(j * 4.45) + cos(t * 1.72 + u) * 19;
    const y = 102 + (j % 20) * 8.24 + 2 * sin(u * 7 + t * 2.5);
    const k = 6 + 4 * cos(t * 1.53 + u * 2);
    oval(c, xx, y, k * 1.6, 1.9, j % 3 ? gold : pale, 0.024 * sin(t));
  }
}

export function view(c, b, t, act) {
  const evening = act.evening;
  c.save();
  c.clip(opening);
  lay(c, b.sky);
  c.fillStyle = wash(c, 0, -234, 0, 140, '#213163c2', '#e15b49be', '#efa342d6', '#fee987fa');
  c.fillRect(-246, -276, 492, 424);
  if (evening) {
    c.fillStyle = wash(c, 0, -227, 0, 98, '#0e1b39df', '#4c2c6bdd', '#d35843be');
    c.globalAlpha = evening;
    c.fillRect(-246, -276, 492, 424);
    c.globalAlpha = 1;
    for (let i = 0; i < 25; i++) {
      const x = -201 + 402 * ((i * 0.71478) % 1),
        y = -252 + 219 * ((i * 0.57813) % 1);
      const r = 1.1 + 0.48 * sin(t * 1.5 + i);
      oval(c, x, y, r, r, '#fff5d8');
    }
  }
  const x = 38 + 67 * evening;
  const y = -82 + 153 * evening;
  oval(c, x, y, 160, 160, bloom(c, x, y, 160, '#fffaff77', '#fff68e44', '#ffd44200'));
  lay(c, b.sunset, x, y, 0.05 * t, 0.9);
  lay(c, b.hill, -7, 3);
  c.save();
  c.scale(-1, 1);
  lay(c, b.hill, -42, 54, 0, 0.78);
  c.restore();
  lay(c, b.water, 0, 91);
  glints(c, x, t);
  const drift = 8 * sin(t * 0.67);
  const scale = act.dir < 0 ? -1 : 1;
  c.save();
  c.translate(-42 + act.course * 83 + drift, 174 + 4 * sin(t * 1.6));
  c.rotate(0.05 * sin(t * 1.2));
  c.scale(scale * 0.91, 0.91);
  lay(c, b.boat);
  lay(c, b.sail, 15, 0, 0.05 * sin(t * 1.61));
  c.scale(-1, 1);
  lay(c, b.sail, 0, 0, -0.18 + 0.06 * cos(t * 0.98), 0.87);
  c.restore();
  c.restore();
  lay(c, b.steps);
  portico(c, b, t, evening);
}
