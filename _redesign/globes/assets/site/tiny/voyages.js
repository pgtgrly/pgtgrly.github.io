/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

// High passes, the harbour and the skies.
import { brass, cream, ink, gold, lamp, wire, fine, ray, tau, scatter } from './enamel.js';
import { FLOOR } from './parts.js';

const scarlet = '#d72a18';
const mist = '#eaf4ff';
const ocean = '#126b83';

function yacht(m, x, z, s, cloth) {
  m.at(
    x,
    FLOOR + 0.1,
    z,
    () => {
      m.cut(
        [
          [-0.43, 0.07],
          [0.44, 0.1],
          [0.29, -0.04],
          [-0.31, -0.04],
        ],
        0.17,
        ink,
      )
        .box(0.73, 0.025, 0.18, 0, 0.05, 0, cream)
        .cyl(0.012, 0.88, -0.04, 0.02, 0, brass, gold)
        .cut(
          [
            [-0.04, 0.9],
            [-0.04, 0.83],
            [-0.22, 0.87],
          ],
          0.011,
          scarlet,
        );
      for (const side of [-1, 1]) {
        const h = side > 0 ? 0.69 : 0.61;
        // Wind bows the leech, the trailing edge of the sail.
        m.skin(
          6,
          9,
          (u, v) => {
            const belly = Math.sin(u * Math.PI) * (0.12 - 0.1 * v);
            return [-0.04 + side * (0.018 + (0.43 - 0.42 * v) * u), 0.14 + h * v + 0.025 * u, belly + 0.02];
          },
          (_, y) => (side < 0 ? mist : y > 0.52 && y < 0.6 ? cream : cloth),
        );
      }
      m.tube(
        [
          [-0.52, -0.03, 0.06],
          [-0.19, -0.04, 0.14],
          [0.23, -0.04, 0.12],
          [0.45, 0.04, 0.04],
        ],
        0.018,
        mist,
        wire,
      );
    },
    { s, ry: -0.32, rz: 0.07 },
  );
}

