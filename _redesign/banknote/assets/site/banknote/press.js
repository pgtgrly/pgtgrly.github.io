/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A star-wheel press, the kind that prints from cut copper.
import { TAU } from './gl.js';
import { pile, skin, spin, egg, rope, box } from './forms.js';

export function press() {
  const o = pile(),
    bar = (x0, y0, x1, y1, z, r) =>
      rope(
        o,
        [
          [x0, y0, z],
          [x1, y1, z],
        ],
        r,
        8,
        12,
        { tone: 0.9 },
      );
  for (const z of [-84, 84]) {
    for (const s of [-1, 1]) {
      box(o, [s * 84, -18, z], [30, 250, 22], { tone: 0.96 }, 5);
      box(o, [s * 104, -156, z], [74, 26, 30], { tone: 0.85 }, 5);
    }
    box(o, [0, 112, z], [214, 30, 26], { tone: 1 }, 6);
    box(o, [0, -138, z], [210, 22, 18], { tone: 0.9 }, 4);
    spin(
      o,
      [
        [0, 0],
        [0, 15],
        [22, 15],
        [22, 26],
        [30, 28],
        [38, 26],
        [38, 9],
        [66, 9],
        [66, 0],
      ],
      [0, 126, z],
      [0, 1, 0],
      { tone: 0.85 },
      22,
    );
    for (const a of [0, 1, 2, 3]) {
      const c = Math.cos((a * TAU) / 4 + 0.4) * 34,
        s = Math.sin((a * TAU) / 4 + 0.4) * 34;
      rope(
        o,
        [
          [0, 158, z],
          [c, 158, z + s],
        ],
        4,
        5,
        8,
        { tone: 0.9 },
      );
      egg(o, [c, 158, z + s], 7, { tone: 0.9 }, 8, 10);
    }
  }
  bar(-84, -40, 84, -40, -92, 8);
  return o;
}
export const roller = (r) => {
  const o = pile();
  spin(
    o,
    [
      [0, 0],
      [0, r * 0.4],
      [2, r * 0.42],
      [2, r * 0.9],
      [6, r],
      [142, r],
      [146, r * 0.9],
      [146, r * 0.42],
      [148, r * 0.4],
      [148, 0],
    ],
    [0, 0, -74],
    [0, 0, 1],
    { tone: 0.95, fine: 3 },
    44,
  );
  spin(
    o,
    [
      [0, 0],
      [0, 11],
      [30, 11],
      [30, 0],
    ],
    [0, 0, 72],
    [0, 0, 1],
    { tone: 0.8 },
    18,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    egg(o, [Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, 74], r * 0.09, { tone: 0.6 }, 6, 10);
  }
  return o;
};
export const wheel = () => {
  const o = pile();
  spin(
    o,
    [
      [0, 0],
      [0, 24],
      [6, 28],
      [20, 28],
      [26, 20],
      [34, 18],
      [34, 0],
    ],
    [0, 0, 0],
    [0, 0, 1],
    { tone: 0.85 },
    26,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      c = Math.cos(a),
      s = Math.sin(a);
    rope(
      o,
      [
        [c * 18, s * 18, 14],
        [c * 70, s * 70, 16],
        [c * 142, s * 142, 14],
      ],
      (t) => (t < 0.72 ? 6.4 : 6.4 + 6.6 * Math.sin(((t - 0.72) / 0.28) * Math.PI) ** 0.7 + 0.2),
      34,
      12,
      { tone: 1 },
    );
    egg(o, [c * 146, s * 146, 14], 7.5, { kind: 1, tone: 1 }, 8, 12);
  }
  return o;
};
export const bed = () => {
  const o = pile();
  box(o, [0, 0, 0], [470, 13, 124], { tone: 1.05 }, 4);
  box(o, [0, 10, 0], [250, 7, 104], { kind: 1, tone: 1 }, 3);
  return o;
};
export const sheetOut = () => {
  const o = pile();
  skin(
    o,
    (u, v) => {
      const x = -20 - u * 175,
        y = 4 + 70 * u * u + 6 * Math.sin(u * 6);
      const a = v * 2;
      return [x + (a > 1 ? 1 : 0) * 0.4, y + (a > 1 ? 1.6 : 0), a < 1 ? 48 - a * 96 : -48 + (a - 1) * 96];
    },
    26,
    8,
    { kind: 0, tone: 1.2 },
  );
  return o;
};
