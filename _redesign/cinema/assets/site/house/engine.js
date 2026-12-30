/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The engine that comes out of the picture. Its front is at z = 0 and looks to +z, the rails lie at y = 0, and it is LONG metres
// from the cow-catcher to the end of the coal.
import { BLACK, BRASS, GOLD, PLATE, RED, STEEL } from './stuff.js';
import { SIGNS } from './layers.js';
import { TAU, chain, luck, move, scale, turn } from './sums.js';

export const LONG = 13.4;
export const LAMP = [0, 3.18, 0.22]; // where its light sits
export const CHIMNEY = [0, 3.95, -0.75];
const GREEN = { ...PLATE, c: [0.1, 0.3, 0.27], bump: 0.7, gloss: 0.74, metal: 0.3 },
  SOOT = { ...PLATE, c: [0.2, 0.19, 0.23], gloss: 0.6 },
  FIRE = { c: [1, 0.3, 0.06], glow: 0.62 },
  SPOKE = { c: [0.74, 0.12, 0.08], gloss: 0.6 };
const AHEAD = turn('x', Math.PI / 2); // what was up looks forward

export function engine(b, fine) {
  const n = fine ? 36 : 26,
    m = fine ? 18 : 14;
  const pipe = (points, r, o) => b.tube(points, r, o, { seg: fine ? 8 : 5 });
  // the round front with its door
  b.at([0, 2.05, 0], () =>
    b.at(AHEAD, () => {
      b.lathe([[0, 0.17], [0.3, 0.155], [0.52, 0.1], [0.66, 0.02], [0.68, -0.03]].reverse(), n, { ...SOOT, tile: 0, c: [0.24, 0.22, 0.27], gloss: 0.7 }); // prettier-ignore
      b.lathe([[0.95, -0.06], [0.93, 0.0], [0.86, 0.02], [0.66, 0.0]], n, { ...SOOT, bump: 0, tile: 0 }); // prettier-ignore
      b.lathe(
        [
          [0.95, -1.7],
          [0.95, -0.06],
        ],
        n,
        SOOT,
        { us: 5, vs: 0.8 },
      );
      b.lathe(
        [
          [0.86, -6.3],
          [0.86, -1.7],
        ],
        n,
        GREEN,
        { us: 5, vs: 0.8 },
      );
      for (const y of [-1.72, -2.9, -4.1, -5.3])
        b.lathe(
          [
            [0.9, y - 0.05],
            [0.91, y],
            [0.9, y + 0.05],
          ],
          n,
          BRASS,
        );
      b.lathe(
        [
          [0.97, -0.1],
          [0.99, -0.06],
          [0.97, -0.02],
        ],
        n,
        BRASS,
      );
      for (let i = 0; i < 16; i++) b.ball(Math.cos((i / 16) * TAU) * 0.77, 0.015, Math.sin((i / 16) * TAU) * 0.77, 0.032, STEEL, { seg: 6, rows: 4 }); // prettier-ignore
    }),
  );
  b.box(-0.7, 2.05, 0.09, 0.07, 0.62, 0.06, BRASS);
  for (const y of [1.8, 2.3]) b.box(-0.45, y, 0.13, 0.5, 0.05, 0.04, BRASS);
  b.at([0, 2.05, 0.2], () => b.card([[-0.31, -0.31, 0], [0.31, -0.31, 0], [0.31, 0.31, 0], [-0.31, 0.31, 0]], { c: [1, 1, 1], tile: SIGNS, cut: 1, gloss: 0.8 }, [0, 0.5, 0.5, 1])); // prettier-ignore
  // the big lamp
  b.at([0, LAMP[1], 0], () => {
    b.box(0, -0.38, -0.12, 0.5, 0.16, 0.5, SOOT);
    b.at(AHEAD, () => {
      b.lathe([[0.36, -0.36], [0.36, 0.1], [0.42, 0.18], [0.42, 0.26], [0.35, 0.27], [0.32, 0.18]], n, BRASS); // prettier-ignore
      b.lathe(
        [
          [0.33, 0.2],
          [0.24, 0.27],
          [0, 0.31],
        ],
        n,
        { c: [1, 0.95, 0.78], glow: 1, gloss: 0.9 },
      );
      b.lathe(
        [
          [0.36, -0.36],
          [0.2, -0.46],
          [0, -0.48],
        ],
        n,
        BRASS,
      );
    });
    b.lathe(
      [
        [0.1, 0.32],
        [0.13, 0.46],
        [0.08, 0.5],
        [0, 0.52],
      ],
      m,
      BRASS,
    );
  });
  // chimney, domes, whistle
  b.at([0, 0, CHIMNEY[2]], () => {
    b.lathe(
      [
        [0.42, 2.86],
        [0.3, 2.98],
        [0.27, 3.2],
        [0.29, 3.62],
        [0.33, 3.72],
      ],
      n,
      SOOT,
    );
    b.lathe([[0.33, 3.7], [0.43, 3.8], [0.45, 3.92], [0.4, 3.98], [0.31, 3.94], [0.28, 3.6]], n, BRASS); // prettier-ignore
  });
  b.at([0, 2.8, -2.7], () => b.lathe([[0.46, 0], [0.36, 0.12], [0.33, 0.42], [0.25, 0.6], [0.1, 0.69], [0, 0.7]], n, BRASS)); // prettier-ignore
  b.at([0, 2.8, -4.5], () => b.lathe([[0.42, 0], [0.34, 0.12], [0.33, 0.36], [0.2, 0.46], [0, 0.48]], n, GREEN)); // prettier-ignore
  b.at([0.2, 2.86, -5.6], () =>
    b.lathe(
      [
        [0.05, 0],
        [0.05, 0.3],
        [0.1, 0.32],
        [0.1, 0.5],
        [0, 0.54],
      ],
      8,
      BRASS,
    ),
  );
  // the beam in front, buffers, hook and the cow-catcher
  b.box(0, 1.02, 0.42, 2.72, 0.44, 0.2, { ...RED, c: [0.8, 0.1, 0.07] }, 0.04);
  b.box(0, 1.02, 0.53, 2.5, 0.05, 0.03, GOLD, 0.01);
  for (const s of [-1, 1]) {
    b.at([s * 0.98, 1.04, 0.5], () =>
      b.at(AHEAD, () => {
        b.lathe(
          [
            [0.2, 0],
            [0.2, 0.06],
            [0.13, 0.08],
            [0.12, 0.4],
          ],
          m,
          SOOT,
        );
        b.lathe(
          [
            [0.12, 0.4],
            [0.27, 0.42],
            [0.27, 0.47],
            [0.15, 0.51],
            [0, 0.52],
          ],
          m,
          STEEL,
        );
      }),
    );
    // small lamps
    b.at([s * 0.98, 1.44, 0.42], () => {
      b.box(0, 0, 0, 0.26, 0.3, 0.22, BRASS, 0.04);
      b.ball(0, 0, 0.12, 0.09, { c: [1, 0.8, 0.45], glow: 0.8 }, { rz: 0.04, seg: 8, rows: 6 });
    });
    // boards along the side, a rail to hold on to, and pipes
    b.box(s * 1.12, 1.5, -3.6, 0.56, 0.06, 6.6, { ...SOOT, tile: 0 }, 0.02);
    b.box(s * 1.38, 1.44, -3.6, 0.05, 0.18, 6.6, { ...RED, c: [0.72, 0.1, 0.08] }, 0.01);
    pipe([[s * 0.74, 2.62, 0.0], [s * 0.9, 2.52, -0.2], [s * 0.93, 2.5, -1], [s * 0.93, 2.5, -6]], 0.026, BRASS); // prettier-ignore
    pipe(
      [
        [s * 0.86, 2.4, -0.8],
        [s * 1.12, 2.0, -0.9],
        [s * 1.18, 1.4, -1.1],
      ],
      0.13,
      SOOT,
    );
    b.at([s * 1.16, 0.98, -1.15], () =>
      b.at(AHEAD, () => {
        b.lathe(
          [
            [0, 0.62],
            [0.3, 0.6],
            [0.37, 0.54],
            [0.37, 0.4],
          ].reverse(),
          n >> 1,
          BRASS,
        );
        b.lathe(
          [
            [0.37, -0.55],
            [0.37, 0.4],
          ],
          n >> 1,
          GREEN,
          { us: 2 },
        );
        b.lathe(
          [
            [0.1, 0.6],
            [0.1, 0.72],
            [0, 0.74],
          ].reverse(),
          8,
          STEEL,
        );
      }),
    );
    b.box(s * 1.16, 1.24, -1.15, 0.5, 0.36, 0.9, SOOT, 0.06);
    b.box(s * 0.62, 0.86, -3.4, 0.09, 0.5, 7.6, { ...SOOT, c: [0.42, 0.09, 0.08] }, 0.02);
  }
  b.at([0, 0.9, 0.55], () => {
    b.rod([0, 0.1, 0], [0, 0.08, 0.22], 0.05, STEEL, { seg: 6 });
    for (let i = 0; i < 4; i++) b.ball(0, -0.05 - i * 0.11, 0.2, 0.05, STEEL, { ry: 0.075, rz: i % 2 ? 0.02 : 0.05, seg: 6, rows: 4 }); // prettier-ignore
  });
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.235;
    b.rod([x, 0.82, 0.5], [x * 0.94, 0.16, 1.16 - Math.abs(i) * 0.13], 0.035, i % 2 ? RED : BRASS, {
      seg: 6,
      caps: false,
    });
  }
  pipe(
    [
      [-1.12, 0.14, 0.5],
      [-0.6, 0.14, 0.92],
      [0, 0.14, 1.2],
      [0.6, 0.14, 0.92],
      [1.12, 0.14, 0.5],
    ],
    0.05,
    STEEL,
  );
  // under it: the axles, and the pan where the ash glows
  for (const z of [-2.75, -4.35, -5.95]) b.rod([-0.95, 0.8, z], [0.95, 0.8, z], 0.09, STEEL, { seg: 8 });
  b.box(0, 0.95, -6.7, 1.05, 0.3, 1.5, SOOT, 0.04);
  b.box(0, 0.79, -6.7, 0.8, 0.03, 1.2, FIRE, 0.0);
  for (let i = 0; i < 7; i++) b.box(-0.36 + i * 0.12, 0.76, -6.7, 0.035, 0.05, 1.3, BLACK, 0);
  // the driver's house
  b.box(0, 2.1, -7.2, 2.6, 2.0, 1.7, GREEN, 0.05);
  for (const s of [-1, 1]) {
    b.box(s * 0.92, 2.62, -6.34, 0.44, 0.5, 0.03, { c: [1, 0.55, 0.16], glow: 0.55, gloss: 0.9 }, 0.0);
    b.box(s * 1.31, 2.55, -7.2, 0.03, 0.62, 0.8, { c: [1, 0.55, 0.16], glow: 0.5, gloss: 0.9 }, 0.0);
  }
  b.at([0, 3.05, -7.2], () => b.skin(12, 1, (s, t) => { const a = Math.PI * (0.12 + 0.76 * s); return [-Math.cos(a) * 1.62, Math.sin(a) * 0.62 - 0.2, (t - 0.5) * 2.2]; }, SOOT, { flip: true })); // prettier-ignore
  // coal
  b.box(0, 1.75, -10.9, 2.6, 1.7, 4.4, GREEN, 0.05);
  b.box(0, 2.64, -10.9, 2.7, 0.08, 4.5, BRASS, 0.02);
  // what everybody sees when it goes over them: beams, a tank, a brake pipe
  for (const s of [-1, 1]) b.box(s * 0.62, 0.8, -10.9, 0.14, 0.2, 4.4, { ...RED, c: [0.6, 0.1, 0.08] }, 0.02);
  for (let i = 0; i < 6; i++) b.box(0, 0.86, -9 - i * 0.76, 2.4, 0.12, 0.16, SOOT, 0.02);
  b.rod([0, 0.72, -9.4], [0, 0.72, -12.2], 0.26, BRASS, { seg: n });
  pipe([[0.36, 0.7, -8.4], [0.4, 0.6, -9.6], [0.36, 0.6, -12.6]], 0.05, STEEL); // prettier-ignore
  for (let i = 0; i < (fine ? 60 : 26); i++)
    b.ball((luck(i) - 0.5) * 2.1, 2.6 + 0.3 * luck(i + 5), -9 - 3.8 * luck(i + 9), 0.2 + 0.16 * luck(i + 2), { c: [0.1, 0.09, 0.12], gloss: 0.7 }, { seg: 5, rows: 4 }); // prettier-ignore
}