export const voyages = {
  funicular: {
    back: ['#5ca7c0', 0.88],
    draw(m) {
      m.land('#ccdeef', (x, z) => 0.18 * Math.max(0, -x - z));
      m.cut(
        [
          [-0.54, -0.38],
          [-0.33, 0.08],
          [-0.17, -0.02],
          [0.14, 0.44],
          [0.28, 0.24],
          [0.35, 0.27],
          [0.61, -0.34],
        ],
        0.16,
        '#4b6581',
        { z: -0.33 },
      );
      m.cut(
        [
          [-0.04, 0.18],
          [0.14, 0.44],
          [0.32, 0.18],
          [0.23, 0.23],
          [0.2, 0.14],
          [0.13, 0.26],
          [0.05, 0.18],
          [0.08, 0.3],
        ],
        0.04,
        mist,
        { z: -0.235 },
      );
      m.tube(
        [
          [-0.73, 0.27, 0],
          [-0.16, 0.34, 0],
          [0.53, 0.56, 0],
        ],
        0.013,
        ink,
        wire,
      );
      for (const x of [-0.55, 0.43, 0.51]) m.pine(x, x * 0.19, x < 0 ? 0.32 : 0.48);
      m.at(
        -0.14,
        0.02,
        0.03,
        () => {
          for (const x of [-0.11, 0.11]) m.box(0.026, 0.16, 0.035, x, 0.18, 0, ink, { rz: x * 1.8 });
          m.box(0.5, 0.36, 0.29, 0, -0.18, 0, scarlet, { rough: 0.31 })
            .box(0.53, 0.045, 0.32, 0, 0.16, 0, cream)
            .box(0.51, 0.034, 0.3, 0, -0.06, 0, cream);
          for (const x of [-0.16, 0, 0.16])
            m.box(0.139, 0.153, 0.302, x, -0.014, 0, '#143451', { rough: 0.14 });
          for (const z of [-0.07, 0.07]) m.box(0.514, 0.15, 0.113, 0, -0.012, z, '#214863');
          ray(m, 0.03, 0, -0.114, 0.157, 0.018, '#fff6ad', 1.4);
        },
        { ry: 0.42 },
      );
    },
    weather: scatter('snow', [mist], 135, 0.017, { cover: 0.64 }),
  },
  dirigible: {
    back: ['#b7654e', 0.83],
    draw(m) {
      for (const [x, y, z, r] of [
        [-0.42, -0.32, 0.13, 0.25],
        [0.29, -0.36, -0.13, 0.37],
        [-0.19, 0.47, -0.25, 0.18],
      ])
        m.puff(x, y, z, r, cream, { n: 5, flat: 0.57, fine: 7 });
      m.at(
        0.035,
        0.115,
        0.02,
        () => {
          m.skin(
            18,
            32,
            (u, v) => {
              const t = Math.PI * (u - 0.5),
                a = tau * v,
                r = 0.211 * Math.cos(t);
              return [0.53 * Math.sin(t), r * Math.sin(a), r * Math.cos(a)];
            },
            (x, y, z, k) => ['#9f261c', scarlet, cream, brass][Math.floor(k / 19) % 4],
            { twosided: false, rough: 0.39 },
          );
          for (const x of [-0.33, -0.13, 0.13, 0.33]) {
            const r = 0.215 * Math.sqrt(1 - (x / 0.53) ** 2);
            m.ring(r, 0.009, x, 0, 0, brass, { ...gold, rx: 0, ry: Math.PI / 2 });
          }
          for (const s of [-1, 1]) {
            m.cut(
              [
                [-0.29, 0],
                [-0.57, 0.225 * s],
                [-0.51, 0],
              ],
              0.047,
              scarlet,
            );
            m.tube(
              [
                [s * 0.21, -0.13, 0.08],
                [s * 0.105, -0.284, 0.055],
              ],
              0.008,
              brass,
              wire,
            );
          }
          m.box(0.28, 0.085, 0.14, 0, -0.328, 0, '#713923').box(
            0.301,
            0.022,
            0.147,
            0,
            -0.26,
            0,
            brass,
            gold,
          );
          for (const x of [-0.08, 0, 0.08]) m.box(0.041, 0.037, 0.018, x, -0.31, 0.066, '#ffdd73', lamp);
          m.ball(0.044, 0.533, 0, 0, brass, { ...gold, ...fine });
        },
        { rz: 0.13, ry: -0.34 },
      );
    },
    weather: scatter('spark', ['#ffd179', cream], 71, 0.012, { rise: true }),
  },
  regatta: {
    back: ['#64b2cf', 0.86],
    draw(m) {
      m.land('#0e9b9e', (x, z) => 0.055 + 0.038 * Math.cos(14 * z + x * 6), { rough: 0.22 });
      ray(m, 0.112, 0.26, 0.39, -0.43, 0.028, '#ffd57a', 0.36);
      yacht(m, 0.34, -0.29, 0.75, '#ffb222');
      yacht(m, -0.125, 0.1, 1.11, scarlet);
      m.cyl([0.065, 0.04], 0.138, 0.43, -0.43, 0.29, '#ff7d1e').cyl(0.058, 0.026, 0.43, -0.368, 0.29, cream);
      for (let i = 0; i < 7; i++) {
        const x = m.any(-0.46, 0.33),
          z = m.any(0.3, 0.51);
        m.box(0.15, 0.012, 0.018, x, m.up(x, z) + 0.014, z, mist, { glow: 0.55 });
      }
    },
    weather: scatter('drop', [mist, '#87defe'], 82, 0.015),
  },
  aurora: {
    back: ['#131947', 0.82],
    draw(m) {
      m.land('#133b57', () => 0.012, { rough: 0.18 });
      m.skin(
        32,
        9,
        (u, v) => {
          const x = (u - 0.5) * 1.18;
          return [x, 0.255 + 0.29 * v + 0.086 * Math.sin(10 * u + 2 * v), -0.255 + 0.13 * Math.sin(17 * u)];
        },
        (x, y) => (y > 0.49 ? '#7263d7' : y < 0.283 ? '#4dffda' : '#13a990'),
        { glow: 1.02 },
      );
      m.cut(
        [
          [-0.67, -0.42],
          [-0.46, 0.09],
          [-0.37, -0.04],
          [-0.19, 0.14],
          [-0.04, -0.11],
          [0.22, 0.095],
          [0.64, -0.4],
        ],
        0.16,
        '#2b3757',
        { z: -0.18 },
      );
      m.cut(
        [
          [-0.32, -0.04],
          [-0.19, 0.15],
          [-0.105, 0.01],
          [-0.206, 0.053],
          [-0.218, 0.015],
          [-0.27, 0.048],
        ],
        0.018,
        mist,
        { z: -0.09 },
      );
      m.at(0.23, FLOOR, 0.14, () => {
        m.cyl([0.136, 0.078], 0.509, 0, 0, 0, cream)
          .cyl([0.115, 0.103], 0.108, 0, 0.208, 0, scarlet)
          .cyl(0.12, 0.031, 0, 0.498, 0, ink)
          .cyl(0.074, 0.117, 0, 0.52, 0, '#ffc95f', lamp)
          .cone(0.115, 0.139, 0, 0.633, 0, scarlet);
        m.cut(
          [
            [-0.03, 0.609],
            [-0.58, 0.64],
            [-0.62, 0.478],
            [0, 0.563],
          ],
          0.016,
          '#ffd581',
          { glow: 0.58, z: -0.018 },
        );
      });
      m.house(-0.25, 0.29, 0.221, 0.173, '#aa3625', mist, { ry: 0.43 });
    },
    weather: scatter('snow', ['#c9ffff', mist], 98, 0.012, { always: true }),
  },
  heliostat: {
    back: ['#db7447', 0.8],
    draw(m) {
      m.land('#cf6238', () => 0.021);
      ray(m, 0.185, -0.195, 0.337, -0.36, 0.042, '#ffbd41', 1.6);
      m.cut(
        [
          [-0.68, -0.4],
          [-0.6, -0.12],
          [-0.39, -0.12],
          [-0.36, 0.052],
          [-0.23, 0.025],
          [-0.16, -0.2],
          [0.24, -0.25],
          [0.32, 0.044],
          [0.51, 0.041],
          [0.67, -0.33],
        ],
        0.16,
        '#8e3f33',
        { z: -0.34 },
      );
      m.cyl([0.081, 0.045], 0.821, 0.12, FLOOR, -0.09, cream).box(
        0.134,
        0.15,
        0.137,
        0.12,
        0.291,
        -0.09,
        '#ffdb60',
        lamp,
      );
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const x = -0.365 + i * 0.303 + j * 0.046,
            z = 0.4 - 0.192 * j,
            y = -0.295 + j * 0.081;
          m.cyl(0.017, y - FLOOR, x, FLOOR, z, ink, { sides: 7 });
          m.at(
            x,
            y,
            z,
            () => {
              m.box(0.24, 0.152, 0.031, 0, -0.076, 0, brass, gold)
                .box(0.215, 0.128, 0.013, 0, -0.064, 0.023, '#75c8dd', {
                  metal: 0.2,
                  rough: 0.16,
                  glow: 0.31,
                })
                .box(0.018, 0.129, 0.009, 0, -0.064, 0.032, cream, { glow: 0.42 });
            },
            { rx: -0.45, ry: -x * 0.8 },
          );
          if (j === 1)
            m.tube(
              [
                [x, y, z],
                [0.12, 0.35, -0.089],
              ],
              0.006,
              '#fff192',
              { ...wire, glow: 1 },
            );
        }
    },
    weather: scatter('spark', [cream, brass], 71, 0.016, { rise: true }),
  },
  transit: {
    back: ['#3d6279', 0.78],
    draw(m) {
      // Three enamel lines and porcelain interchanges, seen through the ticket.
      m.cut(
        [
          [-0.49, -0.18],
          [-0.49, 0.395],
          [-0.405, 0.492],
          [0.42, 0.492],
          [0.51, 0.39],
          [0.51, -0.18],
        ],
        0.074,
        '#d37d48',
        { z: -0.365, rz: 0.128 },
      );
      for (const [i, c] of [scarlet, '#086c71', '#ffce4f'].entries()) {
        const y = 0.216 + i * 0.093;
        m.tube(
          [
            [-0.49, y, -0.27],
            [-0.22, y, -0.27],
            [0.03, y - 0.2, -0.27],
            [0.49, y - 0.2, -0.27],
          ],
          0.023,
          c,
          { steps: 16 },
        );
        for (const x of [-0.32, 0.25])
          ray(m, 0.034, x, y + (x > 0 ? -0.21 : 0.01), -0.25, 0.038, cream, 0.26);
      }
      for (const x of [-0.16, 0.16]) m.box(0.03, 0.04, 1.16, x, FLOOR, -0.04, ink);
      for (let i = 0; i < 7; i++) m.box(0.58, 0.031, 0.076, 0, FLOOR - 0.02, i * 0.157 - 0.48, '#4a3732');
      m.at(
        0.04,
        -0.158,
        0.09,
        () => {
          m.box(0.488, 0.363, 0.679, 0, -0.2, 0, cream)
            .box(0.513, 0.066, 0.707, 0, 0.138, 0, scarlet)
            .box(0.5, 0.064, 0.713, 0, -0.147, 0, scarlet)
            .box(0.412, 0.157, 0.025, 0, -0.042, 0.351, ink)
            .box(0.022, 0.16, 0.02, 0, -0.043, 0.375, cream);
          for (const z of [-0.2, 0, 0.2]) m.box(0.495, 0.146, 0.165, 0, -0.04, z, ocean);
          for (const x of [-0.15, 0.15]) ray(m, 0.042, x, -0.119, 0.366, 0.04, '#ffd87a', 1.9);
        },
        { ry: 0.38 },
      );
    },
    weather: scatter('square', [brass, '#e53f2b', '#74d7cb'], 80, 0.017),
  },
  sunbeam: {
    back: ['#500e17', 0.91],
    draw(m) {
      m.at(0.078, 0.199, -0.109, () => {
        for (let i = 0; i < 20; i++) {
          const a = (i * tau) / 20,
            h = i % 2 ? 0.407 : 0.516;
          m.cut(
            [
              [-0.046, 0.12],
              [0, h],
              [0.061, 0.15],
            ],
            0.046,
            i % 2 ? '#f23d17' : '#fc8521',
            { rz: a, glow: 0.9 },
          );
        }
        m.ball(0.224, 0, 0, 0, '#ffb936', { glow: 1.54, fine: 16 }).ring(0.247, 0.018, 0, 0, 0.019, cream, {
          rx: 0,
          glow: 0.77,
        });
      });
      m.tube(
        [
          [-0.36, -0.24, 0.19],
          [-0.19, -0.21, 0.27],
          [0.26, -0.25, 0.33],
          [0.461, -0.12, 0.11],
        ],
        0.011,
        '#ffce58',
        { glow: 0.92, steps: 14 },
      ).ball(0.056, 0.461, -0.12, 0.11, cream, { ...fine, glow: 2 });
      m.dog(-0.27, FLOOR, 0.1, 0.56, { ry: 1.03 });
    },
    weather: scatter('spark', [cream, '#ff6b2c', '#ffdc42'], 123, 0.018, { rise: true }),
  },
};
