/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds that happen outdoors.
import { P } from './initials.js';
import { fbm } from '../kit/shape.js';
import { FLOOR } from './parts.js';

const wave = (x, z, k = 6) => Math.sin(x * k + Math.sin(z * k * 0.7)) * Math.cos(z * k * 0.8);

export const nature = {
  // the bottom of the sea: a glowing jellyfish over dark sand, lights on stalks
  abyss: {
    back: ['#01060d', 0.92],
    draw(m) {
      m.land('#0a1a26', (x, z) => 0.05 * wave(x, z));
      const dome = (y, r, c, glow) =>
        m.lathe(
          [
            [r * 0.96, -0.02],
            [r, 0.06],
            [r * 0.86, 0.2],
            [r * 0.5, 0.31],
            [0, 0.35],
          ],
          0.08,
          y,
          0,
          c,
          { glow, rough: 0.2, snow: 0 },
        );
      dome(0.24, 0.32, '#2f6fd0', 0.9);
      dome(0.27, 0.19, '#ff9a6a', 1.6);
      m.many(11, (i) => {
        const a = (i / 11) * 6.28;
        const r = 0.26;
        m.tube(
          [
            [0.08 + Math.cos(a) * r, 0.24, Math.sin(a) * r],
            [0.08 + Math.cos(a) * r * 0.8, 0.02, Math.sin(a) * r * 0.8],
            [0.08 + Math.cos(a + 0.4) * r * 0.9, -0.22 - m.any(0, 0.1), Math.sin(a + 0.4) * r],
          ],
          (t) => 0.011 * (1 - t * 0.7),
          i % 2 ? '#7fe0ff' : '#5a7dff',
          { glow: 1.4, snow: 0 },
        );
      });
      m.many(9, (i) => {
        const [x, z] = [m.any(-0.7, 0.7), m.any(-0.3, 0.6)];
        const h = m.any(0.1, 0.3);
        m.tube(
          [
            [x, m.up(x, z), z],
            [x + 0.03, m.up(x, z) + h * 0.6, z],
            [x, m.up(x, z) + h, z],
          ],
          0.01,
          '#1c4a55',
        );
        m.ball(0.028, x, m.up(x, z) + h + 0.02, z, i % 3 ? '#4ff0d0' : '#ff8ab0', { glow: 3, snow: 0 });
      });
      m.stone([0.2, 0.13, 0.16], -0.5, FLOOR + 0.05, -0.2, '#15303c');
    },
    weather: { kind: 'spark', ink: ['#3fd8ff', '#5affc0', '#a08bff'], n: 110, size: 0.02, fall: 0.05 },
  },
  // a hill cut open: grass above, chambers and galleries below, ants on their way
  colony: {
    draw(m) {
      const dirt = (x, y) => (y > 0.24 ? '#6b8f3a' : fbm(x * 9, y * 9, 3, 2) > 0.1 ? '#7a4d2c' : '#8f5f38');
      m.skin(
        34,
        22,
        (u, v) => {
          const [x, y] = [(u - 0.5) * 1.5, FLOOR + v * 0.8];
          const hole = [
            [-0.32, 0.02, 0.17, 0.09],
            [0.26, -0.1, 0.2, 0.1],
            [-0.12, -0.28, 0.2, 0.08],
            [0.42, -0.32, 0.12, 0.07],
            [0, 0.18, 0.05, 0.14],
          ].reduce((a, [cx, cy, rx, ry]) => Math.max(a, 1.25 - Math.hypot((x - cx) / rx, (y - cy) / ry)), 0);
          return [
            x,
            y + (v > 0.99 ? 0.05 * Math.cos(x * 3) : 0),
            0.24 * Math.sqrt(1 - (x / 0.78) ** 2 + 0.02) - Math.min(1, hole * 2.4) * 0.2,
          ];
        },
        dirt,
        { rough: 1, twosided: false },
      );
      m.skin(
        24,
        8,
        (u, v) => [
          (u - 0.5) * 1.5,
          FLOOR + 0.8 + 0.05 * Math.cos((u - 0.5) * 4.5) + 0.02 * Math.sin(u * 40) * v,
          0.24 * Math.sqrt(1 - (((u - 0.5) * 1.5) / 0.78) ** 2 + 0.02) - v * 0.5,
        ],
        '#6f9a3a',
        { rough: 1 },
      );
      m.many(14, () => m.ball(0.026, m.any(-0.42, -0.22), m.any(-0.04, 0.03), m.any(0.1, 0.17), '#f4ecd6'));
      m.many(12, () =>
        m.ball([0.05, 0.03, 0.04], m.any(0.14, 0.4), m.any(-0.17, -0.12), m.any(0.1, 0.16), '#cfe0a0'),
      );
      const ant = (x, y, z, a) =>
        m.at(
          x,
          y,
          z,
          () =>
            m
              .ball([0.022, 0.014, 0.014], -0.03, 0, 0, '#2a120a', { rough: 0.2 })
              .ball(0.01, 0, 0, 0, '#3a1a0e')
              .ball([0.014, 0.011, 0.011], 0.025, 0.002, 0, '#2a120a', { rough: 0.2 }),
          { rz: a },
        );
      m.many(9, (i) => ant(-0.55 + i * 0.13, 0.405 + 0.05 * Math.cos((-0.55 + i * 0.13) * 3), 0.17, 0.1));
      m.many(6, () => ant(m.any(-0.2, 0.1), m.any(-0.3, -0.24), 0.13, m.any(-0.5, 0.5)));
      m.many(8, (i) =>
        m.cut(
          [
            [0, 0],
            [0.05, 0.03],
            [0.03, 0.09],
            [-0.03, 0.08],
          ],
          0.006,
          '#5fae34',
          { x: -0.5 + i * 0.13, y: 0.43, z: 0.17, rz: m.any(-0.5, 0.5) },
        ),
      );
    },
    weather: { kind: 'ant', ink: ['#2a1109', '#4a1f10', '#1a0a05'], n: 100, size: 0.03, fall: 0.25 },
  },
  // raked sand round three stones and a small pine
  garden: {
    draw(m) {
      const stones = [
        [-0.2, -0.12, 0.2],
        [0.34, 0.16, 0.13],
      ];
      m.land(
        '#cdbd9f',
        (x, z) => {
          const near = Math.min(...stones.map(([a, b, r]) => Math.hypot(x - a, z - b) - r));
          return 0.013 * Math.sin((near < 0.22 ? near : z + near * 0.3) * 62);
        },
        { r: 0.9 },
      );
      m.stone([0.17, 0.26, 0.14], -0.22, FLOOR + 0.1, -0.12, '#5e6467')
        .stone([0.12, 0.1, 0.1], -0.02, FLOOR + 0.03, -0.02, '#73797a')
        .stone([0.12, 0.09, 0.1], 0.34, FLOOR + 0.03, 0.16, '#676d70');
      m.ball([0.26, 0.04, 0.2], -0.18, FLOOR, -0.1, '#5d7a35', { rough: 1 }).ball(
        [0.17, 0.03, 0.14],
        0.34,
        FLOOR,
        0.16,
        '#5d7a35',
        { rough: 1 },
      );
      m.tube(
        [
          [0.4, FLOOR, -0.4],
          [0.32, -0.2, -0.38],
          [0.42, 0.05, -0.36],
          [0.2, 0.22, -0.3],
        ],
        (t) => 0.035 * (1 - t * 0.6),
        '#4a3524',
      );
      for (const [x, y, z, r] of [
        [0.16, 0.25, -0.28, 0.17],
        [0.45, 0.12, -0.36, 0.17],
        [0.36, 0.4, -0.38, 0.15],
      ])
        m.crown([r, r * 0.36, r], x, y, z, '#2f5a3a');
      m.box(0.02, 0.02, 0.6, -0.55, FLOOR + 0.02, 0.3, '#8a5a34', { ry: 0.5 });
    },
    weather: { kind: 'petal', ink: ['#f6c7d0', '#fbe3e6', '#eeb0bf'], n: 120, size: 0.024, fall: 0.14 },
  },
  // a flock at dusk over still water
  murmur: {
    back: ['#d99a5a', 0.55],
    draw(m) {
      m.land('#5a4630', () => 0, { rough: 0.08, metal: 0.4 });
      m.many(420, (i) => {
        const t = (i / 420) * 6.28 * 2;
        const [k, j] = [m.any(-1, 1), m.any(-1, 1)];
        const [x, y, z] = [
          0.5 * Math.sin(t) + k * 0.12,
          0.24 + 0.17 * Math.sin(t * 2 + 0.6) + j * 0.08,
          0.26 * Math.cos(t) + k * j * 0.1,
        ];
        m.at(
          x,
          y,
          z,
          () =>
            m.skin(
              2,
              1,
              (u, v) => [(u - 0.5) * 0.06, Math.abs(u - 0.5) * 0.035, (v - 0.5) * 0.018],
              '#1a1420',
              { rough: 1, snow: 0 },
            ),
          { ry: t, rz: k },
        );
      });
      m.many(5, (i) => m.box(0.03, 0.14, 0.03, 0.62 - i * 0.12, FLOOR, 0.2 + i * 0.02, '#3a2c20')).box(
        0.6,
        0.02,
        0.1,
        0.4,
        FLOOR + 0.12,
        0.24,
        '#4c3a2a',
      );
      m.many(26, () => {
        const [x, z] = [m.any(-0.8, -0.3), m.any(-0.3, 0.35)];
        m.tube(
          [
            [x, FLOOR, z],
            [x + 0.02, FLOOR + 0.12, z],
            [x + 0.05, FLOOR + 0.2, z],
          ],
          0.005,
          '#5a4a24',
          { steps: 4, sides: 4 },
        );
      });
    },
    weather: { kind: 'petal', ink: ['#1a1420', '#2a2230', '#1a1420'], n: 160, size: 0.016, fall: 0.03 },
  },
  // a leopard lying on pink
  morphogen: {
    back: ['#ff3d8a', 0.75],
    draw(m) {
      m.land('#19a58c', () => 0, { rough: 0.5 });
      const fur = (x, y, z) => {
        const n = fbm(x * 19 + 3, y * 19, z * 19, 2);
        return y < FLOOR + 0.06
          ? '#f4e2bd'
          : Math.abs(n - 0.16) < 0.05
            ? '#2a1408'
            : n > 0.16
              ? '#b8742a'
              : '#e0a24a';
      };
      const pelt = { rough: 0.8, fine: 56 };
      const o = { rough: 0.8 };
      m.ball([0.44, 0.19, 0.2], -0.08, FLOOR + 0.18, 0, fur, pelt)
        .ball([0.22, 0.2, 0.2], 0.24, FLOOR + 0.24, 0, fur, pelt)
        .ball([0.2, 0.18, 0.2], -0.42, FLOOR + 0.17, 0, fur, pelt);
      m.ball([0.13, 0.17, 0.13], 0.36, FLOOR + 0.42, 0.02, fur, o).ball(
        [0.15, 0.14, 0.14],
        0.42,
        FLOOR + 0.58,
        0.06,
        fur,
        o,
      );
      m.ball([0.08, 0.06, 0.08], 0.47, FLOOR + 0.54, 0.17, '#f7ead0', o).ball(
        [0.026, 0.018, 0.02],
        0.49,
        FLOOR + 0.57,
        0.245,
        '#1b0c08',
      );
      for (const s of [-1, 1]) {
        m.ball([0.05, 0.055, 0.025], 0.4 + s * 0.11, FLOOR + 0.7, 0.03, '#b9782c', o)
          .ball(0.022, 0.45 + s * 0.055, FLOOR + 0.62, 0.175 - s * 0.02, '#ffd23a', { glow: 0.5, rough: 0.1 })
          .ball(0.011, 0.455 + s * 0.055, FLOOR + 0.62, 0.194 - s * 0.02, '#0a0503', { rough: 0.05 });
        m.tube(
          [
            [0.26, FLOOR + 0.12, s * 0.14],
            [0.45, FLOOR + 0.05, 0.16 + s * 0.1],
            [0.62, FLOOR + 0.045, 0.2 + s * 0.1],
          ],
          (t) => 0.06 - t * 0.012,
          fur,
          o,
        );
      }
      m.tube(
        [
          [-0.58, FLOOR + 0.12, 0],
          [-0.72, FLOOR + 0.08, 0.16],
          [-0.58, FLOOR + 0.07, 0.36],
          [-0.36, FLOOR + 0.09, 0.42],
        ],
        (t) => 0.036 - t * 0.008,
        (x, y, z) => (Math.sin(x * 34 + z * 26) > 0.1 ? '#2a1408' : '#e0a24a'),
        o,
      );
    },
    weather: { kind: 'ring', ink: ['#2a1408', '#c98a3a', '#ffffff'], n: 90, size: 0.03, fall: 0.2 },
  },
  // the side of something asleep, with a village-sized breath of fur
  asleep: {
    draw(m) {
      const back = (x, z) =>
        0.5 * Math.exp(-(((x + 0.12) / 0.52) ** 2) - (z / 0.46) ** 2) +
        0.26 * Math.exp(-(((x - 0.52) / 0.2) ** 2) - ((z - 0.12) / 0.2) ** 2);
      const fur = (x, y, z) => (Math.sin(x * 21 + Math.sin(z * 9) * 1.4) > 0.45 ? '#7a3312' : '#d9822f');
      m.land(fur, back, { rough: 1 });
      m.many(900, () => {
        const [a, r] = [m.any(0, 6.28), 0.86 * Math.sqrt(m.rand())];
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        const y = m.up(x, z);
        const l = m.any(0.05, 0.09);
        m.skin(
          1,
          1,
          (u, v) => [
            x - v * l * 0.9 + (u - 0.5) * 0.02 * (1 - v),
            y + v * l * 0.55,
            z + v * l * 0.3 + (u - 0.5) * 0.01,
          ],
          fur(x, y, z),
          { rough: 1, twosided: false },
        );
      });
      for (const s of [-1, 1])
        m.cone(0.07, 0.13, 0.56 + s * 0.02, m.up(0.5, 0.12) - 0.02, 0.12 + s * 0.12, '#8a3d16', {
          rx: s * 0.2,
        });
      m.tube(
        [
          [0.63, -0.3, 0.17],
          [0.67, -0.315, 0.22],
          [0.66, -0.3, 0.27],
        ],
        0.007,
        '#2a0f05',
      );
    },
    weather: {
      kind: 'star',
      ink: ['#ffe9b0', '#ffd27a', '#ffffff'],
      n: 70,
      size: 0.022,
      fall: 0.06,
      shine: 0.7,
    },
  },
  // a green sea of spores with a ship on it and a moon too near
  spores: {
    back: ['#6fb7b0', 0.5],
    draw(m) {
      m.land(
        (x, y) => (y > FLOOR + 0.02 ? '#2fae63' : '#12784a'),
        (x, z) => 0.06 * wave(x + 0.2, z, 7),
        { rough: 0.95 },
      );
      m.ball(0.17, 0.42, 0.42, -0.42, '#cfe6dc', { rough: 1 });
      m.at(
        -0.08,
        FLOOR + 0.07,
        0.1,
        () => {
          m.skin(
            12,
            6,
            (u, v) => {
              const x = (u - 0.5) * 0.62;
              const w = 0.12 * (1 - (2 * u - 1) ** 4) * Math.sin((0.15 + v * 0.7) * 3.14);
              return [x, -0.05 + Math.abs(v - 0.5) * 0.24 + 0.09 * (2 * u - 1) ** 2, (v - 0.5) * w * 3];
            },
            '#6b3d1f',
          );
          m.cyl(0.013, 0.72, 0.03, 0, 0, '#4a2a16').cyl(0.01, 0.5, -0.2, 0, 0, '#4a2a16');
          const sail = (x, y, w, h) =>
            m.skin(
              5,
              6,
              (u, v) => [x + 0.08 * Math.sin(v * 3.14), y + v * h, (u - 0.5) * w * (1 - v * 0.25)],
              '#fbf3df',
              { rough: 0.9 },
            );
          sail(0.03, 0.12, 0.42, 0.3);
          sail(0.03, 0.45, 0.3, 0.2);
          sail(-0.2, 0.12, 0.3, 0.26);
        },
        { ry: 0.5, rz: 0.05 },
      );
      m.many(5, (i) =>
        m.tube(
          [
            [-0.5 + i * 0.05, FLOOR, 0.5 - i * 0.04],
            [-0.52 + i * 0.07, FLOOR + 0.12, 0.5 - i * 0.04],
            [-0.45 + i * 0.05, FLOOR + 0.2 + i * 0.02, 0.48 - i * 0.04],
          ],
          0.012,
          '#8fe08a',
        ),
      );
    },
    weather: { ink: ['#7dffa8', '#4fe08a', '#c8ffd0'], n: 220, size: 0.014, fall: 0.08, shine: 0.5 },
  },
  // a valley where a hut, a tower and a dinosaur stand at the same time
  tide: {
    draw(m) {
      m.land(
        (x, y, z) =>
          Math.abs(z - 0.25 * Math.sin(x * 3)) < 0.09
            ? '#4f93a8'
            : fbm(x * 6, 1, z * 6, 2) > 0
              ? '#6f9a3c'
              : '#4f7f2e',
        (x, z) => 0.1 * Math.min(1, Math.max(0, Math.abs(z - 0.25 * Math.sin(x * 3)) - 0.08) * 2.4),
      );
      m.cone(0.13, 0.2, -0.5, m.up(-0.5, 0.42), 0.42, '#a37b45').house(
        0.42,
        0.45,
        0.2,
        0.16,
        '#e8dcc0',
        '#a5432c',
        { ry: -0.4 },
      );
      m.box(0.13, 0.62, 0.13, 0.52, m.up(0.52, -0.3), -0.3, '#9fc3d6', { rough: 0.1 }).box(
        0.1,
        0.4,
        0.1,
        0.34,
        m.up(0.34, -0.46),
        -0.46,
        '#7f9fb8',
        { rough: 0.1 },
      );
      const green = { rough: 0.7 };
      m.ball([0.2, 0.13, 0.12], -0.28, FLOOR + 0.28, -0.32, '#5c7a4a', green).tube(
        [
          [-0.12, FLOOR + 0.32, -0.32],
          [0.02, FLOOR + 0.5, -0.32],
          [0.06, FLOOR + 0.78, -0.3],
          [0.16, FLOOR + 0.8, -0.28],
        ],
        (t) => 0.055 - 0.02 * t,
        '#5c7a4a',
        green,
      );
      m.tube(
        [
          [-0.44, FLOOR + 0.28, -0.32],
          [-0.62, FLOOR + 0.2, -0.3],
          [-0.74, FLOOR + 0.24, -0.2],
        ],
        (t) => 0.06 * (1 - t * 0.85),
        '#5c7a4a',
        green,
      );
      for (const [x, z] of [
        [-0.38, -0.25],
        [-0.38, -0.39],
        [-0.18, -0.25],
        [-0.18, -0.39],
      ])
        m.cyl(0.032, 0.22, x, FLOOR + 0.03, z, '#4f6c40');
      m.tree(-0.1, 0.55, 0.3).tree(0.1, -0.55, 0.32).tree(-0.66, 0.1, 0.28);
    },
    weather: { kind: 'petal', ink: ['#a5c85a', '#e8d86a', '#ffffff'], n: 110, size: 0.02, fall: 0.12 },
  },
  // autumn, before the leaves let go
  woods: {
    draw(m) {
      m.land(
        (x, y, z) => (fbm(x * 12, 2, z * 12, 2) > 0 ? '#9a5520' : '#5d3417'),
        (x, z) => 0.05 * Math.sin(x * 4) * Math.cos(z * 3),
      );
      m.many(11, (i) => {
        const [a, r] = [i * 2.4, 0.16 + 0.6 * Math.sqrt(i / 11)];
        m.tree(
          Math.cos(a) * r,
          Math.sin(a) * r,
          m.any(0.66, 1) * (1.12 - r * 0.5),
          m.pick(['#c9571a', '#d98a22', '#9a3a14', '#a8892a']),
          { wide: 0.4 },
        );
      });
      m.cyl(0.02, 0.05, 0.1, FLOOR + 0.02, 0.62, '#efe0c4').lathe(
        [
          [0.05, 0],
          [0.045, 0.03],
          [0, 0.05],
        ],
        0.1,
        FLOOR + 0.06,
        0.62,
        '#c23a22',
      );
    },
    weather: { kind: 'petal', ink: ['#d9691e', '#e0a02a', '#8f3a16'], n: 170, size: 0.03, fall: 0.2 },
  },
  // clouds from above, low sun
  cumulus: {
    back: ['#5d7ba6', 0.7],
    draw(m) {
      m.many(24, (i) => {
        const [a, r] = [i * 2.4, 0.78 * Math.sqrt(i / 24)];
        m.puff(Math.cos(a) * r, FLOOR + 0.02 + 0.1 * Math.sin(i), Math.sin(a) * r, 0.24, '#e9dcd6', { n: 5 });
      });
      m.puff(-0.24, -0.1, -0.1, 0.27, '#fff1e2', { n: 8 })
        .puff(-0.2, 0.17, -0.12, 0.2, '#fff6ea', { n: 7 })
        .puff(-0.12, 0.36, -0.12, 0.11, '#ffffff', { n: 5 });
      m.at(
        0.36,
        0.12,
        0.2,
        () =>
          m
            .ball([0.17, 0.03, 0.03], 0, 0, 0, '#ffffff', { rough: 0.2 })
            .box(0.06, 0.008, 0.4, 0, 0, 0, '#dfe6ee')
            .box(0.03, 0.09, 0.008, -0.15, 0.01, 0, '#e2562e')
            .box(0.03, 0.006, 0.13, -0.15, 0.03, 0, '#dfe6ee'),
        { ry: -0.5, rz: 0.12 },
      );
    },
    weather: { ink: ['#ffffff', '#ffe9d6', '#ffffff'], n: 150, size: 0.022, fall: 0.03 },
  },
  // warm wire and the heat that climbs off it
  air: {
    back: ['#c3c9cd', 0.8],
    draw(m) {
      m.land('#d9dcde', () => 0, { rough: 0.7 });
      m.word(P, 0.72, 0, FLOOR + 0.05, 0, '#e8743a', { r: 0.045, glow: 1.1, rough: 0.2 });
      for (const [i, x] of [-0.24, -0.1, 0.04, 0.18].entries())
        m.skin(
          3,
          26,
          (u, v) => {
            const s = 0.05 + v * 0.07;
            return [
              x + 0.09 * Math.sin(v * 7 + i * 1.3) * v + (u - 0.5) * s,
              FLOOR + 0.7 + v * 0.5 * (1 - i * 0.08),
              0.05 * Math.cos(v * 6 + i) + (u - 0.5) * 0.03,
            ];
          },
          '#f7f9fa',
          { rough: 0.3 },
        );
    },
    weather: { ink: ['#ffffff', '#f0f4f6', '#ffffff'], n: 90, size: 0.016, fall: 0.06, rise: true },
  },
  // animals painted on rock, one lamp
  cave: {
    back: ['#0a0604', 0.7],
    draw(m) {
      const rock = (x, z) => 0.03 * wave(x, z, 9);
      m.land('#4a3626', rock);
      m.skin(
        30,
        20,
        (u, v) => {
          const a = (u - 0.5) * 2.7;
          const r = 0.8 - 0.12 * fbm(u * 6, v * 5, 1, 3) - Math.max(0, v - 0.55) ** 2 * 1.5;
          return [Math.sin(a) * r, FLOOR + v * 1.02, -Math.cos(a) * r * 0.8 + v * v * 0.2];
        },
        (x, y, z) => (fbm(x * 5, y * 5, z * 5, 3) > 0 ? '#a5794e' : '#83593a'),
        { rough: 1 },
      );
      const beast = (x, y, s, c, ry) =>
        m.at(
          x,
          y,
          -0.44,
          () => {
            m.cut(
              [
                [-0.2, 0],
                [-0.17, 0.1],
                [-0.05, 0.15],
                [0.07, 0.13],
                [0.15, 0.2],
                [0.19, 0.17],
                [0.25, 0.06],
                [0.2, 0.05],
                [0.14, 0.02],
                [0.12, -0.05],
                [0.05, -0.02],
                [-0.1, -0.03],
              ],
              0.012,
              c,
              { rough: 1, snow: 0 },
            );
            for (const [u, w] of [
              [-0.17, -0.24],
              [-0.12, -0.21],
              [-0.08, -0.17],
              [0.06, -0.1],
              [0.11, -0.05],
              [0.15, 0.02],
            ])
              m.tube(
                [
                  [u, -0.01, 0],
                  [w * 0.4 + u * 0.6, -0.09, 0],
                  [w, -0.17, 0],
                ].map(([p, h, d]) => [p, h, d + 0.004]),
                0.011,
                c,
                { rough: 1, sides: 4 },
              );
            m.tube(
              [
                [0.17, 0.18, 0],
                [0.19, 0.25, 0],
                [0.24, 0.27, 0],
              ],
              0.007,
              c,
              { sides: 4 },
            );
          },
          { s, ry },
        );
      beast(-0.2, 0.12, 1.1, '#5a1a0c', 0.22);
      beast(0.3, 0.02, 0.8, '#1d1210', -0.35);
      m.lathe(
        [
          [0.07, 0],
          [0.1, 0.03],
          [0.09, 0.05],
          [0.05, 0.035],
          [0, 0.035],
        ],
        0.1,
        FLOOR + 0.02,
        0.3,
        '#8d8274',
      ).ball([0.022, 0.06, 0.022], 0.1, FLOOR + 0.12, 0.3, '#ffb24a', { glow: 4, snow: 0 });
    },
    weather: {
      kind: 'spark',
      ink: ['#ff9a3a', '#ffbf6a', '#c9501a'],
      n: 60,
      size: 0.018,
      fall: 0.16,
      rise: true,
    },
  },
  // dry paving that shows a drawing once it is wet
  petrichor: {
    draw(m) {
      m.land('#5a4433', () => 0);
      const wet = (x, z) =>
        Math.abs(Math.hypot(x, z) - 0.42) < 0.05 || Math.abs(Math.hypot(x - 0.02, z) - 0.2) < 0.04;
      m.many(150, (i) => {
        const [a, r] = [i * 2.39996, 0.8 * Math.sqrt((i + 0.5) / 150)];
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        m.cyl(
          0.062,
          0.05,
          x,
          FLOOR + m.any(0, 0.012),
          z,
          wet(x, z) ? '#e6cfa6' : m.pick(['#8d6d4d', '#80603f', '#97775a']),
          { sides: 6, rough: wet(x, z) ? 0.9 : 0.25, ry: a },
        );
      });
      m.puff(0, 0.5, 0, 0.3, '#8f97a3', { n: 8 })
        .puff(0.26, 0.46, -0.05, 0.2, '#a3aab5', { n: 6 })
        .puff(-0.28, 0.45, 0.02, 0.2, '#7e8692', { n: 6 });
    },
    weather: {
      kind: 'drop',
      ink: ['#bfe0ff', '#dff0ff', '#9fc8f0'],
      n: 170,
      size: 0.014,
      fall: 1.4,
      always: true,
    },
  },
  // layers of earth with a skeleton in them
  fossil: {
    draw(m) {
      const bands = ['#c98f5a', '#a5623a', '#d9b27c', '#7d4a32', '#b9774a'];
      m.land('#b98a5a', () => 0);
      m.skin(
        26,
        26,
        (u, v) => {
          const x = (u - 0.5) * 1.35;
          const step = Math.floor(v * 5) / 5;
          return [x, FLOOR + v * 0.72, -0.12 - step * 0.35 + 0.03 * fbm(x * 6, v * 9, 1, 2)];
        },
        (x, y) => bands[Math.floor(((y - FLOOR) / 0.72) * 4.99)] ?? bands[4],
        { rough: 1 },
      );
      const bone = { rough: 0.6 };
      m.tube(
        [
          [-0.5, -0.3, 0.12],
          [-0.25, -0.12, 0.1],
          [0, -0.06, 0.1],
          [0.22, -0.12, 0.12],
          [0.36, 0.02, 0.12],
        ],
        0.022,
        '#f3e6c8',
        bone,
      );
      m.many(9, (i) => {
        const x = -0.26 + i * 0.056;
        m.tube(
          [
            [x, -0.1, 0.12],
            [x + 0.03, -0.18, 0.24],
            [x + 0.02, -0.32, 0.22],
          ],
          0.011,
          '#f0e0be',
          bone,
        );
      });
      m.ball([0.12, 0.09, 0.075], 0.44, 0.1, 0.13, '#f6ead0', bone)
        .ball([0.09, 0.03, 0.05], 0.56, 0.05, 0.14, '#f3e6c8', bone)
        .ball(0.026, 0.45, 0.12, 0.2, '#3a2014');
      for (const [x, d] of [
        [-0.24, -0.1],
        [0.2, 0.06],
      ])
        m.tube(
          [
            [x, -0.12, 0.14],
            [x + d, -0.28, 0.22],
            [x + d * 0.4, -0.43, 0.26],
          ],
          0.018,
          '#f0e0be',
          bone,
        );
      m.cyl(0.012, 0.3, 0.62, FLOOR, 0.35, '#8a5a30', { rz: 0.5 }).box(
        0.09,
        0.05,
        0.02,
        0.5,
        FLOOR + 0.27,
        0.35,
        '#caa24a',
        { rz: 0.5 },
      );
    },
    weather: { ink: ['#e0b988', '#c99a66', '#f0d8b0'], n: 180, size: 0.011, fall: 0.3 },
  },
};