// a wheel of 1 metre round its own axle, which lies along x
export function wheel(b, fine) {
  const n = fine ? 28 : 13,
    spokes = fine ? 12 : 9;
  b.at(turn('z', Math.PI / 2), () => {
    b.lathe(
      [
        [0.9, -0.06],
        [1.0, -0.06],
        [1.0, 0.05],
        [0.86, 0.06],
        [0.86, -0.06],
      ],
      n,
      { ...STEEL, c: [0.42, 0.42, 0.46], gloss: 0.45 }, // worn by the rails, or it glows under the lamp
    );
    b.lathe(
      [
        [0.86, -0.045],
        [0.78, -0.04],
        [0.78, 0.04],
        [0.86, 0.045],
      ],
      n,
      SPOKE,
    );
    b.lathe(
      [
        [0, -0.1],
        [0.17, -0.09],
        [0.19, 0.08],
        [0.1, 0.12],
        [0, 0.12],
      ],
      10,
      SPOKE,
    );
  });
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU;
    b.rod(
      [0, Math.cos(a) * 0.14, Math.sin(a) * 0.14],
      [0, Math.cos(a) * 0.82, Math.sin(a) * 0.82],
      0.045,
      SPOKE,
      { seg: fine ? 5 : 3, caps: false },
    );
  }
  b.box(0, -0.62, 0, 0.09, 0.3, 0.7, SPOKE, 0.04);
  b.ball(0, 0.42, 0, 0.09, STEEL, { rx: 0.1, seg: 8, rows: 6 });
}
export const rod = (b) => {
  b.box(0, 0, 0, 0.06, 0.14, 3.3, STEEL, 0.02);
  for (const z of [-1.6, 0, 1.6]) b.ball(0, 0, z, 0.12, BRASS, { seg: 8, rows: 6 });
};
// where its wheels and rods are, once it has gone `way` metres. add(what, matrix)
export function running(at, way, add) {
  for (const s of [-1, 1]) {
    for (const z of [-2.75, -4.35, -5.95])
      add(
        'wheel',
        chain(at, move(s * 0.95, 0.8, z), turn('x', way / 0.8 + (s > 0 ? 1.57 : 0)), scale(1, 0.8, 0.8)),
      );
    for (const z of [-0.6, -1.7, -9.4, -10.8, -12.2])
      add('wheel', chain(at, move(s * 0.9, 0.42, z), turn('x', way / 0.42 + z), scale(1, 0.42, 0.42)));
    const a = way / 0.8 + (s > 0 ? 1.57 : 0);
    add('rod', chain(at, move(s * 1.08, 0.8 + Math.cos(a) * 0.336, -4.35 + Math.sin(a) * 0.336)));
    add(
      'rod',
      chain(at, move(s * 1.16, 0.9 + Math.cos(a) * 0.16, -2.6 + Math.sin(a) * 0.336), scale(1, 1, 0.75)),
    );
  }
}
