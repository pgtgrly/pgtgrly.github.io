/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two bronze shutters reveal a tiny planetarium, its cloud of stars and a passing comet.

import { PI, TAU, sin, cos, ease, place, bloom, wash, brush, line, random } from './paintbox.js';
import {
  shade,
  night,
  shadow,
  gold,
  rose,
  silver,
  ivory,
  pearl,
  lake,
  garnet,
  sheet,
  sphere,
  turn,
  rim,
  rosette,
  marks,
  light,
  bolt,
  lens,
  dash,
  arm,
  sparkle,
  striation,
} from './forge.js';
import { planet, saturn, starfield } from './planets.js';
import { transmission } from './wheels.js';

function milkyWay(c) {
  const rand = random(1857661);
  sphere(c, 0, 0, 327, bloom(c, -61, -39, 376, '#261f5b', '#131442', '#060724', '#020621'));
  const colours = ['#8f41b129', '#595eb230', '#4b77e927', '#d0426d28', '#3694e130', '#6de3ff24'];
  c.save();
  c.rotate(-0.68);
  for (let n = 0; n < 200; n++) {
    const x = rand() * 616 - 308;
    const y = 17 * sin(x * 0.049) + (rand() - 0.5) * 147;
    const r = rand() * 76 + 23;
    const g = bloom(c, x, y, r, colours[n % 6], '#5750b50b', '#38359c00');
    sphere(c, x, y, r, g);
  }
  for (let n = 0; n < 1970; n++) {
    const x = rand() * 622 - 311;
    const y = 28 * sin(x * 0.014) + (rand() + rand() - 1) * 106;
    sphere(c, x, y, 0.42 + rand() * 1.25, n % 4 ? '#97c1ff7c' : '#ffea99bd');
  }
  c.restore();
  starfield(c, 298, 318762, 384);
}
function shutter(c) {
  // The bottom half of each quadrant is engraved into the same brass plate.
  c.translate(176, 0);
  const plate = new Path2D();
  plate.moveTo(0, -310);
  plate.arc(0, 0, 310, -PI * 0.5, -PI * 1.5, true);
  plate.lineTo(0, 118);
  plate.arc(0, 0, 118, PI * 0.5, PI * 1.5);
  plate.closePath();
  brush(c, plate, turn(c, 0, 0, rose), shade, 6);
  c.save();
  c.clip(plate);
  sphere(c, 0, 0, 291, turn(c, 0, 0), shade, 8);
  rosette(c, 0, 0, 224, 88, 0.048, 83, '#6d381da3', 1.69);
  striation(c, 292, 7351, 370);
  for (let i = 0; i < 13; i++) {
    const a = PI + (i - 6) * 0.223;
    place(c, 0, 0, a, 1, () => {
      const petal = 'M129 -2Q176 -23 238 -22L277 0L238 22Q176 23 129 2Z';
      brush(c, petal, wash(c, 113, -4, 260, 17, '#041122', '#113f50', '#072739', '#079393'), shade, 4.7);
      line(c, petal, ivory, 1.8);
      dash(c, 142, 0, 214, 0, ivory, 1.7);
      lens(c, 238, 0, 13, i % 3 ? pearl : garnet);
    });
  }
  rim(c, 0, 0, 120, 17);
  sphere(c, 0, 0, 128, null, ivory, 3.32);
  arm(c, -9, -308, -9, -119, 17);
  arm(c, -9, 119, -9, 308, 17);
  for (let j = 0; j < 10; j++) {
    const a = PI + (j - 4.5) * 0.278;
    bolt(c, 287 * cos(a), 287 * sin(a), 7, a);
  }
  c.restore();
}
function door(c, blank, opening) {
  for (const d of [-1, 1]) {
    c.save();
    c.translate(264 * opening * d, 0);
    c.scale(-d, 1);
    c.rotate(opening * 0.12);
    c.translate(-176, 0);
    blank(c);
    c.restore();
  }
}
function ring(c) {
  rim(c, 0, 0, 326, 64);
  sphere(c, 0, 0, 320, null, night, 34);
  rim(c, 0, 0, 344, 11, silver);
  rim(c, 0, 0, 300, 11);
  rosette(c, 0, 0, 320, 182, 0.024, 13, '#ffd478bd', 1.62);
  marks(c, 350, 8, 192, 4, shade, 2);
  for (let j = 0; j < 18; j++) {
    const a = (TAU * j) / 18;
    const x = 320 * cos(a),
      y = 320 * sin(a);
    if (j % 3) bolt(c, x, y, 10, -0.65);
    else lens(c, x, y, 19, j % 2 ? lake : garnet);
  }
  for (const d of [-1, 1]) {
    arm(c, d * 319, 0, d * 425, 0, 57, rose);
    lens(c, d * 425, 0, 35, lake);
    bolt(c, d * 378, 0, 14, 0.85);
  }
  light(c, 0, -340, 51, turn(c, 0, -340), 1.21);
  lens(c, 0, -340, 23, lake);
}
function comet(c, t) {
  const a = t % 1;
  const x = -220 + 441 * a;
  const y = -154 + 46 * sin(7.15 * a);
  c.save();
  c.translate(x, y);
  const trail = 'M0 0C-25 1 -68 5 -140 -26C-96 -11 -54 2 0 -9Z';
  brush(c, trail, wash(c, -125, 0, 0, 0, '#8eecff00', '#7de8ff44', '#fff'));
  sparkle(c, 0, -5, 18, false, 0.53);
  c.restore();
}
export function observatory() {
  const sky = sheet(680, 680, milkyWay, 0.97);
  const iris = sheet(365, 654, shutter, 1.05);
  const shell = sheet(960, 836, ring, 0.96);
  const star = planet('honey', 67),
    jupiter = planet('blue', 67),
    earth = planet('teal', 37),
    moon = planet('pearl', 21);
  const gear = transmission(
    [
      [-1, 0, 43, 7, rose, garnet],
      [0, PI * 0.5, 21, 6, gold, lake],
    ],
    6.8,
    1,
  );
  let n = 0,
    at = -8,
    from = 0;
  const state = (s) => (s.calm ? n % 2 : from + ((n % 2) - from) * ease((s.t - at) / 1.27));
  return {
    press(s) {
      from = state(s);
      at = s.t;
      n++;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const open = state(s);
      const a = t * 0.093 + open * 1.42;
      for (let d of [-1, 1]) {
        place(c, d * 269, -44, d === 1 ? -0.7 : 0.7, 1, () => gear(c, 0, 0, d * a));
      }
      sphere(c, 0, 0, 342, shadow, shade, 6);
      c.save();
      c.beginPath();
      c.arc(0, 0, 316, 0, TAU);
      c.clip();
      place(c, 0, 0, 0.013 * t, 1, () => sky(c));
      const phase = 0.51 + 0.23 * t;
      const x = -22 + 149 * open,
        y = -13 + 78 * open;
      earth(c, -154 + 29 * cos(phase), -162 + 19 * sin(phase), 1.24);
      jupiter(c, -191 + 14 * sin(phase), 52 + 15 * cos(phase));
      moon(c, -83 - 6 * cos(phase), 154 + 19 * sin(phase));
      saturn(c, x, y, 67, -0.46 + 0.051 * sin(phase), star);
      sparkle(c, x - 25, y - 34, 16 + 8 * cos(t * 1.21));
      comet(c, 0.049 * t + open * 0.421);
      door(c, iris, open);
      c.restore();
      shell(c);
      sparkle(c, -229, -233, 21 + 8 * sin(t * 2.42));
    },
  };
}
