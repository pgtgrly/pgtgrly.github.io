/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The eye is built from overlapping pools of blue, bronze and green.
// A fine comb pulls a separate curve from the spine for each barb.
import { border, flecks, metal, sparkle } from './illuminate.js';
import { bloom, brush, cos, line, min, oval, place, random, sin, TAU, wash } from './paintbox.js';
const gold = '#fdd478',
  navy = '#061f38',
  ivory = '#fff0b9';
function eye(c) {
  const fan =
    'M0 176C-42 82 -147 93 -137 -32C-129 -132 -68 -166 0 -173C109 -170 163 -85 142 0C122 87 24 91 0 176Z';
  for (const [s, y, colour, edge, width] of [
    [1.23, -14, wash(c, -111, 0, 142, 23, '#124648', '#aab442', '#176952'), gold, 2.4],
    [1.14, -11, wash(c, 27, -148, 104, 113, '#ff9f37', '#dfc047', '#932f38'), '#062f3a', 5],
    [1.04, -7, wash(c, 0, -142, 43, 104, '#c24822', '#ffc551', '#b74817'), gold, 3.4],
    [0.98, -4, wash(c, 11, -150, 4, 143, '#006f73', '#73e8bb', '#2eab97'), navy, 3.1],
    [0.83, 2, wash(c, -76, -117, 88, 117, '#0c6f8e', '#0e444f', '#3fdbc8'), ivory, 4.4],
    [0.72, 8, wash(c, 1, -75, 40, 125, '#061b5b', '#118dc6', '#83e9d6'), gold, 3],
  ]) {
    place(c, 0, y, 0, s, () => brush(c, fan, colour, edge, width));
  }
  brush(
    c,
    'M0 62C-157 104 -82 -120 -1 -62C55 -94 113 12 71 48Q41 70 0 62Z',
    bloom(c, 12, 9, 88, '#092043', '#032143', '#040f28'),
    '#2467ba',
    7,
  );
  brush(c, 'M0 36C-69 22 -61 -22 -18 -40Q15 -49 32 -23Q51 9 0 36Z', navy);
  oval(c, -32, -25, 14, 22, '#62c5eb', 0.62);
  oval(c, -16, -36, 6, 9, ivory, 0.77);
  sparkle(c, 38, 24, 23, gold);
  for (let i = 0; i < 121; i++) {
    const a = (i / 120) * TAU;
    const x = sin(a),
      y = cos(a);
    const dist = 145 + 8 * y + 4 * sin(a * 5);
    oval(c, x * dist, -y * dist * 1.11 - 34, 1.9, 7 + 2 * sin(i * 1.19), i % 4 ? '#ecb64a' : '#823820', a);
  }
}
function strands(c, side) {
  const colours = ['#27c7b9', '#0c545e', '#abbd4e', '#f3b85c', '#156f6d', '#519c82', '#3594a6'];
  const rand = random(side === -1 ? 931 : 124);
  c.save();
  c.scale(side, 1);
  for (let i = 0; i < 147; i++) {
    const p = i / 146,
      base = 397 - p * 723,
      height = 232 - 158 * Math.pow(p, 4);
    const wide = 245 * (1 - Math.pow(1 - p, 2.72)) * (1 - 0.83 * Math.pow(p, 4));
    const tip = wide + 26 * sin(p * 36 + 0.3 * side) + 17 * rand() + 12;
    const y = base - height + 17 * sin(p * 33 - 3) + rand() * 25;
    const x0 = side * Math.max(0, base) * -0.066;
    const strand = new Path2D();
    strand.moveTo(x0, base);
    strand.bezierCurveTo(
      x0 + wide * 0.18,
      base - height * 0.33,
      tip * 0.94,
      base - height * 0.25 + 11 * sin(i * 0.48),
      tip,
      y,
    );
    line(c, strand, navy, 9.7);
    line(c, strand, colours[(i + (side + 1) * 3) % colours.length], i % 3 === 0 ? 6.7 : 4.84);
    if (i % 3 === 0) {
      line(c, strand, gold, 1.65);
      oval(c, tip, y, 2.71, i % 2 ? 13 : 7, gold, 0.04);
    }
    if (i % 16 === 0) {
      const finer = new Path2D();
      finer.moveTo(x0, base);
      finer.bezierCurveTo(
        tip * 0.47,
        base - height * 0.57,
        tip * 1.36,
        base - height * 0.36,
        tip + 10,
        y - 42,
      );
      line(c, finer, '#f5cd5c', 2);
    }
  }
  c.restore();
}
function flourish(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    const gilt = metal(c, -106, 51, 112, 44);
    line(
      c,
      'M-78 53C31 -109 119 12 80 36C29 80 -33 -3 18 -44C64 -82 112 -20 73 -10C21 3 36 -36 49 -31',
      gilt,
      3.6,
    );
    line(c, 'M-44 29 Q39 -79 62 6', gilt, 1.8);
    for (let i = 0; i < 4; i++) oval(c, -71 + i * 18, 47 - i * 17, 6, 14, gilt, 0.32);
    sparkle(c, 6, 17, 23, ivory);
  });
}
export function quill(c, w, h) {
  flecks(c, w, h);
  const k = min(w, h) / 1000;
  place(c, w / 2, h / 2, 0, k, () => {
    flourish(c, -279, -247, -0.26);
    flourish(c, 265, 289, Math.PI - 0.29);
    for (let j = 0; j < 12; j++) {
      for (let side = 0; side < 2; side++) {
        const a = j * 0.12 + side * Math.PI;
        const x = sin(a) * 398,
          y = cos(a) * 410;
        if (x * y > 25131) continue;
        sparkle(c, x, y, 11 + j * 0.5, gold);
      }
    }
    place(c, 0, 5, 0.52, 0.98, () => {
      strands(c, 1);
      strands(c, -1);
      brush(c, 'M-50 523C-34 290 -33 82 3 -97C-17 160 21 390 -50 523Z', metal(c, -24, -7, 8, 432), navy, 5);
      line(c, 'M-46 512 C-12 298 -18 124 1 -50', ivory, 4);
      place(c, 0, -153, -0.025, 1.05, () => eye(c));
    });
  });
  border(c, w, h);
}
