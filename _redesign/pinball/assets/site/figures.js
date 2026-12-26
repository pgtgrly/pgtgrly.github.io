/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, and a penguin who comes with his game: toys of the seventies, moulded in two halves, painted by somebody in a hurry, and screwed to the table by their feet.
import { islands } from './table.js';

const { PI, cos, sin } = Math;
// colours of moulded plastic; the shader has them in the same order
export const HUES = ['orange', 'navy', 'cream', 'black', 'eye', 'teal', 'mustard', 'red'];
export const hue = (name) => ({ extra: HUES.indexOf(name) });

const middle = (pegs) => [0, 1].map((k) => pegs.reduce((s, p) => s + p[k], 0) / pegs.length);
// where the two stand: on the sheets over the slings
export const stand = islands.filter((i) => i.kick).map((i) => middle(i.pegs));
// how high the head sits over the feet: there is a spring between it and the body
export const NECK = { robot: 1.86, dog: 1.78 };

const painter = (m, S, part) => (name) => m.as(S.toy, { part, ...hue(name) }).at();
// a coil from y to y + high
function coil(m, S, part, y, high, r, z = 0) {
  m.as(S.steel, { part }).at();
  const turns = 5;
  const n = turns * 14;
  m.wire(
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * turns * PI * 2;
      return [cos(a) * r, y + (i / n) * high, sin(a) * r + z];
    }),
    0.042,
    { sides: 7 },
  );
}
// a flat lug with a cross-head screw through it
function lug(m, S, part, name, x, z) {
  m.as(S.toy, { part, ...hue(name) }).at();
  m.blob([x, 0.05, z], [0.19, 0.055, 0.19], { n: 3.4, seg: 18 });
  m.as(S.chrome, { part }).at(x, 0.09, z);
  m.turn(
    [
      [0.115, 0],
      [0.115, 0.025],
      [0.1, 0.05],
      [0.06, 0.068],
      [0, 0.072],
    ],
    14,
  );
}

export function robot(m, S, PART) {
  const body = painter(m, S, PART.robot);
  const head = painter(m, S, PART.robotHead);
  const arm = painter(m, S, PART.robotArm);
  for (const s of [-1, 1]) {
    body('navy').blob([s * 0.36, 0.15, 0.1], [0.31, 0.16, 0.42], { n: 3.2, seg: 22 });
    lug(m, S, PART.robot, 'navy', s * 0.4, 0.62);
    body('orange').blob([s * 0.33, 0.42, 0], [0.2, 0.26, 0.2], { n: 3, seg: 16 });
  }
  body('orange').blob([0, 1.0, 0], [0.64, 0.55, 0.5], { n: 3 });
  // a plate that was painted a little too low, and three buttons that are not quite in a row
  body('cream').blob([0.025, 0.95, 0.31], [0.4, 0.35, 0.24], { n: 2.8 });
  body('red').blob([-0.17, 1.0, 0.52], [0.075, 0.075, 0.05], { seg: 14 });
  body('mustard').blob([0.03, 0.985, 0.535], [0.075, 0.075, 0.05], { seg: 14 });
  body('teal').blob([0.22, 1.015, 0.52], [0.075, 0.075, 0.05], { seg: 14 });
  // one arm hangs, the other is a part of its own: it waves, and it pulls the lever
  body('mustard').wire(
    [
      [-0.56, 1.24, 0],
      [-0.88, 1.02, 0.05],
      [-0.9, 0.72, 0.16],
    ],
    0.11,
    { sides: 10 },
  );
  body('orange').blob([-0.9, 0.6, 0.2], [0.21, 0.21, 0.21], { seg: 18 });
  arm('mustard').wire(
    [
      [0, 0, 0],
      [0.32, 0.12, 0.04],
      [0.46, 0.48, 0.08],
    ],
    0.11,
    { sides: 10 },
  );
  arm('orange').blob([0.48, 0.63, 0.1], [0.21, 0.21, 0.21], { seg: 18 });
  coil(m, S, PART.robot, 1.5, 0.5, 0.25);

  head('orange').blob([0, 0.76, 0], [1.02, 0.76, 0.8], { n: 3.2, seg: 40 });
  // the frame round his face, and the black that went over its edge on one side
  head('cream').blob([0, 0.73, 0.44], [0.82, 0.57, 0.42], { n: 3.4, seg: 36 });
  head('black').blob([0.035, 0.715, 0.51], [0.72, 0.475, 0.39], { n: 3.2, seg: 36 });
  for (const s of [-1, 1]) {
    head('eye').blob([s * 0.27, 0.75, 0.85], [0.1, 0.22, 0.075], { n: 2.6, seg: 16 });
    head('mustard').blob([s * 1.04, 0.74, 0], [0.17, 0.32, 0.32], { n: 3, seg: 20 });
    head('red').blob([s * 1.2, 0.74, 0], [0.06, 0.15, 0.15], { n: 2.4, seg: 14 });
  }
  // two rivets on his crown, and the feeler with its light
  for (const s of [-1, 1]) head('cream').blob([s * 0.6, 1.5, 0.05], [0.075, 0.045, 0.075], { seg: 12 });
  m.as(S.steel, { part: PART.robotHead }).at();
  m.wire(
    [
      [0.1, 1.46, 0],
      [0.13, 1.84, 0],
      [0.3, 2.02, 0],
    ],
    0.045,
    { sides: 8 },
  );
  head('red').blob([0.38, 2.12, 0], [0.16, 0.16, 0.16], { n: 4, seg: 16 });
}

