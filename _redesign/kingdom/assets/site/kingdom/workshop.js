/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second island has a workshop for each crest. These are local to the
// plinth. The narrow edge of a block faces the square, with its brass trim
// toward the harbour.
import { TAU, clamp } from '../kit/shape.js';
import { hex } from './engine.js';
import { C, mixc } from './colours.js';

const { sin, cos, PI } = Math;
const copper = hex('#e85428'),
  enamel = hex('#1879cc'),
  cyan = hex('#52ecff'),
  mint = hex('#41ddb1'),
  plum = hex('#50287f'),
  purple = hex('#8865ea'),
  blueGrey = hex('#6587af');
const sand = [C.gold, C.sun, copper, C.orange, C.ivory];
export const face = (motion, h, x, n) => {
  const sheen = clamp((1 - x + h) * 0.4 + 0.11 * ((n * 0.37) % 1));
  if (motion === 'attract') {
    if (h > 0.77) return mixc(C.sky, C.ivory, sheen);
    if (h > 0.69) return C.gold;
    return mixc(C.deep, C.red, sheen);
  }
  if (motion === 'orbit') return mixc(plum, purple, sheen);
  if (motion === 'pour') return h > 0.54 ? mixc(enamel, cyan, sheen) : mixc(copper, C.sun, sheen);
  return mixc(C.cream, C.gold, 0.34 * ((n * 0.37) % 1));
};
export const casing = (motion) => (motion === 'attract' ? C.deep : motion === 'orbit' ? C.navy : blueGrey);

