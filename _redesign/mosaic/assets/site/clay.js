/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A red figure vessel and the parchment beneath it.
import { sin, PI, place, oval, wash, brush } from './paintbox.js';
import { cubic, courses, plate, gemstone } from './artisan.js';
import { pavement } from './borders.js';
import {
  night,
  pomp,
  madder,
  shell,
  rose,
  sand,
  pale,
  saffron,
  gold,
  clay,
  wave,
  grout,
  lapis,
  ink,
} from './stones.js';

function handle(p, c) {
  const outer = cubic(61, -228, 168, -278, 252, -149, 133, -87);
  const inner = cubic(77, -195, 150, -212, 158, -156, 104, -115);
  courses(p, inner, outer, 21, [clay, rose, pale, gold, madder], night, 8);
  gemstone(c, 83, -208, 12, gold, madder);
}

// The potter's guide is a short table of widths. Adjacent rows are
// cut into as many pieces as there is room for at that latitude.
function pot(p, c) {
  handle(p, c);
  c.save();
  c.scale(-1, 1);
  handle(p, c);
  c.restore();
  const edge = [
    [-251, 90, saffron],
    [-234, 86, rose],
    [-220, 73, madder],
    [-203, 64, pomp],
    [-186, 68, pomp],
    [-170, 78, gold],
    [-155, 94, night],
    [-139, 119, rose],
    [-126, 145, pomp],
    [-112, 160, pomp],
    [-96, 171, night],
    [-83, 177, pale],
    [-67, 179, saffron],
    [-52, 182, pomp],
    [-35, 182, madder],
    [-20, 181, night],
    [0, 177, ink],
    [16, 170, ink],
    [36, 164, ink],
    [52, 154, ink],
    [70, 144, ink],
    [86, 136, ink],
    [102, 121, night],
    [114, 113, pale],
    [130, 98, saffron],
    [146, 83, rose],
    [159, 68, pomp],
    [171, 59, pomp],
    [189, 46, night],
    [212, 34, gold],
    [232, 32, madder],
    [241, 45, pomp],
    [249, 73, saffron],
    [264, 86, night],
  ];
  const outline = new Path2D();
  for (const [i, [y, r]] of edge.entries()) {
    if (!i) outline.moveTo(r, y);
    else outline.lineTo(r, y);
  }
  for (let i = edge.length - 1; i >= 0; i--) outline.lineTo(-edge[i][1], edge[i][0]);
  outline.closePath();
  brush(c, outline, '#702e23', night, 11);
  for (let i = 1; i < edge.length; i++) {
    const rail =
      ([y, r]) =>
      (t) => [(t * 2 - 1) * r, y + sin(PI * t) * Math.min(18, r * 0.14)];
    const tint = edge[i][2];
    p.run(rail(edge[i - 1]), rail(edge[i]), Math.ceil(edge[i][1] / 8.8), tint, 0.24);
  }
  // A slip-painted star, rolled in a single strip round the belly.
  for (let j = -2; j <= 2; j++) {
    const x = j * 64;
    place(c, x, 56 - Math.abs(j) * 7, j * -0.086, 0.92 - Math.abs(j) * 0.07, () => {
      for (let k = 0; k < 6; k++) {
        c.rotate(PI / 3);
        p.tile([-5, -8], [0, -35], [5, -8], [0, -4], k % 2 ? rose : pale);
      }
      gemstone(c, 0, 0, 7, gold, pomp);
    });
  }
  c.save();
  c.translate(151, -80);
  c.rotate(PI * 0.5);
  pavement(p, 302, 48, 7);
  c.restore();
  c.save();
  c.clip(outline);
  c.fillStyle = wash(c, -162, -76, 156, -37, '#39192599', '#60151a16', '#fff1b44a', '#8225170a', '#50141a77');
  c.fillRect(-205, -292, 410, 587);
  c.restore();
  oval(c, 0, 268, 86, 12, pomp, 0, night, 6.4);
  oval(c, 0, -251, 103, 24, gold, 0, night, 8);
  oval(c, 0, -255, 97, 21, saffron, 0, madder, 5);
  oval(c, 0, -255, 75, 13, night, 0, pale, 3);
  oval(c, 9, -252, 53, 7, lapis);
  oval(c, 26, -249, 42, 2.9, wave);
}

function scroll(p, c) {
  const body = 'M-185 -72 Q-168 -95 -139 -101 H142Q172 -99 178 -78V71Q181 97 148 104H-162Q-188 100 -181 71Z';
  brush(c, body, wash(c, -177, -72, 171, -45, clay, pale, shell, pale, sand), night, 7.2);
  for (let j = 0; j < 132; j++) {
    const x = p.r() * 298 - 149,
      y = p.r() * 186 - 93;
    oval(c, x, y, 5 + 14 * p.r(), 0.35 + 0.6 * p.r(), '#b1693936', -0.063);
  }
  for (const x of [-172, 166]) {
    const A = cubic(x - 12, -122, x - 33, -61, x - 16, 48, x - 31, 124);
    const B = cubic(x + 19, -122, x + 8, -62, x + 22, 68, x + 12, 124);
    courses(p, A, B, 17, [clay, pale, shell, sand, grout], night, 5);
    oval(c, x + 2, -123, 18, 7, madder, 0, night, 3.2);
    oval(c, x + 2, -123, 12, 3.3, pomp);
  }
  for (const y of [-85, 85]) {
    p.run(
      (t) => [-133 + t * 264, y - 4],
      (t) => [-133 + t * 264, y + 4],
      24,
      (i) => (i % 2 ? rose : madder),
    );
  }
}

export function pitcher(rate) {
  return {
    vase: plate(-230, -292, 460, 586, rate, pot),
    scroll: plate(-216, -137, 422, 280, rate, scroll),
  };
}
