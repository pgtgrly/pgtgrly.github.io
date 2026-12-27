/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds made of one stuff: clay, wool, liquid, powder, light.
import words from '../words.js';
import { G, P } from './initials.js';
import { fbm } from '../kit/shape.js';
import { FLOOR } from './parts.js';

const METAL = { metal: 1, rough: 0.28 };
const WET = { rough: 0.06, snow: 0 };
const turn = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * 6.283, i));

export const stuff = {
  // thumb-printed clay, one stop at a time
  clay: {
    draw(m) {
      m.land('#7fae5a', (x, z) => 0.05 * fbm(x * 5, 1, z * 5, 2));
      m.cut(
        [
          [-0.8, 0],
          [-0.8, 0.5],
          [-0.4, 0.62],
          [0, 0.5],
          [0.45, 0.66],
          [0.8, 0.48],
          [0.8, 0],
        ],
        0.05,
        '#7ac0d8',
        { y: FLOOR, z: -0.5 },
      ).ball([0.11, 0.11, 0.03], 0.42, 0.34, -0.44, '#ffd23a');
      m.puff(-0.36, 0.3, -0.4, 0.13, '#f7f2ea', { n: 5 });
      const lump = (g, c, x, y, z) => m.crown(g, x, y, z, c, { fine: 3, deep: 0.35 });
      lump([0.2, 0.2, 0.18], '#e8562a', -0.26, FLOOR + 0.22, 0.04);
      lump([0.17, 0.14, 0.15], '#e8562a', -0.26, FLOOR + 0.5, 0.06);
      m.ball([0.13, 0.08, 0.05], -0.26, FLOOR + 0.5, 0.18, '#20242e')
        .ball(0.026, -0.31, FLOOR + 0.51, 0.225, '#fff')
        .ball(0.026, -0.21, FLOOR + 0.51, 0.225, '#fff')
        .tube(
          [
            [-0.26, FLOOR + 0.6, 0.06],
            [-0.24, FLOOR + 0.72, 0.06],
          ],
          0.014,
          '#e8562a',
        )
        .ball(0.035, -0.24, FLOOR + 0.74, 0.06, '#ffd23a');
      lump([0.2, 0.13, 0.12], '#f2ead8', 0.26, FLOOR + 0.18, 0.16);
      lump([0.12, 0.11, 0.11], '#f2ead8', 0.08, FLOOR + 0.32, 0.22);
      m.ball(0.02, 0.05, FLOOR + 0.34, 0.33, '#1a1a1e')
        .ball(0.02, 0.11, FLOOR + 0.34, 0.33, '#1a1a1e')
        .ball(0.028, 0.08, FLOOR + 0.3, 0.34, '#3a2a2a')
        .ball([0.035, 0.08, 0.03], -0.03, FLOOR + 0.36, 0.2, '#3aa6a8')
        .ball([0.035, 0.08, 0.03], 0.18, FLOOR + 0.36, 0.2, '#3aa6a8');
      for (const [x, z] of [
        [0.14, 0.22],
        [0.38, 0.22],
        [0.14, 0.08],
        [0.38, 0.08],
      ])
        m.ball([0.04, 0.07, 0.04], x, FLOOR + 0.06, z, '#f2ead8');
      m.many(7, (i) => {
        const [x, z] = [-0.6 + i * 0.2, 0.5 - 0.06 * (i % 2)];
        m.tube(
          [
            [x, FLOOR, z],
            [x, FLOOR + 0.1, z],
          ],
          0.01,
          '#4f8a3a',
        );
        turn(5, (a) =>
          m.ball(
            0.02,
            x + Math.cos(a) * 0.03,
            FLOOR + 0.12 + Math.sin(a) * 0.03,
            z,
            ['#ff6a9a', '#ffd23a', '#ffffff'][i % 3],
          ),
        );
      });
    },
    weather: { ink: ['#ffffff', '#f2ead8', '#ffe0c0'], n: 130, size: 0.022, fall: 0.24 },
  },
  // a cold glass of cola
  cola: {
    back: ['#e8f4f6', 0.7],
    draw(m) {
      m.land('#dfeef2', () => 0, WET);
      m.lathe(
        [
          [0.001, 0],
          [0.24, 0],
          [0.26, 0.05],
          [0.3, 0.6],
          [0.001, 0.6],
        ],
        0,
        FLOOR + 0.02,
        0,
        (x, y) => (y > 0.1 ? '#b8541a' : y > -0.1 ? '#8a3410' : '#5a1c08'),
        { ...WET, glow: 0.2 },
      ).ring(0.315, 0.012, 0, FLOOR + 0.78, 0, '#ffffff', WET);
      m.many(14, (i) =>
        m.tube(
          [
            [0.27, 0],
            [0.275, 0.05],
            [0.3, 0.45],
            [0.318, 0.78],
          ].map(([r, y]) => [Math.cos(i * 0.449) * r, FLOOR + 0.01 + y, Math.sin(i * 0.449) * r]),
          0.004,
          '#eef9fc',
          { ...WET, sides: 4 },
        ),
      );
      for (const [x, y, z, r] of [
        [-0.1, 0.17, 0.12, 0.4],
        [0.12, 0.2, 0.06, 1.1],
        [0, 0.14, -0.12, 0.2],
      ])
        m.box(0.17, 0.17, 0.17, x, y - 0.05, z, '#eaf8ff', { ...WET, ry: r, rz: r * 0.5 });
      m.tube(
        [
          [-0.06, -0.3, 0],
          [0.12, 0.42, 0],
          [0.2, 0.66, 0],
          [0.34, 0.72, 0],
        ],
        0.022,
        '#e8402c',
        { rough: 0.3 },
      );
      m.many(46, (i) => {
        const a = i * 2.4;
        const y = m.any(-0.4, 0.1);
        const r = 0.27 + (y + 0.44) * 0.075;
        m.ball(m.any(0.008, 0.018), Math.cos(a) * r, y, Math.sin(a) * r, '#ffd9a0', { ...WET, glow: 0.5 });
      });
      m.ball([0.14, 0.14, 0.02], 0.3, 0.32, 0.1, '#ffe04a', { ry: 0.6 }).ball(
        [0.12, 0.12, 0.022],
        0.3,
        0.32,
        0.1,
        '#fff6a8',
        { ry: 0.6 },
      );
    },
    weather: {
      kind: 'bubble',
      ink: ['#ffffff', '#ffd9a0', '#ffffff'],
      n: 120,
      size: 0.022,
      fall: 0.4,
      rise: true,
    },
  },
  // a dish where a letter has grown in
  culture: {
    back: ['#08120f', 0.6],
    draw(m) {
      m.land('#20302c', () => 0, { rough: 0.3 });
      m.at(
        0,
        FLOOR + 0.12,
        0,
        () => {
          m.cyl(0.62, 0.07, 0, 0, 0, '#d9b25a', { rough: 0.12, glow: 0.12, sides: 48 })
            .ring(0.63, 0.016, 0, 0.1, 0, '#eaf6f4', WET)
            .ring(0.64, 0.014, 0, 0, 0, '#eaf6f4', WET);
          const P = [
            [0, 0.5],
            [0, 0.4],
            [0, 0.3],
            [0, 0.2],
            [0, 0.1],
            [0, 0],
            [0.1, 0.5],
            [0.2, 0.48],
            [0.28, 0.41],
            [0.28, 0.32],
            [0.2, 0.25],
            [0.1, 0.23],
          ];
          for (const [x, y] of P)
            for (let i = 0; i < 4; i++) {
              const r = m.any(0.018, 0.042);
              m.ball(
                [r, r * 0.4, r],
                x * 1.2 - 0.16 + m.any(-0.03, 0.03),
                0.075,
                0.28 - y * 1.15 + m.any(-0.03, 0.03),
                m.pick(['#ff5a6a', '#ff8a5a', '#ffd0a0']),
                { rough: 0.25 },
              );
            }
          m.many(26, () => {
            const [a, r] = [m.any(0, 6.28), m.any(0.42, 0.57)];
            const s = m.any(0.012, 0.04);
            m.ball(
              [s, s * 0.4, s],
              Math.cos(a) * r,
              0.075,
              Math.sin(a) * r,
              m.pick(['#5ae0b0', '#f7f0d0', '#8a7af0']),
              { rough: 0.2, glow: 0.2 },
            );
          });
        },
        { rx: 0.75 },
      );
    },
    weather: { kind: 'bubble', ink: ['#5ae0b0', '#ff8a7a', '#f7f0d0'], n: 90, size: 0.024, fall: 0.1 },
  },
  // black liquid that stands on end
  ferro: {
    back: ['#c9ced4', 0.75],
    draw(m) {
      m.land('#e2e6ea', () => 0, { rough: 0.2 });
      const o = { metal: 0.85, rough: 0.05, snow: 0 };
      m.ball([0.46, 0.12, 0.4], 0, FLOOR + 0.04, 0, '#0c0d12', o);
      m.many(5, (k) =>
        m.many(k ? k * 7 : 1, (i) => {
          const [a, r] = [(i / (k * 7 || 1)) * 6.283 + k, k * 0.095];
          const h = 0.42 * Math.exp(-r * r * 9) + 0.06;
          m.lathe(
            [
              [0.056, -0.04],
              [0.036, h * 0.3],
              [0.012, h * 0.8],
              [0, h],
            ],
            Math.cos(a) * r,
            FLOOR + 0.12 - r * 0.12,
            Math.sin(a) * r * 0.9,
            '#0c0d12',
            o,
          );
        }),
      );
      m.ball(0.05, -0.5, FLOOR + 0.04, 0.36, '#0c0d12', o)
        .ball(0.034, 0.56, FLOOR + 0.03, 0.24, '#0c0d12', o)
        .ball(0.024, 0.44, FLOOR + 0.02, 0.46, '#0c0d12', o);
    },
    weather: { ink: ['#17181d', '#3a3d46', '#17181d'], n: 130, size: 0.012, fall: 0.3 },
  },
  // a pan with an egg, and batter on its way
  kitchen: {
    draw(m) {
      m.land('#a8673a', () => 0, { rough: 0.35 });
      m.lathe(
        [
          [0.001, 0.02],
          [0.36, 0.02],
          [0.44, 0.13],
          [0.46, 0.13],
          [0.38, 0],
          [0.001, 0],
        ],
        -0.12,
        FLOOR + 0.02,
        0.02,
        '#24262c',
        { rough: 0.3 },
      ).tube(
        [
          [0.32, FLOOR + 0.13, 0.02],
          [0.8, FLOOR + 0.24, 0.02],
        ],
        0.035,
        '#3a2012',
      );
      m.ball([0.2, 0.025, 0.17], -0.2, FLOOR + 0.05, 0, '#fdfaf2', { rough: 0.2 })
        .ball([0.1, 0.02, 0.1], -0.06, FLOOR + 0.05, 0.1, '#fdfaf2', { rough: 0.2 })
        .ball([0.072, 0.05, 0.072], -0.18, FLOOR + 0.08, 0.01, '#ffab1a', { rough: 0.08 });
      m.many(3, (i) => m.cyl([0.17, 0.18], 0.035, 0.42, FLOOR + i * 0.038, -0.4, '#d9954a')).box(
        0.07,
        0.03,
        0.07,
        0.42,
        FLOOR + 0.12,
        -0.4,
        '#ffe27a',
        { ry: 0.4 },
      );
      m.at(
        -0.26,
        0.36,
        0,
        () =>
          m
            .lathe(
              [
                [0.001, 0],
                [0.1, 0.02],
                [0.13, 0.1],
                [0.12, 0.1],
                [0.09, 0.03],
                [0.001, 0.015],
              ],
              0,
              0,
              0,
              '#d9dde2',
              METAL,
            )
            .tube(
              [
                [-0.12, 0.09, 0],
                [-0.36, 0.2, 0],
              ],
              0.014,
              '#d9dde2',
              METAL,
            ),
        { rz: -0.7 },
      ).tube(
        [
          [-0.16, 0.36, 0.02],
          [-0.13, 0.2, 0.02],
          [-0.13, FLOOR + 0.06, 0.08],
        ],
        (t) => 0.026 - t * 0.012,
        '#fbeecb',
        WET,
      );
      for (const [x, z] of [
        [-0.6, -0.36],
        [-0.5, -0.46],
      ])
        m.ball([0.06, 0.075, 0.06], x, FLOOR + 0.06, z, '#e8c49a', { rough: 0.6 });
    },
    weather: { ink: ['#ffffff', '#fbf4e4', '#ffffff'], n: 200, size: 0.012, fall: 0.1 },
  },
  // threads through pegs
  loom: {
    draw(m) {
      m.land('#4a2f22', () => 0);
      m.frame(1.05, 1.0, 0.07, 0.08, 0, FLOOR + 0.03, 0, '#a86f3a', { rough: 0.4 });
      m.many(27, (i) => m.box(0.007, 0.86, 0.007, -0.43 + i * 0.033, FLOOR + 0.1, 0, '#efe2c4'));
      const rows = ['1111000', '1000100', '1000100', '1111000', '1000000', '1000000', '1000000'];
      m.many(24, (j) =>
        m.many(27, (i) => {
          const [a, b] = [Math.floor((i - 5) / 2.6), Math.floor((j - 1) / 3)];
          const on = rows[6 - b]?.[a] === '1' && j < 22;
          if ((i + j) % 2)
            m.box(
              0.031,
              0.026,
              0.014,
              -0.43 + i * 0.033,
              FLOOR + 0.11 + j * 0.03,
              0.004,
              on ? '#e8402c' : (j >> 1) % 2 ? '#1f5a7a' : '#2f7a94',
              { rough: 1 },
            );
        }),
      );
      m.at(0.18, FLOOR + 0.86, 0.06, () =>
        m
          .ball([0.13, 0.024, 0.035], 0, 0, 0, '#c98a4a', { rough: 0.3 })
          .ball([0.06, 0.028, 0.026], 0, 0, 0.012, '#f2b01e'),
      );
      m.many(3, (i) =>
        m
          .cyl(0.055, 0.1, -0.42 + i * 0.16, FLOOR, 0.46, ['#e8402c', '#f2b01e', '#2f7a94'][i], { rough: 1 })
          .cyl(0.065, 0.014, -0.42 + i * 0.16, FLOOR + 0.1, 0.46, '#c98a4a'),
      );
    },
    weather: { kind: 'scrap', ink: ['#e8402c', '#f2b01e', '#2f7a94'], n: 120, size: 0.016, fall: 0.16 },
  },
  // rice flour drawn on a step
  kolam: {
    draw(m) {
      m.land('#6a3220', () => 0, { rough: 0.7 });
      m.at(
        0,
        0.1,
        0,
        () => {
          const L = { rough: 1, sides: 5, steps: 70 };
          const y = FLOOR + 0.012;
          const loop = (n, r, k, turnBy) =>
            m.tube(
              Array.from({ length: 73 }, (_, i) => {
                const a = (i / 72) * 6.283;
                const q = r * (1 + k * Math.cos(a * n + turnBy));
                return [Math.cos(a) * q, y, Math.sin(a) * q];
              }),
              0.011,
              '#fbf6ea',
              { ...L, steps: 150 },
            );
          loop(8, 0.52, 0.2, 0);
          loop(8, 0.52, 0.2, 3.14);
          loop(4, 0.27, 0.42, 0);
          loop(4, 0.27, 0.42, 3.14);
          m.many(5, (i) =>
            m.many(5, (j) => m.ball([0.02, 0.012, 0.02], (i - 2) * 0.17, y, (j - 2) * 0.17, '#ffd9a0')),
          );
          m.many(8, (i) => {
            const a = i * 0.785 + 0.39;
            m.ball(
              [0.05, 0.018, 0.05],
              Math.cos(a) * 0.72,
              y,
              Math.sin(a) * 0.72,
              i % 2 ? '#ff8a1a' : '#e0306a',
            );
          });
          m.cyl(0.84, 0.05, 0, FLOOR - 0.045, 0, '#6a3220', { sides: 48, rough: 0.8 });
        },
        { rx: 0.62, s: 0.88 },
      );
      m.at(0.42, FLOOR + 0.02, 0.5, () =>
        m
          .lathe(
            [
              [0.001, 0],
              [0.09, 0],
              [0.12, 0.1],
              [0.07, 0.15],
              [0.085, 0.18],
              [0.07, 0.18],
            ],
            0,
            0,
            0,
            '#d2a044',
            METAL,
          )
          .ball([0.06, 0.03, 0.06], 0, 0.17, 0, '#fbf6ea'),
      );
    },
    weather: { ink: ['#ffffff', '#fbf6ea', '#ffd9a0'], n: 200, size: 0.012, fall: 0.16 },
  },
  // red on red: a thing seen only where the liquid runs
  pour: {
    back: ['#c01810', 0.8],
    draw(m) {
      m.land('#a8100c', () => 0, { rough: 0.3 });
      const R = { rough: 0.04, snow: 0 };
      m.word(
        P,
        0.78,
        0,
        FLOOR + 0.02,
        0,
        (x, y) => (y > -0.1 + 0.12 * Math.sin(x * 14) ? '#e01a10' : '#8a0c08'),
        { r: 0.14, ...R },
      );
      m.tube(
        [
          [-0.24, 0.72, 0.03],
          [-0.23, 0.5, 0.03],
          [-0.24, 0.32, 0.05],
        ],
        (t) => 0.035 + t * 0.03,
        '#ff2a18',
        R,
      );
      for (const [x, l] of [
        [-0.25, 0.3],
        [-0.12, 0.16],
        [0.04, 0.22],
        [0.16, 0.3],
        [0.22, 0.12],
      ])
        m.tube(
          [
            [x, 0.26, 0.09],
            [x, 0.26 - l, 0.1],
          ],
          0.014,
          '#ff2a18',
          R,
        ).ball([0.02, 0.03, 0.02], x, 0.25 - l, 0.1, '#ff2a18', R);
      m.ball([0.5, 0.012, 0.36], 0, FLOOR + 0.012, 0.08, '#d0140c', R);
    },
    weather: { kind: 'drop', ink: ['#ff3a24', '#d0140c', '#ff7a5a'], n: 100, size: 0.016, fall: 0.7 },
  },
  // coloured powder, thrown
  powder: {
    back: ['#1a0f24', 0.6],
    draw(m) {
      const C = ['#ff2a7a', '#ffb01a', '#1ab0ff', '#4ad84a', '#8a3af0'];
      m.land(
        (x, y, z) => C[Math.floor((fbm(x * 3 + 5, 1, z * 3, 2) + 0.8) * 3.1) % 5],
        (x, z) => 0.03 * fbm(x * 8, 2, z * 8, 2),
        { fine: 40 },
      );
      const heap = (x, z, c, h) => m.cone(0.2, h, x, FLOOR, z, c, { rough: 1 });
      heap(-0.5, -0.1, C[0], 0.22);
      heap(0.48, -0.2, C[2], 0.24);
      heap(-0.1, -0.5, C[1], 0.22);
      const plume = (a, c) =>
        m.many(130, () => {
          const t = Math.sqrt(m.rand());
          const w = 0.05 + t * 0.2;
          const [p, q] = [m.any(-1, 1), m.any(-1, 1)];
          m.ball(
            m.any(0.006, 0.02) * (1.3 - t * 0.6),
            Math.sin(a) * t * 0.7 + p * w * 0.5,
            FLOOR + 0.06 + t * 0.86 * Math.cos(a * 0.7) + q * w * 0.4,
            0.1 + m.any(-1, 1) * w * 0.5,
            c,
            { rough: 1, snow: 0, fine: 6 },
          );
        });
      plume(-0.6, C[0]);
      plume(-0.1, C[1]);
      plume(0.4, C[2]);
      plume(0.8, C[4]);
    },
    weather: { ink: ['#ff2a7a', '#ffb01a', '#1ab0ff'], n: 260, size: 0.012, fall: 0.12 },
  },
  // a green thing that would like to come out
  slime: {
    back: ['#0f2410', 0.6],
    draw(m) {
      m.land('#2a3a2a', () => 0, { rough: 0.3 });
      const S = { rough: 0.04, glow: 0.28, snow: 0 };
      const C = '#7ae01a';
      m.ball([0.46, 0.2, 0.36], 0, FLOOR + 0.08, 0, C, { ...S, fine: 26 })
        .ball([0.3, 0.32, 0.26], -0.06, FLOOR + 0.26, 0, C, { ...S, fine: 26 })
        .ball([0.17, 0.22, 0.17], 0.02, FLOOR + 0.54, 0, C, S);
      m.tube(
        [
          [0.2, FLOOR + 0.3, 0.05],
          [0.4, FLOOR + 0.5, 0.08],
          [0.52, FLOOR + 0.72, 0.06],
        ],
        (t) => 0.075 - t * 0.045,
        C,
        S,
      )
        .ball(0.055, 0.53, FLOOR + 0.75, 0.06, C, S)
        .tube(
          [
            [-0.28, FLOOR + 0.3, 0.1],
            [-0.5, FLOOR + 0.36, 0.16],
            [-0.56, FLOOR + 0.18, 0.18],
          ],
          (t) => 0.06 - t * 0.03,
          C,
          S,
        );
      for (const [x, r] of [
        [-0.05, 0.055],
        [0.09, 0.045],
      ])
        m.ball(r, x, FLOOR + 0.58, 0.15, '#ffffff', { rough: 0.05 }).ball(
          r * 0.5,
          x + 0.01,
          FLOOR + 0.575,
          0.15 + r * 0.78,
          '#10200a',
          { rough: 0.05 },
        );
      m.many(9, () =>
        m.ball(m.any(0.02, 0.05), m.any(-0.3, 0.3), FLOOR + m.any(0.2, 0.4), m.any(0.18, 0.28), '#b8ff4a', S),
      );
      m.many(4, (i) => m.ball([0.06, 0.02, 0.05], -0.6 + i * 0.36, FLOOR + 0.01, 0.46 - (i % 2) * 0.1, C, S));
    },
    weather: {
      kind: 'bubble',
      ink: ['#b8ff4a', '#7ae01a', '#e8ffb0'],
      n: 90,
      size: 0.028,
      fall: 0.2,
      rise: true,
    },
  },
  // a film of soap on a wire
  soap: {
    back: ['#0a0c14', 0.7],
    draw(m) {
      m.land('#1c2230', () => 0, WET);
      const oil = ['#ff6ac0', '#6af0ff', '#ffe06a', '#6aff9a', '#9a7aff'];
      m.at(
        0,
        0.1,
        0,
        () => {
          m.ring(0.46, 0.018, 0, 0, 0, '#d2a044', { ...METAL, rx: 0 }).cyl(
            0.018,
            0.4,
            0,
            -0.88,
            0,
            '#d2a044',
            METAL,
          );
          m.skin(
            30,
            40,
            (u, v) => {
              const [a, r] = [u * 6.283, v * 0.45];
              return [Math.cos(a) * r, Math.sin(a) * r, 0.08 * (1 - v * v)];
            },
            (x, y) => oil[Math.floor((y * 11 + 1.1 * Math.sin(x * 9 + y * 5) + 20) % 5)],
            { rough: 0.03, glow: 0.55, snow: 0 },
          );
        },
        { ry: 0.5 },
      );
      for (const [x, y, z, r] of [
        [0.5, 0.36, 0.1, 0.1],
        [-0.5, -0.12, 0.26, 0.12],
        [0.44, -0.24, 0.34, 0.08],
        [-0.36, 0.5, 0.1, 0.06],
      ])
        m.ball(r, x, y, z, (p, q, s) => oil[Math.floor((q * 26 + p * 9 + s * 5 + 40) % 5)], {
          rough: 0.02,
          glow: 0.4,
          snow: 0,
        });
    },
    weather: { kind: 'bubble', ink: ['#ffb0e0', '#b0f4ff', '#fff0b0'], n: 100, size: 0.034, fall: 0.12 },
  },
  // four candles
  taper: {
    back: ['#0b0504', 0.6],
    draw(m) {
      m.land('#2a150b', () => 0, { rough: 0.35 });
      [-0.42, -0.14, 0.14, 0.42].forEach((x, i) => {
        const [h, z] = [[0.7, 0.86, 0.6, 0.78][i], (i % 2) * 0.2 - 0.1];
        m.lathe(
          [
            [0.02, 0],
            [0.13, 0.01],
            [0.115, 0.05],
            [0.09, 0.08],
            [0.085, h],
            [0.07, h + 0.012],
            [0.03, h - 0.02],
            [0, h - 0.02],
          ],
          x,
          FLOOR,
          z,
          '#f3d9a4',
          { rough: 0.35, glow: 0.05 },
        );
        m.tube(
          [
            [x + 0.08, FLOOR + h, z + 0.03],
            [x + 0.095, FLOOR + h - 0.12, z + 0.035],
            [x + 0.093, FLOOR + h - 0.2, z + 0.035],
          ],
          0.018,
          '#f3d9a4',
        )
          .tube(
            [
              [x, FLOOR + h - 0.02, z],
              [x + 0.005, FLOOR + h + 0.05, z],
            ],
            0.006,
            '#1a0d05',
          )
          .ball([0.026, 0.07, 0.026], x, FLOOR + h + 0.09, z, '#ffb545', { glow: 4, snow: 0 });
      });
    },
    weather: {
      kind: 'spark',
      ink: ['#ff9a30', '#ffcf70', '#ff6a18'],
      n: 90,
      size: 0.018,
      fall: 0.2,
      rise: true,
    },
  },
  // noodles in the air
  wok: {
    back: ['#120806', 0.5],
    draw(m) {
      m.land('#3a2620', () => 0, { rough: 0.3 });
      m.lathe(
        [
          [0.001, 0],
          [0.2, 0.03],
          [0.42, 0.17],
          [0.5, 0.29],
          [0.48, 0.29],
          [0.4, 0.19],
          [0.18, 0.055],
          [0.001, 0.03],
        ],
        0,
        FLOOR + 0.03,
        0,
        '#22242a',
        { rough: 0.25, metal: 0.4 },
      ).tube(
        [
          [-0.48, FLOOR + 0.31, 0],
          [-0.78, FLOOR + 0.42, 0],
        ],
        0.03,
        '#7a4a28',
      );
      m.many(17, (i) => {
        const [a, r] = [i * 2.4, 0.08 + 0.2 * m.rand()];
        const h = m.any(0.2, 0.62);
        m.tube(
          [
            [Math.cos(a) * r, FLOOR + 0.18, Math.sin(a) * r],
            [Math.cos(a + 0.8) * r * 1.4, FLOOR + 0.2 + h * 0.6, Math.sin(a + 0.8) * r],
            [Math.cos(a + 1.9) * r, FLOOR + 0.26 + h, Math.sin(a + 1.9) * r],
            [Math.cos(a + 3) * r * 1.5, FLOOR + 0.2 + h * 0.7, Math.sin(a + 3) * r],
          ],
          0.013,
          i % 3 ? '#f2c25a' : '#e8a83a',
          { rough: 0.2, steps: 20, sides: 5 },
        );
      });
      m.many(9, () =>
        m.cut(
          [
            [0, 0],
            [0.09, 0.01],
            [0.1, 0.05],
            [0.01, 0.06],
          ],
          0.012,
          m.pick(['#5ab83a', '#e8402c', '#f7f0d8']),
          { x: m.any(-0.4, 0.4), y: m.any(0, 0.42), z: m.any(-0.15, 0.25), rz: m.any(0, 3), ry: m.any(0, 3) },
        ),
      );
      m.at(
        0.18,
        FLOOR + 0.14,
        0.06,
        () => m.box(0.012, 0.8, 0.012, 0, 0, 0, '#c98a4a').box(0.012, 0.8, 0.012, 0.05, 0, 0, '#c98a4a'),
        { rz: -0.6 },
      );
    },
    weather: {
      kind: 'spark',
      ink: ['#ff8a2a', '#ffd06a', '#ff5a1a'],
      n: 80,
      size: 0.013,
      fall: 0.3,
      rise: true,
    },
  },
  // a ball of red wool and what it became
  yarn: {
    draw(m) {
      m.land('#e6d6bf', () => 0, { rough: 1 });
      const ball = (x, y, z, r, c) =>
        m
          .many(13, (i) => {
            const [a, b] = [i * 1.13, i * 0.77];
            m.ring(r * (0.93 + 0.07 * Math.sin(i * 3)), r * 0.1, x, y, z, c, { rx: a, ry: b, rough: 1 });
          })
          .ball(r * 0.92, x, y, z, c, { rough: 1 });
      ball(-0.26, FLOOR + 0.25, -0.08, 0.25, '#d8302a');
      ball(0.42, FLOOR + 0.16, -0.24, 0.16, '#2a7a8a');
      ball(0.16, FLOOR + 0.12, 0.42, 0.11, '#f2b01e');
      m.tube(
        [
          [-0.1, FLOOR + 0.04, 0.12],
          [0.02, FLOOR + 0.02, 0.36],
          [-0.3, FLOOR + 0.02, 0.5],
          [-0.56, FLOOR + 0.02, 0.34],
          [-0.66, FLOOR + 0.02, 0.44],
        ],
        0.02,
        '#d8302a',
        { rough: 1 },
      );
      for (const [x, z, r] of [
        [-0.4, 0.05, -0.5],
        [-0.12, -0.12, 0.45],
      ])
        m.at(
          x,
          FLOOR + 0.2,
          z,
          () => m.cyl(0.013, 0.78, 0, 0, 0, '#d9a45a').ball(0.03, 0, 0.8, 0, '#8a4a2a'),
          { rz: r },
        );
      m.dog(0.3, FLOOR, 0.1, 0.4, { ry: 0.3, colour: '#f4ead8', rough: 1 });
    },
    weather: { ink: ['#ffffff', '#f7e9d8', '#ffd0c8'], n: 180, size: 0.018, fall: 0.12, cover: 0.3 },
  },
  // a ball that turns inside out
  insideout: {
    back: ['#f2efe8', 0.75],
    draw(m) {
      m.land('#efeae0', () => 0);
      const pull = (u, v) => {
        const [a, b] = [u * 6.283, (v - 0.5) * 3.1416];
        const k = 0.46 * (1 + 0.2 * Math.sin(a * 2) * Math.cos(b));
        return [Math.cos(a) * Math.cos(b) * k, 0.06 + Math.sin(b) * k * 0.95, Math.sin(a) * Math.cos(b) * k];
      };
      m.many(9, (i) =>
        m.skin(
          3,
          18,
          (u, v) =>
            pull((i + 0.18 + u * 0.62) / 9, 0.05 + v * 0.9).map((p) => p * (1 + 0.03 * Math.sin(v * 9 + i))),
          i % 2 ? '#2a5fd0' : '#ff8a1a',
          { rough: 0.15 },
        ),
      );
      m.ball(0.21, 0, 0.06, 0, '#ffd23a', { rough: 0.1, glow: 0.2 });
    },
    weather: { kind: 'ring', ink: ['#2a5fd0', '#ff8a1a', '#ffffff'], n: 90, size: 0.022, fall: 0.22 },
  },
  // a bar that never quite arrives
  loading: {
    back: ['#e8ecf2', 0.75],
    draw(m) {
      m.land('#dfe5ee', () => 0);
      m.box(1.14, 0.2, 0.18, 0, 0.0, 0, '#ffffff', { rough: 0.2 }).box(
        0.8,
        0.14,
        0.2,
        -0.13,
        0.03,
        0,
        '#2a7af0',
        { rough: 0.15, glow: 0.4, snow: 0 },
      );
      turn(12, (a, i) =>
        m.at(
          0,
          0.45,
          0,
          () => m.box(0.026, 0.075, 0.026, 0, 0.075, 0, `hsl(217, ${20 + i * 5}%, ${86 - i * 4}%)`),
          { rz: a },
        ),
      );
      m.many(9, (i) => {
        const x = -0.6 + i * 0.15;
        const c = m.pick(['#e8562a', '#2f7a5a', '#f2b01e', '#4a4a5a']);
        m.box(0.05, 0.12, 0.04, x, FLOOR, 0.36 - (i % 2) * 0.1, c)
          .ball(0.03, x, FLOOR + 0.16, 0.36 - (i % 2) * 0.1, '#e8b890')
          .box(0.014, 0.07, 0.014, x + 0.03, FLOOR + 0.1, 0.36 - (i % 2) * 0.1, c, { rz: -0.7 });
      });
      m.tube(
        [
          [0.27, 0.1, 0.1],
          [0.46, -0.1, 0.3],
          [0.6, FLOOR + 0.14, 0.34],
        ],
        0.006,
        '#4a4a5a',
      );
    },
    weather: { kind: 'square', ink: ['#2a7af0', '#8ab4ff', '#ffffff'], n: 120, size: 0.016, fall: 0.3 },
  },
  // bits that line up only from one place
  anamorph: {
    back: ['#1a1c22', 0.5],
    draw(m) {
      m.land('#33363f', () => 0);
      const C = ['#ff6a2a', '#ffb04a', '#f4f0e6', '#3ab0b8'];
      const P = ['1110', '1001', '1001', '1110', '1000', '1000', '1000'];
      P.forEach((row, j) =>
        [...row].forEach((on, i) => {
          if (on === '1')
            m.many(3, () => {
              const z = m.any(-0.42, 0.42);
              const k = 1 - z * 0.12;
              m.box(
                0.07 * k,
                0.085 * k,
                0.06,
                ((i - 1.5) * 0.15 + m.any(-0.03, 0.03)) * k,
                0.04 + (0.42 - j * 0.12 + m.any(-0.02, 0.02)) * k - 0.04,
                z,
                m.pick(C),
                { ry: m.any(-0.6, 0.6), rz: m.any(-0.3, 0.3), snow: 0 },
              );
            });
        }),
      );
      m.many(12, () => {
        const [x, z] = [m.any(-0.5, 0.5), m.any(-0.4, 0.4)];
        m.box(0.004, 0.9, 0.004, x, 0.0, z, '#8a909c', { snow: 0 });
      });
    },
    weather: { kind: 'square', ink: ['#ff6a2a', '#f4f0e6', '#3ab0b8'], n: 90, size: 0.018, fall: 0.2 },
  },
  // a warm room broken into views of itself
  allsides: {
    back: ['#7a3a1a', 0.5],
    draw(m) {
      m.land('#8a4a2a', () => 0);
      const C = ['#f2b04a', '#d8642a', '#8a3020', '#f7dca0', '#2f6a7a', '#e8904a'];
      m.many(64, (i) => {
        const [a, r] = [i * 2.4, 0.7 * Math.sqrt(i / 64)];
        const [x, y] = [Math.cos(a) * r, 0.08 + Math.sin(a) * r * 0.9];
        const s = m.any(0.08, 0.15);
        if (y > FLOOR + 0.03)
          m.cut(
            Array.from({ length: 4 }, (_, k) => {
              const b = k * 1.57 + m.any(-0.5, 0.5);
              return [Math.cos(b) * s, Math.sin(b) * s];
            }),
            0.014,
            C[(i * 5 + (i >> 2)) % 6],
            { x, y, z: -0.1 + m.any(-0.12, 0.16), ry: m.any(-0.7, 0.7), rx: m.any(-0.6, 0.6), rough: 0.25 },
          );
      });
      m.box(0.44, 0.025, 0.26, 0, FLOOR + 0.24, 0.34, '#6b3a1e')
        .box(0.03, 0.24, 0.03, -0.17, FLOOR, 0.4, '#6b3a1e')
        .box(0.03, 0.24, 0.03, 0.17, FLOOR, 0.28, '#6b3a1e')
        .cyl([0.05, 0.04], 0.09, 0.05, FLOOR + 0.265, 0.34, '#f7f0e0')
        .ball(0.045, -0.1, FLOOR + 0.31, 0.36, '#e8902a');
    },
    weather: {
      kind: 'square',
      ink: ['#f2b04a', '#f7dca0', '#d8642a'],
      n: 110,
      size: 0.02,
      fall: 0.18,
      shine: 0.3,
    },
  },
  // a line of dominoes, mid fall
  dominoes: {
    draw(m) {
      m.land('#2f3f5a', () => 0, { rough: 0.3 });
      const C = ['#e8402c', '#ffb01e', '#f7f2e4', '#2aa6a8', '#ff7a9a'];
      m.many(46, (i) => {
        const t = i / 45;
        const a = t * 8.6;
        const r = 0.72 - t * 0.52;
        const fall = Math.max(0, Math.min(1.12, (20 - i) * 0.2));
        m.at(
          Math.cos(a) * r,
          FLOOR + 0.005,
          Math.sin(a) * r,
          () => m.box(0.1, 0.2, 0.026, 0, 0, 0, C[i % 5], { rough: 0.2 }),
          { ry: -a, rx: fall },
        );
      });
      m.at(0, FLOOR + 0.2, 0, () =>
        m
          .box(0.11, 0.22, 0.04, 0, -0.2, 0, '#f7f2e4', { rough: 0.2 })
          .ball(0.016, -0.02, -0.04, 0.022, '#222')
          .ball(0.016, 0.02, -0.08, 0.022, '#222')
          .ball(0.016, 0, -0.14, 0.022, '#222'),
      );
      m.dog(0.56, FLOOR, 0.42, 0.34, { ry: -0.8 });
    },
    weather: { kind: 'square', ink: ['#e8402c', '#ffb01e', '#2aa6a8'], n: 90, size: 0.026, fall: 0.6 },
  },
  // the board that clatters
  flaps: {
    draw(m) {
      m.land('#c9ced4', () => 0, { rough: 0.2 });
      m.box(1.24, 0.66, 0.12, 0, FLOOR + 0.24, -0.08, '#17181c', { rough: 0.3 });
      for (const s of [-1, 1]) m.box(0.04, 0.26, 0.06, s * 0.5, FLOOR, -0.08, '#8b9098', METAL);
      const [first, last = ''] = words.name.toUpperCase().split(/\s+/);
      const slots = (s) => s.slice(0, 6).padEnd(6);
      const rows = [slots(first), slots(last), ' > >  '];
      const pick = ['#f7f2e4', '#f7f2e4', '#ffc21f'];
      rows.forEach((row, j) =>
        [...row].forEach((c, i) => {
          const [x, y] = [-0.475 + i * 0.19, FLOOR + 0.68 - j * 0.2];
          m.box(0.165, 0.17, 0.02, x, y, -0.01, '#2a2c33', { rough: 0.5 }).box(
            0.165,
            0.004,
            0.022,
            x,
            y + 0.085,
            -0.009,
            '#0a0a0c',
          );
          if (/[A-Z]/.test(c)) m.word(c, 0.105, x, y + 0.03, 0.01, pick[j], { r: 0.1 });
          else if (c === '>') m.box(0.1, 0.1, 0.012, x, y + 0.035, 0.002, pick[j]);
        }),
      );
      m.box(0.2, 0.14, 0.09, -0.3, FLOOR, 0.36, '#8a3a24')
        .tube(
          [
            [-0.34, FLOOR + 0.14, 0.36],
            [-0.3, FLOOR + 0.18, 0.36],
            [-0.26, FLOOR + 0.14, 0.36],
          ],
          0.008,
          '#3a1a10',
        )
        .dog(0.2, FLOOR, 0.4, 0.4, { ry: -0.4 });
    },
    weather: { kind: 'square', ink: ['#17181c', '#f7f2e4', '#ffc21f'], n: 110, size: 0.022, fall: 0.6 },
  },
  // a painted wall and its cans
  spray: {
    back: ['#2a2630', 0.4],
    draw(m) {
      m.land('#4a4a52', () => 0);
      const C = ['#ff2a7a', '#ffd21a', '#1ad0e0', '#7a3af0', '#4ae04a'];
      m.many(9, (j) =>
        m.many(8, (i) =>
          m.box(
            0.165,
            0.09,
            0.06,
            -0.62 + i * 0.172 + (j % 2) * 0.08,
            FLOOR + j * 0.094,
            -0.3,
            fbm(i * 0.5, j * 0.5, 2, 2) > 0.05 ? C[(i + j) % 5] : '#a5563a',
            { rough: 0.95 },
          ),
        ),
      );
      m.word(P, 0.5, -0.24, FLOOR + 0.16, -0.24, '#ff2a7a', { r: 0.2, snow: 0 })
        .word(G, 0.5, 0.28, FLOOR + 0.16, -0.24, '#ffd21a', { r: 0.2, snow: 0 })
        .word(P + G, 0.5, 0.03, FLOOR + 0.13, -0.29, '#17141c', { r: 0.26, gap: 0.42, snow: 0 });
      m.many(5, (i) => {
        const x = -0.44 + i * 0.22;
        m.cyl(0.055, 0.17, x, FLOOR, 0.34 + 0.05 * (i % 2), C[i], { rough: 0.25 })
          .cyl([0.03, 0.05], 0.03, x, FLOOR + 0.17, 0.34 + 0.05 * (i % 2), '#d9dde2', METAL)
          .cyl(0.018, 0.03, x, FLOOR + 0.2, 0.34 + 0.05 * (i % 2), '#f4f4f4');
      });
    },
    weather: { ink: ['#ff2a7a', '#ffd21a', '#1ad0e0'], n: 220, size: 0.012, fall: 0.2 },
  },
  // things on a table whose shadow is the name
  shadow: {
    back: ['#d9a878', 0.5],
    draw(m) {
      m.land('#c98a5a', () => 0);
      m.skin(
        10,
        10,
        (u, v) => {
          const a = (u - 0.5) * 2.2;
          return [Math.sin(a) * 0.76, FLOOR + v * 0.95, -Math.cos(a) * 0.62 + 0.04];
        },
        '#f2d9b4',
        { rough: 1, snow: 0 },
      );
      m.word(P, 0.58, 0.14, FLOOR + 0.18, -0.52, '#5a2f1c', { r: 0.1, snow: 0, rough: 1 });
      m.many(16, (i) =>
        m.box(
          m.any(0.05, 0.13),
          m.any(0.04, 0.09),
          m.any(0.05, 0.12),
          -0.2 + m.any(-0.13, 0.13),
          FLOOR + 0.02 + Math.floor(i / 3) * 0.075,
          0.12 + m.any(-0.1, 0.1),
          m.pick(['#e8402c', '#2a7a8a', '#f2b01e', '#f7f0e0', '#7a4a9a']),
          { ry: m.any(0, 3), rz: m.any(-0.3, 0.3) },
        ),
      );
      m.at(-0.52, FLOOR, 0.5, () =>
        m
          .cyl([0.07, 0.09], 0.02, 0, 0, 0, '#22252c')
          .tube(
            [
              [0, 0.02, 0],
              [-0.05, 0.22, -0.02],
              [0.05, 0.36, -0.06],
            ],
            0.012,
            '#22252c',
          )
          .cone(0.075, 0.1, 0.07, 0.3, -0.08, '#f2b01e', { rz: 0.9 })
          .ball(0.036, 0.09, 0.33, -0.1, '#fff0c0', { glow: 4 }),
      );
    },
    weather: { ink: ['#fff0d0', '#ffd9a0', '#ffffff'], n: 130, size: 0.012, fall: 0.06 },
  },
};
