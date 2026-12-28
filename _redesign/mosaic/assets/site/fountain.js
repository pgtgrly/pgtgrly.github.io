/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dolphins swim around the incurved edges of a marble name plate.
import { cubic, courses, gemstone, plate, lay } from './artisan.js';
import { braid, flutes } from './borders.js';
import { dolphin, leap } from './dolphins.js';
import { cos, sin, PI, TAU, bloom, oval, brush, wash, place } from './paintbox.js';
import {
  roundel,
  gold,
  shell,
  pale,
  grout,
  saffron,
  sand,
  ink,
  pomp,
  madder,
  surf,
  wave,
  mint,
  jade,
  pool,
  night,
} from './stones.js';

// One quarter of the roundel carries eight crossings of the braid.
// At the diagonal joins the final stone of each course overlaps the
// first of the next by two pixels. The pool at the centre stays empty.
export function cornice(rate) {
  return plate(-394, -546, 788, 274, rate, (p, c) => {
    const arc = (inner, outer, colour, n) => {
      const step = PI / (2 * n);
      p.arc(inner, outer, colour, n + 1, (-3 * PI) / 4 - step * 0.5, PI / 2 + step);
    };
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(557, -551);
    c.lineTo(-557, -551);
    c.clip();
    oval(c, 0, 0, 514, 514, null, 0, night, 24);
    flutes(p, 507, 96, 32, gold, madder, -37, -11);
    oval(c, 0, 0, 477, 477, null, 0, grout, 80);
    arc(491, 510, (i) => (i % 8 === 0 ? gold : i % 4 === 0 ? pale : pomp), 48);
    arc(481, 491, sand, 71);
    arc(454, 481, ink, 25);
    arc(424, 454, ink, 22);
    braid(p, 452, 61, 32, -14, -2);
    arc(410, 424, pale, 43);
    arc(400, 412, madder, 49);
  });
}

export function edge(c, b, turn) {
  for (let i = 0; i < 4; i++) lay(c, b, 0, 0, turn + i * PI * 0.5);
}

function shallow(p, c) {
  const centre = (i) => (i % 9 === 0 ? pale : i % 4 === 0 ? '#eddfbf' : shell);
  roundel(p, 405, centre, 16, '#a79068', 0.19);
  // Half shells set in pairs, echoing the curves of the two backs.
  for (let i = 0; i < 2; i++)
    place(c, 0, 0, i * PI, 1, () => {
      for (let j = 0; j < 5; j++) {
        const [dark, bright] = j % 2 ? [pool, wave] : [jade, mint];
        const x = -342 + j * 134,
          y = -97 - 194 * sin((0.1 + j / 4) * PI);
        const f = 1 - j * 0.07;
        place(c, x, y, -1.06 + j * 0.43, f, () => {
          const q = 0.7 + (j % 2) * 0.12;
          for (let k = -2; k < 3; k++) {
            c.save();
            c.rotate(k * 0.36);
            const h = q * (75 - k * k * 6);
            const top = cubic(0, 0, -6, -22, -18, -h, 0, -h - 6);
            const low = cubic(0, 0, 6, -22, 17, -h, 0, -h - 6);
            courses(p, top, low, 4, [dark, bright], ink, 3);
            c.restore();
          }
          gemstone(c, 0, 0, 10, gold, madder);
        });
      }
      // Broken lines of sea grass ring the inner pool.
      for (const [j, tint] of [pool, wave, ink, surf].entries()) {
        p.stripe(
          (t) => {
            const a = 0.34 * PI + t * 0.45 * PI,
              r = 345 - 9 * j + 13 * sin(t * 9.5 + j * 0.25);
            return [cos(a) * r, sin(a) * r, 9 * sin(PI * t)];
          },
          tint,
          44,
        );
      }
    });
  c.fillStyle = bloom(c, -16, -35, 448, '#fffbdd35', '#ecdca812', '#c38e4122', '#5b302a87');
  c.beginPath();
  c.arc(0, 0, 404, 0, TAU);
  c.fill();
}

