/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An unending ink stream writes across the scroll.
import { sin, cos, PI, place, oval, line, wash } from './paintbox.js';
import { pitcher } from './clay.js';
import { breakers, whitecaps } from './frieze.js';
import { lay, gemstone } from './artisan.js';
import { swallow, skim } from './swallows.js';
import { gold, shell, pool, wave, surf, lapis, deep, night, pomp } from './stones.js';

export function writing(rate) {
  return { ...pitcher(rate), bird: swallow(rate), wave: breakers(rate) };
}

// Three different pen flourishes. Unroll the ink across their entire
// length and leave the latest one on the parchment as it dries.
const curves = [
  [
    'M-82 37 Q-41 -22 -6 17 C13 37 -8 63 -21 27 C-42 -24 33 -72 75 -38 C116 -7 50 39 51 -4 Q53 -23 92 -25',
    427,
  ],
  [
    'M-105 35 Q-40 21 -58 -26 C-68 -47 -82 -34 -59 -10 Q-29 16 -9 -17 Q32 -69 39 -25 Q33 32 -10 43 Q41 6 95 34',
    390,
  ],
  ['M-97 24 Q-50 -25 0 -24 C58 -24 11 52 -14 23 C-41 -15 17 -58 51 -29 C92 1 63 37 35 44 Q70 31 118 40', 424],
].map(([shape, length]) => [new Path2D(shape), length]);

function script(c, code, k) {
  const [p, n] = curves[code];
  c.save();
  if (k < 1) c.setLineDash([n * 1.24 * k + 0.001, n * 1.3]);
  line(c, p, deep, 11);
  c.translate(-1, -1.2);
  line(c, p, pool, 5);
  c.restore();
  if (k > 0.85) gemstone(c, -109, -27, 9, gold, pomp);
}

function ribbon(c, x, y, v, t, force) {
  const bend = 51 + 42 * force;
  const d = new Path2D();
  d.moveTo(x, y);
  d.quadraticCurveTo(x + bend, y + 11, x + v, 183);
  const u = [-8, -11, -6, 7, -13];
  line(c, d, night, 20);
  c.save();
  c.translate(0, -1.3);
  line(c, d, wash(c, x, y, x, 183, lapis, pool, surf, lapis), 14);
  c.translate(0, -3.1);
  line(c, d, shell, 2.2);
  c.restore();
  for (let j = 0; j < 9; j++) {
    const s = (j * 0.194 + t * 0.83) % 1;
    const a = x + bend * 2 * s * (1 - s) + v * s * s;
    const b = y + (1 - s) * s * 22 + (183 - y) * s * s;
    oval(c, a + u[j % 5], b, 2.1 + (j % 4), 4.5 + (j % 6), j % 2 ? surf : wave, -0.82 + 0.5 * s, lapis, 1.6);
  }
  oval(c, x + v, 188, 15, 6, pool, 0, deep, 3);
}

export function write(c, b, t, act) {
  const p = act.pour;
  const force = sin(PI * p);
  const a = 1.51 + 0.045 * sin(t * 0.76) + 0.17 * force;
  const x = -159,
    y = -76 - 17 * force;
  const lipX = x + 33 * cos(a) + 248 * sin(a),
    lipY = y + 33 * sin(a) - 248 * cos(a);
  whitecaps(c, b.wave, t * 1.25, -157, 186, 3, 0.91);
  lay(c, b.vase, x, y, a);
  lay(c, b.scroll, 237, 184, 0.064);
  c.save();
  c.translate(237, 184);
  c.rotate(0.064);
  script(c, act.stroke, 1 - p);
  c.restore();
  ribbon(c, lipX, lipY, 141 - lipX, t, force);
  const wing = t + act.stroke;
  const dx = 17 * cos(t * 0.89) + 108 * force;
  place(c, 242 + dx, -117 - 77 * force + 18 * sin(t * 1.2), -0.16 + 0.14 * sin(t * 1.14), 0.96, () =>
    skim(c, b.bird, wing),
  );
  place(c, 254 + dx * 0.48, -265 - 21 * force + 15 * sin(t * 0.86), 0.04, 0.56, () =>
    skim(c, b.bird, wing + 16.8),
  );
}
