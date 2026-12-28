/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The proportions, materials and light of the harbour gate.
import { sin, cos, TAU, PI, oval, place, line, brush, bloom } from './paintbox.js';
import {
  gold,
  pomp,
  madder,
  rose,
  saffron,
  clay,
  shell,
  sand,
  pale,
  grout,
  night,
  lapis,
  pool,
  wave,
  stone,
} from './stones.js';
import { cubic, courses, field, gemstone, plate, lay } from './artisan.js';

// Ionic volutes wind in towards blue glass pins.
function volute(p, c, x, side) {
  place(c, x, 22, 0, side, () => {
    oval(c, 0, 0, 33, 33, clay, 0, night, 5);
    p.stripe(
      (t) => {
        const r = 29 - 24 * t,
          a = TAU * t * 1.58;
        return [r * cos(a), r * sin(a), 10 - 5 * t];
      },
      shell,
      18,
    );
    gemstone(c, 0, 0, 8, pool, lapis);
  });
}
function pier(p, c) {
  const a = cubic(-57, 42, -54, 116, -62, 209, -65, 280);
  const b = cubic(57, 42, 54, 116, 62, 209, 65, 280);
  const bands = [clay, sand, pale, shell, stone, sand, shell, pale, sand, clay];
  courses(p, a, b, 15, bands, madder, 7);
  for (const [x, h] of [
    [-43, 3],
    [-12, 4],
    [17, 5],
    [41, 5],
  ]) {
    line(c, 'M' + x + ' 59 L' + x * 1.12 + ' 261', grout, h);
    line(c, 'M' + (x + 3) + ' 56 L' + (x * 1.12 + 2) + ' 261', pale, 1.6);
  }
  for (const [y, high, w, tint] of [
    [-23, 13, 92, saffron],
    [-12, 22, 87, sand],
    [0, 38, 76, gold],
    [35, 16, 64, madder],
    [49, 12, 68, pale],
    [258, 12, 69, pale],
    [270, 17, 75, gold],
    [286, 27, 85, sand],
    [311, 12, 92, madder],
  ]) {
    c.fillStyle = night;
    c.fillRect(-w - 3, y - 3, w * 2 + 6, high + 6);
    p.run(
      (t) => [(2 * t - 1) * w, y],
      (t) => [(2 * t - 1) * w, y + high],
      Math.ceil((w * 2) / 18),
      tint,
    );
  }
  volute(p, c, -58, -1);
  volute(p, c, 58, 1);
  gemstone(c, 0, 15, 17, saffron, madder);
  gemstone(c, 0, 15, 9, pomp, madder);
}

function vault(p, c) {
  const curve = new Path2D();
  curve.arc(0, 0, 324, PI, TAU);
  curve.arc(0, 0, 220, TAU, PI, true);
  curve.closePath();
  brush(c, curve, grout, night, 9);
  const arc = (r, s, t, n) => p.arc(r, s, t, n, PI, PI);
  arc(222, 238, gold, 40);
  arc(238, 250, madder, 56);
  arc(250, 267, (i) => (i % 2 ? clay : sand), 41);
  arc(267, 286, (i) => (i % 2 ? shell : pale), 41);
  arc(286, 306, (i) => (i % 2 ? sand : clay), 41);
  arc(306, 323, saffron, 57);
  for (let i = 0; i < 17; i++) {
    const a = PI + ((i + 0.5) * PI) / 17;
    place(c, 278 * cos(a), 278 * sin(a), a, 1, () => {
      if (i % 2 === 1) {
        line(c, 'M-25 0H25', madder, 6);
        line(c, 'M-25 4H25', pale, 3);
      } else {
        brush(c, 'M0 -21 L21 0 L0 21 L-21 0Z', pomp, madder, 3.4);
        gemstone(c, 0, 0, 9, gold, madder);
      }
    });
  }
  field(p, 'M-46 -340H46L27 -204H-27Z', [-50, -342, 100, 145], pomp, 17, madder, 7);
  gemstone(c, 0, -287, 25, pale, madder);
  gemstone(c, 0, -287, 17, wave, lapis);
  gemstone(c, 0, -239, 9, shell, madder);
}
function brazier(p, c) {
  courses(
    p,
    cubic(-66, 8, -54, 69, 56, 69, 66, 8),
    cubic(-66, 5, -39, 2, 39, 2, 66, 5),
    9,
    [madder, pomp, saffron, sand],
    night,
    6,
  );
  line(c, 'M-74 0H74', night, 15);
  line(c, 'M-73 -3H73', saffron, 8);
  courses(
    p,
    cubic(-15, 37, -34, 68, -23, 105, -36, 127),
    cubic(15, 37, 34, 68, 23, 105, 36, 127),
    7,
    [gold, clay, pomp],
    night,
    6,
  );
  oval(c, 0, 129, 62, 14, clay, 0, madder, 5);
}
function flame(p, c) {
  const a = cubic(-33, 0, -66, -61, 28, -92, 28, -141);
  const b = cubic(36, 0, 64, -47, 28, -48, 28, -141);
  courses(p, a, b, 9, [pomp, rose, saffron, pale, gold, pomp], madder, 3);
  p.stripe((t) => [-8 + 18 * t, -86 * t, 28 * (1 - t)], shell, 8);
}

export function arches(rate) {
  return {
    pier: plate(-99, -38, 198, 370, rate, pier),
    vault: plate(-335, -355, 670, 370, rate, vault),
    bowl: plate(-86, -19, 172, 175, rate, brazier),
    fire: plate(-73, -156, 156, 172, rate, flame),
  };
}
export function portico(c, b, t, evening) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const q = 0.5 + 0.5 * sin(3.2 * t + side);
    lay(c, b.pier, 273, -29);
    const glow = 0.43 + 0.61 * evening;
    oval(c, 394, 49, 131, 174, bloom(c, 394, 37, 131, '#fff4a08a', '#f678302a', '#ec542700'));
    c.save();
    c.translate(390, 137);
    c.scale(0.78, 0.76);
    lay(c, b.fire, 0, 0, 0.23 * cos(t * 4 + side), 0.52 + q * 0.14 + glow * 0.27);
    lay(c, b.fire, 13, 0, 0.14 * cos(5.1 * t + side), 0.32 + q * 0.2 + glow * 0.24);
    lay(c, b.bowl);
    c.restore();
    c.restore();
  }
  lay(c, b.vault, 0, -35);
}
