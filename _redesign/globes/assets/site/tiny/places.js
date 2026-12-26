/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds you can walk about in.
import { G, P } from './initials.js';
import { fbm } from '../kit/shape.js';
import { FLOOR } from './parts.js';

const METAL = { metal: 1, rough: 0.28 };
const BRASS = '#d2a044';
const LIT = ['#ffc873', '#ffdca0', '#9cc4ff'];
// a tower with some of its lights on
function tower(m, x, z, w, h, wall, { lights = LIT, on = 0.6, glow = 1.8 } = {}) {
  m.box(w, h, w, x, FLOOR, z, wall);
  m.many(4, (i) =>
    m.many(Math.floor(h / 0.085), (j) => {
      if (m.rand() > on) return;
      const [a, y] = [(i - 1.5) * w * 0.23, FLOOR + 0.03 + j * 0.085];
      m.box(w * 0.13, 0.042, 0.008, x + a, y, z + w / 2, m.pick(lights), { glow, snow: 0 }).box(
        0.008,
        0.042,
        w * 0.13,
        x + w / 2,
        y,
        z + a,
        m.pick(lights),
        { glow, snow: 0 },
      );
    }),
  );
}
const car = (m, x, z, c, ry) =>
  m.at(
    x,
    FLOOR + 0.015,
    z,
    () =>
      m
        .box(0.17, 0.05, 0.09, 0, 0, 0, c, { rough: 0.2 })
        .box(0.09, 0.045, 0.08, 0, 0.045, 0, '#1c1f27', { rough: 0.1 })
        .box(0.008, 0.02, 0.07, 0.087, 0.015, 0, '#fff0c0', { glow: 3 }),
    { ry },
  );

