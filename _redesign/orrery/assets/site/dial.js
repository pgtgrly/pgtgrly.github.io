/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ivory name arcs, with each letter seated on the radius of the turned dial.
import words from './words.js';
import { PI, TAU, sin, cos, min, place, brush, line, wash, bloom, random } from './paintbox.js';
import {
  sheet,
  night,
  velvet,
  shade,
  shadow,
  ivory,
  bone,
  bronze,
  rose,
  lake,
  garnet,
  sphere,
  rim,
  bolt,
  lens,
  marks,
  light,
  rosette,
  turn,
  striation,
} from './forge.js';
import { starfield } from './planets.js';

function lunette(c, a, b) {
  const arc = new Path2D();
  arc.arc(0, 0, 424, a, b);
  arc.arc(0, 0, 293, b, a, true);
  arc.closePath();
  brush(
    c,
    arc,
    wash(
      c,
      -131,
      -434,
      211,
      412,
      '#d79b54',
      '#fff1c1',
      '#f6d796',
      '#fff8e3',
      '#dfb464',
      '#fff1b9',
      '#f7d189',
    ),
    shade,
    9,
  );
  line(c, arc, ivory, 4);
  c.save();
  c.clip(arc);
  line(c, arc, '#8b5125', 16);
  line(c, arc, ivory, 10);
  line(c, arc, '#d5a84f', 6);
  striation(c, 424, 712, 409);
  // Minute irregularities in the milk-white enamel.
  const r = random(64);
  for (let i = 0; i < 12; i++) {
    const d = 309 + r() * 91;
    const fold = new Path2D();
    fold.arc(0, 0, d, a, b);
    line(c, fold, '#3a20300e', 1 + r() * 9);
  }
  c.restore();
}
function row(c, text, bottom) {
  const r = 359,
    dir = bottom ? 1 : -1;
  const arc = bottom ? 2.13 : 2.49;
  c.font = '800 139px Cinzel, serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const letters = Array.from(text.toUpperCase());
  const cap = c.measureText('H').actualBoundingBoxAscent;
  const tracking = bottom ? 16 : 6;
  const widths = letters.map((l) => c.measureText(l).width + tracking);
  const n = widths.reduce((a, b) => a + b, 0);
  const k = min(96 / cap, (r * arc) / n);
  let at = -0.5 * n;
  for (const [i, ch] of letters.entries()) {
    const w = widths[i];
    at += w * 0.5;
    const a = (at * k) / r;
    const y = r * cos(a) * dir,
      x = r * sin(a);
    place(c, x, y, -dir * a, k, () => {
      c.translate(0, cap * 0.492);
      c.lineJoin = 'round';
      // The shoulders of the cut catch the light on their lower edge.
      c.lineWidth = 7.5;
      c.strokeStyle = bone;
      c.strokeText(ch, 1.25, 3.4);
      c.lineWidth = 3.4;
      c.strokeStyle = bronze;
      c.strokeText(ch, -0.8, -1);
      c.fillStyle = '#9c5926';
      c.fillText(ch, 0.78, 2);
      c.fillStyle = wash(c, 0, -cap, 0, 0, '#0a0d27', '#1e3b54', '#1b2b40', '#071229');
      c.fillText(ch, 0, 0);
    });
    at += w * 0.5;
  }
}
function windRose(c, x, y, f) {
  place(c, x, y, PI * 0.25, 0.93, () => {
    light(c, 0, 0, 72, shade, 1);
    light(c, 0, -2, 69, turn(c, 0, 0), 1);
    for (let i = 0; i < 4; i++) {
      c.rotate(PI * 0.5);
      line(c, 'M0 -12L0 -67L-5 -11', ivory, 2.33);
    }
    lens(c, 0, 0, 31, f ? lake : garnet);
    lens(c, -58, -58, 9, f ? garnet : lake);
    lens(c, 58, 58, 9, f ? garnet : lake);
  });
}
function dial(c) {
  sphere(c, 4, 6, 462, shadow);
  sphere(c, 0, 0, 456, turn(c, 0, 0), shadow, 8);
  sphere(c, 0, 0, 437, velvet);
  rim(c, 0, 0, 452, 15);
  sphere(c, 0, 0, 444, null, ivory, 3.5);
  marks(c, 427, 12, 324, 9, shade, 2.11);
  marks(c, 426, 12, 324, 9, ivory, 1.01);
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24;
    bolt(c, 435 * cos(a), 435 * sin(a), 6, a);
  }
  sphere(c, 0, 0, 417, null, shade, 5);
  rosette(c, 0, 0, 370, 164, 0.027, 58, '#e9ab5399', 1.62, true);
  sphere(c, 0, 0, 414, null, ivory, 1.2);
  lunette(c, -PI + 0.25, -0.25);
  lunette(c, 0.326, PI - 0.326);
  const [first, ...last] = words.name.split(/\s+/);
  row(c, first, false);
  row(c, last.join(' '), true);
  for (const dir of [-1, 1]) {
    for (const i of [1, -1]) {
      const a = i === 1 ? 0.414 : 0.337;
      place(c, dir * 354 * cos(a), i * 354 * sin(a), 0.21, 1, () => {
        light(c, 0, 0, 16, shade, 1.24);
        light(c, 0, 1, 11, turn(c, 0, 0), 1.28);
      });
    }
    windRose(c, dir * 359, 0, dir > 0);
  }
  rim(c, 0, 0, 281, 13);
  sphere(c, 0, 0, 273, bloom(c, -49, -29, 325, '#153b60', '#101b3a', night, '#010817'), shade, 5);
  starfield(c, 269, 9189, 620);
  marks(c, 247, 17, 180, 5, '#e8c072b3', 1.22);
  rim(c, 0, 0, 242, 5.7, rose);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    const colour = i % 3 ? lake : garnet;
    lens(c, 256 * cos(a), 256 * sin(a), i % 3 ? 5 : 8, colour);
  }
}
export function nameplate(density) {
  return sheet(949, 949, dial, density);
}