function lintel(name) {
  return (p, c) => {
    const banner = 'M-445 -97 L445 -97 L486 -55 L486 55 L445 97 L-445 97 L-486 55 L-486 -55 Z';
    c.save();
    c.translate(0, 8);
    brush(c, banner, madder, night, 11);
    c.restore();
    brush(c, banner, wash(c, 0, -94, 0, 82, pale, saffron, pale, sand), night, 10);
    const cell = 'M-438 -82H438L470 -50V50L438 82H-438L-470 50V-50Z';
    brush(c, cell, wash(c, 0, -80, 0, 80, sand, shell, '#fff8d6', pale, sand), madder, 7);
    c.save();
    c.clip(new Path2D(cell));
    c.globalAlpha = 0.46;
    for (let j = 0; j < 135; j++) {
      const x = p.r() * 940 - 470,
        y = p.r() * 164 - 82;
      oval(c, x, y, 3 + p.r() * 15, p.r() * 1.3, j % 2 ? shell : '#c3986944', -0.35);
    }
    c.restore();
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      p.run(
        (t) => [t * 864 - 432, 84],
        (t) => [t * 864 - 432, 94],
        74,
        (i) => (i % 4 === 0 ? shell : saffron),
      );
      p.run(
        (t) => [t * 834 - 417, 61],
        (t) => [t * 834 - 417, 69],
        86,
        (i) => (i % 6 === 0 ? madder : pomp),
      );
      gemstone(c, side * 448, 0, 13, pomp, madder);
      c.restore();
    }
    const text = name.toUpperCase();
    c.font = '400 117px Marcellus, serif';
    const m = c.measureText(text);
    const width = m.width + 0.8;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    c.save();
    c.scale(Math.min(1, 819 / width), Math.min(1, 96 / h));
    const x = -width / 2,
      y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
    c.fillStyle = '#fff9cd';
    c.fillText(text, x + 1, y + 4);
    c.fillStyle = '#93432f';
    c.fillText(text, x - 1.6, y + 1.3);
    c.fillStyle = wash(c, 0, -47, 0, 45, '#041722', '#234556', '#142938');
    c.fillText(text, x, y);
    c.restore();
  };
}

export function fountain(rate, name) {
  return {
    edge: cornice(rate),
    well: plate(-408, -408, 816, 816, rate, shallow),
    arch: plate(-500, -112, 1000, 233, rate, lintel(name)),
    fish: dolphin(rate),
  };
}

export function spring(c, f, t, act) {
  const { rise = 0, turn = 0, right = true } = act;
  const force = sin(PI * rise);
  const spin = turn + rise * PI;
  lay(c, f.well, 0, 0, 0.029 * sin(0.19 * t) + spin * 0.11);
  edge(c, f.edge, 0.06 * sin(0.17 * t) - spin);
  for (let j = 0; j < 2; j++) {
    const q = t + j * 1.58,
      k = q * 1.12;
    const h = sin(k) * 10 + force * 36;
    const side = j ? 1 : -1;
    c.save();
    if ((j === 1) === right) c.scale(-1, 1);
    c.translate(15 * sin(0.48 * q) + 12 + force * 32, side * (j ? 229 : 195) + h * side);
    c.rotate(-0.028 + 0.042 * cos(k) + 0.073 * force);
    c.scale(0.89 + 0.054 * force, 0.89 + 0.054 * force);
    leap(c, f.fish, q, force);
    for (let b = 0; b < 9; b++) {
      const a = b * 0.37 + q;
      const x = -239 - 24 * sin(a) - 8 * b;
      const y = 22 + 38 * cos(a * 0.86) + b * 4;
      const size = 2.3 + 1.65 * (b % 4) + 0.9 * sin(a);
      oval(c, x, y, size, size, b % 2 ? surf : wave, 0, ink, 1.8);
      oval(c, x - size * 0.31, y - size * 0.35, size * 0.29, size * 0.2, shell);
    }
    c.restore();
  }
}
