/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Visitors to the glasshouse, lagoon and reef.
import { brass, cream, ink, gold, wire, fine, ray, tau, scatter } from './enamel.js';

const red = '#e5441f',
  jade = '#147463',
  rose = '#ff8592',
  turquoise = '#43d0c5',
  blue = '#144480';
const pair = [-1, 1];

function fish(m, x, y, z, size, turn, colour, mark, reverse = false) {
  m.at(
    x,
    y,
    z,
    () => {
      // A thin fork in the tail and proud translucent fins.
      m.cut(
        [
          [-0.18, 0],
          [-0.42, 0.125],
          [-0.36, 0.005],
          [-0.45, -0.121],
        ],
        0.023,
        colour,
      );
      m.cut(
        [
          [-0.17, 0.07],
          [-0.072, 0.181],
          [0.051, 0.082],
        ],
        0.025,
        colour,
      );
      m.skin(
        18,
        12,
        (u, v) => {
          const r = 0.116 * Math.pow(Math.sin(Math.PI * u), 0.63) * (0.62 + 0.72 * u);
          return [
            -0.264 + 0.515 * u,
            r * Math.sin(v * tau) + 0.045 * (u - 0.4) ** 2,
            r * 0.79 * Math.cos(v * tau),
          ];
        },
        (a, b, c, k) => {
          const j = k % 19;
          return j === 4 || j === 5 || j === 9 || j === 10 || j === 11 || j > 15 ? mark : colour;
        },
        { twosided: false, rough: 0.25 },
      );
      for (const side of pair) {
        m.ball([0.1, 0.038, 0.05], 0.012, -0.045, side * 0.087, colour, { ...fine, rz: 0.4 });
        m.ball(0.023, 0.162, 0.032, side * 0.073, ink, fine);
        m.ball(0.008, 0.167, 0.042, side * 0.09, cream, { ...fine, glow: 0.4 });
      }
    },
    { s: size, rz: turn, ry: reverse ? Math.PI - 0.26 : -0.26 },
  );
}

function coral(m, x, y, z, side, c) {
  const stem = (x, y, z, h, k, depth) => {
    const tip = [x + h * k, y + h, z + m.any(-0.072, 0.072)];
    m.tube([[x, y, z], [x + h * k * 0.24, y + h * 0.58, z], tip], (q) => 0.012 + (1 - q) * h * 0.083, c, {
      ...wire,
      glow: 0.12,
    });
    if (depth) for (const s of pair) stem(...tip, h * 0.628, k * 0.42 + s * 0.58, depth - 1);
    else m.ball(0.02, ...tip, cream, { fine: 5, glow: 0.29 });
  };
  stem(x, y, z, 0.292, side * 0.1, 3);
}

