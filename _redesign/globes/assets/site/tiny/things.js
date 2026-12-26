/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds that are a thing on a table.
import { G, LETTERS, P } from './initials.js';
import { FLOOR } from './parts.js';

const METAL = { metal: 1, rough: 0.28 };
const BRASS = '#d2a044';
const ringOf = (n, r, f) =>
  Array.from({ length: n }, (_, i) =>
    f(Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r, (i / n) * 6.283, i),
  );
// a flat toothed wheel, facing you
const cog = (n, r) =>
  Array.from({ length: n * 4 }, (_, i) => {
    const a = (i / (n * 4)) * 6.283;
    const q = i % 4 < 2 ? r : r * 0.84;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

export const things = {
  // a small city that is a circuit
  autoroute: {
    draw(m) {
      m.land(
        (x, y, z) => (Math.abs(Math.sin(x * 15) * Math.sin(z * 15)) < 0.03 ? '#1a6b4a' : '#0c3b2b'),
        () => 0.0,
        { rough: 0.4 },
      );
      m.many(16, (i) => {
        const [x, z] = [-0.7 + i * 0.095, 0.1 * Math.sin(i)];
        const y = FLOOR + 0.008;
        m.tube(
          [
            [x, y, -0.6 + Math.abs(x) * 0.4],
            [x, y, z],
            [x + 0.08, y, z + 0.1],
            [x + 0.08, y, 0.56 - Math.abs(x) * 0.3],
          ],
          0.008,
          '#f0c050',
          { ...METAL, tight: 0, sides: 4 },
        );
      });
      m.box(0.42, 0.09, 0.42, -0.05, FLOOR + 0.02, -0.1, '#15171c', { rough: 0.35 }).word(
        P,
        0.24,
        -0.05,
        FLOOR + 0.12,
        -0.1,
        '#f0c050',
        { ...METAL, rx: 0 },
      );
      for (const [i, s] of [-1, 1].entries())
        m.many(8, (k) =>
          m
            .box(0.06, 0.02, 0.02, -0.05 + s * 0.24, FLOOR + 0.03, -0.26 + k * 0.046, '#d9dde2', METAL)
            .box(
              0.02,
              0.02,
              0.06,
              -0.21 + k * 0.046,
              FLOOR + 0.03,
              -0.1 + s * 0.24 + i * 0,
              '#d9dde2',
              METAL,
            ),
        );
      for (const [x, z, h, c] of [
        [0.46, -0.3, 0.36, '#2a4fb0'],
        [0.6, 0, 0.26, '#22252c'],
        [0.4, 0.3, 0.3, '#2a4fb0'],
        [-0.56, 0.2, 0.24, '#22252c'],
      ])
        m.cyl(0.08, h, x, FLOOR, z, c, { rough: 0.3 }).cyl(0.076, 0.012, x, FLOOR + h, z, '#cfd4da', METAL);
      for (const [x, z, c] of [
        [-0.42, 0.44, '#ff4a3a'],
        [-0.24, 0.52, '#4aff8a'],
        [-0.06, 0.55, '#ffc23a'],
      ])
        m.cyl(0.035, 0.06, x, FLOOR + 0.03, z, c, { glow: 2.5 }).ball(0.035, x, FLOOR + 0.1, z, c, {
          glow: 3.2,
        });
    },
    weather: { kind: 'spark', ink: ['#ffd23a', '#4affc0', '#ff8a3a'], n: 100, size: 0.016, fall: 0.25 },
  },
  // one box of bricks, built and not yet built
  bricks: {
    draw(m) {
      m.land('#4f9a4a', () => 0, { rough: 0.3 });
      const C = ['#e23b2a', '#ffc21f', '#2b6fd6', '#35a54a', '#f4f1ea'];
      const brick = (x, k, z, w, d, c, ry = 0) =>
        m.at(
          x,
          FLOOR + k * 0.1,
          z,
          () => {
            m.box(w * 0.12 - 0.005, 0.098, d * 0.12 - 0.005, 0, 0, 0, c, { rough: 0.22 });
            m.many(w, (i) =>
              m.many(d, (j) =>
                m.cyl(0.036, 0.026, (i - (w - 1) / 2) * 0.12, 0.098, (j - (d - 1) / 2) * 0.12, c, {
                  rough: 0.22,
                  sides: 10,
                }),
              ),
            );
          },
          { ry },
        );
      const rows = ['1110', '1001', '1110', '1000', '1000', '1000'];
      rows.forEach((row, j) => {
        let i = 0;
        while (i < 4) {
          let n = 0;
          while (row[i + n] === '1') n++;
          if (n) brick(-0.28 + (i + (n - 1) / 2) * 0.24 - 0.02, 6 - j, -0.1, n * 2, 2, C[(j + i) % 4]);
          i += n || 1;
        }
      });
      m.many(5, (i) => brick(-0.28 + i * 0.24 - 0.14, 0, -0.1, 2, 2, C[(i + 1) % 5]));
      brick(0.42, 0, 0.42, 3, 2, C[2], 0.5);
      brick(-0.45, 0, 0.4, 2, 2, C[4], 0.2);
      brick(-0.45, 1, 0.4, 2, 2, C[0], 0.3);
      brick(0.05, 0, 0.52, 4, 1, C[1], -0.3);
    },
    weather: { kind: 'square', ink: ['#e23b2a', '#ffc21f', '#2b6fd6'], n: 100, size: 0.026, fall: 0.6 },
  },
  // a suitcase you can see through
  carryon: {
    back: ['#eef3ee', 0.85],
    draw(m) {
      m.land('#dfe6e2', () => 0);
      const O = { glow: 0.35, rough: 0.3, snow: 0 };
      m.frame(1.06, 0.74, 0.03, 0.03, 0, FLOOR + 0.04, 0.12, '#e8952a', O).frame(
        1.06,
        0.74,
        0.03,
        0.03,
        0,
        FLOOR + 0.04,
        -0.12,
        '#f2b45a',
        O,
      );
      for (const [x, y] of [
        [-0.51, 0.06],
        [0.51, 0.06],
        [-0.51, 0.75],
        [0.51, 0.75],
      ])
        m.box(0.03, 0.03, 0.24, x, FLOOR + y, 0, '#e8952a', O);
      m.tube(
        [
          [-0.16, FLOOR + 0.78, 0],
          [-0.16, FLOOR + 0.92, 0],
          [0.16, FLOOR + 0.92, 0],
          [0.16, FLOOR + 0.78, 0],
        ],
        0.018,
        '#2f7f3a',
        O,
      )
        .ring(0.05, 0.02, -0.36, FLOOR + 0.03, 0, '#2a5fc0', { ...O, rx: 0 })
        .ring(0.05, 0.02, 0.36, FLOOR + 0.03, 0, '#2a5fc0', { ...O, rx: 0 });
      m.cyl(0.06, 0.4, -0.38, FLOOR + 0.12, 0, '#4fae5a', O).cyl(
        0.03,
        0.1,
        -0.38,
        FLOOR + 0.52,
        0,
        '#2f7f3a',
        O,
      );
      m.box(0.2, 0.36, 0.05, -0.17, FLOOR + 0.12, 0, '#2a5fc0', O).box(
        0.15,
        0.26,
        0.055,
        -0.17,
        FLOOR + 0.18,
        0,
        '#8fb4ee',
        O,
      );
      m.ring(0.1, 0.022, 0.1, FLOOR + 0.24, 0, '#2a5fc0', { ...O, rx: 0 })
        .ring(0.1, 0.022, 0.34, FLOOR + 0.24, 0, '#2a5fc0', { ...O, rx: 0 })
        .tube(
          [
            [0.2, FLOOR + 0.27, 0],
            [0.22, FLOOR + 0.3, 0],
            [0.24, FLOOR + 0.27, 0],
          ],
          0.012,
          '#2a5fc0',
          O,
        );
      m.tube(
        [
          [0.06, FLOOR + 0.68, 0],
          [0.4, FLOOR + 0.46, 0],
        ],
        0.014,
        '#2f7f3a',
        O,
      )
        .tube(
          [
            [0.06, FLOOR + 0.46, 0],
            [0.4, FLOOR + 0.68, 0],
          ],
          0.014,
          '#e8952a',
          O,
        )
        .ball([0.05, 0.07, 0.03], 0.42, FLOOR + 0.7, 0, '#e8952a', O);
    },
    weather: { kind: 'ring', ink: ['#e8952a', '#4fae5a', '#2a5fc0'], n: 90, size: 0.022, fall: 0.3 },
  },
  // chips, cards and a die
  casino: {
    draw(m) {
      m.land('#12633a', () => 0, { rough: 1 });
      const stack = (x, z, n, c, lean = 0) =>
        m.many(n, (i) =>
          m
            .cyl(0.115, 0.03, x + lean * i * 0.008, FLOOR + i * 0.032, z, i % 4 === 3 ? '#f1e6cc' : c, {
              rough: 0.4,
            })
            .many(6, (k) =>
              m.box(
                0.03,
                0.031,
                0.01,
                x + lean * i * 0.008 + Math.cos(k * 1.047 + i) * 0.112,
                FLOOR + i * 0.032,
                z + Math.sin(k * 1.047 + i) * 0.112,
                '#f7f0df',
                { ry: -(k * 1.047 + i) + 1.571 },
              ),
            ),
        );
      stack(-0.42, -0.2, 14, '#b8322a');
      stack(-0.14, -0.34, 19, '#1c2430', 1);
      stack(0.16, -0.28, 10, '#c9962a');
      stack(-0.24, 0.04, 6, '#2a5fb0');
      m.many(5, (i) =>
        m.at(
          0.32 + i * 0.06,
          FLOOR + 0.02 + i * 0.006,
          0.1,
          () =>
            m
              .box(0.24, 0.005, 0.34, 0, 0, 0.1, '#fbf6ea', { rough: 0.4 })
              .ball([0.035, 0.003, 0.04], 0.06, 0.006, 0, i % 2 ? '#1a1a1e' : '#c42a2a'),
          { ry: 0.5 - i * 0.26 },
        ),
      );
      const die = (x, z, ry) =>
        m.at(
          x,
          FLOOR,
          z,
          () => {
            m.box(0.15, 0.15, 0.15, 0, 0, 0, '#d2362c', { rough: 0.08 });
            for (const [a, b] of [
              [-0.04, 0.035],
              [0.04, 0.115],
              [0, 0.075],
            ])
              m.ball([0.014, 0.014, 0.004], a, b, 0.076, '#fff')
                .ball([0.004, 0.014, 0.014], 0.076, b, a, '#fff')
                .ball([0.014, 0.004, 0.014], a, 0.151, b - 0.075, '#fff');
          },
          { ry },
        );
      die(-0.1, 0.42, 0.4);
      die(-0.36, 0.42, 1.1);
    },
    weather: { kind: 'coin', ink: ['#d2a044', '#c42a2a', '#f1e6cc'], n: 100, size: 0.024, fall: 0.6 },
  },
  // glasses that write with the light they bend
  caustic: {
    back: ['#0d0603', 0.75],
    draw(m) {
      m.land('#3a1c0e', () => 0, { rough: 0.3 });
      const glass = (x, z, r, h, c) =>
        m
          .lathe(
            [
              [0.001, 0.01],
              [r * 0.8, 0],
              [r * 0.8, 0.02],
              [r, h],
              [r * 0.93, h],
              [r * 0.74, 0.06],
              [0.001, 0.05],
            ],
            x,
            FLOOR,
            z,
            c,
            { rough: 0.05, metal: 0.55, snow: 0 },
          )
          .cyl(r * 0.84, h * 0.5, x, FLOOR + 0.05, z, '#ffb45a', { glow: 0.55, rough: 0.05, snow: 0 });
      glass(-0.34, -0.2, 0.17, 0.5, '#e8f0f4');
      glass(0.12, -0.36, 0.14, 0.38, '#dfe9ee');
      glass(0.42, -0.1, 0.12, 0.3, '#e8f0f4');
      const L = { glow: 3, snow: 0, sides: 5 };
      m.many(3, (i) =>
        m.tube(
          [
            [-0.55 + i * 0.03, FLOOR + 0.006, 0.02],
            [-0.3, FLOOR + 0.006, 0.2 + i * 0.05],
            [0, FLOOR + 0.006, 0.12 + i * 0.04],
          ],
          0.007,
          '#ffd27a',
          L,
        ),
      );
      m.at(0.1, FLOOR + 0.008, 0.6, () => m.word(P, 0.42, 0, 0, 0, '#ffdf9a', { r: 0.05, ...L }), {
        rx: -1.571,
      });
      m.at(0.42, FLOOR + 0.008, 0.54, () => m.word(G, 0.34, 0, 0, 0, '#ffc25a', { r: 0.05, ...L }), {
        rx: -1.571,
      });
    },
    weather: { kind: 'spark', ink: ['#ffcf6a', '#ffe9b0', '#ff9a3a'], n: 110, size: 0.016, fall: 0.06 },
  },
  // an old television in the dark
  channels: {
    back: ['#0b0a10', 0.6],
    draw(m) {
      m.land('#3a2230', () => 0);
      m.box(0.96, 0.7, 0.42, 0, FLOOR + 0.12, -0.08, '#6b3d22', { rough: 0.35 }).box(
        0.9,
        0.62,
        0.02,
        0,
        FLOOR + 0.16,
        0.13,
        '#22181a',
      );
      m.skin(
        10,
        8,
        (u, v) => {
          const [a, b] = [u - 0.5, v - 0.5];
          return [-0.12 + a * 0.6, FLOOR + 0.47 + b * 0.5, 0.15 + 0.09 * (1 - 4 * a * a) * (1 - 4 * b * b)];
        },
        (x, y) =>
          ['#ff3d8a', '#ffc23a', '#3ae0d0', '#5a5aff', '#ff7a3a', '#f4f4ff'][
            Math.floor(((x + 0.42) / 0.6) * 5.99)
          ] ?? '#ff3d8a',
        { glow: 1.5, rough: 0.05, snow: 0, twosided: false },
      );
      for (const y of [0.62, 0.46]) m.cyl(0.055, 0.04, 0.34, FLOOR + y, 0.15, BRASS, { ...METAL, rx: 1.571 });
      m.many(5, (i) => m.box(0.14, 0.012, 0.01, 0.34, FLOOR + 0.22 + i * 0.03, 0.145, '#a58a5a'));
      for (const s of [-1, 1])
        m.tube(
          [
            [s * 0.03, FLOOR + 0.82, -0.08],
            [s * 0.3, FLOOR + 1.2, -0.1],
          ],
          0.008,
          '#d9dde2',
          METAL,
        )
          .ball(0.02, s * 0.3, FLOOR + 1.2, -0.1, '#d9dde2', METAL)
          .cyl([0.03, 0.02], 0.13, s * 0.36, FLOOR, -0.05, '#3a2012');
      m.cyl(0.05, 0.02, 0, FLOOR + 0.82, -0.08, '#22181a');
    },
    weather: {
      kind: 'square',
      ink: ['#ff3d8a', '#3ae0d0', '#f4f4ff'],
      n: 150,
      size: 0.012,
      fall: 0.35,
      shine: 0.8,
    },
  },
  // a painted clock with a door for everybody
  crontab: {
    draw(m) {
      m.land('#d9c7a0', () => 0);
      m.box(0.9, 0.78, 0.3, 0, FLOOR + 0.03, -0.1, '#1d5a58', { rough: 0.35 })
        .box(1, 0.06, 0.38, 0, FLOOR, -0.1, BRASS, METAL)
        .box(1, 0.05, 0.38, 0, FLOOR + 0.8, -0.1, BRASS, METAL);
      m.cut(
        [
          [-0.46, 0],
          [0.46, 0],
          [0.18, 0.2],
          [-0.18, 0.2],
        ],
        0.28,
        '#c23a2a',
        { y: FLOOR + 0.85, z: -0.1 },
      );
      m.cyl(0.2, 0.03, 0, FLOOR + 0.55, 0.06, '#fbf4e2', { rx: 1.571 }).ring(
        0.205,
        0.022,
        0,
        FLOOR + 0.55,
        0.08,
        BRASS,
        { ...METAL, rx: 0 },
      );
      ringOf(12, 0.16, (x, y, a, i) =>
        m.box(0.012, i % 3 ? 0.02 : 0.045, 0.006, x, FLOOR + 0.545 + y - 0.012, 0.078, '#1a1a1e', {
          rz: a - 1.571,
        }),
      );
      m.tube(
        [
          [0, FLOOR + 0.55, 0.085],
          [0.06, FLOOR + 0.66, 0.085],
        ],
        0.009,
        '#1a1a1e',
      ).tube(
        [
          [0, FLOOR + 0.55, 0.09],
          [-0.12, FLOOR + 0.6, 0.09],
        ],
        0.007,
        '#1a1a1e',
      );
      m.many(3, (i) =>
        m
          .box(0.2, 0.22, 0.02, (i - 1) * 0.28, FLOOR + 0.09, 0.05, '#0d2b2a')
          .box(0.09, 0.22, 0.012, (i - 1) * 0.28 + 0.14, FLOOR + 0.09, 0.1, '#e8b23a', { ry: 1.1 }),
      );
      m.bot(-0.28, FLOOR + 0.09, 0.17, 0.19)
        .dog(0, FLOOR + 0.09, 0.16, 0.24)
        .ball(0.05, 0.28, FLOOR + 0.16, 0.14, '#c23a2a');
    },
    weather: { kind: 'star', ink: ['#f0c050', '#fff4d0', '#d2a044'], n: 80, size: 0.024, fall: 0.3 },
  },
  // a watch taken apart along its own axis
  exploded: {
    back: ['#e9ebee', 0.75],
    draw(m) {
      m.land('#dfe2e6', () => 0, { rough: 0.3 });
      m.at(
        0,
        0.02,
        0,
        () => {
          const part = (z, f) => m.at(0, 0, z, f);
          part(0.56, () => m.ring(0.36, 0.035, 0, 0, 0, '#d9dde2', { ...METAL, rx: 0 }));
          part(0.36, () => {
            m.tube(
              [
                [0, 0, 0],
                [0.12, 0.2, 0],
              ],
              0.012,
              BRASS,
              METAL,
            )
              .tube(
                [
                  [0, 0, 0],
                  [-0.22, 0.12, 0],
                ],
                0.009,
                BRASS,
                METAL,
              )
              .ball(0.025, 0, 0, 0, BRASS, METAL);
          });
          part(0.2, () => {
            m.cyl(0.33, 0.015, 0, 0, 0, '#2a3f9a', { rx: 1.571, rough: 0.3 });
            ringOf(12, 0.27, (x, y, a) =>
              m.box(0.02, 0.05, 0.01, x, y - 0.025, 0.012, '#f4f6f8', { rz: a - 1.571 }),
            );
          });
          part(0.0, () =>
            m
              .cut(cog(18, 0.2), 0.025, BRASS, { ...METAL, x: -0.1, y: 0.06 })
              .cut(cog(12, 0.13), 0.025, '#d9dde2', { ...METAL, x: 0.17, y: -0.07 })
              .cut(cog(10, 0.08), 0.025, '#b8542a', { ...METAL, x: 0.1, y: 0.16 }),
          );
          part(-0.22, () =>
            m.cut(cog(24, 0.3), 0.02, '#c9ced4', METAL).tube(
              Array.from({ length: 22 }, (_, i) => [
                Math.cos(i * 0.75) * 0.2 * (1 - i / 24),
                Math.sin(i * 0.75) * 0.2 * (1 - i / 24),
                0.04,
              ]),
              0.006,
              '#3a5ac0',
              METAL,
            ),
          );
          part(-0.46, () => m.cyl(0.36, 0.05, 0, 0, 0, '#cfd4da', { ...METAL, rx: 1.571 }));
        },
        { ry: 0.85, rx: -0.15 },
      );
    },
    weather: { kind: 'ring', ink: ['#d2a044', '#d9dde2', '#3a5ac0'], n: 110, size: 0.018, fall: 0.4 },
  },
  // a record and its arm
  groove: {
    back: ['#120b08', 0.5],
    draw(m) {
      m.land('#4a2a18', () => 0, { rough: 0.35 });
      m.box(1.14, 0.12, 0.92, 0, FLOOR, 0, '#7a4a28', { rough: 0.3 }).cyl(
        0.42,
        0.02,
        -0.1,
        FLOOR + 0.13,
        0.02,
        '#c9ced4',
        METAL,
      );
      m.many(9, (i) =>
        m.cyl(0.4 - i * 0.03, 0.006 + i * 0.0012, -0.1, FLOOR + 0.15, 0.02, i % 2 ? '#0c0c10' : '#1d1d24', {
          rough: 0.12,
          sides: 44,
        }),
      );
      m.cyl(0.13, 0.02, -0.1, FLOOR + 0.152, 0.02, '#d8362c').cyl(
        0.012,
        0.05,
        -0.1,
        FLOOR + 0.16,
        0.02,
        '#d9dde2',
        METAL,
      );
      m.cyl(0.06, 0.12, 0.44, FLOOR + 0.12, -0.3, '#d9dde2', METAL)
        .tube(
          [
            [0.44, FLOOR + 0.26, -0.3],
            [0.44, FLOOR + 0.27, 0.05],
            [0.24, FLOOR + 0.2, 0.24],
          ],
          0.014,
          '#d9dde2',
          METAL,
        )
        .box(0.06, 0.03, 0.1, 0.22, FLOOR + 0.17, 0.26, '#22252c', { ry: 0.8 })
        .cyl(0.045, 0.05, 0.44, FLOOR + 0.12, 0.3, BRASS, METAL);
      const note = (x, y, z, c) =>
        m
          .ball([0.05, 0.036, 0.03], x, y, z, c, { rz: 0.4 })
          .tube(
            [
              [x + 0.044, y, z],
              [x + 0.044, y + 0.2, z],
            ],
            0.008,
            c,
          )
          .tube(
            [
              [x + 0.044, y + 0.2, z],
              [x + 0.12, y + 0.14, z],
              [x + 0.11, y + 0.07, z],
            ],
            0.011,
            c,
          );
      note(-0.34, 0.12, 0.05, '#ffb45a');
      note(0.02, 0.3, -0.06, '#ff7a4a');
      note(0.3, 0.2, 0.02, '#ffd27a');
    },
    weather: { ink: ['#ffd7a0', '#ffb45a', '#ffffff'], n: 120, size: 0.012, fall: 0.06, shine: 0.4 },
  },
  // breakfast, one second in
  instant: {
    back: ['#06121a', 0.7],
    draw(m) {
      m.land('#1c5a72', () => 0, { rough: 0.4 });
      m.at(
        -0.24,
        -0.14,
        0.05,
        () =>
          m
            .lathe(
              [
                [0.001, 0],
                [0.1, 0],
                [0.14, 0.12],
                [0.145, 0.24],
                [0.13, 0.24],
                [0.12, 0.1],
                [0.001, 0.03],
              ],
              0,
              0,
              0,
              '#f4f6f6',
              { rough: 0.15 },
            )
            .ring(0.06, 0.018, 0.17, 0.13, 0, '#f4f6f6', { rx: 0, rough: 0.15 }),
        { rz: -0.9 },
      );
      m.tube(
        [
          [-0.08, 0.02, 0.05],
          [0.12, 0.16, 0.08],
          [0.3, 0.12, 0.02],
          [0.46, 0.24, -0.04],
        ],
        (t) => 0.075 * (1 - t) + 0.015 + 0.02 * Math.sin(t * 16),
        '#f7f3ea',
        { rough: 0.12, steps: 30, sides: 10 },
      );
      m.many(16, () =>
        m.ball(m.any(0.012, 0.034), m.any(0, 0.6), m.any(-0.05, 0.45), m.any(-0.25, 0.3), '#f7f3ea', {
          rough: 0.1,
        }),
      );
      m.box(0.26, 0.045, 0.24, 0.24, -0.26, 0.24, '#d89a4a', { rz: 0.5, ry: 0.4 }).box(
        0.09,
        0.03,
        0.09,
        0.27,
        -0.12,
        0.26,
        '#ffe27a',
        { rz: 0.7 },
      );
      m.ball([0.17, 0.03, 0.16], -0.4, FLOOR + 0.08, 0.4, '#fbfbf6', { rough: 0.2 }).ball(
        0.065,
        -0.4,
        FLOOR + 0.12,
        0.4,
        '#ffb01f',
        { rough: 0.1 },
      );
      m.many(5, (i) =>
        m.ball(0.035, -0.55 + i * 0.13, 0.35 + 0.1 * Math.sin(i * 2), -0.2, '#3a4fc0', { rough: 0.3 }),
      );
      m.tube(
        [
          [0.5, -0.1, 0.3],
          [0.42, 0.1, 0.34],
        ],
        0.012,
        '#d9dde2',
        METAL,
      ).ball([0.04, 0.06, 0.014], 0.4, 0.15, 0.345, '#d9dde2', METAL);
    },
    weather: { ink: ['#f7f3ea', '#ffe27a', '#d89a4a'], n: 140, size: 0.013, fall: 0.8 },
  },
  // jewels between mirrors
  kaleido: {
    back: ['#050206', 0.8],
    draw(m) {
      m.land('#160a1c', () => 0, { rough: 0.1, metal: 0.6 });
      const C = ['#e8204a', '#20b8e8', '#ffc21f', '#7a2ae0', '#1fc07a', '#ff7a2a'];
      m.at(0, 0.08, 0, () => {
        for (const [k, [r, n, s]] of [
          [0.62, 12, 0.07],
          [0.45, 6, 0.1],
          [0.42, 12, 0.045],
          [0.24, 6, 0.08],
        ].entries())
          ringOf(n, r, (x, y, a, i) => m.gem(x, y, 0.02 * k, s, C[(k * 2 + (i % 2)) % 6], a));
        m.gem(0, 0, 0.1, 0.12, '#ffffff', 0);
        ringOf(12, 0.54, (x, y) => m.ball(0.022, x, y, 0, '#f0c050', METAL));
        m.ring(0.7, 0.02, 0, 0, -0.03, BRASS, { ...METAL, rx: 0 });
      });
    },
    weather: {
      kind: 'square',
      ink: ['#e8204a', '#20b8e8', '#ffc21f'],
      n: 120,
      size: 0.02,
      fall: 0.35,
      shine: 0.45,
    },
  },
  // a grand piano by candlelight
  piano: {
    back: ['#140805', 0.6],
    draw(m) {
      m.land('#5a2e18', () => 0, { rough: 0.25 });
      const body = [
        [-0.42, 0.24],
        [0.42, 0.24],
        [0.42, -0.02],
        [0.36, -0.3],
        [0.16, -0.44],
        [-0.1, -0.56],
        [-0.34, -0.5],
        [-0.42, -0.3],
      ];
      m.at(0, FLOOR + 0.42, 0.04, () =>
        m.plate(body, 0.13, '#120d10', { rough: 0.06 }).plate(
          body.map(([x, y]) => [x * 0.9, y * 0.9]),
          0.132,
          '#c98a3a',
          { rough: 0.3 },
        ),
      );
      m.at(
        -0.42,
        FLOOR + 0.56,
        0.02,
        () => m.at(0.42, 0, 0, () => m.plate(body, 0.018, '#120d10', { rough: 0.06 })),
        { rz: 0.62 },
      );
      m.box(0.86, 0.05, 0.14, 0, FLOOR + 0.42, 0.34, '#120d10', { rough: 0.06 }).many(15, (i) =>
        m
          .box(0.048, 0.02, 0.12, -0.36 + i * 0.0515, FLOOR + 0.47, 0.35, '#fbf6ea', { rough: 0.15 })
          .box(
            i % 7 === 2 || i % 7 === 6 ? 0.001 : 0.024,
            0.02,
            0.07,
            -0.334 + i * 0.0515,
            FLOOR + 0.487,
            0.32,
            '#0c0a0c',
          ),
      );
      for (const [x, z] of [
        [-0.36, 0.28],
        [0.36, 0.28],
        [-0.05, -0.4],
      ])
        m.cyl([0.025, 0.035], 0.42, x, FLOOR, z, '#120d10', { rough: 0.1 });
      m.box(0.34, 0.2, 0.012, 0.02, FLOOR + 0.58, 0.2, '#f4e6c4', { rx: -0.25, glow: 0.5 });
      for (const x of [-0.32, 0.36])
        m.cyl(0.016, 0.12, x, FLOOR + 0.56, 0.25, '#f7ecd2').ball(
          [0.014, 0.036, 0.014],
          x,
          FLOOR + 0.71,
          0.25,
          '#ffb545',
          { glow: 4, snow: 0 },
        );
    },
    weather: { kind: 'spark', ink: ['#ffb45a', '#ffd89a', '#ff8a3a'], n: 90, size: 0.015, fall: 0.06 },
  },
  // a pinball table on its legs
  pinball: {
    back: ['#120d0a', 0.5],
    draw(m) {
      m.land('#2f2430', () => 0, { rough: 0.3 });
      for (const [x, z] of [
        [-0.28, 0.42],
        [0.28, 0.42],
        [-0.28, -0.32],
        [0.28, -0.32],
      ])
        m.cyl(0.02, 0.34, x, FLOOR, z, '#d9dde2', METAL);
      m.at(
        0,
        FLOOR + 0.36,
        0.04,
        () => {
          m.box(0.7, 0.12, 0.98, 0, 0, 0, '#d8442a', { rough: 0.25 }).box(
            0.6,
            0.02,
            0.88,
            0,
            0.11,
            0,
            '#f6d9a0',
            { rough: 0.2 },
          );
          for (const [x, z, c] of [
            [-0.12, -0.2, '#f2b01e'],
            [0.14, -0.26, '#2aa6c0'],
            [0.02, -0.04, '#e8402c'],
          ])
            m.cyl(0.065, 0.06, x, 0.12, z, '#fff6e0').cyl(0.08, 0.02, x, 0.18, z, c, { glow: 1.6 });
          for (const s of [-1, 1])
            m.box(0.15, 0.03, 0.035, s * 0.1, 0.13, 0.34, '#ffffff', { ry: s * 0.45 }).box(
              0.018,
              0.05,
              0.3,
              s * 0.25,
              0.12,
              0.16,
              '#2a7a6a',
              { ry: s * 0.2 },
            );
          m.ball(0.028, 0.02, 0.155, 0.12, '#eef2f6', { metal: 1, rough: 0.05 });
          m.many(6, (i) =>
            m.ball(0.014, -0.18 + i * 0.07, 0.13, -0.4 + 0.02 * (i % 2), '#ffd27a', { glow: 3 }),
          );
        },
        { rx: 0.13 },
      );
      m.box(0.66, 0.46, 0.12, 0, FLOOR + 0.6, -0.42, '#d8442a')
        .box(0.58, 0.38, 0.02, 0, FLOOR + 0.64, -0.355, '#fff0c8', { glow: 0.9, snow: 0 })
        .word(P + G, 0.26, 0, FLOOR + 0.7, -0.33, '#d8442a', { r: 0.15 });
    },
    weather: {
      kind: 'coin',
      ink: ['#f0f2f6', '#d9dde2', '#ffd27a'],
      n: 80,
      size: 0.018,
      fall: 0.7,
      shine: 0.2,
    },
  },
  // a marble run
  marble: {
    draw(m) {
      m.land('#0f3f3a', () => 0);
      const way = Array.from({ length: 60 }, (_, i) => {
        const t = i / 59;
        const a = t * 15;
        const r = 0.5 - 0.12 * Math.sin(t * 9);
        return [Math.cos(a) * r, FLOOR + 1.02 * (1 - t) + 0.06, Math.sin(a) * r];
      });
      for (const s of [-1, 1])
        m.tube(
          way.map(([x, y, z]) => {
            const l = Math.hypot(x, z);
            return [x + (x / l) * 0.03 * s, y, z + (z / l) * 0.03 * s];
          }),
          0.009,
          '#e6c27a',
          { ...METAL, steps: 160, sides: 5 },
        );
      m.many(9, (i) => {
        const [x, y, z] = way[3 + i * 6];
        m.ball(0.036, x, y + 0.03, z, ['#e8402c', '#2a7fe0', '#ffc21f', '#f4f6f8'][i % 4], {
          rough: 0.05,
        }).cyl(0.008, y - FLOOR, x * 1.08, FLOOR, z * 1.08, '#8a6a3a');
      });
      m.cyl(0.05, 0.96, 0, FLOOR, 0, '#7a4a2a').ball(0.09, 0, FLOOR + 1.0, 0, '#e6c27a', METAL);
    },
    weather: { kind: 'bubble', ink: ['#ffffff', '#9fe0ff', '#ffd27a'], n: 70, size: 0.028, fall: 0.6 },
  },
  // a green screen and its beam
  scope: {
    back: ['#05070b', 0.6],
    draw(m) {
      m.land('#1c2430', () => 0);
      m.box(1.06, 0.66, 0.5, 0, FLOOR + 0.05, -0.12, '#5b6772', { rough: 0.4 }).box(
        1,
        0.6,
        0.02,
        0,
        FLOOR + 0.08,
        0.13,
        '#2a323c',
      );
      m.box(0.58, 0.46, 0.02, -0.17, FLOOR + 0.15, 0.14, '#06202e', { rough: 0.05, snow: 0 });
      m.many(5, (i) =>
        m.box(0.004, 0.44, 0.004, -0.37 + i * 0.1, FLOOR + 0.16, 0.155, '#0f5a72', { glow: 0.5 }),
      ).many(4, (i) =>
        m.box(0.56, 0.004, 0.004, -0.17, FLOOR + 0.23 + i * 0.1, 0.155, '#0f5a72', { glow: 0.5 }),
      );
      m.tube(
        Array.from({ length: 34 }, (_, i) => [
          -0.43 + i * 0.0158,
          FLOOR + 0.38 + 0.15 * Math.sin(i * 0.55) * Math.sin(i * 0.095),
          0.165,
        ]),
        0.009,
        '#7fe8ff',
        { glow: 3.6, snow: 0, steps: 90, sides: 5 },
      );
      m.many(6, (i) =>
        m
          .cyl(
            0.045,
            0.05,
            0.25 + (i % 2) * 0.14,
            FLOOR + 0.55 - Math.floor(i / 2) * 0.17,
            0.14,
            i === 1 ? '#e8402c' : '#cfd4da',
            { rx: 1.571, rough: 0.35 },
          )
          .box(
            0.008,
            0.035,
            0.006,
            0.25 + (i % 2) * 0.14,
            FLOOR + 0.55 - Math.floor(i / 2) * 0.17,
            0.2,
            '#111',
          ),
      );
      m.tube(
        [
          [-0.3, FLOOR + 0.72, -0.1],
          [-0.28, FLOOR + 0.84, -0.1],
          [0.28, FLOOR + 0.84, -0.1],
          [0.3, FLOOR + 0.72, -0.1],
        ],
        0.02,
        '#22282f',
      );
      for (const s of [-1, 1]) m.box(0.1, 0.05, 0.4, s * 0.38, FLOOR, -0.12, '#22282f');
    },
    weather: { kind: 'spark', ink: ['#5fd8ff', '#9ff0ff', '#3a9fe0'], n: 130, size: 0.014, fall: 0.12 },
  },
  // an old computer whose windows got loose
  outbreak: {
    back: ['#140d26', 0.55],
    draw(m) {
      m.land('#8a5a34', () => 0, { rough: 0.35 });
      m.box(0.74, 0.18, 0.5, 0, FLOOR, -0.14, '#e2d8c0')
        .box(0.7, 0.56, 0.44, 0, FLOOR + 0.2, -0.16, '#e8dfc8')
        .box(0.56, 0.42, 0.02, 0, FLOOR + 0.28, 0.065, '#2a2a34');
      m.box(0.5, 0.36, 0.02, 0, FLOOR + 0.31, 0.075, '#12807a', { glow: 0.7, rough: 0.05, snow: 0 })
        .box(0.2, 0.03, 0.02, 0.18, FLOOR + 0.07, 0.115, '#22222a')
        .box(0.62, 0.035, 0.2, -0.02, FLOOR, 0.36, '#d9cfb6', { rx: 0.06 });
      m.many(9, (i) => {
        const t = i / 8;
        m.at(
          -0.12 + t * 0.52,
          FLOOR + 0.42 + 0.42 * t - 0.36 * t * t,
          0.1 + t * 0.3,
          () =>
            m
              .box(0.24, 0.17, 0.008, 0, 0, 0, '#d4d2cc', { snow: 0 })
              .box(0.225, 0.03, 0.004, 0, 0.133, 0.005, '#2a3fc0', { glow: 0.6, snow: 0 })
              .box(0.022, 0.02, 0.004, 0.097, 0.138, 0.008, '#e8e6e0')
              .box(0.21, 0.1, 0.004, 0, 0.02, 0.005, ['#ffffff', '#ffd23a', '#ff6a8a', '#5ae0c0'][i % 4], {
                glow: 0.4,
                snow: 0,
              }),
          { rz: 0.1 * Math.sin(i) },
        );
      });
    },
    weather: {
      kind: 'square',
      ink: ['#ff6a8a', '#ffd23a', '#5ae0c0'],
      n: 130,
      size: 0.02,
      fall: 0.3,
      shine: 0.4,
    },
  },
  // an old painting of a new desk
  varnish: {
    draw(m) {
      m.land('#3a2416', () => 0);
      m.at(
        0,
        FLOOR + 0.02,
        -0.08,
        () => {
          m.box(1, 0.8, 0.03, 0, 0.04, -0.02, '#3b2a1a', { rough: 0.2 }).frame(
            1.12,
            0.92,
            0.12,
            0.1,
            0,
            0,
            0.01,
            '#d9a43a',
            { metal: 1, rough: 0.35 },
          );
          for (const x of [-0.5, 0.5])
            for (const y of [0.06, 0.86])
              m.ball(0.08, x, y, 0.06, '#e6b850', METAL).ring(0.07, 0.02, x, y, 0.09, '#e6b850', {
                ...METAL,
                rx: 0,
              });
          m.box(0.86, 0.16, 0.05, 0, 0.12, 0.02, '#6b4526', { rough: 0.2 })
            .box(0.3, 0.2, 0.03, -0.2, 0.3, 0.05, '#1f2f3a', { glow: 0.2, rx: -0.12 })
            .box(0.24, 0.02, 0.01, -0.2, 0.4, 0.07, '#8fd0c0', { glow: 1 });
          m.ball(0.075, 0.12, 0.34, 0.07, '#a8322a', { rough: 0.2 })
            .ball([0.07, 0.09, 0.06], 0.27, 0.35, 0.06, '#c9a53a', { rough: 0.25 })
            .ball(0.06, 0.2, 0.3, 0.11, '#5a2a4a', { rough: 0.2 })
            .skin(
              6,
              8,
              (u, v) => [0.24 + u * 0.2, 0.44 + v * 0.36 - u * 0.05, 0.03 + 0.02 * Math.sin(u * 14)],
              '#7a1f1c',
            );
        },
        { rx: -0.12 },
      );
    },
    weather: { ink: ['#ffe0a0', '#d9a43a', '#c9b48a'], n: 140, size: 0.011, fall: 0.05, shine: 0.3 },
  },
  // the scanner's belt, or a jelly learning to walk: letters with muscles
  walkers: {
    back: ['#d9e0e0', 0.6],
    draw(m) {
      m.land('#e7e2d4', () => 0);
      const J = { rough: 0.05, glow: 0.15, snow: 0 };
      m.at(-0.34, 0, 0, () => m.word(LETTERS[2], 0.6, 0, FLOOR + 0.01, 0, '#ff5a4a', { r: 0.2, ...J }), {
        rz: 0.14,
      });
      m.at(0.1, 0, 0.08, () => m.word(P, 0.56, 0, FLOOR - 0.02, 0, '#ff7a5a', { r: 0.2, ...J }), {
        rz: -0.24,
      });
      m.at(0.5, FLOOR + 0.09, 0.24, () => m.word(LETTERS[5], 0.4, 0, 0, 0, '#ff4a5a', { r: 0.2, ...J }), {
        rz: 1.35,
      });
      m.many(4, (i) =>
        m
          .box(0.34, 0.02, 0.05, -0.54 + i * 0.36, FLOOR, 0.5, '#22252c')
          .cyl(0.02, 0.04, -0.54 + i * 0.36, FLOOR, 0.5, '#ffd23a'),
      );
    },
    weather: { kind: 'bubble', ink: ['#ff8a7a', '#ffd0c8', '#ffffff'], n: 90, size: 0.03, fall: 0.5 },
  },
};
