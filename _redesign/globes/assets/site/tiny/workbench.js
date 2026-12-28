/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small machines, a porcelain repair and a fern fixed in silver.
import { brass, cream, ink, gold, lamp, wire, fine, foot, ray, tau, scatter } from './enamel.js';
import { G, P } from './initials.js';

const red = '#bf291f',
  green = '#136250',
  white = '#fcfbf2',
  blue = '#0b347f',
  dark = '#392119';
const both = [-1, 1];
function wheel(m, x, y, z, r, colour) {
  ray(m, r, x, y, z, 0.055, colour);
  m.ring(r, 0.015, x, y, z, brass, { ...gold, rx: 0 });
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6;
    ray(m, 0.194 * r, x + Math.cos(a) * 0.619 * r, y + Math.sin(a) * 0.619 * r, z + 0.026, 0.02, ink);
  }
  ray(m, 0.167 * r, x, y, z + 0.053, 0.052, brass);
}

export const workbench = {
  kintsugi: {
    back: ['#143a66', 0.84],
    draw(m) {
      m.at(
        0,
        0.034,
        0,
        () => {
          ray(m, 0.583, 0, 0, 0, 0.057, white);
          for (const [r, c] of [
            [0.578, brass],
            [0.531, blue],
            [0.384, blue],
            [0.338, brass],
          ])
            m.ring(r, 0.016, 0, 0, 0.033, c, { rx: 0, rough: 0.27 });
          m.many(16, (i) => {
            const a = (tau * i) / 16;
            m.ball([0.041, 0.075, 0.023], Math.cos(a) * 0.456, Math.sin(a) * 0.456, 0.03, blue, {
              ...fine,
              rz: a - 0.91,
            });
          });
          m.many(7, (i) => {
            const a = (tau * i) / 7;
            m.ball([0.041, 0.123, 0.018], Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0.038, '#246db9', {
              ...fine,
              rz: a - 1.57,
            });
          });
          ray(m, 0.063, 0, 0, 0.057, 0.016, brass);
          const seam = (points) =>
            m.tube(
              points.map(([x, y]) => [x, y, 0.071]),
              0.017,
              '#eda316',
              { ...gold, glow: 0.4, steps: points.length * 2, tight: 0.04 },
            );
          seam([
            [-0.413, 0.41],
            [-0.154, 0.294],
            [-0.142, 0.22],
            [0.07, 0.097],
            [0.162, -0.121],
            [0.078, -0.19],
            [0.082, -0.39],
            [0.196, -0.54],
          ]);
          seam([
            [0.158, -0.124],
            [0.332, -0.058],
            [0.444, 0.016],
            [0.573, 0.018],
          ]);
          seam([
            [0.074, 0.091],
            [-0.24, -0.172],
            [-0.374, -0.174],
            [-0.487, -0.31],
          ]);
        },
        { ry: -0.27, rx: -0.163 },
      );
    },
    weather: scatter('spark', [brass, '#fff884', cream], 85, 0.013),
  },
  cyanotype: {
    back: ['#081b57', 0.87],
    draw(m) {
      m.at(
        0,
        0.05,
        0,
        () => {
          m.box(0.842, 0.992, 0.06, 0, -0.497, -0.084, blue, { rough: 0.81 });
          m.box(0.88, 1.028, 0.047, 0, -0.514, -0.13, '#7cacc9');
          const spray = (x, y, s, a) =>
            m.at(
              x,
              y,
              0.027,
              () => {
                m.tube(
                  [
                    [0, 0, 0],
                    [0.041, 0.327, 0],
                    [0, 0.702, 0.005],
                    [-0.064, 0.85, 0.012],
                  ],
                  0.011,
                  '#d7f6ff',
                  { steps: 13 },
                );
                for (let j = 0; j < 10; j++) {
                  const y = 0.12 + j * 0.069;
                  const x = Math.sin(y * 4.8) * 0.05;
                  for (const dir of both) {
                    const width = dir * (0.055 + 0.109 * Math.sin(j * 0.287 + 0.57));
                    m.skin(
                      6,
                      2,
                      (u, v) => {
                        const b = Math.sin(u * Math.PI);
                        return [x + width * u, y + u * 0.144 + (v - 0.5) * 0.052 * b, 0.006 + 0.024 * b];
                      },
                      j % 3 ? '#e4f7ff' : '#9cdbf4',
                      { glow: 0.34 },
                    );
                  }
                }
              },
              { s, rz: a },
            );
          spray(-0.274, -0.423, 0.95, -0.35);
          spray(0.08, -0.448, 0.59, -0.555);
          m.tube(
            [
              [0.29, -0.417, -0.018],
              [0.319, -0.007, -0.012],
              [0.247, 0.244, 0.023],
            ],
            0.006,
            '#c5f1ff',
            wire,
          );
          for (let i = 0; i < 13; i++) {
            const a = (tau * i) / 13;
            const tip = [0.247 + Math.cos(a) * 0.119, 0.244 + Math.sin(a) * 0.133, 0.024];
            m.tube([[0.247, 0.244, 0.023], tip], 0.004, white, wire).ball(0.017, ...tip, white, {
              fine: 5,
              glow: 0.32,
            });
          }
        },
        { rz: 0.19, ry: -0.21 },
      );
    },
    weather: scatter('petal', ['#a8e4f9', white], 58, 0.016, { fall: 0.138 }),
  },
  midway: {
    back: ['#251640', 0.85],
    draw(m) {
      foot(m, red, 0.582);
      m.cyl(0.055, 0.773, 0, -0.393, 0, brass, gold).cyl(0.563, 0.07, 0, 0.23, 0, red);
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14,
          b = a + tau / 14;
        m.skin(
          4,
          4,
          (u, v) => {
            const t = a + (b - a) * u,
              r = 0.575 - 0.524 * v;
            return [
              r * Math.sin(t),
              0.326 + 0.217 * v - 0.05 * Math.sin(Math.PI * u) * (1 - v),
              r * Math.cos(t),
            ];
          },
          i % 2 ? red : cream,
          { rough: 0.44 },
        );
        m.ball(0.024, 0.578 * Math.sin(a), 0.261, 0.578 * Math.cos(a), '#ffd466', { fine: 6, glow: 1.96 });
      }
      m.ball(0.071, 0, 0.564, 0, brass, gold);
      for (const [x, z, y, dir] of [
        [-0.299, 0.243, -0.13, 1],
        [0.249, 0.238, -0.12, -1],
        [0.021, -0.294, -0.061, 1],
      ]) {
        m.cyl(0.014, 0.63, x, -0.393, z, brass, gold);
        m.at(
          x,
          y,
          z,
          () => {
            m.cut(
              [
                [-0.161, 0.031],
                [-0.098, 0.055],
                [0.038, 0.052],
                [0.081, 0.156],
                [0.111, 0.177],
                [0.116, 0.147],
                [0.176, 0.094],
                [0.159, 0.067],
                [0.118, 0.079],
                [0.104, -0.015],
                [0.157, -0.097],
                [0.121, -0.117],
                [0.044, -0.047],
                [-0.061, -0.039],
                [-0.132, -0.119],
                [-0.158, -0.093],
                [-0.123, 0.014],
                [-0.201, -0.055],
                [-0.189, 0.014],
              ],
              0.066,
              cream,
            );
            m.box(0.087, 0.065, 0.089, -0.025, -0.006, 0, red).ball(0.009, 0.115, 0.114, 0.036, ink, fine);
          },
          { ry: dir * 0.21 + (dir < 0 ? Math.PI : 0) },
        );
      }
    },
    weather: scatter('star', [cream, brass, '#ee4943'], 79, 0.016),
  },
  typesetter: {
    back: ['#302622', 0.74],
    draw(m) {
      foot(m, green, 0.567);
      for (const x of [-0.37, 0.37]) {
        m.box(0.085, 0.662, 0.206, x, -0.394, -0.072, green).box(
          0.11,
          0.074,
          0.221,
          x,
          0.21,
          -0.074,
          brass,
          gold,
        );
        ray(m, 0.029, x, 0.247, 0.045, 0.039, ink);
      }
      m.box(0.8, 0.119, 0.206, 0, 0.301, -0.08, green).box(0.599, 0.045, 0.013, 0, 0.336, 0.034, brass, gold);
      for (const y of [-0.272, 0.192]) {
        m.cyl(0.079, 0.688, 0, y - 0.344, 0.095, ink, { rz: Math.PI / 2, rough: 0.12 }).cyl(
          0.04,
          0.923,
          0,
          y - 0.461,
          0.095,
          brass,
          { rz: Math.PI / 2, ...gold },
        );
      }
      m.box(0.558, 0.467, 0.033, -0.014, -0.269, 0.079, cream);
      m.word(P, 0.214, -0.134, -0.142, 0.11, ink, { r: 0.163 });
      m.word(G, 0.214, 0.088, -0.142, 0.112, '#c82c1b', { r: 0.145 });
      m.box(0.421, 0.015, 0.021, -0.014, -0.207, 0.108, red);
      wheel(m, 0.399, 0.011, 0.095, 0.153, brass);
    },
    weather: scatter('scrap', [cream, '#da3f1c', '#111927'], 87, 0.017),
  },
  pneumatic: {
    back: ['#104452', 0.86],
    draw(m) {
      foot(m, green, 0.626);
      m.box(0.68, 0.463, 0.283, 0, -0.402, -0.068, '#147872').box(
        0.734,
        0.064,
        0.314,
        0,
        0.009,
        -0.066,
        brass,
        gold,
      );
      for (const x of [-0.202, 0, 0.202]) {
        m.box(0.118, 0.21, 0.018, x, -0.299, 0.084, ink).box(
          0.082,
          0.104,
          0.018,
          x,
          -0.219,
          0.103,
          '#ffc57d',
          lamp,
        );
      }
      for (const s of both) {
        m.tube(
          [
            [s * 0.389, -0.392, 0],
            [s * 0.479, -0.262, 0],
            [s * 0.471, 0.166, 0],
            [s * 0.337, 0.222, 0.014],
            [s * 0.187, 0.198, 0.014],
          ],
          0.049,
          brass,
          { steps: 18, ...gold },
        );
        for (const y of [-0.153, 0.033]) m.cyl(0.069, 0.058, s * 0.479, y, 0, '#98321e');
        for (const k of [0, 1, 2]) {
          const path = [
            [0.133, 0.13],
            [0.159, 0.226],
            [0.43 - k * 0.057, 0.422 - k * 0.086],
            [0.382 - k * 0.036, 0.324 - k * 0.096],
          ];
          m.cut(
            path.map(([x, y]) => [s * x, y]),
            0.049,
            cream,
            { z: 0.031 + k * 0.016 },
          );
        }
      }
      m.box(0.421, 0.272, 0.093, 0, 0.079, 0.143, cream);
      for (const s of both)
        m.tube(
          [
            [s * 0.206, 0.343, 0.197],
            [0, 0.186, 0.202],
          ],
          0.009,
          brass,
          wire,
        );
      ray(m, 0.051, 0, 0.188, 0.217, 0.031, red, 0.16);
    },
    weather: scatter('scrap', [cream, '#ffe4a7', brass], 72, 0.021),
  },
  orrery: {
    back: ['#0b1b37', 0.94],
    draw(m) {
      foot(m, dark, 0.419);
      m.cyl([0.212, 0.075], 0.203, 0, -0.398, 0, brass, gold).cyl(0.052, 0.31, 0, -0.228, 0, brass, gold);
      m.at(
        0,
        0.122,
        0,
        () => {
          m.ball(0.132, 0, 0, 0.02, '#ffb732', { fine: 17, glow: 1.45 });
          for (const [i, r, x, col] of [
            [0, 0.227, 0.352, '#de642b'],
            [1, 0.397, 2.65, '#35a7ee'],
            [2, 0.532, 5.11, '#c56451'],
          ]) {
            m.ring(r, 0.011, 0, 0, 0, brass, { rx: 0, ...gold });
            const at = [r * Math.cos(x), r * Math.sin(x), 0.033];
            m.tube([[0, 0, 0.015], at], 0.009, brass, wire);
            m.ball(0.047 + i * 0.02, ...at, col, { rough: 0.25, glow: 0.21 });
            if (i === 1) m.ball(0.029, at[0] - 0.084, at[1] + 0.055, 0.074, white, fine);
            if (i === 2) m.ring(0.119, 0.014, ...at, cream, { rx: 1.094, ry: 0.37 });
          }
          m.ring(0.58, 0.022, 0, 0, 0, brass, { rx: 0, ...gold });
          m.many(24, (i) => {
            const a = (tau * i) / 24;
            m.box(
              0.019,
              i % 3 ? 0.039 : 0.058,
              0.016,
              0.55 * Math.sin(a),
              0.55 * Math.cos(a) - 0.027,
              0.022,
              cream,
              { rz: -a },
            );
          });
        },
        { rx: -0.56, ry: 0.22, rz: 0.09 },
      );
    },
    weather: scatter('star', [brass, cream, '#9dc8ff'], 87, 0.014),
  },
  cinema: {
    back: ['#461521', 0.8],
    draw(m) {
      for (const s of both) {
        for (let i = 0; i < 3; i++) {
          const x = s * (0.49 + i * 0.061);
          m.skin(
            5,
            8,
            (u, v) => [
              x + (u - 0.5) * 0.104 - s * 0.162 * v * v,
              -0.4 + v * 0.883,
              -0.211 + 0.061 * Math.cos(u * tau),
            ],
            i % 2 ? '#931e1e' : '#db2a29',
            { rough: 0.48 },
          );
        }
      }
      m.at(
        -0.108,
        -0.052,
        0.096,
        () => {
          m.box(0.506, 0.274, 0.193, 0, -0.118, 0, ink)
            .box(0.476, 0.234, 0.011, 0, -0.102, 0.101, '#b36c29', { metal: 0.68, rough: 0.19 })
            .box(0.349, 0.143, 0.018, 0, -0.061, 0.11, ink)
            .cyl([0.047, 0.088], 0.12, 0.312, -0.036, 0, brass, { rz: -Math.PI / 2, ...gold })
            .cut(
              [
                [0.369, 0.067],
                [0.634, 0.222],
                [0.633, -0.173],
                [0.369, -0.022],
              ],
              0.017,
              '#ffdc8a',
              { glow: 0.88 },
            );
          for (const x of [-0.173, 0.173]) wheel(m, x, 0.306, 0, 0.154, brass);
          for (const x of [-0.18, 0.18])
            m.tube(
              [
                [0, -0.102, 0],
                [x, -0.397, 0.034],
              ],
              0.022,
              brass,
              wire,
            );
          for (const x of [-0.116, 0, 0.116]) ray(m, 0.028, x, 0.011, 0.121, 0.022, cream, 0.26);
        },
        { ry: -0.23 },
      );
    },
    weather: scatter('spark', [brass, cream], 69, 0.011, { rise: true }),
  },
};