function magnets(p, time, pull) {
  for (const side of [-1, 1]) {
    for (let ring = 0; ring < 2; ring++) {
      // Segments of an iron chain fly in, with the last turning
      // a little as the first reaches the pole.
      for (let i = 0; i < 6; i++) {
        const a = 0.85 + i * 0.48 + ring * 0.24;
        const k = time * 0.97 + i * 0.32 + ring;
        const x = side * (2.6 + (1.78 + 0.56 * ring) * sin(a)) * (1 - 0.23 * pull);
        const y = 3.1 + 2.7 * cos(a) + sin(k) * 0.13 + pull * (1 + i * 0.24);
        const v = side * (-a - 0.45 + pull * 0.87);
        p.put('box', x, y, 0.37, 0.24, 0.59, 0.25, i % 2 ? C.cream : C.navy, 26, 0.14 * k, 0, v);
      }
    }
    const shift = side * (4.5 - 1.68 * pull);
    const bounce = 0.12 * sin(time * 2.9) + pull * 0.48;
    // Pair of magnetic haulers, one red and one blue.
    p.put('box', shift, bounce, 0.12, 1.7, 0.53, 1.22, side === 1 ? enamel : C.red, 11)
      .put('box', shift, bounce + 0.53, 0.19, 1.25, 0.75, 1.05, C.cream, 11)
      .put('box', shift, bounce + 0.67, 0.76, 1.09, 0.46, 0.13, C.navy, 26);
    for (const j of [-1, 1]) {
      p.put('box', shift + 0.29 * j, bounce + 0.78, 0.84, 0.16, 0.2, 0.06, cyan, 26);
      p.put('can', shift + 0.51 * j, bounce, 0.55, 0.49, 0.31, 0.49, C.ink, 22, 0, PI / 2);
      p.put('can', shift + 0.51 * j, bounce, 0.86, 0.23, 0.04, 0.23, C.gold, 26, 0, PI / 2);
    }
    p.put('box', shift, bounce + 1.26, 0.18, 0.14, 0.37, 0.14, C.navy, 2).put(
      'bead',
      shift,
      bounce + 1.59,
      0.18,
      0.33,
      0.33,
      0.33,
      pull > 0.55 ? mint : C.gold,
      26,
    );
  }
}
function orbits(p, time, turn) {
  for (let orbit = 0; orbit < 2; orbit++) {
    const sign = orbit ? -1 : 1;
    for (let i = 0; i < 45; i++) {
      const satellite = i === 0;
      const a = (i / 45) * TAU + time * sign * (orbit ? 0.48 : 0.77) + turn * sign;
      const x = cos(a) * (4 + orbit * 1.35),
        y = 2.7 + x * sign * 0.36 + sin(a) * 0.74,
        z = sin(a) * 2.2;
      if (satellite) {
        p.put('ball', x, y - 0.56, z, 1.14, 1.14, 1.14, orbit ? mint : C.gold, 26);
        p.put('can', x, y - 0.105, z, 1.48, 0.21, 1.48, orbit ? enamel : copper, 26, 0.45, 0.15, -0.22);
        p.put('bead', x + 0.34, y + 0.15, z + 0.33, 0.31, 0.29, 0.31, C.ivory, 26);
      } else {
        const size = i > 39 ? 0.24 : 0.125;
        p.put('box', x, y, z, size, size, size, orbit ? cyan : C.sun, 26, 0, 0.5, a);
      }
    }
  }
  p.put('pyr', 0, 0.03, 0, 1.28, 0.69, 1.28, C.gold, 26);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      s = 0.17 + 0.13 * sin(time * 2 + i);
    const x = (i % 2 ? -1 : 1) * (3.26 + 0.82 * cos(a)),
      y = 3 + 2.4 * sin(a);
    p.put('box', x, y - s, 1, 0.085, 2 * s, 0.12, C.cream, 26).put(
      'box',
      x,
      y - 0.04,
      1,
      2 * s,
      0.08,
      0.12,
      C.cream,
      26,
    );
  }
}
function rain(p, time, pour) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (3.06 + i * 0.51);
      const y = 4.9 + 0.4 * sin(i) + 0.25 * cos(time + i * 1.4) - pour * 0.71;
      p.put('puff', x, y, -0.72, 1.23, 0.94, 1.24, i % 2 ? C.cream : C.cloud, 26);
      for (let j = 0; j < 4; j++) {
        const a = (time * 0.47 + i * 0.321 + j * 0.25) % 1;
        p.put(
          'box',
          x - 0.17 * a,
          1.16 + (y - 1.6) * (1 - a * a),
          0.14,
          0.12 + 0.09 * pour,
          0.3 + 0.26 * pour,
          0.18,
          j % 2 ? enamel : cyan,
          26,
          0,
          0,
          -0.13,
        );
      }
    }
    for (let i = 0; i < 8; i++) {
      const x = side * (2.3 + i * 0.39),
        h = 0.21 + 0.78 * sin(i * 0.42) ** 2 + pour * 0.57;
      p.put('box', x, -0.06, 0, 0.41, h, 1.1, sand[(i + 1) % 4], 11);
      p.put('box', x, h - 0.06, 0, 0.41, 0.18, 1.12, i % 2 ? mint : C.cream, 26);
    }
  }
  for (let i = 0; i < 13; i++) {
    const age = (time * 0.8 + i * 0.084) % 1;
    p.put(
      'bead',
      sin(2.76 * i) * (0.16 + 0.42 * age),
      2.14 - age * age * 1.75,
      1.32,
      0.22,
      0.25,
      0.22,
      sand[i % 5],
      26,
    );
  }
}

export function decorate(p, q, time, scale) {
  if (!q.app || scale < 0.01) return;
  const dt = clamp((time - q.wave) / 1.4);
  const energy = q.turns ? (q.still ? q.turns % 2 : sin(dt * PI) ** 0.61) : 0;
  const spin = q.turns ? (q.turns - 1 + (q.still ? 1 : dt * dt * (3 - 2 * dt))) * PI * 1.62 : 0;
  p.at(q.x, q.y, q.z, PI / 4, scale);
  if (q.app.motion === 'orbit') orbits(p, time, spin);
  if (q.app.motion === 'attract') magnets(p, time, energy);
  if (q.app.motion === 'pour') rain(p, time, energy);
  p.home();
}