export const places = {
  // an island that is a map of itself
  atlas: {
    draw(m) {
      const high = (x, z) =>
        0.42 * Math.max(0, fbm(x * 2.6 + 4, 1, z * 2.6, 4) + 0.5 - Math.hypot(x, z) * 0.75);
      m.land(
        (x, y) => {
          const h = (y - FLOOR) / 0.42;
          return h < 0.02
            ? '#3f86a8'
            : h < 0.09
              ? '#ecd9a2'
              : (h * 11) % 1 < 0.13
                ? '#6b4a2a'
                : h < 0.32
                  ? '#8fb45a'
                  : h < 0.5
                    ? '#c9a55a'
                    : '#f6f1e6';
        },
        high,
        { fine: 60 },
      );
      const t = Array.from({ length: 9 }, (_, i) => [-0.34 + i * 0.085, 0.16 * Math.sin(i * 0.9)]);
      m.tube(
        t.map(([x, z]) => [x, m.up(x, z) + 0.016, z]),
        0.011,
        '#c42a2a',
        { steps: 40 },
      );
      m.at(t[8][0], m.up(t[8][0], t[8][1]), t[8][1], () =>
        m.cyl(0.01, 0.3, 0, 0, 0, '#f4f1ea').cut(
          [
            [0, 0],
            [0.17, 0.05],
            [0, 0.11],
          ],
          0.01,
          '#c42a2a',
          { y: 0.18 },
        ),
      );
      m.at(-0.5, FLOOR + 0.02, 0.5, () =>
        m
          .cyl(0.1, 0.03, 0, 0, 0, BRASS, METAL)
          .cyl(0.085, 0.004, 0, 0.03, 0, '#fbf4e2')
          .cut(
            [
              [-0.014, 0],
              [0, 0.075],
              [0.014, 0],
            ],
            0.006,
            '#c42a2a',
            { y: 0.037, rx: -1.571 },
          ),
      );
    },
    weather: { ink: ['#ffffff', '#eaf4f8', '#ffffff'], n: 150, size: 0.014, fall: 0.14 },
  },
  // a shaft going down, a lamp on a rope
  below: {
    back: ['#04141c', 0.8],
    draw(m) {
      m.land('#0b2028', () => 0);
      const wall = (s, z, c) =>
        m.cut(
          [
            [s * 0.86, -0.5],
            [s * 0.86, 0.75],
            [s * 0.42, 0.72],
            [s * 0.5, 0.52],
            [s * 0.3, 0.44],
            [s * 0.34, 0.2],
            [s * 0.52, 0.1],
            [s * 0.42, -0.1],
            [s * 0.26, -0.16],
            [s * 0.34, -0.4],
            [s * 0.2, -0.5],
          ],
          0.03,
          c,
          { z, rough: 1 },
        );
      for (const [z, c, k] of [
        [-0.45, '#2b6a78', 0.85],
        [-0.2, '#174654', 1],
        [0.08, '#0b2833', 1.1],
      ])
        for (const s of [-1, 1]) m.at(0, 0, 0, () => wall(s * k, z, c));
      m.tube(
        [
          [0.02, 0.85, 0],
          [0, 0.4, 0],
          [0.01, 0.24, 0],
        ],
        0.006,
        '#c9b48a',
      )
        .cyl(0.05, 0.09, 0.01, 0.12, 0, '#ffcf7a', { glow: 3.4, snow: 0 })
        .cone(0.07, 0.05, 0.01, 0.21, 0, '#3a2a1a')
        .cyl(0.06, 0.02, 0.01, 0.1, 0, '#3a2a1a');
      m.bot(-0.27, -0.16, 0.13, 0.22, { ry: 0.6 }).dog(0.24, FLOOR + 0.02, 0.24, 0.3, { ry: -0.6 });
      m.many(7, (i) =>
        m
          .tube(
            [
              [-0.6 + i * 0.2, FLOOR, 0.36],
              [-0.58 + i * 0.2, FLOOR + 0.1, 0.36],
              [-0.54 + i * 0.2, FLOOR + 0.16, 0.36],
            ],
            0.006,
            '#1f6a5a',
          )
          .ball(0.018, -0.54 + i * 0.2, FLOOR + 0.17, 0.36, '#7affd8', { glow: 2.4 }),
      );
    },
    weather: { kind: 'spark', ink: ['#7affd8', '#ffcf7a', '#8fd8ff'], n: 90, size: 0.014, fall: 0.05 },
  },
  // one still wave with light along its edge
  blink: {
    back: ['#05070c', 0.7],
    draw(m) {
      m.land('#0a1018', () => 0, { rough: 0.2 });
      const wave = (u, v) => {
        const a = v * 4.4;
        const r = 0.42 * (1 - v * 0.42) * (0.75 + 0.35 * Math.sin(u * 3.14));
        return [
          (u - 0.5) * 1.3,
          FLOOR + 0.42 * (0.8 + 0.3 * Math.sin(u * 3.14)) - Math.cos(a) * r,
          -0.1 + Math.sin(a) * r * 0.9 - v * 0.1,
        ];
      };
      m.skin(30, 24, wave, (x, y) => (y > 0.1 ? '#2f9fc0' : '#0f3f66'), { rough: 0.12, snow: 0 });
      m.tube(
        Array.from({ length: 16 }, (_, i) => wave(i / 15, 1)),
        0.02,
        '#ffb84a',
        { glow: 3, snow: 0 },
      );
      m.many(70, () => {
        const [x, y, z] = wave(m.rand(), 0.92 + m.any(0, 0.08));
        m.ball(
          m.any(0.008, 0.02),
          x + m.any(-0.05, 0.05),
          y + m.any(-0.1, 0.12),
          z + m.any(-0.06, 0.12),
          m.pick(['#e8f8ff', '#ffd98a']),
          { glow: 0.8, snow: 0 },
        );
      });
    },
    weather: { kind: 'spark', ink: ['#ffb84a', '#bfeaff', '#ffffff'], n: 120, size: 0.012, fall: 0.03 },
  },
  // the town at dusk
  town: {
    back: ['#3a2f66', 0.55],
    draw(m) {
      m.land('#4a5a4a', (x, z) => 0.03 * Math.cos(x * 4) * Math.cos(z * 4));
      const W = ['#f0e2c8', '#e8b0a0', '#a8c4c0', '#f2cf8a', '#d9a0b0'];
      m.many(9, (i) => {
        const a = i * 0.698 + 0.3;
        const r = 0.56 + 0.1 * (i % 2);
        m.house(
          Math.cos(a) * r,
          Math.sin(a) * r - 0.04,
          0.2,
          0.2 + 0.1 * (i % 3),
          W[i % 5],
          m.pick(['#9a3f30', '#5a3a4a', '#7a4a2a']),
          { ry: -a + 1.57 },
        );
      });
      m.box(0.17, 0.62, 0.17, 0, FLOOR, -0.08, '#efe0c4')
        .cone(0.16, 0.24, 0, FLOOR + 0.62, -0.08, '#3f5f7a')
        .cyl(0.055, 0.012, 0, FLOOR + 0.5, 0.008, '#fff6e0', { rx: 1.571, glow: 0.9 });
      m.many(6, (i) => {
        const a = i * 1.05;
        m.cyl(0.008, 0.2, Math.cos(a) * 0.33, FLOOR, Math.sin(a) * 0.33, '#22252c').ball(
          0.026,
          Math.cos(a) * 0.33,
          FLOOR + 0.21,
          Math.sin(a) * 0.33,
          '#ffcf7a',
          { glow: 3.2, snow: 0 },
        );
      });
      m.pine(-0.3, 0.6, 0.3).pine(0.3, 0.62, 0.24);
    },
    weather: { n: 240, size: 0.015, fall: 0.14, cover: 0.8 },
  },
  // a street of towers, yellow cars
  newyork: {
    back: ['#1a1226', 0.5],
    draw(m) {
      m.land('#1d1c22', () => 0, { rough: 0.2 });
      tower(m, -0.34, -0.25, 0.3, 1.02, '#4a3a35');
      tower(m, 0.1, -0.42, 0.26, 0.86, '#5a3b2c');
      tower(m, 0.45, -0.12, 0.28, 0.94, '#3b4250');
      tower(m, -0.54, 0.2, 0.22, 0.46, '#6b3b2a');
      m.cone(0.13, 0.26, -0.34, FLOOR + 1.02, -0.25, '#8b8f98', { metal: 0.6, rough: 0.3 })
        .cyl(0.07, 0.1, 0.1, FLOOR + 0.88, -0.42, '#6b4526')
        .cone(0.08, 0.06, 0.1, FLOOR + 0.98, -0.42, '#4a3a35');
      car(m, -0.12, 0.35, '#f2b01e', 0.3);
      car(m, 0.2, 0.22, '#f2b01e', 0.3);
      car(m, 0.32, 0.5, '#d9dde2', 3.4);
      m.tree(-0.3, 0.55, 0.3, '#6b8f3a');
    },
    weather: { n: 260, size: 0.016, fall: 0.16, cover: 0.6 },
  },
  // screens as tall as buildings
  timessquare: {
    back: ['#1c0f2c', 0.55],
    draw(m) {
      m.land('#22202a', () => 0, { rough: 0.08 });
      const C = ['#ff3a6a', '#ffb42a', '#3ad0ff', '#8a5aff', '#4affa0', '#fff0d0'];
      const block = (x, z, w, h, ry) =>
        m.at(
          x,
          FLOOR,
          z,
          () => {
            m.box(w, h, w * 0.8, 0, 0, 0, '#22242e');
            m.many(4, (i) =>
              m
                .box(
                  w * 0.86,
                  h * 0.21,
                  0.02,
                  0,
                  h * (0.05 + i * 0.235),
                  w * 0.4,
                  C[(i * 2 + Math.round(h * 10)) % 6],
                  { glow: 1.3, snow: 0 },
                )
                .box(w * 0.5, h * 0.05, 0.022, 0, h * (0.12 + i * 0.235), w * 0.41, '#ffffff', {
                  glow: 1.6,
                  snow: 0,
                }),
            );
          },
          { ry },
        );
      block(-0.5, -0.1, 0.36, 0.78, 0.7);
      block(0.5, -0.1, 0.36, 0.84, -0.7);
      block(-0.14, -0.5, 0.3, 0.92, 0.2);
      block(0.2, -0.5, 0.28, 0.7, -0.2);
      m.many(5, (i) =>
        m.box(0.44 - i * 0.02, 0.035, 0.07, 0, FLOOR + i * 0.035, 0.2 - i * 0.06, '#c4202a', { glow: 0.5 }),
      );
      car(m, -0.24, 0.5, '#f2b01e', 0.2);
      car(m, 0.2, 0.52, '#f2b01e', 0.1);
    },
    weather: { ink: ['#ffffff', '#ffb0d0', '#b0e0ff'], n: 230, size: 0.014, fall: 0.18 },
  },
  // a sleeper train on a bridge, one window awake
  nighttrain: {
    back: ['#0c1430', 0.7],
    draw(m) {
      m.land('#dfe6f2', (x, z) => 0.16 * Math.max(0, Math.abs(z + 0.05) - 0.2) + 0.02 * Math.sin(x * 9));
      m.box(1.4, 0.05, 0.16, 0, -0.22, 0, '#5a4a44').many(5, (i) =>
        m.box(0.05, 0.26, 0.12, -0.56 + i * 0.28, FLOOR, 0, '#6b5a50'),
      );
      const coach = (x, c) => {
        m.box(0.4, 0.17, 0.15, x, -0.13, 0, c, { rough: 0.25 })
          .box(0.41, 0.03, 0.16, x, 0.04, 0, '#c9ced4')
          .box(0.41, 0.014, 0.154, x, -0.09, 0, BRASS, METAL);
        m.many(5, (i) =>
          m.box(0.045, 0.06, 0.156, x - 0.15 + i * 0.075, -0.05, 0, '#ffd07a', { glow: 2.6, snow: 0 }),
        ).many(4, (i) => m.cyl(0.026, 0.17, x - 0.14 + i * 0.09, -0.15, -0.085, '#22252c', { rx: 1.571 }));
      };
      coach(-0.43, '#1f3f7a');
      coach(0, '#1f3f7a');
      coach(0.43, '#8a2430');
      m.ball(0.03, 0.645, -0.07, 0, '#fff0c0', { glow: 5, snow: 0 });
      m.pine(-0.5, 0.42, 0.4)
        .pine(-0.2, 0.56, 0.3)
        .pine(0.42, 0.46, 0.42)
        .pine(0.1, -0.5, 0.5)
        .pine(-0.4, -0.46, 0.46);
      m.ball(0.07, -0.36, 0.6, -0.3, '#fff3d0', { glow: 1.2, snow: 0 });
    },
    weather: { n: 280, size: 0.014, fall: 0.2, cover: 1 },
  },
  // a ruined hall with roots through it
  ruins: {
    draw(m) {
      m.land(
        (x, y, z) => (fbm(x * 9, 1, z * 9, 2) > 0 ? '#7a7a4a' : '#a5946a'),
        (x, z) => 0.02 * Math.sin(x * 8 + z * 5),
      );
      const stone = { rough: 0.95 };
      const column = (x, z, h) => {
        m.box(0.17, 0.06, 0.17, x, FLOOR, z, '#c9b48a', stone).cyl(
          [0.06, 0.066],
          h,
          x,
          FLOOR + 0.06,
          z,
          '#d6c39a',
          { ...stone, sides: 12 },
        );
        if (h > 0.5) m.box(0.17, 0.06, 0.17, x, FLOOR + 0.06 + h, z, '#c9b48a', stone);
      };
      column(-0.44, -0.2, 0.62);
      column(-0.14, -0.34, 0.62);
      column(0.2, -0.34, 0.62);
      column(0.5, -0.18, 0.34);
      column(-0.56, 0.18, 0.24);
      m.box(0.74, 0.1, 0.17, 0.02, FLOOR + 0.74, -0.33, '#cdb98f', stone).cut(
        [
          [-0.38, 0],
          [0.38, 0],
          [0, 0.2],
        ],
        0.12,
        '#d9c8a0',
        { ...stone, y: FLOOR + 0.84, z: -0.33 },
      );
      m.many(8, () =>
        m.stone(
          [m.any(0.04, 0.09), m.any(0.03, 0.06), m.any(0.04, 0.08)],
          m.any(-0.5, 0.6),
          FLOOR + 0.03,
          m.any(0.05, 0.6),
          '#c4b084',
        ),
      );
      m.tube(
        [
          [0.5, -0.02, -0.18],
          [0.42, -0.22, 0],
          [0.5, -0.38, 0.14],
          [0.36, FLOOR + 0.02, 0.32],
        ],
        (t) => 0.04 * (1 - t * 0.6),
        '#4a3524',
      )
        .crown([0.26, 0.17, 0.24], 0.5, 0.1, -0.2, '#4f7f34')
        .cyl([0.2, 0.24], 0.06, 0.02, FLOOR, 0.12, '#e0cfa4', stone)
        .word(P, 0.28, 0.02, FLOOR + 0.07, 0.12, BRASS, { ...METAL, r: 0.12 });
    },
    weather: { kind: 'petal', ink: ['#7fae4a', '#c9d86a', '#e8d9a8'], n: 110, size: 0.02, fall: 0.12 },
  },
  // steps going down to water on every side
  stepwell: {
    draw(m) {
      m.land('#c98a52', () => 0);
      m.at(0, FLOOR + 0.02, 0, () => {
        m.many(7, (k) => {
          const r = 0.22 + k * 0.09;
          const y = k * 0.09;
          for (const [dx, dz] of [
            [1, 0],
            [-1, 0],
            [0, -1],
          ])
            m.box(
              dx ? 0.09 : r * 2 + 0.09,
              y + 0.09,
              dz ? 0.09 : r * 2 + 0.09,
              dx * r,
              0,
              dz * r,
              k % 2 ? '#d99a5a' : '#c4804a',
              { rough: 0.95 },
            );
          if (k < 3) m.box(r * 2 + 0.09, 0.05 * (k + 1), 0.09, 0, 0, r, '#d99a5a');
        });
        m.box(0.42, 0.03, 0.42, 0, 0, 0, '#1f8a8a', { rough: 0.04, snow: 0 });
        m.many(6, (k) => {
          for (const s of [-1, 1])
            m.cut(
              [
                [0, 0],
                [0.12, 0],
                [0.06, 0.09],
              ],
              0.05,
              '#efb878',
              { x: s * 0.02 + (s > 0 ? 0.04 : -0.16), y: k * 0.09 + 0.04, z: -0.2 - k * 0.09, rough: 0.95 },
            );
        });
        for (const x of [-0.3, 0, 0.3]) m.cyl(0.026, 0.2, x, 0.6, -0.72 + Math.abs(x) * 0.25, '#efc08a');
        m.box(0.8, 0.04, 0.12, 0, 0.8, -0.64, '#d99a5a');
      });
    },
    weather: { kind: 'petal', ink: ['#ffb02a', '#ff7a2a', '#ffd86a'], n: 100, size: 0.022, fall: 0.18 },
  },
  // a painted passage and a flame
  torch: {
    back: ['#050302', 0.8],
    draw(m) {
      m.land('#a5733e', (x, z) => 0.02 * Math.sin(x * 9 + z * 6));
      for (const s of [-1, 1]) m.box(0.12, 0.95, 0.8, s * 0.42, FLOOR, -0.25, '#d3a566', { rough: 1 });
      m.box(0.96, 0.13, 0.8, 0, FLOOR + 0.95, -0.25, '#c08a4c', { rough: 1 }).box(
        0.72,
        0.95,
        0.03,
        0,
        FLOOR,
        -0.62,
        '#2a1a10',
      );
      const C = ['#1f5f9a', '#b8432a', '#1f7a5a', '#e0a92a'];
      for (const s of [-1, 1])
        m.many(6, (j) =>
          m.many(2, (i) => {
            const [x, y] = [s * 0.42 + (i - 0.5) * 0.05, FLOOR + 0.1 + j * 0.135];
            const c = C[(i + j * 3) % 4];
            if ((i + j) % 3 === 0) m.ring(0.02, 0.006, x, y + 0.03, 0.155, c, { rx: 0, snow: 0 });
            else if ((i + j) % 3 === 1)
              m.cut(
                [
                  [-0.02, 0],
                  [0.02, 0],
                  [0.02, 0.05],
                  [0, 0.07],
                  [-0.02, 0.05],
                ],
                0.008,
                c,
                { x, y, z: 0.15, snow: 0 },
              );
            else
              m.box(0.036, 0.012, 0.008, x, y, 0.15, c)
                .box(0.036, 0.012, 0.008, x, y + 0.025, 0.15, c)
                .box(0.036, 0.012, 0.008, x, y + 0.05, 0.15, c);
          }),
        );
      m.cyl(0.018, 0.36, 0.06, FLOOR + 0.06, 0.32, '#5a3218', { rz: -0.15 })
        .cyl([0.045, 0.03], 0.07, 0.115, FLOOR + 0.4, 0.32, '#3a2413')
        .ball([0.05, 0.12, 0.05], 0.12, FLOOR + 0.55, 0.32, '#ff9a2a', { glow: 4, snow: 0 })
        .ball([0.025, 0.07, 0.025], 0.12, FLOOR + 0.52, 0.35, '#fff0b0', { glow: 5, snow: 0 });
      m.dog(-0.16, FLOOR + 0.02, 0.36, 0.36, { ry: 0.5 });
    },
    weather: {
      kind: 'spark',
      ink: ['#ff9a2a', '#ffcf6a', '#e0a92a'],
      n: 90,
      size: 0.013,
      fall: 0.12,
      rise: true,
    },
  },
  // a painted lorry
  truck: {
    draw(m) {
      m.land('#c9a26a', (x, z) => 0.02 * Math.sin(x * 6) * Math.cos(z * 7));
      m.box(1.6, 0.012, 0.44, 0, FLOOR + 0.01, 0.16, '#3a3c44');
      m.at(
        0,
        FLOOR + 0.1,
        0.12,
        () => {
          m.box(0.72, 0.36, 0.34, -0.12, 0.05, 0, '#e8562a', { rough: 0.3 })
            .box(0.26, 0.4, 0.34, 0.4, 0.02, 0, '#f2b01e', { rough: 0.3 })
            .cut(
              [
                [-0.14, 0],
                [0.16, 0],
                [0.12, 0.13],
                [0, 0.18],
                [-0.14, 0.13],
              ],
              0.32,
              '#2a8a5a',
              { x: 0.38, y: 0.42 },
            );
          m.box(0.006, 0.15, 0.27, 0.532, 0.2, 0, '#12202c', { rough: 0.05 })
            .box(0.14, 0.14, 0.345, 0.42, 0.21, 0, '#12202c', { rough: 0.05 })
            .box(0.06, 0.05, 0.36, 0.54, 0.03, 0, '#d9dde2', METAL);
          m.many(4, (i) =>
            m
              .box(
                0.15,
                0.24,
                0.01,
                -0.4 + i * 0.185,
                0.11,
                0.173,
                ['#1f5fb0', '#f2b01e', '#2a8a5a', '#f2b01e'][i],
              )
              .ball([0.05, 0.05, 0.006], -0.4 + i * 0.185, 0.23, 0.18, i % 2 ? '#c4202a' : '#ff9ac0')
              .ball([0.02, 0.02, 0.008], -0.4 + i * 0.185, 0.23, 0.185, '#fff0c0'),
          );
          m.many(10, (i) =>
            m.cut(
              [
                [0, 0.05],
                [0.07, 0.05],
                [0.035, 0],
              ],
              0.012,
              ['#ff4a8a', '#3ad0c0', '#ffe04a'][i % 3],
              { x: -0.48 + i * 0.075, y: 0.4, z: 0.172 },
            ),
          );
          for (const x of [-0.36, -0.18, 0.4])
            for (const z of [-0.15, 0.15])
              m.cyl(0.09, 0.07, x, -0.01, z - 0.035, '#1a1a1e', { rx: 1.571 }).cyl(
                0.045,
                0.075,
                x,
                -0.01,
                z - 0.037,
                '#ffd23a',
                { rx: 1.571 },
              );
        },
        { ry: -0.35 },
      );
      m.tree(-0.5, -0.45, 0.5, '#6b8f3a').tree(0.4, -0.5, 0.44, '#7a9a3f');
    },
    weather: { kind: 'petal', ink: ['#ffb02a', '#ff4a8a', '#ffe04a'], n: 100, size: 0.022, fall: 0.2 },
  },
  // shelves that go up out of sight
  library: {
    back: ['#160b06', 0.6],
    draw(m) {
      m.land('#5a2f1a', () => 0, { rough: 0.3 });
      const C = ['#9a2a24', '#1f4a6a', '#2f6a4a', '#c9962a', '#5a2f5a', '#e0d0a8', '#7a4a2a'];
      const shelf = (x, z, ry) =>
        m.at(
          x,
          FLOOR,
          z,
          () => {
            m.box(0.6, 1.02, 0.03, 0, 0, -0.08, '#4a2814');
            for (const s of [-1, 1]) m.box(0.03, 1.02, 0.18, s * 0.3, 0, 0, '#6b3d1f');
            m.many(6, (j) => {
              m.box(0.6, 0.02, 0.18, 0, j * 0.2, 0, '#6b3d1f');
              if (j < 5) {
                let u = -0.27;
                while (u < 0.25) {
                  const w = m.any(0.025, 0.05);
                  m.box(w - 0.003, m.any(0.12, 0.165), 0.12, u + w / 2, j * 0.2 + 0.02, 0.01, m.pick(C), {
                    rough: 0.7,
                  });
                  u += w;
                }
              }
            });
          },
          { ry },
        );
      shelf(-0.42, -0.24, 0.55);
      shelf(0.42, -0.24, -0.55);
      m.at(0.05, FLOOR, 0, () => {
        for (const s of [-1, 1])
          m.tube(
            [
              [s * 0.07, 0, 0.12],
              [s * 0.07, 0.95, -0.28],
            ],
            0.012,
            '#c98a4a',
          );
        m.many(9, (i) => m.box(0.14, 0.012, 0.02, 0, 0.09 + i * 0.1, 0.083 - i * 0.042, '#c98a4a'));
      });
      m.at(-0.1, FLOOR + 0.01, 0.46, () => {
        for (const s of [-1, 1])
          m.skin(8, 4, (u, v) => [s * u * 0.24, 0.05 * Math.sin(u * 2.7), (v - 0.5) * 0.3], '#f7ecd2');
      });
      m.bot(0.36, FLOOR, 0.36, 0.3, { ry: -0.7 });
      m.ball(0.035, 0.02, 0.32, 0.06, '#ffc86a', { glow: 4, snow: 0 }).tube(
        [
          [0.02, 0.9, 0.06],
          [0.02, 0.36, 0.06],
        ],
        0.005,
        '#2a1a10',
      );
    },
    weather: { kind: 'scrap', ink: ['#f7ecd2', '#e0d0a8', '#c9962a'], n: 90, size: 0.022, fall: 0.14 },
  },
  // the name in thick glass, a day going round it
  glass: {
    back: ['#1a2f52', 0.6],
    draw(m) {
      m.land('#efe9e0', () => 0, { rough: 0.3 });
      const CLEAR = { rough: 0.02, glow: 0.35, snow: 0, r: 0.12 };
      m.word(P, 0.72, -0.24, FLOOR + 0.05, 0, '#3aa8e8', CLEAR).word(
        G,
        0.72,
        0.28,
        FLOOR + 0.05,
        -0.05,
        '#ff7a3a',
        CLEAR,
      );
      for (const [x, z, c] of [
        [-0.34, 0.4, '#8ad8ff'],
        [-0.12, 0.5, '#5ab8f0'],
        [0.3, 0.42, '#ffb07a'],
        [0.5, 0.34, '#ff8a5a'],
      ])
        m.ball([0.12, 0.004, 0.07], x, FLOOR + 0.006, z, c, { glow: 1.1, snow: 0 });
    },
    weather: {
      kind: 'square',
      ink: ['#8ad8ff', '#ffb07a', '#ffffff'],
      n: 90,
      size: 0.015,
      fall: 0.12,
      shine: 0.6,
    },
  },
  // a thing so heavy that light goes round it
  singularity: {
    back: ['#020204', 0.95],
    draw(m) {
      const hot = (x, y, z) => {
        const r = Math.hypot(x, z);
        return r < 0.4 ? '#fff0c8' : r < 0.52 ? '#ffb45a' : r < 0.64 ? '#e8742a' : '#7a2a10';
      };
      m.at(
        0,
        0.02,
        0,
        () => {
          m.skin(
            80,
            8,
            (u, v) => {
              const [a, r] = [u * 6.283, 0.32 + v * 0.42];
              return [Math.cos(a) * r, 0.006 * Math.sin(a * 9 + r * 40), Math.sin(a) * r];
            },
            hot,
            { glow: 2.4, rough: 1, snow: 0 },
          );
          m.ball(0.24, 0, 0, 0, '#000000', { rough: 1, fine: 30 });
          m.ring(0.3, 0.035, 0, 0, 0, '#ffb45a', { rx: 0, glow: 2.6, snow: 0 }).ring(
            0.255,
            0.01,
            0,
            0,
            0,
            '#fff0c8',
            { rx: 0, glow: 4, snow: 0 },
          );
        },
        { rx: 0.24, rz: 0.16 },
      );
      m.ball(0.06, 0.56, 0.42, -0.2, '#5a7ab8', { rough: 0.6 }).ball(0.02, 0.66, 0.36, -0.12, '#c9ced4');
    },
    weather: { kind: 'spark', ink: ['#ffffff', '#ffd9a0', '#a0c4ff'], n: 170, size: 0.011, fall: 0.01 },
  },
  // the sky with the roof of a dome open to it
  planisphere: {
    back: ['#070d24', 0.9],
    draw(m) {
      m.land('#16241f', (x, z) => 0.14 * Math.exp(-(x * x + z * z) * 4));
      m.cyl(0.24, 0.17, 0, FLOOR + 0.12, 0, '#d9d2c0').skin(
        24,
        10,
        (u, v) => {
          const a = 0.35 + u * 5.6;
          const b = v * 1.5;
          return [
            Math.cos(a + 1.2) * 0.24 * Math.cos(b),
            FLOOR + 0.29 + Math.sin(b) * 0.24,
            Math.sin(a + 1.2) * 0.24 * Math.cos(b),
          ];
        },
        '#c9d2dc',
        { metal: 0.5, rough: 0.3 },
      );
      m.tube(
        [
          [0, FLOOR + 0.3, 0],
          [0.2, FLOOR + 0.62, 0.18],
        ],
        0.045,
        BRASS,
        METAL,
      );
      const S = [
        [-0.6, 0.2],
        [-0.42, 0.42],
        [-0.18, 0.36],
        [0.02, 0.6],
        [0.26, 0.5],
        [0.46, 0.66],
        [0.56, 0.34],
        [0.3, 0.2],
      ].map(([x, y]) => [x, y, -0.36 + x * x * 0.4]);
      S.forEach((p, i) => {
        m.ball(0.022, ...p, '#fff4d0', { glow: 4, snow: 0 });
        if (i) m.tube([S[i - 1], p], 0.003, '#7a9ae0', { glow: 1.4, snow: 0, sides: 4 });
      });
      m.tube([S[4], S[7]], 0.003, '#7a9ae0', { glow: 1.4, snow: 0, sides: 4 })
        .pine(-0.5, 0.3, 0.3)
        .pine(0.55, 0.2, 0.26)
        .pine(-0.4, 0.5, 0.22);
    },
    weather: {
      kind: 'star',
      ink: ['#ffffff', '#ffe9b0', '#b0c8ff'],
      n: 140,
      size: 0.016,
      fall: 0.03,
      shine: 1,
    },
  },
  // a wet window at night with the street behind it
  rainpane: {
    back: ['#0a0f1c', 0.7],
    draw(m) {
      m.land('#171a24', () => 0, { rough: 0.06 });
      m.many(22, () =>
        m.ball(
          m.any(0.025, 0.075),
          m.any(-0.65, 0.65),
          m.any(FLOOR + 0.1, 0.42),
          m.any(-0.55, -0.25),
          m.pick(['#ff7a3a', '#ffc24a', '#ff3a5a', '#3ac0ff', '#7affc0']),
          { glow: 1.7, snow: 0, rough: 1 },
        ),
      );
      m.frame(1.08, 0.94, 0.06, 0.07, 0, FLOOR + 0.02, 0.1, '#e8e2d4')
        .box(0.03, 0.9, 0.04, 0, FLOOR + 0.04, 0.1, '#e8e2d4')
        .box(1.04, 0.03, 0.04, 0, FLOOR + 0.48, 0.1, '#e8e2d4')
        .box(1.16, 0.05, 0.16, 0, FLOOR, 0.14, '#d9d2c2');
      m.many(54, () => {
        const [x, y] = [m.any(-0.46, 0.46), m.any(FLOOR + 0.1, 0.45)];
        m.ball([0.011, m.any(0.012, 0.03), 0.008], x, y, 0.12, '#dff0ff', {
          rough: 0.03,
          glow: 0.4,
          snow: 0,
        });
      });
      m.cyl([0.05, 0.04], 0.09, 0.3, FLOOR + 0.05, 0.2, '#d8442a')
        .tube(
          [
            [0.3, FLOOR + 0.13, 0.2],
            [0.27, FLOOR + 0.24, 0.2],
            [0.33, FLOOR + 0.3, 0.2],
          ],
          0.01,
          '#4f8a3a',
        )
        .crown([0.07, 0.05, 0.07], 0.32, FLOOR + 0.3, 0.2, '#5a9a44');
    },
    weather: {
      kind: 'drop',
      ink: ['#bfe0ff', '#ffd9a0', '#dff0ff'],
      n: 150,
      size: 0.013,
      fall: 1.2,
      always: true,
    },
  },
  // a room whose walls have begun to breathe
  trip: {
    back: ['#3a1258', 0.6],
    draw(m) {
      const C = ['#ff5a7a', '#ffb03a', '#ffe86a', '#4ad8a0', '#3ab0f0', '#9a6af0'];
      m.land(
        (x, y, z) => C[Math.floor((Math.hypot(x, z) * 9 + Math.sin(Math.atan2(z, x) * 5) * 0.8 + 12) % 6)],
        (x, z) => 0.05 * Math.sin(Math.hypot(x, z) * 14),
        { fine: 50 },
      );
      m.many(7, (i) =>
        m.skin(
          40,
          2,
          (u, v) => {
            const a = u * 3.1416;
            const r = 0.72 - i * 0.085 + v * 0.07 + 0.03 * Math.sin(a * 6 + i);
            return [Math.cos(a) * r, FLOOR + 0.05 + Math.sin(a) * r * 1.15, -0.42 + i * 0.05];
          },
          C[i % 6],
          { rough: 0.8 },
        ),
      );
      m.at(0, FLOOR + 0.02, 0.16, () => {
        m.lathe(
          [
            [0.03, 0],
            [0.05, 0.12],
            [0.035, 0.22],
            [0.06, 0.28],
          ],
          0,
          0,
          0,
          '#fff4e0',
        );
        m.lathe(
          [
            [0.2, 0.24],
            [0.21, 0.3],
            [0.13, 0.4],
            [0, 0.43],
          ],
          0,
          0,
          0,
          '#ff4a6a',
          { rough: 0.3 },
        );
        m.many(8, (i) =>
          m.ball(
            0.026,
            Math.cos(i * 2.4) * 0.13,
            0.33 + 0.04 * Math.sin(i * 1.7),
            Math.sin(i * 2.4) * 0.13,
            '#fff4e0',
          ),
        );
      });
    },
    weather: { kind: 'bubble', ink: ['#ff9ac0', '#ffe86a', '#8af0ff'], n: 80, size: 0.03, fall: 0.3 },
  },
  // the shop inside a leaning computer, by a stream
  workshop: {
    back: ['#8fd0e8', 0.6],
    draw(m) {
      m.land('#7fb83f', (x, z) => 0.1 * Math.exp(-((x * 2) ** 2) - (z * 2) ** 2));
      m.at(
        -0.1,
        m.up(-0.1, -0.05) - 0.02,
        -0.08,
        () => {
          m.box(0.62, 0.56, 0.42, 0, 0.1, 0, '#e8ddc0')
            .box(0.5, 0.4, 0.02, 0, 0.2, 0.21, '#2a2a34')
            .box(0.44, 0.34, 0.02, 0, 0.23, 0.22, '#ffb84a', { glow: 1, snow: 0 })
            .box(0.7, 0.1, 0.5, 0, 0, 0, '#cdbf9c');
          m.box(0.2, 0.14, 0.03, -0.06, 0.24, 0.24, '#7a4a2a').ball(0.03, 0.12, 0.46, 0.24, '#fff0c0', {
            glow: 3,
          });
          m.crown([0.16, 0.08, 0.14], -0.2, 0.68, 0, '#4f9a3a').crown(
            [0.12, 0.06, 0.12],
            0.16,
            0.68,
            0.02,
            '#6fb84a',
          );
        },
        { rz: -0.1, ry: 0.3 },
      );
      m.bot(0.42, m.up(0.42, 0.26), 0.26, 0.34, { ry: -0.3 }).dog(0.2, m.up(0.2, 0.46), 0.46, 0.34, {
        ry: 0.5,
      });
      m.skin(4, 20, (u, v) => [0.62 - v * 0.2 + (u - 0.5) * 0.12, FLOOR + 0.02, -0.5 + v * 1.1], '#6fd0f0', {
        rough: 0.05,
        snow: 0,
      });
      m.tree(-0.58, 0.16, 0.44, '#4f9a3a').tree(0.32, -0.5, 0.56, '#5fae44');
    },
    weather: { kind: 'petal', ink: ['#ffb0c8', '#ffffff', '#ffe07a'], n: 110, size: 0.02, fall: 0.14 },
  },
  // a harbour with a sky full of slow bursts
  fireworks: {
    back: ['#070a1e', 0.9],
    draw(m) {
      m.land('#0c1a34', () => 0, { rough: 0.05 });
      const burst = (x, y, z, r, c) =>
        m.many(24, (i) => {
          const [a, h] = [i * 2.39996, 1 - (2 * i + 1) / 24];
          const q = Math.sqrt(1 - h * h);
          const [p, t, w] = [Math.cos(a) * q, h, Math.sin(a) * q];
          m.tube(
            [
              [x + p * r * 0.3, y + t * r * 0.3, z + w * r * 0.3],
              [x + p * r * 0.75, y + t * r * 0.75, z + w * r * 0.75],
              [x + p * r, y + t * r - 0.03, z + w * r],
            ],
            (k) => 0.003 + k * 0.004,
            c,
            { glow: 2.2, snow: 0, sides: 4, steps: 6 },
          ).ball(0.011, x + p * r, y + t * r - 0.03, z + w * r, '#ffffff', { glow: 3, snow: 0 });
        });
      burst(-0.26, 0.26, -0.1, 0.36, '#ff5a4a');
      burst(0.34, 0.4, -0.2, 0.26, '#ffc84a');
      burst(0.24, -0.02, 0.02, 0.18, '#5ac8ff');
      m.many(3, (i) =>
        m.at(
          -0.44 + i * 0.4,
          FLOOR + 0.02,
          0.36 - (i % 2) * 0.1,
          () =>
            m
              .box(0.17, 0.04, 0.08, 0, 0, 0, '#7a3a24')
              .cut(
                [
                  [0, 0],
                  [0.09, 0],
                  [0, 0.18],
                ],
                0.006,
                '#fff4e0',
                { y: 0.05 },
              )
              .ball(0.012, -0.07, 0.07, 0, '#ffd27a', { glow: 4 }),
          { ry: 0.3 * i },
        ),
      );
    },
    weather: { kind: 'spark', ink: ['#ff8a5a', '#ffd27a', '#8ad8ff'], n: 150, size: 0.013, fall: 0.14 },
  },
  // the isometric castle and its dragon
  kingdom: {
    draw(m) {
      const top = (x, z) =>
        0.05 * Math.round(3.4 * Math.max(0, fbm(x * 2.2 + 1, 1, z * 2.2, 3) + 0.45 - 0.3 * Math.hypot(x, z)));
      m.land((x, y) => (y > FLOOR + 0.03 ? '#6fa844' : '#4f8f9a'), top, { fine: 40 });
      const W = '#d9d2c2';
      const turret = (x, z, h) =>
        m
          .cyl(0.075, h, x, FLOOR + 0.1, z, W, { sides: 10 })
          .cone(0.1, 0.15, x, FLOOR + 0.1 + h, z, '#2f5fb0')
          .cyl(0.004, 0.09, x, FLOOR + 0.24 + h, z, '#555')
          .cut(
            [
              [0, 0],
              [0.07, 0.02],
              [0, 0.045],
            ],
            0.005,
            '#d8342a',
            { x, y: FLOOR + 0.285 + h, z },
          );
      turret(-0.26, -0.26, 0.42);
      turret(0.26, -0.26, 0.42);
      turret(-0.26, 0.2, 0.32);
      turret(0.26, 0.2, 0.32);
      m.box(0.5, 0.24, 0.06, 0, FLOOR + 0.1, 0.2, W)
        .box(0.5, 0.24, 0.06, 0, FLOOR + 0.1, -0.26, W)
        .box(0.06, 0.24, 0.46, -0.26, FLOOR + 0.1, 0, W)
        .box(0.06, 0.24, 0.46, 0.26, FLOOR + 0.1, 0, W)
        .many(6, (i) => m.box(0.045, 0.045, 0.065, -0.2 + i * 0.08, FLOOR + 0.34, 0.2, W));
      m.box(0.13, 0.17, 0.065, 0, FLOOR + 0.1, 0.205, '#4a2a16')
        .box(0.26, 0.46, 0.22, 0, FLOOR + 0.1, -0.06, '#efe6d2')
        .cone(0.2, 0.2, 0, FLOOR + 0.56, -0.06, '#c23a2a', { sides: 4, ry: 0.785 });
      m.at(
        0.36,
        0.38,
        0.06,
        () => {
          m.tube(
            [
              [-0.2, -0.05, 0],
              [-0.06, 0.03, 0],
              [0.08, 0, 0],
              [0.18, 0.07, 0],
            ],
            (t) => 0.014 + 0.03 * Math.sin(t * 3),
            '#c4302a',
          ).ball([0.05, 0.03, 0.03], 0.2, 0.08, 0, '#c4302a');
          for (const s of [-1, 1])
            m.skin(
              6,
              2,
              (u, v) => [0.02 - v * 0.14 + 0.05 * Math.sin(u * 9) * v, 0.03 + u * 0.13, s * u * 0.24],
              '#e8742a',
            );
        },
        { ry: 0.5 },
      );
      m.house(-0.54, 0.34, 0.14, 0.12, '#f0e2c8', '#a5432c')
        .house(0.5, 0.44, 0.13, 0.12, '#f0e2c8', '#a5432c')
        .tree(-0.58, -0.1, 0.24)
        .tree(0.6, -0.02, 0.22)
        .tree(-0.2, 0.56, 0.22);
    },
    weather: { ink: ['#ffffff', '#ffffff', '#eaf4ff'], n: 170, size: 0.014, fall: 0.14, cover: 0.4 },
  },
};
