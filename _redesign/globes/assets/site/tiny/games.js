/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds with somebody in them: the ones you play, and the ones that wear a costume.
import { P } from './initials.js';
import { fbm } from '../kit/shape.js';
import { FLOOR } from './parts.js';

const METAL = { metal: 1, rough: 0.28 };
const BRASS = '#d2a044';
const INK = '#17161a';
const turn = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * 6.283, i));

export const games = {
  // corridors, lamps and a door
  daemons: {
    back: ['#1a0806', 0.7],
    draw(m) {
      m.land('#4a3a30', () => 0, { rough: 0.6 });
      const wall = (x, z, w, d, h = 0.4) => {
        m.box(w, h, d, x, FLOOR, z, '#6b5a4a').box(w * 1.01, 0.03, d * 1.01, x, FLOOR + 0.24, z, '#8a3a24', {
          snow: 0,
        });
      };
      const P = ['11110', '10010', '11110', '10000', '10000'];
      P.forEach((row, j) =>
        [...row].forEach((c, i) => {
          if (c === '1') wall(-0.36 + i * 0.18, -0.46 + j * 0.18, 0.18, 0.18, 0.3);
        }),
      );
      m.box(0.16, 0.26, 0.03, 0.42, FLOOR, 0.3, '#2f6fd0', { glow: 0.5 }).box(
        0.24,
        0.32,
        0.04,
        0.42,
        FLOOR,
        0.28,
        '#8b8f98',
      );
      for (const [x, z] of [
        [0.2, -0.36],
        [0.5, 0],
        [-0.55, 0.3],
      ])
        m.cyl(0.02, 0.16, x, FLOOR, z, '#3a3d46').ball([0.034, 0.05, 0.034], x, FLOOR + 0.2, z, '#5aff4a', {
          glow: 3.4,
          snow: 0,
        });
      m.bot(0.12, FLOOR, 0.44, 0.34, { ry: 0.3, colour: '#4f8a3a' }).dog(-0.2, FLOOR, 0.5, 0.34, { ry: 0.4 });
    },
    weather: {
      kind: 'spark',
      ink: ['#5aff4a', '#ff8a2a', '#ffd23a'],
      n: 80,
      size: 0.013,
      fall: 0.2,
      rise: true,
    },
  },
  // one rally: two white bars grown into a court
  everygame: {
    back: ['#060812', 0.7],
    draw(m) {
      m.land('#14305a', () => 0, { rough: 0.2 });
      m.box(1.2, 0.012, 0.7, 0, FLOOR + 0.01, 0, '#1f5fc0').frame(
        1.16,
        0.66,
        0.012,
        0.012,
        0,
        FLOOR + 0.03,
        0,
        '#ffffff',
        { rx: 0 },
      );
      m.box(0.055, 0.4, 0.055, -0.52, FLOOR + 0.12, 0, '#ffffff', { glow: 1.2, snow: 0 }).box(
        0.055,
        0.4,
        0.055,
        0.52,
        FLOOR + 0.2,
        0,
        '#ffffff',
        { glow: 1.2, snow: 0 },
      );
      m.many(11, (i) => {
        const t = i / 10;
        m.box(
          0.05 * (0.3 + t * 0.7),
          0.05 * (0.3 + t * 0.7),
          0.05 * (0.3 + t * 0.7),
          -0.4 + t * 0.62,
          -0.1 + 0.42 * Math.sin(t * 2.6),
          0,
          ['#ff3a6a', '#ffb42a', '#ffe84a', '#4affa0', '#3ad0ff', '#8a5aff'][i % 6],
          { glow: 1.2, snow: 0 },
        );
      });
      m.ball(0.075, 0.3, 0.12, 0, '#ffffff', { metal: 1, rough: 0.06, snow: 0 }).many(9, (i) =>
        m.box(0.012, 0.045, 0.012, 0, FLOOR + 0.06 + i * 0.1, 0, '#9ab4ff', { glow: 1, snow: 0 }),
      );
      m.bot(-0.6, FLOOR, 0.36, 0.3, { ry: 0.7 }).dog(0.6, FLOOR, 0.32, 0.34, { ry: -0.8 });
    },
    weather: {
      kind: 'square',
      ink: ['#ff3a6a', '#ffe84a', '#3ad0ff'],
      n: 140,
      size: 0.014,
      fall: 0.3,
      shine: 0.7,
    },
  },
  // hills with dots on, an island, a cave mouth
  overworld: {
    back: ['#8fd0ea', 0.7],
    draw(m) {
      m.land('#5cae4c', () => 0);
      // hills in steps, a mill, a signpost at a fork, crates and a lantern
      const steps = (x, z, w, n, c) => {
        for (let k = 0; k < n; k++)
          m.box(w * (1 - k * 0.22), 0.1, 0.26, x, FLOOR + k * 0.1, z, k === n - 1 ? c[1] : c[0]);
      };
      steps(-0.4, -0.36, 0.56, 3, ['#4a7f8c', '#79b7a8']);
      steps(0.3, -0.42, 0.66, 4, ['#58708f', '#8fb4c4']);
      m.at(-0.42, FLOOR + 0.3, -0.34, () => {
        m.lathe(
          [
            [0.1, 0],
            [0.07, 0.26],
            [0, 0.26],
          ],
          0,
          0,
          0,
          '#f3e3c4',
        ).lathe(
          [
            [0.1, 0],
            [0, 0.12],
          ],
          0,
          0.25,
          0,
          '#c8512f',
        );
        for (let k = 0; k < 4; k++) {
          const [c, q] = [Math.cos(k * 1.571 + 0.5), Math.sin(k * 1.571 + 0.5)];
          const sail = [
            [0.02, -0.004],
            [0.25, -0.03],
            [0.25, 0.04],
            [0.02, 0.004],
          ];
          m.cut(
            sail.map(([x, y]) => [x * c - y * q, x * q + y * c]),
            0.012,
            '#fff6e2',
            { y: 0.25, z: 0.1, snow: 0 },
          );
        }
      });
      m.box(0.5, 0.012, 0.09, 0.06, FLOOR, 0.3, '#e3c68a').box(0.09, 0.012, 0.5, 0.2, FLOOR, 0.16, '#e3c68a');
      m.cyl(0.016, 0.3, 0.3, FLOOR, 0.32, '#7a4c2a')
        .box(0.17, 0.06, 0.02, 0.35, FLOOR + 0.22, 0.32, '#c98a4a')
        .box(0.15, 0.06, 0.02, 0.26, FLOOR + 0.13, 0.32, '#c98a4a');
      m.box(0.14, 0.14, 0.14, 0.56, FLOOR, 0.16, '#b87436').box(
        0.12,
        0.12,
        0.12,
        0.55,
        FLOOR + 0.14,
        0.15,
        '#d29448',
      );
      m.cyl(0.012, 0.26, -0.5, FLOOR, 0.24, '#3b3a4a').box(
        0.07,
        0.08,
        0.07,
        -0.5,
        FLOOR + 0.26,
        0.24,
        '#ffcf6a',
        { glow: 2.2, snow: 0 },
      );
      m.dog(-0.14, FLOOR, 0.36, 0.46, { ry: 0.8 })
        .puff(-0.5, 0.48, -0.1, 0.1, '#ffffff')
        .puff(0.3, 0.52, -0.2, 0.12, '#ffffff');
    },
    weather: { kind: 'square', ink: ['#ffffff', '#ffe9a8', '#ffffff'], n: 110, size: 0.016, fall: 0.2 },
  },
  // planks, a wheel and a drop
  platformer: {
    back: ['#f7c8a0', 0.65],
    draw(m) {
      m.land('#5a3a6a', () => 0);
      const ledge = (x, y, w, c = '#e8562a') =>
        m.box(w, 0.07, 0.24, x, y, 0, '#f7e0c0').box(w, 0.1, 0.22, x, y - 0.1, 0, c);
      ledge(-0.46, -0.08, 0.42);
      ledge(0.1, 0.12, 0.3, '#2a7a8a');
      ledge(0.5, 0.34, 0.3, '#7a3a9a');
      ledge(0.36, -0.2, 0.4, '#f2b01e');
      m.bot(-0.5, -0.01, 0.02, 0.32, { ry: 0.6 }).dog(-0.08, 0.36, 0, 0.32, { ry: 1.2 });
      m.cut(
        turn(16, (a, i) => [Math.cos(a) * (i % 2 ? 0.085 : 0.12), Math.sin(a) * (i % 2 ? 0.085 : 0.12)]),
        0.03,
        '#c9ced4',
        { ...METAL, x: 0.36, y: 0.02, z: 0.05 },
      );
      m.cyl(0.008, 0.26, 0.56, 0.41, 0, '#555')
        .cut(
          [
            [0, 0],
            [0.14, 0.045],
            [0, 0.09],
          ],
          0.008,
          '#ff3a5a',
          { x: 0.56, y: 0.57 },
        )
        .many(3, (i) => m.ball(0.026, 0.04 + i * 0.07, 0.27, 0, '#ffd23a', { glow: 0.8 }));
    },
    weather: { kind: 'star', ink: ['#ffd23a', '#ffffff', '#ff8a5a'], n: 80, size: 0.022, fall: 0.25 },
  },
  // two rivals in strict black and white
  rivals: {
    back: ['#f7f7f7', 0.9],
    draw(m) {
      m.land('#f4f4f4', () => 0);
      const cat = (x, c, eye, s) =>
        m.at(
          x,
          FLOOR,
          0.06,
          () => {
            m.cone(0.16, 0.46, 0, 0, 0, c, { rough: 0.5 }).ball([0.13, 0.12, 0.12], 0, 0.5, 0, c);
            for (const u of [-1, 1])
              m.cone(0.045, 0.1, u * 0.075, 0.58, 0, c, { rz: -u * 0.25 }).ball(
                [0.022, 0.034, 0.014],
                u * 0.045,
                0.52,
                0.11,
                eye,
              );
            m.cone(0.2, 0.08, 0, 0.64, 0, c, { rz: 0.1 }).cyl(0.1, 0.1, 0, 0.66, 0, c);
            m.tube(
              [
                [0.1, 0.06, -0.1],
                [0.24, 0.14, -0.16],
                [0.2, 0.34, -0.16],
              ],
              0.022,
              c,
            );
          },
          { ry: s * 0.5 },
        );
      cat(-0.34, '#101010', '#ffffff', 1);
      cat(0.34, '#ffffff', '#101010', -1);
      m.ball(0.11, 0, FLOOR + 0.11, 0.38, '#101010', { rough: 0.2 })
        .tube(
          [
            [0, FLOOR + 0.22, 0.38],
            [0.05, FLOOR + 0.31, 0.38],
            [0.12, FLOOR + 0.3, 0.38],
          ],
          0.008,
          '#101010',
        )
        .cut(
          turn(12, (a, i) => [Math.cos(a) * (i % 2 ? 0.02 : 0.05), Math.sin(a) * (i % 2 ? 0.02 : 0.05)]),
          0.01,
          '#101010',
          { x: 0.13, y: FLOOR + 0.3, z: 0.38 },
        );
      m.many(9, (i) =>
        m.box(0.014, 1.1, 0.02, -0.64 + i * 0.16, FLOOR, -0.56, i % 2 ? '#101010' : '#c9c9c9'),
      );
    },
    weather: { kind: 'scrap', ink: ['#101010', '#ffffff', '#101010'], n: 110, size: 0.022, fall: 0.3 },
  },
  // two climbers on one rope
  tether: {
    back: ['#9fd0e8', 0.6],
    draw(m) {
      m.land('#e8eef4', () => 0);
      m.cut(
        [
          [-0.7, 0],
          [-0.5, 0.36],
          [-0.36, 0.3],
          [-0.12, 0.8],
          [0.02, 0.98],
          [0.16, 0.74],
          [0.3, 0.52],
          [0.42, 0.56],
          [0.72, 0],
        ],
        0.36,
        '#6b7a94',
        { y: FLOOR, z: -0.24 },
      ).cut(
        [
          [-0.13, 0.8],
          [0.02, 0.985],
          [0.17, 0.74],
          [0.09, 0.77],
          [0.02, 0.72],
          [-0.05, 0.79],
        ],
        0.38,
        '#ffffff',
        { y: FLOOR, z: -0.24 },
      );
      for (const [x, y, w] of [
        [-0.34, -0.17, 0.3],
        [0.2, 0.0, 0.26],
        [-0.12, 0.2, 0.2],
      ])
        m.box(w, 0.04, 0.2, x, y, 0.02, '#8a98b0').box(w, 0.012, 0.2, x, y + 0.04, 0.02, '#ffffff');
      m.bot(-0.36, -0.12, 0.05, 0.28, { ry: 0.6 }).dog(0.2, 0.05, 0.06, 0.32, { ry: -0.6 });
      m.tube(
        [
          [-0.28, 0.02, 0.1],
          [-0.1, -0.12, 0.18],
          [0.08, -0.06, 0.16],
          [0.18, 0.14, 0.1],
        ],
        0.011,
        '#ff5a2a',
      );
      m.pine(-0.6, 0.4, 0.3).pine(0.56, 0.4, 0.34).pine(0.3, 0.56, 0.2);
    },
    weather: { n: 260, size: 0.015, fall: 0.26, cover: 0.9 },
  },
  // towers of data at night
  mainframe: {
    back: ['#04061a', 0.85],
    draw(m) {
      m.land('#0a1230', () => 0, { rough: 0.1 });
      const C = ['#3affd0', '#ff4ad0', '#5a8aff', '#ffe04a'];
      m.many(5, (i) =>
        m.many(5, (j) => {
          const [x, z] = [(i - 2) * 0.27, (j - 2) * 0.26];
          if (Math.hypot(x, z) > 0.72) return;
          const h = 0.18 + 0.7 * m.rand() * (j < 3 ? 1 : 0.35);
          m.box(0.15, h, 0.15, x, FLOOR, z, '#101a40', { rough: 0.05 });
          const c = C[(i + j * 2) % 4];
          for (const u of [-1, 1])
            for (const v of [-1, 1])
              m.box(0.008, h, 0.008, x + u * 0.076, FLOOR, z + v * 0.076, c, { glow: 2, snow: 0 });
          m.box(0.156, 0.008, 0.156, x, FLOOR + h, z, c, { glow: 2, snow: 0 }).many(
            Math.floor(h / 0.07),
            (k) =>
              m.box(m.any(0.03, 0.1), 0.018, 0.156, x, FLOOR + 0.03 + k * 0.07, z, m.pick(C), {
                glow: 1,
                snow: 0,
              }),
          );
        }),
      );
      m.many(7, (i) =>
        m.box(0.006, 0.006, 1.3, -0.67 + i * 0.27 - 0.135, FLOOR + 0.004, 0, '#3affd0', { glow: 1, snow: 0 }),
      );
    },
    weather: {
      kind: 'square',
      ink: ['#3affd0', '#ff4ad0', '#ffe04a'],
      n: 130,
      size: 0.013,
      fall: 0.5,
      shine: 1,
      rise: true,
    },
  },
  // wire letters in red light
  redline: {
    back: ['#1a0000', 0.95],
    draw(m) {
      const R = { glow: 2.2, snow: 0, rough: 1, sides: 4 };
      m.land('#1a0000', () => 0);
      m.many(9, (i) =>
        m.tube(
          [
            [-0.8 + Math.abs(i - 4) * 0.02, FLOOR + 0.01, -0.6 + i * 0.15],
            [0, FLOOR + 0.01, -0.6 + i * 0.15],
            [0.8 - Math.abs(i - 4) * 0.02, FLOOR + 0.01, -0.6 + i * 0.15],
          ],
          0.004,
          '#c00008',
          R,
        ),
      ).many(9, (i) =>
        m.tube(
          [
            [(i - 4) * 0.18, FLOOR + 0.01, -0.62],
            [(i - 4) * 0.18, FLOOR + 0.01, 0],
            [(i - 4) * 0.18, FLOOR + 0.01, 0.62],
          ],
          0.004,
          '#c00008',
          R,
        ),
      );
      for (const [z, c, g] of [
        [-0.24, '#5a0004', 1],
        [-0.12, '#900008', 1.4],
        [0, '#ff1a1a', 2.6],
      ])
        m.word(P, 0.7, -0.02, FLOOR + 0.14, z, c, { r: 0.035, glow: g, snow: 0 });
      m.box(0.44, 0.16, 0.22, 0.42, FLOOR + 0.02, 0.44, '#14080a', { rough: 0.2, ry: -0.5 })
        .box(0.13, 0.08, 0.03, 0.31, FLOOR + 0.06, 0.55, '#ff1a1a', { ry: -0.5, glow: 1.6 })
        .box(0.13, 0.08, 0.03, 0.47, FLOOR + 0.06, 0.52, '#ff1a1a', { ry: -0.5, glow: 1.6 });
    },
    weather: {
      kind: 'square',
      ink: ['#ff1a1a', '#c00008', '#ff5a4a'],
      n: 120,
      size: 0.011,
      fall: 0.1,
      shine: 1.2,
    },
  },
  // a meadow of mouse pointers
  pointers: {
    draw(m) {
      m.land('#8fbf5a', (x, z) => 0.05 * Math.sin(x * 4) * Math.cos(z * 3));
      const arrow = [
        [0, 0],
        [0, -0.17],
        [0.04, -0.135],
        [0.068, -0.2],
        [0.098, -0.187],
        [0.07, -0.125],
        [0.122, -0.12],
      ];
      const one = (x, y, z, s, a, w = 0) =>
        m.at(
          x,
          y,
          z,
          () =>
            m.cut(arrow, 0.02, '#ffffff', { snow: 0 }).cut(
              arrow.map(([p, q]) => [(p - 0.045) * 1.22 + 0.045, (q + 0.11) * 1.16 - 0.11]),
              0.012,
              INK,
              { snow: 0 },
            ),
          { s, rz: a, ry: w },
        );
      m.many(7, (i) =>
        one(
          -0.55 + i * 0.17,
          0.2 + 0.18 * Math.sin(i * 1.3),
          -0.1 + 0.1 * (i % 3),
          1.1,
          -0.7 + 0.2 * Math.sin(i),
          0.4,
        ),
      );
      m.many(5, (i) => {
        const [x, z] = [-0.5 + i * 0.24, 0.24 + 0.14 * (i % 2)];
        one(x, m.up(x, z) + 0.2, z, 0.95, 0.1 * i, -0.3 + i * 0.2);
      });
      m.many(16, () => {
        const [x, z] = [m.any(-0.7, 0.7), m.any(-0.4, 0.6)];
        m.tube(
          [
            [x, m.up(x, z), z],
            [x + 0.01, m.up(x, z) + 0.08, z],
            [x + 0.03, m.up(x, z) + 0.13, z],
          ],
          0.007,
          '#4f8a2f',
          { sides: 4 },
        );
      });
      m.tree(0.42, -0.36, 0.62, '#5a9a3a').tree(-0.5, -0.4, 0.4, '#6faa44');
    },
    weather: { kind: 'petal', ink: ['#ffffff', '#f7e07a', '#ffffff'], n: 110, size: 0.016, fall: 0.12 },
  },
  // a rubber-hose band on a round stage
  foxtrot: {
    draw(m) {
      m.land('#5a4636', () => 0);
      m.cyl([0.66, 0.7], 0.08, 0, FLOOR, 0.02, '#b8894a', { sides: 40 }).cut(
        [
          [-0.66, 0],
          [-0.66, 0.6],
          [-0.3, 0.86],
          [0.3, 0.86],
          [0.66, 0.6],
          [0.66, 0],
        ],
        0.04,
        '#7a9aa0',
        { y: FLOOR + 0.06, z: -0.4 },
      );
      m.ball([0.17, 0.17, 0.03], 0.02, 0.24, -0.36, '#fff0c8').many(5, (i) =>
        m.cut(
          [
            [0, 0],
            [0.12, 0.05],
            [0.24, 0],
            [0.24, -0.1],
            [0, -0.1],
          ],
          0.03,
          '#4a6a5a',
          { x: -0.62 + i * 0.25, y: FLOOR + 0.18, z: -0.36 },
        ),
      );
      const hose = (pts, c, r = 0.02) => m.tube(pts, r, c, { rough: 0.3 });
      m.at(-0.22, FLOOR + 0.08, 0.1, () => {
        hose(
          [
            [-0.05, 0.3, 0],
            [-0.16, 0.16, 0.02],
            [-0.07, 0, 0.02],
          ],
          INK,
        );
        hose(
          [
            [0.05, 0.3, 0],
            [0.12, 0.2, 0.05],
            [0.2, 0.1, 0.05],
          ],
          INK,
        );
        m.word(P, 0.44, 0, 0.28, 0, '#d8562a', { r: 0.2, rough: 0.3 });
        for (const x of [-0.05, 0.06])
          m.ball([0.045, 0.075, 0.03], x, 0.64, 0.05, '#fff8e8').ball(
            [0.022, 0.042, 0.014],
            x + 0.01,
            0.63,
            0.078,
            INK,
          );
        hose(
          [
            [-0.1, 0.4, 0],
            [-0.26, 0.5, 0.04],
            [-0.3, 0.64, 0.06],
          ],
          INK,
        ).ball(0.045, -0.3, 0.67, 0.06, '#fff8e8');
        hose(
          [
            [0.1, 0.4, 0],
            [0.28, 0.36, 0.04],
            [0.3, 0.5, 0.08],
          ],
          INK,
        ).ball(0.045, 0.3, 0.53, 0.08, '#fff8e8');
        m.ball([0.075, 0.04, 0.09], -0.07, 0.01, 0.05, '#7a3a20').ball(
          [0.075, 0.04, 0.09],
          0.22,
          0.1,
          0.08,
          '#7a3a20',
        );
      });
      m.at(0.3, FLOOR + 0.08, 0.2, () => {
        m.ball([0.13, 0.09, 0.085], 0, 0.2, 0, '#e8dcc0')
          .ball([0.1, 0.09, 0.09], -0.15, 0.34, 0.02, '#e8dcc0')
          .ball(0.026, -0.25, 0.35, 0.04, INK)
          .ball([0.024, 0.04, 0.014], -0.14, 0.38, 0.1, INK);
        hose(
          [
            [-0.1, 0.42, 0],
            [-0.02, 0.5, 0.02],
            [0, 0.36, 0.03],
          ],
          '#7a3a20',
          0.03,
        );
        for (const x of [-0.09, 0.09])
          hose(
            [
              [x, 0.16, 0.03],
              [x + 0.03, 0.08, 0.04],
              [x, 0, 0.04],
            ],
            INK,
            0.016,
          );
        hose(
          [
            [0.12, 0.22, 0],
            [0.24, 0.3, 0],
            [0.2, 0.42, 0],
          ],
          INK,
          0.014,
        );
      });
    },
    weather: { ink: ['#f7ecd2', '#e8dcc0', '#d8562a'], n: 120, size: 0.013, fall: 0.18 },
  },
  // a stone wheel of days with teeth
  longcount: {
    draw(m) {
      m.land('#4f7a3a', (x, z) => 0.03 * Math.sin(x * 7 + z * 4));
      const S = { rough: 0.95 };
      const cog = (n, r) =>
        Array.from({ length: n * 4 }, (_, i) => {
          const a = (i / (n * 4)) * 6.283;
          const q = i % 4 < 2 ? r : r * 0.88;
          return [Math.cos(a) * q, Math.sin(a) * q];
        });
      m.at(
        -0.1,
        0.12,
        -0.05,
        () => {
          m.cut(cog(20, 0.54), 0.1, '#cbb48a', S)
            .cyl(0.4, 0.13, 0, 0, -0.065, '#b89a6a', { ...S, rx: 1.571, sides: 40 })
            .cyl(0.2, 0.16, 0, 0, -0.08, '#d9c49a', { ...S, rx: 1.571 });
          turn(20, (a, i) =>
            m.box(
              0.05,
              0.06,
              0.03,
              Math.cos(a) * 0.45,
              Math.sin(a) * 0.45 - 0.03,
              0.05,
              i === 5 ? '#e8562a' : '#a5855a',
              { ...S, rz: a },
            ),
          );
          turn(13, (a) => m.ball(0.026, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.07, '#2a8a8a'));
          m.ball(0.05, 0, 0.09, 0.09, '#8a3a24')
            .box(0.18, 0.03, 0.03, 0, -0.03, 0.09, '#8a3a24')
            .box(0.18, 0.03, 0.03, 0, -0.09, 0.09, '#8a3a24');
        },
        { ry: 0.2 },
      );
      m.at(
        0.55,
        -0.12,
        0.04,
        () =>
          m
            .cut(cog(9, 0.25), 0.1, '#a88a5a', S)
            .cyl(0.12, 0.13, 0, 0, -0.065, '#d9c49a', { ...S, rx: 1.571 }),
        { ry: 0.2 },
      );
      m.crown([0.16, 0.12, 0.16], -0.6, FLOOR + 0.12, 0.3, '#3f7a30').crown(
        [0.13, 0.1, 0.13],
        0.5,
        FLOOR + 0.08,
        0.42,
        '#4f8a3a',
      );
    },
    weather: { kind: 'petal', ink: ['#7fae4a', '#ffd23a', '#2a8a8a'], n: 100, size: 0.018, fall: 0.14 },
  },
  // a horse that runs when the bars slide
  kinegram: {
    back: ['#f4f2ea', 0.85],
    draw(m) {
      m.land('#eceadf', () => 0);
      m.at(0, 0.0, -0.1, () => {
        m.ball([0.25, 0.12, 0.09], 0, 0.1, 0, INK)
          .tube(
            [
              [0.18, 0.14, 0],
              [0.32, 0.3, 0],
              [0.38, 0.38, 0],
            ],
            (t) => 0.085 - t * 0.03,
            INK,
          )
          .ball([0.11, 0.05, 0.045], 0.45, 0.36, 0, INK, { rz: -0.5 });
        for (const [x, a, b] of [
          [0.16, 0.18, 0.34],
          [0.12, 0.02, -0.1],
          [-0.16, -0.14, -0.36],
          [-0.2, -0.32, -0.22],
        ])
          m.tube(
            [
              [x, 0.04, 0],
              [x + a * 0.5, -0.12, 0],
              [x + b * 0.7, -0.27, 0],
            ],
            0.026,
            INK,
          );
        m.tube(
          [
            [-0.22, 0.14, 0],
            [-0.4, 0.2, 0],
            [-0.54, 0.08, 0],
          ],
          (t) => 0.036 - t * 0.02,
          INK,
        ).many(6, (i) =>
          m.tube(
            [
              [0.2 + i * 0.03, 0.22 + i * 0.03, 0],
              [0.12 + i * 0.03, 0.27 + i * 0.03, 0],
            ],
            0.014,
            INK,
          ),
        );
      });
      m.many(17, (i) =>
        m.box(0.03, 0.98, 0.012, -0.64 + i * 0.08, FLOOR + 0.03, 0.24, INK, { snow: 0 }),
      ).frame(1.36, 1.0, 0.03, 0.03, 0, FLOOR + 0.02, 0.24, BRASS, METAL);
    },
    weather: { kind: 'square', ink: [INK, '#c9c5b8', INK], n: 90, size: 0.014, fall: 0.25 },
  },
  // small creatures in show cases
  exhibit: {
    draw(m) {
      m.land('#e2dccf', () => 0, { rough: 0.25 });
      const plinth = (x, z, h) => m.box(0.26, h, 0.26, x, FLOOR, z, '#f7f3ea', { rough: 0.4 });
      const box = (x, z, h) => {
        for (const u of [-1, 1])
          for (const v of [-1, 1])
            m.box(0.008, 0.36, 0.008, x + u * 0.125, FLOOR + h, z + v * 0.125, '#cfe4ea', { rough: 0.1 });
        m.box(0.26, 0.01, 0.26, x, FLOOR + h + 0.36, z, '#cfe4ea', { rough: 0.05 });
      };
      plinth(-0.44, -0.1, 0.3);
      plinth(0.02, -0.26, 0.44);
      plinth(0.47, -0.1, 0.24);
      m.ball([0.075, 0.09, 0.075], -0.44, FLOOR + 0.39, -0.1, '#e8562a')
        .ball(0.022, -0.47, FLOOR + 0.43, -0.03, '#fff')
        .ball(0.022, -0.41, FLOOR + 0.43, -0.03, '#fff')
        .ball(0.01, -0.465, FLOOR + 0.43, -0.008, INK)
        .ball(0.01, -0.405, FLOOR + 0.43, -0.008, INK);
      m.many(5, (i) =>
        m
          .tube(
            [
              [0.02, FLOOR + 0.5, -0.26],
              [0.02 + (i - 2) * 0.05, FLOOR + 0.6, -0.26],
              [0.02 + (i - 2) * 0.07, FLOOR + 0.7, -0.24],
            ],
            0.014,
            '#2a8a6a',
          )
          .ball(0.03, 0.02 + (i - 2) * 0.07, FLOOR + 0.71, -0.24, '#ffd23a'),
      ).ball([0.06, 0.05, 0.06], 0.02, FLOOR + 0.48, -0.26, '#2a8a6a');
      m.tube(
        [
          [0.4, FLOOR + 0.27, -0.1],
          [0.46, FLOOR + 0.42, -0.1],
          [0.52, FLOOR + 0.3, -0.1],
          [0.56, FLOOR + 0.42, -0.1],
        ],
        (t) => 0.036 - t * 0.012,
        '#7a4ac0',
      )
        .ball(0.036, 0.565, FLOOR + 0.44, -0.1, '#7a4ac0')
        .ball(0.012, 0.565, FLOOR + 0.45, -0.065, '#fff');
      for (const [x, z, h] of [
        [-0.44, -0.1, 0.3],
        [0.02, -0.26, 0.44],
        [0.47, -0.1, 0.24],
      ])
        box(x, z, h);
      m.bot(-0.2, FLOOR, 0.42, 0.34, { ry: 0.3 }).dog(0.18, FLOOR, 0.44, 0.38, { ry: -0.4 });
    },
    weather: { ink: ['#ffffff', '#ffd23a', '#ffffff'], n: 130, size: 0.012, fall: 0.08 },
  },
  // laced armour and a horned mask
  kabuto: {
    back: ['#12100f', 0.55],
    draw(m) {
      m.land('#3a1f16', () => 0, { rough: 0.3 });
      const L = '#1c1a1f';
      m.box(0.5, 0.1, 0.34, 0, FLOOR, 0, '#5a2f1c', { rough: 0.3 }).cyl(
        0.03,
        0.5,
        0,
        FLOOR + 0.1,
        0,
        '#3a2012',
      );
      m.many(5, (i) =>
        m
          .lathe(
            [
              [0.29 + i * 0.024, 0],
              [0.28 + i * 0.02, 0.055],
            ],
            0,
            -0.06 - i * 0.06,
            0,
            i % 2 ? '#c42a24' : L,
            { rough: 0.25 },
          )
          .ring(0.292 + i * 0.024, 0.006, 0, -0.06 - i * 0.06, 0, BRASS, METAL),
      );
      m.lathe(
        [
          [0.24, 0],
          [0.245, 0.1],
          [0.2, 0.22],
          [0.1, 0.3],
          [0, 0.32],
        ],
        0,
        0.16,
        0,
        L,
        { rough: 0.15 },
      );
      turn(14, (a) =>
        m.tube(
          [
            [Math.cos(a) * 0.245, 0.2, Math.sin(a) * 0.245],
            [Math.cos(a) * 0.205, 0.38, Math.sin(a) * 0.205],
            [Math.cos(a) * 0.05, 0.475, Math.sin(a) * 0.05],
          ],
          0.006,
          BRASS,
          METAL,
        ),
      );
      m.ball([0.17, 0.16, 0.12], 0, 0.09, 0.13, '#a5261e', { rough: 0.2 })
        .ball([0.05, 0.022, 0.03], -0.07, 0.14, 0.235, INK)
        .ball([0.05, 0.022, 0.03], 0.07, 0.14, 0.235, INK)
        .ball([0.035, 0.06, 0.05], 0, 0.09, 0.25, '#a5261e', { rough: 0.2 })
        .ball([0.08, 0.02, 0.03], 0, 0.0, 0.225, INK);
      for (const s of [-1, 1])
        m.tube(
          [
            [s * 0.06, 0.24, 0.22],
            [s * 0.22, 0.36, 0.22],
            [s * 0.3, 0.62, 0.18],
          ],
          (t) => 0.026 * (1 - t * 0.7),
          BRASS,
          METAL,
        )
          .tube(
            [
              [s * 0.1, 0.17, 0.24],
              [s * 0.05, 0.15, 0.255],
            ],
            0.012,
            INK,
          )
          .box(0.17, 0.2, 0.03, s * 0.42, -0.28, 0.04, '#c42a24', { rz: s * 0.25, rough: 0.25 });
      m.ball([0.06, 0.06, 0.014], 0, 0.3, 0.23, '#f0c050', METAL);
    },
    weather: { kind: 'petal', ink: ['#c42a24', '#e8a83a', '#f7ecd2'], n: 100, size: 0.02, fall: 0.14 },
  },
  // flags across a white mountain and a horse on the wind
  windhorse: {
    back: ['#2a6ab0', 0.6],
    draw(m) {
      m.land(
        (x, y) => (y > FLOOR + 0.24 ? '#ffffff' : y > FLOOR + 0.1 ? '#8a94a8' : '#8a9a5a'),
        (x, z) =>
          0.66 * Math.max(0, 0.75 - Math.hypot(x * 1.2 + 0.1, z * 1.4 + 0.42)) +
          0.05 * fbm(x * 5, 1, z * 5, 3),
      );
      const F = ['#2a6fd0', '#ffffff', '#e0302a', '#2f9a4a', '#ffc81f'];
      for (const [a, b, dip] of [
        [[-0.7, 0.24, 0.3], [0.1, 0.58, -0.1], 0.1],
        [[0.1, 0.58, -0.1], [0.72, 0.1, 0.24], 0.1],
      ]) {
        m.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - dip, (a[2] + b[2]) / 2], b], 0.004, '#d9d2c2', {
          sides: 4,
        });
        m.many(10, (i) => {
          const t = (i + 0.5) / 10;
          const q = 4 * t * (1 - t);
          m.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - dip * q, a[2] + (b[2] - a[2]) * t, () =>
            m.skin(4, 4, (u, v) => [(u - 0.5) * 0.08, -v * 0.11, 0.02 * Math.sin(v * 4 + i)], F[i % 5], {
              rough: 0.9,
            }),
          );
        });
      }
      m.at(
        -0.12,
        0.2,
        0.3,
        () => {
          m.ball([0.13, 0.065, 0.055], 0, 0, 0, '#fdf6e8')
            .tube(
              [
                [0.1, 0.03, 0],
                [0.17, 0.13, 0],
                [0.2, 0.17, 0],
              ],
              0.036,
              '#fdf6e8',
            )
            .ball([0.06, 0.03, 0.028], 0.24, 0.16, 0, '#fdf6e8');
          for (const [x, d] of [
            [0.09, 0.12],
            [0.06, 0.05],
            [-0.09, -0.12],
            [-0.07, -0.05],
          ])
            m.tube(
              [
                [x, -0.02, 0],
                [x + d, -0.1, 0],
                [x + d * 1.4, -0.15, 0],
              ],
              0.015,
              '#fdf6e8',
            );
          m.many(4, (i) =>
            m.tube(
              [
                [0.12 - i * 0.02, 0.12, 0],
                [0.02, 0.18 + i * 0.02, 0],
                [-0.08, 0.14 + i * 0.03, 0],
              ],
              0.012,
              F[i],
            ),
          ).tube(
            [
              [-0.12, 0.02, 0],
              [-0.26, 0.08, 0],
              [-0.34, 0, 0],
            ],
            0.02,
            '#e0302a',
          );
        },
        { ry: -0.2 },
      );
    },
    weather: { kind: 'scrap', ink: ['#ffffff', '#ffc81f', '#e0302a'], n: 120, size: 0.018, fall: 0.18 },
  },
  // an ink valley with one colour woken
  fude: {
    back: ['#f3ead6', 0.8],
    draw(m) {
      m.land('#efe4cc', (x, z) => 0.03 * Math.sin(x * 5) * Math.cos(z * 4));
      const peak = (x, z, w, h, c) => {
        m.cut(
          [
            [-w, 0],
            [-w * 0.45, h * 0.5],
            [-w * 0.12, h * 0.94],
            [w * 0.06, h],
            [w * 0.36, h * 0.56],
            [w, 0],
          ],
          0.03,
          c,
          { x, y: FLOOR, z, rough: 1 },
        );
        m.tube(
          [
            [x - w, FLOOR, z + 0.04],
            [x - w * 0.45, FLOOR + h * 0.5, z + 0.04],
            [x, FLOOR + h, z + 0.04],
            [x + w * 0.36, FLOOR + h * 0.56, z + 0.04],
            [x + w, FLOOR, z + 0.04],
          ],
          (t) => 0.006 + 0.02 * Math.sin(t * 3.1),
          INK,
          { rough: 1, sides: 5, snow: 0 },
        );
      };
      peak(-0.3, -0.5, 0.34, 0.76, '#b8b3a6');
      peak(0.34, -0.42, 0.3, 0.54, '#d2ccbc');
      m.tube(
        [
          [0.36, FLOOR, 0.1],
          [0.3, FLOOR + 0.24, 0.1],
          [0.44, FLOOR + 0.42, 0.08],
          [0.32, FLOOR + 0.6, 0.06],
        ],
        (t) => 0.045 * (1 - t * 0.7),
        INK,
        { rough: 1 },
      );
      m.many(26, () => {
        const a = m.any(0, 6.28);
        const r = m.any(0, 0.2);
        m.ball(
          m.any(0.022, 0.045),
          0.32 + Math.cos(a) * r * 1.3,
          FLOOR + 0.66 + Math.sin(a) * r * 0.7,
          0.08 + m.any(-0.1, 0.1),
          m.pick(['#ff7a9a', '#ffb0c0', '#ff9a8a']),
          { rough: 0.9 },
        );
      });
      m.tube(
        [
          [-0.66, 0.44, 0.1],
          [-0.4, 0.56, 0.12],
          [-0.2, 0.44, 0.12],
          [-0.34, 0.34, 0.12],
          [-0.42, 0.44, 0.12],
          [-0.1, 0.56, 0.1],
        ],
        (t) => 0.008 + 0.02 * Math.sin(t * 3.1),
        INK,
        { rough: 1, snow: 0, steps: 60 },
      );
      m.dog(-0.24, FLOOR + 0.02, 0.34, 0.5, { ry: 0.9 });
    },
    weather: { kind: 'petal', ink: ['#ff9ab0', '#ffd0d8', '#ff7a9a'], n: 150, size: 0.02, fall: 0.14 },
  },
  // the walk up, small people with lamps
  mountain: {
    back: ['#f09a6a', 0.55],
    draw(m) {
      const high = (x, z) => 0.92 * Math.max(0, 0.72 - Math.hypot(x, z)) + 0.06 * fbm(x * 6, 1, z * 6, 3);
      m.land(
        (x, y) => {
          const h = (y - FLOOR) / 0.7;
          return h > 0.68 ? '#fff4e4' : h > 0.4 ? '#c98a7a' : h > 0.18 ? '#8a5a6a' : '#5a6a4a';
        },
        high,
        { fine: 50 },
      );
      m.many(30, (i) => {
        const t = i / 29;
        const a = t * 13 + 0.6;
        const r = 0.66 * (1 - t) + 0.03;
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        const y = m.up(x, z);
        m.box(0.016, 0.045, 0.014, x, y, z, m.pick(['#e8402c', '#f2b01e', '#2a7a8a', '#7a3a7a', '#f7f0e0']))
          .ball(0.012, x, y + 0.055, z, '#3a2018')
          .ball(0.012, x + 0.018, y + 0.03, z, '#ffd27a', { glow: 3.4, snow: 0 });
      });
      m.ball([0.12, 0.12, 0.02], 0.36, 0.44, -0.42, '#fff0c8', { glow: 1, snow: 0 })
        .puff(-0.46, 0.16, 0.2, 0.1, '#fff4ea', { n: 5 })
        .puff(0.44, 0.02, 0.3, 0.09, '#fff4ea', { n: 5 });
    },
    weather: {
      kind: 'petal',
      ink: ['#ffd27a', '#ffb0a0', '#ffffff'],
      n: 110,
      size: 0.016,
      fall: 0.1,
      shine: 0.5,
    },
  },
  // a sealed bottle with a whole ocean in it
  onelitre: {
    back: ['#dfeeee', 0.6],
    draw(m) {
      m.land('#c9a878', () => 0, { rough: 0.35 });
      m.lathe(
        [
          [0.001, 0],
          [0.34, 0],
          [0.36, 0.04],
          [0.36, 0.3],
          [0.001, 0.3],
        ],
        0,
        FLOOR + 0.03,
        0,
        (x, y) => (y > -0.2 ? '#4ac0c8' : '#1f7a94'),
        { rough: 0.04, glow: 0.25, snow: 0 },
      );
      m.many(12, (i) =>
        m.tube(
          [
            [0.37, 0],
            [0.38, 0.05],
            [0.38, 0.52],
            [0.3, 0.66],
            [0.13, 0.74],
            [0.12, 0.88],
          ].map(([r, y]) => [Math.cos(i * 0.5236) * r, FLOOR + 0.02 + y, Math.sin(i * 0.5236) * r]),
          0.004,
          '#f4fcfc',
          { rough: 0.02, snow: 0, sides: 4 },
        ),
      )
        .ring(0.13, 0.016, 0, FLOOR + 0.9, 0, '#eafafa', { rough: 0.02 })
        .cyl([0.115, 0.1], 0.13, 0, FLOOR + 0.86, 0, '#c98a4a', { rough: 0.9 })
        .ring(0.375, 0.008, 0, FLOOR + 0.03, 0, '#f4fcfc');
      m.stone([0.12, 0.1, 0.1], 0.08, FLOOR + 0.34, 0, '#7a6a5a')
        .crown([0.09, 0.07, 0.08], 0.08, FLOOR + 0.48, 0, '#4f8a3a')
        .tube(
          [
            [0.08, FLOOR + 0.36, 0],
            [0.09, FLOOR + 0.48, 0],
          ].concat([[0.09, FLOOR + 0.5, 0]]),
          0.01,
          '#5a3a20',
        );
      m.at(-0.16, FLOOR + 0.35, 0.1, () =>
        m
          .cut(
            [
              [-0.07, 0],
              [0.07, 0],
              [0.05, -0.035],
              [-0.05, -0.035],
            ],
            0.04,
            '#e8402c',
          )
          .cut(
            [
              [0, 0.01],
              [0.06, 0.02],
              [0, 0.15],
            ],
            0.006,
            '#ffffff',
          ),
      );
      m.many(5, (i) =>
        m.ball(
          [0.03, 0.014, 0.01],
          -0.2 + i * 0.09,
          FLOOR + 0.14 + 0.05 * Math.sin(i * 2),
          0.355 - Math.abs(i - 2) * 0.04,
          '#ff9a2a',
          { snow: 0 },
        ),
      );
    },
    weather: { ink: ['#ffffff', '#e0f8f8', '#ffffff'], n: 120, size: 0.012, fall: 0.08 },
  },
};