export const nursery = {
  koi: {
    back: ['#064c45', 0.91],
    draw(m) {
      m.land('#08605e', () => 0.022, { rough: 0.2 });
      fish(m, 0.034, 0.195, 0.023, 1.22, 0.47, cream, red);
      fish(m, 0.059, -0.129, 0.123, 0.982, -0.39, '#f89424', cream, true);
      for (const [x, y, z] of [
        [-0.405, -0.359, 0.213],
        [0.311, -0.325, 0.357],
        [-0.31, 0.356, -0.254],
      ]) {
        m.ball([0.195, 0.028, 0.147], x, y, z, '#509a5b', { ...fine, rx: 0.45 });
        m.many(6, (i) => {
          const a = (tau * i) / 6;
          m.ball(
            [0.033, 0.067, 0.037],
            x + 0.047 * Math.cos(a),
            y + 0.06,
            z + 0.04 * Math.sin(a),
            i % 2 ? rose : '#ffc5be',
            { fine: 6, rz: -Math.cos(a) * 0.72 },
          );
        });
        m.ball(0.031, x, y + 0.127, z, brass, { fine: 6, glow: 0.41 });
      }
    },
    weather: scatter('petal', ['#fea4b1', '#ffddd4', cream], 78, 0.024, { fall: 0.12 }),
  },
  beetles: {
    back: ['#321539', 0.89],
    draw(m) {
      m.at(
        0,
        0.068,
        0.086,
        () => {
          for (const s of pair) {
            m.at(
              0,
              0,
              0,
              () => {
                m.cut(
                  [
                    [0.086, 0.12],
                    [0.48, 0.327],
                    [0.64, 0.24],
                    [0.56, 0.095],
                    [0.31, 0.018],
                    [0.53, -0.028],
                    [0.54, -0.153],
                    [0.25, -0.129],
                    [0.12, 0.01],
                  ],
                  0.019,
                  '#daa246',
                  { glow: 0.26 },
                );
                for (const end of [
                  [0.59, 0.208],
                  [0.51, 0.116],
                  [0.461, -0.081],
                ])
                  m.tube(
                    [
                      [0.105, 0.081, 0.02],
                      [end[0], end[1], 0.026],
                    ],
                    0.009,
                    '#9f4e29',
                    wire,
                  );
                for (let i = 0; i < 3; i++) {
                  const y = 0.116 - i * 0.138;
                  m.tube(
                    [
                      [0.09, y, 0],
                      [0.243, y - 0.046, 0],
                      [0.313, y - 0.104, 0],
                      [0.396, y - 0.085, 0.07],
                    ],
                    0.014,
                    brass,
                    { ...wire, ...gold },
                  );
                }
                m.tube(
                  [
                    [0.039, 0.295, 0.01],
                    [0.083, 0.377, 0.01],
                    [0.148, 0.426, 0.035],
                  ],
                  0.011,
                  brass,
                  wire,
                );
                m.gem(0.148, 0.432, 0.033, 0.027, brass);
              },
              { ry: s === 1 ? 0 : Math.PI },
            );
            m.ball([0.11, 0.276, 0.117], 0.15 * s, -0.083, 0.107, s === 1 ? '#00aa88' : '#0e8a73', {
              ry: 0.26 * s,
              rz: 0.345 * s,
              rough: 0.18,
              metal: 0.64,
              glow: 0.175,
            });
            for (let i = 0; i < 5; i++)
              m.ball(0.014, (0.105 + 0.026 * i) * s, 0.036 - i * 0.068, 0.223, brass, {
                fine: 5,
                glow: 0.56,
              });
          }
          m.ball([0.091, 0.267, 0.105], 0, -0.081, 0.046, '#192246', fine)
            .ball([0.101, 0.109, 0.09], 0, 0.265, 0.072, ink, fine)
            .ball([0.163, 0.099, 0.152], 0, 0.154, 0.131, jade, { rough: 0.18, metal: 0.61 })
            .gem(0, 0.144, 0.282, 0.076, '#85eff3');
        },
        { rz: 0.1 },
      );
    },
    weather: scatter('spark', [turquoise, brass, cream], 89, 0.012),
  },
  ebru: {
    back: ['#183e67', 0.92],
    draw(m) {
      // Combed swirls of colour in shallow relief, with one tulip
      // drawn up out of the centre of the bath.
      for (const [i, c] of [turquoise, cream, blue, brass, '#ea5a38', cream, blue, jade].entries()) {
        m.skin(
          24,
          3,
          (u, v) => {
            const x = u - 0.5;
            return [
              x * 1.2,
              (i + v - 4) * 0.118 + 0.06 * Math.sin(8 * u + 1.1 * i) + 0.043 * Math.cos(u * 22 + i * 0.3),
              -0.31 + 0.044 * Math.cos(u * 17 + v),
            ];
          },
          c,
          { twosided: false },
        );
      }
      m.tube(
        [
          [-0.164, -0.46, 0.128],
          [-0.01, -0.152, 0.15],
          [-0.015, 0.094, 0.108],
        ],
        0.024,
        jade,
        wire,
      );
      for (const s of pair) {
        m.tube(
          [
            [-0.065, -0.26, 0.15],
            [s * 0.197, -0.15, 0.14],
            [s * 0.33, 0.025, 0.11],
          ],
          (t) => 0.076 * Math.sin(Math.PI * t) + 0.003,
          '#076d59',
          { steps: 11 },
        );
        m.ball([0.086, 0.213, 0.092], s * 0.095, 0.247, 0.089, '#d51c22', { rz: s * -0.421, rough: 0.28 });
      }
      m.cut(
        [
          [-0.124, 0.298],
          [-0.018, 0.534],
          [0.127, 0.285],
          [0.046, 0.094],
          [-0.041, 0.094],
        ],
        0.053,
        '#ff4d28',
        { z: 0.156, glow: 0.24 },
      );
      m.ball([0.041, 0.13, 0.046], -0.012, 0.194, 0.193, '#ec942d', fine);
    },
    weather: scatter('petal', [cream, '#fa4434', turquoise], 63, 0.021),
  },
  reef: {
    back: ['#055783', 0.88],
    draw(m) {
      m.land('#e7c498', (x, z) => 0.05 * Math.cos(x * 7 + 3 * z));
      coral(m, -0.355, -0.435, -0.127, -1, '#fa666b');
      coral(m, 0.304, -0.439, -0.19, 1, '#ff9338');
      fish(m, -0.054, 0.26, 0.16, 0.908, 0.24, '#ff8826', cream);
      m.skin(
        18,
        8,
        (u, v) => {
          const a = (u - 0.5) * 2.27,
            k = v * (0.378 + 0.026 * Math.sin(u * 9 * Math.PI));
          return [
            k * Math.sin(a),
            -0.369 + k * Math.cos(a),
            0.151 + 0.028 * Math.cos(u * 8 * Math.PI) - 0.07 * v,
          ];
        },
        '#ad72c8',
      );
      m.ball([0.253, 0.073, 0.168], 0, -0.37, 0.249, '#f8c8ca', { rough: 0.18 }).ball(
        0.106,
        0.015,
        -0.245,
        0.264,
        cream,
        { rough: 0.14, metal: 0.22, glow: 0.52 },
      );
      for (const x of [-0.468, 0.44]) m.stone(0.147, x, -0.403, 0.181, '#25988d', { rough: 0.42 });
    },
    weather: scatter('bubble', ['#adf1fa', '#54bdef'], 79, 0.017, { rise: true }),
  },
  lanterns: {
    back: ['#201935', 0.84],
    draw(m) {
      // A long paper dragon, with a gold ring between every rib.
      const spine = [
        [-0.58, -0.209, -0.15],
        [-0.25, -0.387, 0.04],
        [0.324, -0.317, 0.1],
        [0.404, -0.072, 0.04],
        [0.06, 0.031, 0],
        [-0.361, 0.14, 0],
        [-0.293, 0.326, 0.05],
        [0.026, 0.323, 0.07],
      ];
      m.tube(
        spine,
        (t) => 0.026 + 0.082 * t,
        (x, y, z, k) => (Math.floor(k / 9) % 4 === 0 ? brass : red),
        { steps: 44, sides: 8, glow: 0.23 },
      );
      m.at(0.075, 0.315, 0.1, () => {
        m.ball([0.157, 0.145, 0.142], 0, 0, 0, red, { rough: 0.25 })
          .ball([0.139, 0.08, 0.126], 0.135, -0.04, 0.066, '#f77529', fine)
          .ball(0.057, 0.045, 0.048, 0.125, cream, { fine: 9, glow: 0.63 })
          .ball(0.028, 0.069, 0.051, 0.164, ink, fine);
        for (const s of pair) {
          m.tube(
            [
              [-0.066, 0.052, s * 0.066],
              [-0.158, 0.191, s * 0.118],
              [-0.219, 0.205, s * 0.132],
            ],
            0.018,
            brass,
            wire,
          );
          m.tube(
            [
              [0.174, -0.013, 0.151],
              [0.271, -0.052 + s * 0.079, 0.172],
              [0.33, s * 0.056, 0.173],
            ],
            0.009,
            cream,
            wire,
          );
        }
      });
      for (const [x, y] of [
        [0.46, 0.138],
        [-0.347, -0.062],
        [-0.047, -0.117],
      ]) {
        m.ball([0.074, 0.093, 0.074], x, y, 0.224, '#ff6526', { fine: 9, glow: 0.95 })
          .cyl(0.036, 0.028, x, y + 0.08, 0.224, brass, gold)
          .cyl(0.013, 0.065, x, y - 0.132, 0.224, brass);
      }
    },
    weather: scatter('spark', [brass, '#ff6f27'], 120, 0.015, { rise: true }),
  },
  orangery: {
    back: ['#89c6b1', 0.85],
    draw(m) {
      const ribs = '#136555';
      for (const z of [-0.34, -0.14]) {
        m.tube(
          [
            [-0.53, -0.337, z],
            [-0.52, 0.18, z],
            [-0.339, 0.432, z],
            [0, 0.565, z],
            [0.354, 0.416, z],
            [0.522, 0.175, z],
            [0.522, -0.337, z],
          ],
          0.021,
          ribs,
          { steps: 24 },
        );
        m.box(0.023, 0.846, 0.026, 0, -0.324, z, ribs);
      }
      m.land('#477753', () => 0.024);
      m.cyl([0.159, 0.24], 0.246, 0, -0.427, 0.135, '#b04c29')
        .cyl(0.251, 0.042, 0, -0.213, 0.135, '#ef965a')
        .cyl(0.032, 0.407, 0, -0.185, 0.135, '#653b29');
      for (const [x, y, z] of [
        [-0.242, 0.003, 0.068],
        [0.261, 0.03, 0.092],
        [-0.224, 0.245, 0.047],
        [0.134, 0.297, 0.076],
        [-0.047, 0.361, 0.04],
        [0.035, 0.066, 0.237],
      ]) {
        m.tube(
          [
            [0, 0.014, 0.125],
            [x, y, z],
          ],
          0.016,
          ribs,
          wire,
        );
        for (const s of pair)
          m.ball([0.135, 0.048, 0.057], x + s * 0.076, y + 0.083, z, '#298556', { ...fine, rz: s * 0.52 });
        m.ball(0.087, x, y, z + 0.076, '#ff8116', { fine: 11, rough: 0.37, glow: 0.167 });
      }
      m.ball([0.071, 0.047, 0.05], 0.348, 0.255, 0.237, brass, fine)
        .ball([0.019, 0.05, 0.053], 0.349, 0.253, 0.242, ink, fine)
        .ball([0.03, 0.056, 0.021], 0.354, 0.303, 0.254, cream, { ...fine, rz: -0.67 });
    },
    weather: scatter('petal', [cream, '#fecc94'], 74, 0.016),
  },
  mosaic: {
    back: ['#125473', 0.81],
    draw(m) {
      ray(m, 0.596, 0, 0.036, -0.122, 0.086, '#f2d8a6');
      for (let i = 0; i < 28; i++) {
        const a = (tau * i) / 28;
        m.box(
          0.078,
          0.092,
          0.027,
          0.529 * Math.sin(a),
          0.529 * Math.cos(a) - 0.01,
          -0.067,
          [blue, turquoise, '#c56539', jade][i % 4],
          { rz: -a },
        );
      }
      for (const spin of [0, Math.PI]) {
        m.at(
          0,
          0.04,
          0,
          () => {
            m.cut(
              [
                [-0.382, 0.047],
                [-0.267, 0.237],
                [-0.123, 0.325],
                [0.035, 0.331],
                [0.155, 0.426],
                [0.156, 0.302],
                [0.273, 0.197],
                [0.333, 0.086],
                [0.413, 0.023],
                [0.274, 0.054],
                [0.25, -0.02],
                [0.246, 0.085],
                [0.122, 0.167],
                [0.053, 0.168],
                [-0.025, 0.079],
                [-0.03, 0.185],
                [-0.165, 0.177],
                [-0.287, 0.094],
              ],
              0.083,
              blue,
            );
            m.tube(
              [
                [-0.268, 0.177, -0.017],
                [-0.088, 0.26, 0.021],
                [0.088, 0.236, 0.034],
                [0.227, 0.16, 0.018],
              ],
              0.038,
              turquoise,
              { steps: 13 },
            );
            m.ball(0.02, -0.233, 0.165, 0.049, ink, fine);
          },
          { rz: spin },
        );
      }
      m.gem(0, 0.04, 0.055, 0.087, brass);
    },
    weather: scatter('square', [brass, '#728cd9', cream], 96, 0.015),
  },
};