export function dog(m, S, PART) {
  const body = painter(m, S, PART.dog);
  const head = painter(m, S, PART.dogHead);
  const tail = painter(m, S, PART.dogTail);
  body('cream').blob([0.08, 0.8, -0.2], [0.54, 0.7, 0.62], { n: 2.5 });
  for (const s of [-1, 1]) {
    body('cream').blob([s * 0.29, 0.52, 0.32], [0.17, 0.5, 0.18], { n: 2.8, seg: 18 });
    body('teal').blob([s * 0.29, 0.12, 0.42], [0.22, 0.13, 0.29], { n: 3, seg: 18 });
    lug(m, S, PART.dog, 'teal', s * 0.34, 0.8);
    body('cream').blob([s * 0.48, 0.34, -0.12], [0.2, 0.32, 0.42], { n: 2.4, seg: 18 });
  }
  body('orange').blob([0.635, 0.9, -0.16], [0.035, 0.26, 0.09], { n: 4, seg: 14 });
  body('orange').blob([0.635, 0.9, -0.16], [0.035, 0.09, 0.26], { n: 4, seg: 14 });
  body('orange').blob([0, 1.42, 0.02], [0.46, 0.12, 0.44], { n: 2.8, seg: 26 });
  m.as(S.brass, { part: PART.dog }).at();
  m.blob([0.02, 1.32, 0.47], [0.11, 0.11, 0.035], { seg: 14 });
  coil(m, S, PART.dog, 1.44, 0.5, 0.23);
  m.as(S.steel, { part: PART.dogTail }).at();
  m.wire(
    [
      [0, 0, 0],
      [0.1, 0.22, -0.3],
      [0.05, 0.6, -0.42],
    ],
    0.05,
    { sides: 8 },
  );
  tail('teal').blob([0.05, 0.7, -0.42], [0.16, 0.16, 0.16], { seg: 14 });

  head('cream').blob([0, 0.52, 0.06], [0.8, 0.6, 0.68], { n: 3, seg: 36 });
  head('black').blob([-0.03, 0.505, 0.44], [0.6, 0.41, 0.37], { n: 3, seg: 32 });
  for (const s of [-1, 1])
    head('eye').blob([s * 0.23, 0.54, 0.77], [0.085, 0.16, 0.065], { n: 2.6, seg: 14 });
  // his ears are big and teal: one stands up and leans, the other has given in and lies out to the side
  const ear = (x, y, lean, size) => {
    const [c, s] = [cos(lean), sin(lean)];
    for (const [k, r] of [
      [0, 0.25],
      [0.24, 0.3],
      [0.5, 0.27],
      [0.74, 0.18],
    ])
      head('teal').blob([x + s * k * size, y + c * k * size, -0.05], [r, r * 0.98, r * 0.72], {
        n: 2.2,
        seg: 18,
      });
  };
  ear(-0.58, 1.02, -0.3, 1.05);
  ear(0.72, 0.88, 1.75, 1.05);
  head('orange').blob([-0.02, 1.13, 0.0], [0.2, 0.05, 0.42], { n: 3, seg: 18 });
  m.as(S.steel, { part: PART.dogHead }).at();
  m.wire(
    [
      [0.06, 1.1, 0],
      [0.02, 1.46, 0],
    ],
    0.04,
    { sides: 8 },
  );
  head('orange').blob([0.02, 1.56, 0], [0.14, 0.14, 0.14], { seg: 14 });
}

export function penguin(m, S, PART) {
  const of = painter(m, S, PART.guest);
  of('navy').blob([0, 0.82, 0], [0.5, 0.74, 0.46], { n: 2.3 });
  of('cream').blob([0.02, 0.69, 0.16], [0.38, 0.56, 0.36], { n: 2.2 });
  of('navy').blob([0, 1.42, 0], [0.46, 0.42, 0.42], { n: 2.3 });
  for (const s of [-1, 1]) {
    of('cream').blob([s * 0.17, 1.42, 0.2], [0.2, 0.24, 0.24], { n: 2.2, seg: 18 });
    of('black').blob([s * 0.16, 1.45, 0.41], [0.055, 0.09, 0.05], { seg: 12 });
    of('navy').blob([s * 0.53, 0.86, 0.02], [0.09, 0.38, 0.2], { n: 2.2, seg: 16 });
    of('orange').blob([s * 0.22, 0.07, 0.2], [0.2, 0.08, 0.28], { n: 2.6, seg: 16 });
  }
  of('orange').blob([0, 1.3, 0.45], [0.13, 0.07, 0.15], { seg: 14 });
  // a hat with a bobble, because it is cold where he lives
  of('red').blob([0, 1.74, -0.02], [0.4, 0.2, 0.37], { n: 2.6, seg: 20 });
  of('cream').blob([0, 1.66, -0.01], [0.44, 0.09, 0.41], { n: 2.8, seg: 20 });
  of('cream').blob([0, 1.99, -0.02], [0.13, 0.13, 0.13], { seg: 12 });
}
