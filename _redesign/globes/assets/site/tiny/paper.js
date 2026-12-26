/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Miniatures of the worlds made of paper, ink, chalk and print.
import { G, P } from './initials.js';
import { fbm } from '../kit/shape.js';
import { FLOOR } from './parts.js';

const INK = '#17161a';

export const paper = {
  // a hillside typed in letters
  ascii: {
    back: ['#ffd8cb', 0.75],
    draw(m) {
      m.land('#f3b7a4', (x, z) => 0.12 * Math.exp(-((x * 2.4) ** 2) - (z * 2) ** 2));
      const marks = 'PRANVG';
      m.many(5, (j) =>
        m.many(6, (i) => {
          const [x, z] = [(i - 2.5) * 0.22 + (j % 2) * 0.1, 0.5 - j * 0.24];
          if (Math.hypot(x, z) < 0.8)
            m.word(marks[(i + j) % 6], 0.13, x, m.up(x, z), z, j % 2 ? '#d8443a' : '#3a2f6b', { r: 0.12 });
        }),
      );
      m.word(P, 0.55, 0, m.up(0, 0) - 0.03, -0.1, '#d8443a', { r: 0.1 });
    },
    weather: { kind: 'square', ink: ['#d8443a', '#3a2f6b', '#ffffff'], n: 120, size: 0.013, fall: 0.3 },
  },
  // the clean page from behind: canvas, struts, a sandbag
  backstage: {
    draw(m) {
      m.land('#4a2f22', () => 0);
      m.at(
        0,
        FLOOR,
        0,
        () => {
          m.box(1.05, 0.8, 0.03, 0, 0.02, 0, '#f6f4ee');
          m.word(P, 0.5, -0.24, 0.2, 0.03, '#111111', { r: 0.13 });
          m.frame(1.05, 0.8, 0.05, 0.04, 0, 0.02, -0.04, '#a9743f');
          for (const x of [-0.3, 0.3])
            m.tube(
              [
                [x, 0.62, -0.05],
                [x, 0, -0.42],
              ],
              0.02,
              '#b9824a',
            ).box(0.16, 0.08, 0.12, x, 0, -0.42, '#6b6f58');
        },
        { ry: 0.55 },
      );
      m.bot(0.5, FLOOR, 0.34, 0.28, { ry: -0.6, colour: '#b9824a' });
    },
    weather: { kind: 'scrap', ink: ['#ffffff', '#f0ece0', '#dcd6c4'], n: 110, size: 0.022, fall: 0.25 },
  },
  // an engraved octopus on a note
  banknote: {
    draw(m) {
      m.land('#24382f', () => 0);
      m.at(
        0,
        FLOOR + 0.02,
        0,
        () =>
          m.skin(
            26,
            16,
            (u, v) => [(u - 0.5) * 1.35, v * 0.72, 0.08 * Math.sin(u * 6)],
            (x, y) => (Math.sin(x * 90 + 6 * Math.sin(y * 9)) > 0.55 ? '#a86a5a' : '#ecd9bd'),
            { rough: 0.9 },
          ),
        { rx: -0.15 },
      );
      const grey = (x, y, z) => (Math.sin(y * 130) > 0 ? '#e4ded0' : '#3c443f');
      m.ball([0.17, 0.24, 0.16], 0, 0.22, 0.24, grey, { fine: 30 });
      for (const s of [-1, 1])
        m.ball(0.035, s * 0.09, 0.08, 0.37, '#f4efdf').ball(0.018, s * 0.09, 0.08, 0.4, INK);
      m.many(8, (i) => {
        const a = (i / 7 - 0.5) * 3;
        const k = i % 2 ? 1 : -1;
        m.tube(
          [
            [Math.sin(a) * 0.1, 0.04, 0.26],
            [Math.sin(a) * 0.36, -0.18, 0.4],
            [Math.sin(a) * 0.6, -0.26 + 0.1 * k, 0.36],
            [Math.sin(a) * 0.72, -0.12 + 0.12 * k, 0.26],
          ],
          (t) => 0.05 * (1 - t * 0.8),
          grey,
          { steps: 26 },
        );
      });
    },
    weather: { kind: 'scrap', ink: ['#ecd9bd', '#c98a78', '#9fb8a4'], n: 100, size: 0.024, fall: 0.22 },
  },
  // a comic cover: rays, dots, a bomb
  comic: {
    back: ['#2f9fd0', 0.7],
    draw(m) {
      m.land('#f3b32a', () => 0);
      m.many(14, (i) => {
        const a = (i / 14) * 6.28;
        m.cut(
          [
            [0, 0],
            [Math.cos(a) * 0.86, Math.sin(a) * 0.86],
            [Math.cos(a + 0.22) * 0.86, Math.sin(a + 0.22) * 0.86],
          ],
          0.01,
          i % 2 ? '#fff4d8' : '#7ccbe8',
          { y: 0.05, z: -0.34, snow: 0 },
        );
      });
      m.word('POP', 0.42, 0, -0.06, -0.1, ['#e8402c', '#f6c21c', '#e8402c'], { r: 0.17 }).word(
        'POP',
        0.42,
        0.025,
        -0.085,
        -0.16,
        INK,
        { r: 0.2 },
      );
      m.ball(0.16, -0.36, FLOOR + 0.15, 0.3, INK, { rough: 0.2 })
        .cyl(0.05, 0.05, -0.36, FLOOR + 0.3, 0.3, '#333')
        .tube(
          [
            [-0.36, FLOOR + 0.35, 0.3],
            [-0.3, FLOOR + 0.44, 0.32],
            [-0.2, FLOOR + 0.42, 0.3],
          ],
          0.01,
          '#e9d9b0',
        )
        .ball(0.035, -0.2, FLOOR + 0.42, 0.3, '#ffd23a', { glow: 3 });
      m.dog(0.36, FLOOR, 0.36, 0.42, { ry: -0.5 });
    },
    weather: { kind: 'star', ink: ['#ffffff', '#f6c21c', '#e8402c'], n: 80, size: 0.034, fall: 0.3 },
  },
  // cut paper with a sunset behind the holes
  cutthrough: {
    back: ['#efe6d6', 0.8],
    draw(m) {
      m.land('#f4ede1', () => 0);
      const layer = (z, y, c, k) =>
        m.cut(
          [
            [-0.72, -0.1],
            ...Array.from({ length: 19 }, (_, i) => [
              -0.72 + i * 0.08,
              y + 0.09 * Math.sin(i * 0.8 + k) + (i % 2) * 0.02,
            ]),
            [0.72, -0.1],
          ],
          0.02,
          c,
          { y: FLOOR + 0.05, z, rough: 0.95 },
        );
      layer(-0.42, 0.72, '#f08a5a', 1);
      layer(-0.28, 0.54, '#c95a78', 2.5);
      layer(-0.14, 0.4, '#7a4a8a', 0.4);
      layer(0, 0.27, '#3b3a68', 3.3);
      layer(0.14, 0.15, '#1c2344', 1.9);
      m.ball(0.13, 0.22, 0.42, -0.36, '#ffe9b0', { glow: 0.5, snow: 0 });
      m.dog(-0.3, FLOOR + 0.02, 0.42, 0.4, { ry: 0.6, colour: '#f08a5a', ear: '#c95a78' });
    },
    weather: { kind: 'scrap', ink: ['#f08a5a', '#c95a78', '#7a4a8a'], n: 120, size: 0.026, fall: 0.25 },
  },
  // squared paper, pens, a heap of tiny drawings
  doodles: {
    draw(m) {
      m.land(
        (x, y, z) =>
          Math.abs(((((x * 11) % 1) + 1) % 1) - 0.5) > 0.45 ||
          Math.abs(((((z * 11) % 1) + 1) % 1) - 0.5) > 0.45
            ? '#b8cbe8'
            : '#fbfaf4',
        () => 0,
        { rough: 0.95 },
      );
      m.word(P, 0.62, -0.06, FLOOR + 0.02, -0.12, '#2a48c0', { r: 0.12 });
      m.many(46, (i) => {
        const [x, z] = [m.any(-0.7, 0.7), m.any(-0.55, 0.66)];
        const c = m.pick(['#2a48c0', '#d8402f', '#2a48c0', '#1c8a55']);
        const y = FLOOR + 0.05;
        if (i % 4 === 0) m.ring(0.035, 0.006, x, y, z, c, { rx: 0 });
        else if (i % 4 === 1)
          m.tube(
            [
              [x - 0.04, y, z],
              [x - 0.02, y + 0.05, z],
              [x, y, z],
              [x + 0.02, y + 0.05, z],
              [x + 0.04, y, z],
            ],
            0.005,
            c,
            { tight: 0, sides: 4 },
          );
        else if (i % 4 === 2) m.ball(0.022, x, y, z, c);
        else
          m.tube(
            [
              [x, y - 0.03, z],
              [x, y + 0.03, z],
              [x + 0.02, y + 0.06, z],
              [x - 0.02, y + 0.07, z],
            ],
            0.005,
            c,
            { sides: 4 },
          );
      });
      m.at(
        0.42,
        FLOOR + 0.03,
        0.4,
        () =>
          m
            .cyl(0.026, 0.62, 0, 0, 0, '#2a48c0', { sides: 6, rough: 0.2 })
            .cone(0.026, 0.07, 0, 0.62, 0, '#d8d2c0')
            .cyl(0.028, 0.05, 0, -0.05, 0, '#e8e4d8'),
        { rz: 1.2, ry: 0.4 },
      );
    },
    weather: { kind: 'ring', ink: ['#2a48c0', '#d8402f', '#1c8a55'], n: 130, size: 0.018, fall: 0.3 },
  },
  // charcoal: a figure drawn again and again as it walks
  erased: {
    back: ['#e9e3d6', 0.8],
    draw(m) {
      m.land('#e2dbcb', () => 0);
      m.many(5, (i) => {
        const [x, k] = [-0.5 + i * 0.25, i / 4];
        const c = ['#c9c2b4', '#a9a296', '#827c73', '#524e49', '#141313'][i];
        const y = FLOOR;
        const r = 0.02 + 0.012 * k;
        const step = Math.sin(i * 1.7) * 0.12;
        m.tube(
          [
            [x, y + 0.86, 0],
            [x, y + 0.62, 0],
            [x, y + 0.42, 0],
          ],
          r * 1.9,
          c,
          { rough: 1 },
        ).ball(0.075, x + 0.02, y + 0.95, 0, c, { rough: 1 });
        m.tube(
          [
            [x, y + 0.42, 0],
            [x + step, y + 0.2, 0.03],
            [x + step * 1.2, y, 0.03],
          ],
          r,
          c,
          { rough: 1 },
        ).tube(
          [
            [x, y + 0.42, 0],
            [x - step, y + 0.2, -0.03],
            [x - step * 1.4, y + 0.02, -0.03],
          ],
          r,
          c,
          { rough: 1 },
        );
        m.tube(
          [
            [x, y + 0.76, 0],
            [x - step, y + 0.6, 0.08],
            [x - step * 0.4, y + 0.46, 0.1],
          ],
          r * 0.8,
          c,
          { rough: 1 },
        );
      });
      m.box(0.2, 0.09, 0.12, 0.42, FLOOR, 0.44, '#f7f5f0', { ry: 0.5 }).box(
        0.07,
        0.092,
        0.124,
        0.49,
        FLOOR,
        0.4,
        '#8f8a82',
        { ry: 0.5 },
      );
    },
    weather: { ink: ['#2a2826', '#6f6a63', '#a9a296'], n: 170, size: 0.013, fall: 0.18 },
  },
  // a drop of ink opening in water
  ink: {
    back: ['#e9e8e0', 0.85],
    draw(m) {
      m.land('#efece2', () => 0);
      m.many(16, (i) => {
        const [a, k] = [i * 2.4, i / 16];
        const r = 0.08 + 0.36 * k;
        m.tube(
          [
            [0, 0.7, 0],
            [Math.cos(a) * r * 0.2, 0.36, Math.sin(a) * r * 0.2],
            [Math.cos(a) * r, 0.1 + 0.2 * k, Math.sin(a) * r],
            [Math.cos(a + 0.5) * r * 1.2, 0.24 + 0.18 * k, Math.sin(a + 0.5) * r * 1.2],
            [Math.cos(a + 1) * r * 0.8, 0.2 + 0.1 * k, Math.sin(a + 1) * r * 0.8],
          ],
          (t) => 0.02 + 0.055 * Math.sin(t * 3.1) * (1 - t * 0.4),
          i % 7 === 3 ? '#c23a22' : INK,
          { rough: 0.5, snow: 0, steps: 18 },
        );
      });
      m.ball([0.36, 0.015, 0.26], 0.05, FLOOR + 0.01, 0.1, INK, { rough: 0.15 }).ball(
        [0.1, 0.012, 0.08],
        -0.5,
        FLOOR + 0.01,
        0.3,
        '#c23a22',
        { rough: 0.15 },
      );
    },
    weather: { ink: ['#17161a', '#3a3940', '#c23a22'], n: 200, size: 0.016, fall: 0.07 },
  },
  // a flat print whose colours lag behind the lines
  latecolour: {
    back: ['#f4ecdb', 0.75],
    draw(m) {
      m.land('#2f8f9a', () => 0);
      const block = (x, w, h, c, z = 0) => {
        m.box(w, h, 0.05, x + 0.045, FLOOR, z - 0.05, c);
        m.frame(w, h, 0.016, 0.02, x, FLOOR, z, INK);
        m.many(3, (i) =>
          m.frame(w * 0.24, h * 0.18, 0.01, 0.02, x + (i - 1) * w * 0.3, FLOOR + h * 0.62, z, INK),
        );
      };
      block(-0.42, 0.34, 0.5, '#f2a72e');
      block(-0.03, 0.36, 0.74, '#e84a2a', -0.1);
      block(0.38, 0.34, 0.42, '#f7d36a');
      m.ball([0.17, 0.17, 0.02], 0.34, 0.42, -0.3, '#fff3d0', { snow: 0 }).ring(
        0.18,
        0.012,
        0.29,
        0.42,
        -0.26,
        INK,
        { rx: 0 },
      );
      m.puff(-0.36, 0.42, -0.2, 0.12, '#ffffff');
      m.dog(0.02, FLOOR, 0.36, 0.44, { ry: 0.7, colour: '#f2a72e', ear: '#e84a2a' });
    },
    weather: { kind: 'scrap', ink: ['#e84a2a', '#f2a72e', '#2f8f9a'], n: 110, size: 0.024, fall: 0.24 },
  },
  // one folded crane
  origami: {
    back: ['#ffb3d4', 0.75],
    draw(m) {
      m.land('#ffd3e6', () => 0);
      const C = '#f2552a';
      const tri = (a, b, c, k = C) =>
        m.skin(
          4,
          4,
          (u, v) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * u * (1 - v) + (c[i] - a[i]) * v),
          k,
          { rough: 0.85 },
        );
      const [t, f, bk] = [
        [0, 0.16, 0],
        [0.24, -0.14, 0],
        [-0.24, -0.14, 0],
      ];
      for (const s of [-1, 1]) {
        tri(f, bk, [0, -0.2, s * 0.13]);
        tri(f, t, [0, -0.2, s * 0.13], '#d8431c');
        tri(bk, t, [0, -0.2, s * 0.13], '#ff6d40');
        tri(
          [0.13, 0.02, s * 0.03],
          [-0.15, 0.02, s * 0.03],
          [-0.06, 0.42, s * 0.62],
          s > 0 ? '#ff7a4c' : '#e04a20',
        );
      }
      tri(f, [0.13, 0.0, 0], [0.6, 0.36, 0]);
      tri(bk, [-0.13, 0, 0], [-0.66, 0.42, 0], '#ff6d40');
      tri([0.6, 0.36, 0], [0.54, 0.31, 0.012], [0.72, 0.22, 0], '#d8431c');
      m.many(3, (i) =>
        m.at(
          -0.4 + i * 0.36,
          FLOOR + 0.01,
          0.5 - i * 0.05,
          () => {
            tri([0, 0.12, 0], [-0.1, 0, 0.06], [0.1, 0, 0.06], '#fff');
            tri([0, 0.12, 0], [-0.1, 0, -0.06], [0.1, 0, -0.06], '#eee');
          },
          { ry: i * 1.2 },
        ),
      );
    },
    weather: { kind: 'scrap', ink: ['#f2552a', '#ffffff', '#ff8ab8'], n: 100, size: 0.03, fall: 0.2 },
  },
  // a spread that stands up when you open it
  popup: {
    draw(m) {
      m.land('#5a3520', () => 0);
      m.at(0, FLOOR + 0.03, 0.05, () => {
        for (const s of [-1, 1])
          m.box(0.62, 0.03, 0.7, s * 0.31, 0, 0, '#1d7a6a', { rz: s * 0.07 }).box(
            0.6,
            0.012,
            0.66,
            s * 0.31,
            0.03,
            0,
            '#2a9c86',
            { rz: s * 0.07 },
          );
        m.many(11, (i) => {
          const a = (i / 10) * 3.14;
          m.cut(
            [
              [0, 0],
              [Math.cos(a - 0.1) * 0.52, Math.sin(a - 0.1) * 0.52],
              [Math.cos(a + 0.1) * 0.52, Math.sin(a + 0.1) * 0.52],
            ],
            0.012,
            i % 2 ? '#f6b02a' : '#ffe39a',
            { y: 0.05, z: -0.18 },
          );
        });
        m.word(P, 0.42, -0.06, 0.05, 0, '#ffffff', { r: 0.16 }).word(G, 0.3, 0.26, 0.05, 0.08, '#ffffff', {
          r: 0.16,
        });
        m.puff(-0.42, 0.42, -0.1, 0.09, '#ffffff').puff(0.4, 0.5, -0.1, 0.08, '#ffffff');
        m.cut(
          [
            [0, 0],
            [0.07, 0],
            [0.07, 0.24],
            [0.1, 0.24],
            [0.035, 0.36],
            [-0.03, 0.24],
            [0, 0.24],
          ],
          0.015,
          '#e84a2a',
          { x: -0.5, y: 0.05, z: 0.12 },
        );
      });
    },
    weather: { kind: 'scrap', ink: ['#f6b02a', '#e84a2a', '#2a9c86'], n: 110, size: 0.024, fall: 0.25 },
  },
  // rolled strips of paper, and a peacock's eye
  quill: {
    back: ['#f0ebe2', 0.75],
    draw(m) {
      m.land('#f5f0e6', () => 0);
      const coil = (x, y, z, r, c) =>
        m
          .tube(
            Array.from({ length: 26 }, (_, i) => {
              const t = i / 25;
              return [x + Math.cos(t * 20) * r * (1 - t * 0.9), y + Math.sin(t * 20) * r * (1 - t * 0.9), z];
            }),
            0.007,
            c,
            { sides: 5, steps: 70, tight: 0.5 },
          )
          .hoop(r, 0.05, x, y, z, c);
      const eye = ['#1a4fd0', '#19a8a0', '#8fd13a', '#f2b81c'];
      m.many(13, (i) => {
        const a = 0.35 + (i / 12) * 2.45;
        for (const [k, q] of [0.36, 0.56, 0.76].entries())
          if (k < 2 || i % 2 === 0)
            coil(Math.cos(a) * q, -0.24 + Math.sin(a) * q, -0.05, 0.045 + k * 0.022, eye[(i + k) % 4]);
      });
      coil(0, -0.2, 0.03, 0.17, '#1a4fd0');
      coil(0, 0.02, 0.05, 0.09, '#2a6af0');
      coil(-0.5, FLOOR + 0.09, 0.4, 0.09, '#e8402c');
      coil(0.44, FLOOR + 0.07, 0.46, 0.07, '#f2811c');
      m.many(3, (i) =>
        m
          .tube(
            [
              [0, 0.08, 0.05],
              [(i - 1) * 0.05, 0.17, 0.05],
            ],
            0.006,
            '#1a4fd0',
          )
          .ball(0.016, (i - 1) * 0.05, 0.18, 0.05, '#f2b81c'),
      );
    },
    weather: { kind: 'ring', ink: ['#1a4fd0', '#19a8a0', '#f2811c'], n: 110, size: 0.022, fall: 0.25 },
  },
  // a yellow plate of black discs that will not keep still
  unseen: {
    back: ['#f6c62f', 0.85],
    draw(m) {
      m.land('#f6c62f', () => 0);
      m.many(9, (j) =>
        m.many(9, (i) => {
          const [x, y] = [(i - 4) * 0.145, FLOOR + 0.1 + j * 0.125];
          if (Math.hypot(x, y - 0.05) < 0.72) {
            const gap = (i + j) % 2 ? 0.9 : 2.4;
            m.cut(
              Array.from({ length: 15 }, (_, k) => {
                const a = gap + (k / 13) * 4.9;
                return k === 14 ? [0, 0] : [Math.cos(a) * 0.058, Math.sin(a) * 0.058];
              }),
              0.012,
              INK,
              { x, y, z: -0.1 },
            );
          }
        }),
      );
      m.ball(0.13, 0.3, FLOOR + 0.12, 0.42, '#ffffff', { rough: 0.15 })
        .ball([0.06, 0.06, 0.03], 0.27, FLOOR + 0.14, 0.53, '#2a6fd0', { rough: 0.1 })
        .ball([0.03, 0.03, 0.02], 0.265, FLOOR + 0.145, 0.555, INK, { rough: 0.1 });
    },
    weather: { kind: 'ring', ink: ['#17161a', '#ffffff', '#17161a'], n: 100, size: 0.026, fall: 0.2 },
  },
  // the full stop under a lens
  zoom: {
    back: ['#e7dcc6', 0.7],
    draw(m) {
      m.land('#f0e6d2', () => 0);
      m.word(`${P}.`, 0.34, -0.36, FLOOR + 0.02, -0.2, '#ef6a35', { r: 0.13 });
      m.at(
        0.12,
        0.08,
        0.1,
        () => {
          m.ring(0.34, 0.035, 0, 0, 0, '#b98a3a', { rx: 0, metal: 1, rough: 0.25 });
          m.cyl(0.03, 0.42, 0.3, -0.72, 0, '#5a3018', { rz: 0.55, rough: 0.3 });
          m.ball([0.32, 0.32, 0.02], 0, 0, -0.03, '#1a2a4a', { snow: 0 });
          m.many(16, (i) => {
            const [a, r] = [i * 2.4, 0.27 * Math.sqrt(i / 16)];
            m.box(
              0.03,
              0.06 + 0.05 * m.rand(),
              0.02,
              Math.cos(a) * r,
              Math.sin(a) * r - 0.04,
              0.01,
              m.pick(['#ffcf7a', '#ffe6b0', '#7ab8ff']),
              { glow: 1.6, snow: 0 },
            );
          });
        },
        { ry: -0.15 },
      );
    },
    weather: { ink: ['#ef6a35', '#17161a', '#ffffff'], n: 130, size: 0.012, fall: 0.2 },
  },
  // a gilded capital with vines
  goldleaf: {
    draw(m) {
      m.land('#3f6f3a', (x, z) => 0.04 * Math.sin(x * 5 + z));
      m.box(0.92, 0.9, 0.05, 0, FLOOR + 0.02, -0.2, '#efe2c2').frame(
        0.98,
        0.96,
        0.07,
        0.07,
        0,
        FLOOR,
        -0.19,
        '#d9a42a',
        { metal: 1, rough: 0.28 },
      );
      m.box(0.6, 0.64, 0.02, 0, FLOOR + 0.15, -0.16, '#1f3f9a').word(
        P,
        0.52,
        0,
        FLOOR + 0.2,
        -0.13,
        '#f0bc3a',
        { r: 0.13, metal: 1, rough: 0.25 },
      );
      m.many(4, (i) => {
        const s = i % 2 ? 1 : -1;
        const y = i < 2 ? 0 : 0.42;
        m.tube(
          [
            [s * 0.44, FLOOR + 0.1 + y, -0.12],
            [s * 0.3, FLOOR + 0.24 + y, -0.08],
            [s * 0.42, FLOOR + 0.38 + y, -0.08],
            [s * 0.34, FLOOR + 0.42 + y, -0.08],
          ],
          0.014,
          '#2f7a3a',
        );
        m.ball(0.04, s * 0.32, FLOOR + 0.28 + y, -0.07, '#c42a2a').ball(
          0.03,
          s * 0.43,
          FLOOR + 0.42 + y,
          -0.07,
          '#2f5fc0',
        );
      });
      m.house(0.44, 0.34, 0.18, 0.24, '#e9dcc0', '#c42a2a').tree(-0.46, 0.36, 0.34, '#2f7a3a');
    },
    weather: {
      kind: 'square',
      ink: ['#f0bc3a', '#ffe08a', '#d9a42a'],
      n: 150,
      size: 0.016,
      fall: 0.12,
      shine: 0.35,
    },
  },
  // engraved creatures that lift off the page
  naturalia: {
    draw(m) {
      m.land('#d9c8a0', () => 0);
      m.at(0, FLOOR + 0.04, 0, () => {
        for (const s of [-1, 1])
          m.skin(
            12,
            10,
            (u, v) => [s * u * 0.66, 0.1 * Math.sin(u * 2.6) * (1 - u * 0.4), (v - 0.5) * 0.86],
            (x, y, z) => (fbm(x * 14, 1, z * 14, 2) > 0.34 ? '#cbb68a' : '#efe3c4'),
          );
      });
      const line = (a, b) => (x, y, z) => (Math.sin(x * 60 + y * 90 + z * 40) > 0.2 ? a : b);
      m.at(
        -0.12,
        0.1,
        0.05,
        () => {
          for (const s of [-1, 1])
            m.skin(
              10,
              10,
              (u, v) => {
                const a = -0.7 + v * 1.9;
                const r = u * (0.36 + 0.12 * Math.sin(v * 9.4));
                return [s * Math.cos(a) * r, Math.sin(a) * r, 0.16 * u];
              },
              line('#b5562a', '#f0b05a'),
            );
          m.tube(
            [
              [0, 0.12, 0],
              [0, 0, 0.01],
              [0, -0.18, 0],
            ],
            (t) => 0.024 * (1 - t * 0.6),
            '#3a2a1a',
          );
          for (const s of [-1, 1])
            m.tube(
              [
                [0, 0.12, 0],
                [s * 0.06, 0.24, 0.02],
                [s * 0.1, 0.27, 0.02],
              ],
              0.005,
              '#3a2a1a',
            );
        },
        { rx: -0.4, ry: 0.3 },
      );
      m.tube(
        Array.from({ length: 20 }, (_, i) => {
          const t = i / 19;
          const r = 0.19 * (1 - t * 0.86);
          return [0.4 + Math.cos(t * 13) * r, FLOOR + 0.22 + Math.sin(t * 13) * r, 0.3];
        }),
        (t) => 0.062 * (1 - t * 0.85),
        line('#4a7a78', '#dfe6cf'),
        { steps: 60 },
      );
    },
    weather: { kind: 'petal', ink: ['#b5562a', '#e8dcb8', '#4a7a78'], n: 100, size: 0.02, fall: 0.15 },
  },
  // a rack of postcards from a sunny lake
  greetings: {
    back: ['#f3e2bd', 0.7],
    draw(m) {
      m.land('#8fc3b0', () => 0);
      m.cyl(0.02, 1.15, 0, FLOOR, 0, '#c8ccd0', { metal: 1, rough: 0.25 }).cyl(
        [0.22, 0.05],
        0.05,
        0,
        FLOOR,
        0,
        '#c8ccd0',
        { metal: 1, rough: 0.25 },
      );
      m.many(3, (j) =>
        m.many(4, (i) =>
          m.at(
            0,
            FLOOR + 0.16 + j * 0.33,
            0,
            () => {
              m.box(0.4, 0.27, 0.014, 0, 0, 0.23, '#fffaf0', { rx: -0.1 });
              m.box(0.36, 0.1, 0.004, 0, 0.13, 0.226, m.pick(['#6fc6d8', '#f6b06a', '#8fd0e0']))
                .box(0.36, 0.1, 0.004, 0, 0.03, 0.238, m.pick(['#2f8f9a', '#4f9a5a', '#2a7ab0']))
                .ball(0.03, 0.09, 0.17, 0.232, '#ffd34a');
            },
            { ry: i * 1.571 + j * 0.3 + 0.35 },
          ),
        ),
      );
    },
    weather: { kind: 'scrap', ink: ['#fffaf0', '#6fc6d8', '#f08a6a'], n: 100, size: 0.03, fall: 0.2 },
  },
  // half pencil, half paint
  halflight: {
    draw(m) {
      m.land(
        (x) => (x < 0 ? '#ece6d8' : '#b98a5a'),
        () => 0,
      );
      const h = (x, z, w, t, wall, roof) => {
        const pencil = x < 0;
        m.house(x, z, w, t, pencil ? '#f4efe4' : wall, pencil ? '#dcd6c8' : roof, {
          lit: pencil ? '#ece6d8' : '#ffc46b',
        });
        if (pencil) {
          for (const s of [-1, 1])
            for (const k of [-1, 1]) m.box(0.008, t, 0.008, x + (s * w) / 2, FLOOR, z + (k * w) / 2, INK);
          m.many(5, (i) => m.box(w * 1.01, 0.004, w * 1.01, x, FLOOR + (i + 1) * t * 0.17, z, '#8a8378'));
        }
      };
      h(-0.5, -0.1, 0.26, 0.3, '', '');
      h(-0.17, -0.34, 0.24, 0.46, '', '');
      h(0.19, -0.32, 0.28, 0.5, '#d9743a', '#8f3a26');
      h(0.52, -0.06, 0.26, 0.34, '#e8b25a', '#a5432c');
      m.cyl(0.1, 0.07, 0, FLOOR, 0.3, '#cfc6b4')
        .cyl(0.02, 0.2, 0, FLOOR + 0.06, 0.3, '#cfc6b4')
        .tree(0.42, 0.42, 0.4, '#4f8a3a')
        .tree(-0.42, 0.42, 0.4, '#d6d0c2', { trunk: '#8a8378' });
    },
    weather: { ink: ['#ffd98a', '#ffffff', '#8a8378'], n: 120, size: 0.014, fall: 0.1, shine: 0.3 },
  },
};
