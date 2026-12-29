/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things lying about on the bench. They are put together from the same box of parts as the small worlds, one unit to ten centimetres.
import * as T from '../kit/three.min.js';
import { mesh } from '../kit/geo.js';
import { Tiny } from '../tiny/parts.js';
import { BENCH } from './plan.js';

// from the box of parts to one shape for the room's own material
export function solid(tiny, mat, opts) {
  const g = new T.BufferGeometry();
  const n = tiny.p.length / 3;
  const [C, M] = [new Float32Array(n * 3), new Float32Array(n * 3)];
  for (let k = 0; k < n; k++) {
    const i = k * 3,
      j = k * 4;
    C[i] = tiny.c[j];
    C[i + 1] = tiny.c[j + 1];
    C[i + 2] = tiny.c[j + 2];
    M[i] = tiny.m[i];
    M[i + 1] = tiny.m[i + 1];
    M[i + 2] = tiny.c[j + 3];
  }
  g.setAttribute('position', new T.Float32BufferAttribute(tiny.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(tiny.n, 3));
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  g.setIndex(tiny.i);
  return mesh(g, mat, opts);
}

export const WOOD = '#8a5a34';
export const BRASS = '#c9963a';
const STEEL = '#8b9196';
const PAINTS = ['#c8452e', '#e0a02c', '#2f7f79', '#2f5f9a', '#8c4f8f', '#d96f8a', '#e8e2d2', '#4d8a45'];
const brass = { metal: 1, rough: 0.3 };
const steel = { metal: 1, rough: 0.34 };

const jar = (m, x, z, colour) => {
  m.cyl(0.36, 0.62, x, 0, z, '#d9dcd6', { rough: 0.25, metal: 0.7 }).ring(
    0.36,
    0.035,
    x,
    0.62,
    z,
    '#c4c8c2',
    { rough: 0.25, metal: 0.8 },
  );
  m.cyl(0.32, 0.02, x, 0.57, z, colour, { rough: 0.12 });
};
const brush = (m, x, y, z, lean, colour, long = 2) =>
  m.at(
    x,
    y,
    z,
    () => {
      m.cyl([0.045, 0.07], long * 0.66, 0, 0, 0, colour, { rough: 0.3 });
      m.cyl(0.075, long * 0.12, 0, long * 0.66, 0, BRASS, brass);
      m.lathe(
        [
          [0.07, 0],
          [0.1, 0.12],
          [0.07, 0.3],
          [0.004, 0.42],
        ],
        0,
        long * 0.78,
        0,
        '#3a2a20',
        { rough: 0.9 },
      );
    },
    lean,
  );

// paint tins, brushes in a mug, a tray of stands, small houses waiting to go in, spilled snow
export function clutter(narrow) {
  const m = new Tiny(12);
  const y = BENCH.y;
  const at = (x, z, draw, o) => m.at(x, y, z, draw, o);
  const tins = narrow
    ? [
        [-6.6, 1.3],
        [-5.7, 1.0],
      ]
    : [
        [5.2, 1.3],
        [6.1, 1.0],
        [7, 1.5],
        [5.7, 2.3],
        [7.9, 1.1],
      ];
  tins.forEach(([x, z], i) => at(x, z, () => jar(m, 0, 0, PAINTS[i])));
  // a mug of brushes
  at(narrow ? 4.8 : 8.6, 1.4, () => {
    m.lathe(
      [
        [0, 0],
        [0.44, 0],
        [0.46, 0.05],
        [0.46, 1],
        [0.41, 1],
        [0.41, 0.1],
        [0, 0.1],
      ],
      0,
      0,
      0,
      '#e9e0cc',
      { rough: 0.3 },
    );
    m.ring(0.46, 0.03, 0, 0.72, 0, '#2f5f9a', { rough: 0.3 });
    [
      [0.1, 0.12, 2.3],
      [-0.16, 0.05, 2],
      [0.05, -0.2, 2.5],
      [-0.05, 0.22, 1.9],
      [0.2, -0.05, 2.1],
    ].forEach(([a, b, l], i) => brush(m, a, 0.25, b, { rz: -a * 1.1, rx: b * 1.1 }, PAINTS[(i * 3) % 8], l));
  });
  if (!narrow) {
    // round stands of turned wood, stacked
    at(-4.6, 1.5, () =>
      m.many(4, (i) =>
        stand(m, m.any(-0.06, 0.06), i * 0.3, m.any(-0.06, 0.06), 0.72 - i * 0.05, i % 2 ? '#6b3f22' : WOOD),
      ),
    );
    at(-2.8, 1.2, () => stand(m, 0, 0, 0, 0.6, '#4a2c1c'));
    // a tray of houses and trees, painted and drying
    at(0.6, 1.5, () => {
      m.box(3.1, 0.1, 1.5, 0, 0, 0, '#6f4527')
        .box(3.1, 0.22, 0.09, 0, 0, 0.74, '#5d3920')
        .box(3.1, 0.22, 0.09, 0, 0, -0.74, '#5d3920');
      m.at(0, 0.56, 0, () => {
        ['#c8452e', '#e8e2d2', '#e0a02c'].forEach((c, i) =>
          m.house(-1.1 + i * 0.75, -0.2, 0.42, 0.36, c, i === 1 ? '#2f7f79' : '#5a3b32', {
            ry: m.any(-0.5, 0.5),
            lit: '#3b3026',
          }),
        );
        m.pine(1, -0.25, 0.75).pine(1.25, 0.2, 0.6).pine(-0.7, 0.4, 0.4).pine(-0.2, 0.45, 0.34);
      });
    });
    // a loupe on a stand and a pair of tweezers
    at(8.2, 6.6, () =>
      m
        .ring(0.42, 0.05, 0, 0.05, 0, BRASS, brass)
        .cyl(0.4, 0.03, 0, 0.03, 0, '#a9c3cc', { rough: 0.05 })
        .at(0.42, 0.05, 0, () => m.cyl(0.06, 1.1, 0, 0, 0, '#3b2417', { rz: -Math.PI / 2 }), { ry: -0.5 }),
    );
    at(
      -3.2,
      7.2,
      () =>
        m
          .tube(
            [
              [-0.8, 0.04, 0.02],
              [0, 0.07, 0.09],
              [0.8, 0.05, 0.16],
            ],
            0.03,
            STEEL,
            steel,
          )
          .tube(
            [
              [-0.8, 0.04, 0.02],
              [0, 0.07, -0.05],
              [0.8, 0.05, -0.12],
            ],
            0.03,
            STEEL,
            steel,
          ),
      { ry: 0.5 },
    );
  }
  // spilled snow
  const [sx, sz] = narrow ? [2.6, 6] : [-7.6, 6.6];
  at(sx, sz, () =>
    m.many(narrow ? 60 : 150, () => {
      const [a, r] = [m.any(0, 6.28), m.any(0, 1) ** 1.7 * 1.6];
      m.ball(m.any(0.014, 0.045), Math.cos(a) * r, 0.015, Math.sin(a) * r * 0.6, '#f3f6f8', {
        rough: 0.8,
        fine: 5,
      });
    }),
  );
  return m;
}

// a turned wooden stand with a brass ring and a small plate, for a globe of radius r. Its top is where the globe sits: y + r * .42
export function stand(m, x, y, z, r, colour = '#4a2a1a', plate = true) {
  m.lathe(
    [
      [0, 0],
      [0.98, 0],
      [1, 0.03],
      [1, 0.1],
      [0.93, 0.15],
      [0.9, 0.2],
      [0.95, 0.25],
      [0.92, 0.32],
      [0.8, 0.4],
      [0.72, 0.42],
      [0.66, 0.36],
      [0, 0.34],
    ].map(([a, b]) => [a * r, b * r]),
    x,
    y,
    z,
    colour,
    { rough: 0.32, sides: 48 },
  );
  m.ring(0.79 * r, 0.035 * r, x, y + 0.42 * r, z, BRASS, { ...brass, rx: Math.PI / 2 });
  if (plate) m.box(0.6 * r, 0.12 * r, 0.03 * r, x, y + 0.02 * r, z + 0.995 * r, BRASS, brass);
  return m;
}
// how high the middle of a globe is over the foot of its stand
export const PERCH = 0.98;
