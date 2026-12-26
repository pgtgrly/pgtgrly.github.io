/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on each floor of the first five letters.
import { TAU } from './tube.js';
import { beast, fish, bird, PLANK, THATCH, WATER, STONE, EARTH, BARS } from './things.js';
import { CLOTH } from './layout.js';

export const CROWD = { hats: [0, 0, 2, 7, 1, 0, 6, 4], items: [0, 0, 0, 11, 0, 10, 0, 16] };
export const CELLS = {
  /* R: reeds, and things that crawl out of them */
  '1.0.0'(y, S, h) {
    y.water(-0.15, 0, 1.5, 1.4, '#3f9a8a')
      .reeds(-0.55, -0.1, 0.5, 16, 1.2)
      .reeds(0.1, -0.35, 0.9, 14, 0.95)
      .rock(0.62, 0.1, 0.45)
      .rock(0.45, 0.35, 0.25);
    for (const x of [-0.3, 0, 0.15]) y.cyl(x, 0.035, 0.3 - x * 0.4, 0.17, 0.012, null, '#5fae5a');
    S.move((q, t) => {
      fish(q, 0.42 + 0.05 * Math.sin(t * 0.5), 0.2 + 0.02 * Math.sin(t * 7), 0.34, 0.34, 1, t, '#e59a3c', {
        legs: 1,
      });
      fish(q, -0.3 + 0.3 * Math.sin(t * 0.4), 0.02, 0.1, 0.22, Math.cos(t * 0.4), t, '#c8573c');
    });
  },
  '1.1.0'(y, S, h) {
    y.water(0, 0.1, 1.7, 1.2, '#4a9a78').reeds(-0.6, -0.2, 0.35, 9, 1.1).reeds(0.62, -0.1, 0.3, 9, 1.3);
    for (let i = 0; i < 7; i++)
      y.cyl(
        -0.45 + (i % 4) * 0.28,
        0.035,
        0.05 + (i % 3) * 0.19,
        0.2,
        0.014,
        null,
        i % 2 ? '#6fb84a' : '#4f9a4a',
      );
    y.ball(0.12, 0.05, 0.3, 0.1, '#f7c9d8', { h: 0.08 });
    S.move((q, t) => {
      [
        [-0.45, 0.05],
        [-0.17, 0.24],
        [0.39, 0.05],
        [0.11, 0.43],
      ].forEach(([x, z], i) => {
        const j = Math.max(0, Math.sin(t * 0.8 + i * 2.1) - 0.93) * 7;
        q.ball(x, 0.05 + j * 0.5, z, 0.12, i % 2 ? '#8fc83a' : '#d98a2e', { h: 0.08 })
          .ball(x + 0.03, 0.11 + j * 0.5, z + 0.03, 0.035, '#f4f0dc')
          .ball(x + 0.04, 0.115 + j * 0.5, z + 0.045, 0.018, '#111111')
          .ball(x, 0.045 + j * 0.5, z + 0.06, 0.1 * (0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))), '#f0e6a0', {
            h: 0.05,
          });
      });
      for (let i = 0; i < 3; i++) {
        const a = t * 0.7 + i * 2,
          x = Math.sin(a) * 0.5,
          yy = 1 + 0.25 * Math.sin(a * 1.7 + i);
        q.box(x, yy, 0.1, 0.2, 0.022, 0.022, i ? '#3fb0c8' : '#e0503c', { gl: 0.5 });
        for (const e of [-1, 1])
          q.box(x + 0.05, yy + 0.01, 0.1, 0.04, 0.008, 0.34, '#e8fbff', {
            rx: e * 0.3 * Math.sin(t * 40 + i),
            gl: 1,
          });
      }
    });
  },
  '1.3.0'(y, S, h) {
    y.fern(-0.45, 0.1, 0.8)
      .fern(0.4, -0.2, 1.0, '#3f7a3c')
      .fern(0.05, 0.35, 0.45, '#6aa84a')
      .rock(0.55, 0.35, 0.3)
      .tree(-0.1, -0.35, 1.5, '#4f8a3f', { t: '#4a3a28' });
    S.move((q, t) => {
      for (let i = 0; i < 7; i++)
        q.ball(
          -0.6 + i * 0.06 + ((t * 0.03) % 0.9),
          0.02 + 0.012 * Math.sin(t * 5 - i),
          0.45,
          0.075 - Math.abs(i - 3) * 0.006,
          i ? '#b5472e' : '#5a2418',
          { h: 0.06 },
        );
    });
  },
  '1.4.0'(y, S, h) {
    y.water(-1.3, 0.15, 1.7, 1.1, '#5aa58a')
      .reeds(-2.2, -0.2, 0.5, 10, 0.9)
      .fern(0.1, -0.35, 0.7)
      .palm(1.0, -0.3, 1.25)
      .fern(2.0, -0.1, 0.7, '#3f7a3c')
      .palm(-0.4, -0.35, 1.05)
      .rock(1.6, 0.35, 0.3)
      .grass(0.9, 0.2, 2.6, 0.8, 60, '#79a83e');
    S.move((q, t, p, w) => {
      const g = t * 0.12,
        x = -0.7 + 0.8 * Math.sin(g);
      q.at(x, 0, 0.05, Math.cos(g) > 0 ? 0 : Math.PI, 0.56, (z) => beast(z, 'long', t, x * 1.6));
      for (let i = 0; i < 4; i++) {
        const a = t * 0.5 + i * 0.5,
          X = 1.3 + 0.8 * Math.sin(a * 0.5 + i);
        q.at(X, 0, 0.3 - i * 0.08, Math.cos(a * 0.5 + i) > 0 ? 0 : Math.PI, 0.5 + i * 0.06, (z) =>
          beast(z, 'dino', t + i, X * 4),
        );
      }
    });
  },
  '1.3.1'(y, S) {
    y.rock(0, -0.1, 0.9, '#9a8f7a').rock(0.4, 0.2, 0.5, '#8a806c');
    for (let i = 0; i < 14; i++)
      y.cyl(
        -0.05 + 0.2 * Math.cos(i),
        0.58 + (i % 3) * 0.02,
        -0.05 + 0.2 * Math.sin(i),
        0.025,
        0.28,
        null,
        '#6a4a2e',
        { rz: 1.4, ry: i * 1.3 },
      );
    for (let i = 0; i < 4; i++) y.ball(-0.14 + i * 0.07, 0.62, 0.02, 0.1, '#efe6cc', { h: 0.13 });
    y.fern(-0.6, 0.2, 0.6);
    S.move((q, t) => {
      q.at(-0.02, 0.8 + 0.02 * Math.sin(t * 2), -0.05, 0, 1, (z) => {
        z.ball(0, -0.06, 0, 0.2, '#b5603a', { h: 0.16 })
          .cone(0.13, 0.07, 0, 0.07, 0.3, '#e0a04a', { rz: -1.7 + 0.2 * Math.sin(t) })
          .cone(-0.02, 0.1, 0, 0.06, 0.22, '#d0483a', { rz: 1.2 });
        for (const e of [-1, 1])
          z.box(0, 0.02, e * 0.02, 0.16, 0.015, 0.5, '#d98a5a', { rx: e * (0.5 + 0.4 * Math.sin(t * 1.3)) });
      });
    });
  },
  '1.2.0'(y, S, h) {
    for (const [x, z, k] of [
      [-2.0, -0.3, 1.5],
      [-0.9, -0.4, 1.35],
      [0.6, -0.4, 1.55],
      [1.9, -0.3, 1.3],
    ])
      y.tree(x, z, k, S.y.pick(['#4f8a3c', '#3f7a40', '#6a9a3a']), {
        fruit: x > 0 ? '#e8a03a' : 0,
        t: '#5a4230',
      });
    y.fern(-1.5, 0.25, 0.5).fern(0.1, 0.3, 0.45).bush(1.3, 0.3, 0.35).grass(0, 0.1, 4.6, 0.9, 70, '#6f9f3e');
    S.move((q, t) => {
      for (let i = 0; i < 4; i++) {
        const x = -1.7 + i * 1.1,
          a = Math.sin(t * 1.5 + i * 2) * 0.7;
        q.at(x, 0.92, 0.12, 0, 1, (z) => {
          z.box(0, 0.16, 0, 0.5, 0.03, 0.03, '#5a4230');
          z.at(Math.sin(a) * 0.12, 0.02 - 0.03 * Math.cos(a), 0, 0, 1, (m) =>
            m
              .ball(0, -0.12, 0, 0.15, '#5a3c28', { h: 0.19 })
              .ball(0.02, 0.03, 0.02, 0.11, '#7a5238')
              .box(0.03, 0.06, 0, 0.02, 0.13, 0.02, '#5a3c28', { rz: -a })
              .box(-0.05, -0.2, 0, 0.02, 0.12, 0.02, '#5a3c28', { rz: a }),
          );
        });
      }
      const X = Math.sin(t * 0.15) * 1.8;
      q.at(X, 0, 0.3, Math.cos(t * 0.15) > 0 ? 0 : Math.PI, 0.9, (z) => beast(z, 'ape', t, X * 3));
    });
  },
  '1.1.1'(y, S) {
    y.tree(-0.3, -0.25, 1.5, '#5f963e', { fruit: '#d9482b' })
      .bush(0.55, -0.1, 0.4)
      .grass(0, 0.1, 1.7, 0.9, 34)
      .rock(0.4, 0.35, 0.22);
    S.spot(-0.1, 0.25, 'stand', { dur: 3 })
      .spot(0.4, 0.1, 'point', { dur: 3 })
      .spot(-0.55, 0.3, 'eat', { dur: 5 })
      .folk(3, { hats: [0], cloth: ['#5a3c28', '#6a4a30'], bare: 1 });
  },
  '1.0.1'(y, S) {
    y.rock(-0.45, -0.15, 0.6, '#a09070').rock(0.5, 0.1, 0.35).grass(0, 0.1, 1.5, 1, 40).fern(-0.6, 0.3, 0.5);
    S.spot(0.35, 0.3, 'look', { dur: 6, face: 1.4 })
      .spot(0, 0.2, 'point', { dur: 4, face: 1.2 })
      .spot(-0.2, 0.4, 'stand', { dur: 4, face: 1.4 })
      .spot(0.55, 0.1, 'sit', { dur: 7, face: 1 })
      .folk(5, { cloth: ['#8a5c38', '#a87848', '#6a4a30'], bare: 1 });
  },

  /* A: fires and huts */
  '2.0.0'(y, S) {
    y.hut(-0.38, -0.2, 0.75, 1.0).fire(0.34, 0.28, 0.75).rock(0.62, 0, 0.22).barrel(0.6, -0.3, 0.16);
    S.spot(0.1, 0.3, 'sit', { face: 1.4 })
      .spot(0.36, 0.5, 'sit', { face: 3.1 })
      .spot(0.55, 0.3, 'stir', { face: -1.4, dur: 8 })
      .spot(-0.35, 0.35, 'hammer', { face: 0, item: 3 })
      .folk(5, { hats: [0, 5, 0] })
      .move((q, t) => q.at(0.08, 0, 0.48, -0.6, 0.9, (z) => beast(z, 'dog', t, 0)));
  },
  '2.2.0'(y, S, h) {
    // the wall where they keep what happened
    y.ball(-0.1, -0.2, -0.5, 2.1, '#a8764f', { h: 1.9, d: 0.8, t: STONE }).box(
      -0.05,
      0.1,
      -0.16,
      1.25,
      1.1,
      0.1,
      '#c08e62',
      { t: 0 },
    );
    const ink = '#5a1c10',
      w = (x, yy, a, b, r = 0, c = ink) => y.box(-0.05 + x, yy, -0.1, a, b, 0.015, c, { rz: r });
    w(-0.42, 0.5, 0.3, 0.13);
    w(-0.55, 0.42, 0.03, 0.12);
    w(-0.33, 0.42, 0.03, 0.12);
    w(-0.24, 0.58, 0.12, 0.09);
    w(-0.2, 0.66, 0.02, 0.12, -0.4);
    for (let i = 0; i < 3; i++) {
      w(-0.05 + i * 0.11, 0.38, 0.02, 0.12);
      w(-0.05 + i * 0.11, 0.5, 0.06, 0.05);
      w(-0.02 + i * 0.11, 0.44, 0.1, 0.015, 0.4);
    }
    y.fire(0.5, 0.3, 0.55, 0.95);
    S.spot(-0.35, 0.08, 'paint', { face: 3.14, dur: 9 })
      .spot(0.2, 0.1, 'paint', { face: 3.14, dur: 7 })
      .spot(0.1, 0.45, 'point', { face: 2.6 })
      .spot(-0.5, 0.4, 'sit', { face: 2.8 })
      .folk(4, { hats: [0, 5] })
      .move((q, t, p, w0) => {
        const n = w0.told(S.c.t),
          g = w0.memory(S.c.t);
        if (g < 0.01) return;
        q.X.g = g;
        q.cyl(0.32, 0.62, -0.085, 0.11, 0.34, 0.02, '#8a2412').ball(0.32, 0.9, -0.085, 0.11, '#8a2412', {
          d: 0.02,
        });
        for (let i = 0; i < 7; i++)
          q.box(
            0.32 + Math.cos((i / 6) * Math.PI) * 0.13,
            0.55 - Math.sin((i / 6) * Math.PI) * 0.1,
            -0.08,
            0.015,
            0.09,
            0.01,
            '#e8a03a',
            { rz: Math.PI / 2 - (i / 6) * Math.PI },
          );
        for (let i = 0; i < Math.min(n, 12); i++)
          q.box(0.12 + i * 0.035, 0.24, -0.08, 0.012, 0.08, 0.01, '#8a2412', { rz: i % 5 === 4 ? 0.9 : 0 });
        q.X.g = 1;
      });
  },
  '2.3.0'(y, S, h) {
    y.pine(-1.45, -0.2, 1.15)
      .pine(1.4, -0.3, 1.3)
      .rock(1.0, 0.35, 0.25)
      .grass(0, 0.1, 3, 0.8, 40, '#b0944a')
      .tent(0.95, -0.15, 0.5, 0.5, '#8a5a3a', 0.3);
    S.spot(-0.9, 0.35, 'cheer', { face: 0.8 })
      .spot(0.6, 0.4, 'point', { face: -1 })
      .spot(1.3, 0.2, 'eat')
      .spot(-0.3, 0.5, 'wave')
      .folk(6, { hats: [5, 0] })
      .move((q, t) => {
        const g = t * 0.16,
          x = -0.35 + 0.55 * Math.sin(g),
          d = Math.cos(g) > 0;
        q.at(x, 0, -0.02, d ? 0 : Math.PI, 1.02, (z) => {
          beast(z, 'mammoth', t, x * 1.6);
          z.box(0, 0.66, 0, 0.3, 0.05, 0.3, '#c9452e', { t: BARS })
            .ball(0, 0.69, 0, 0.15, '#9a5a34', { h: 0.24 })
            .ball(0, 0.9, 0, 0.13, '#d9a57a')
            .box(0.1, 0.8, 0.04, 0.2, 0.03, 0.03, '#d9a57a', { rz: 0.3 + 0.2 * Math.sin(t * 2) });
        });
      });
  },
  '2.4.0'(y, S) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3,
        x = Math.cos(a) * 0.62,
        z = Math.sin(a) * 0.42 - 0.05;
      y.box(x, 0, z, 0.16, 0.62, 0.12, '#8f8a80', { t: STONE, ry: -a });
      if (i % 2 === 0) y.box(x * 0.92, 0.62, z, 0.42, 0.1, 0.14, '#9c968a', { t: STONE, ry: -a + 1.4 });
    }
    y.fire(0, 0, 0.6, 1.3);
    S.spot(-0.2, 0.3, 'dance', { dur: 9 })
      .spot(0.22, 0.3, 'dance', { dur: 9 })
      .spot(0, 0.42, 'dance', { dur: 9 })
      .spot(-0.3, -0.1, 'dance', { dur: 9 })
      .spot(0.32, -0.05, 'pray', { dur: 9, face: -1.5 })
      .folk(6, { hats: [5, 0, 5] });
  },
  '2.2.1'(y, S) {
    // the wheel, second attempt
    y.box(-0.5, 0, -0.3, 0.04, 0.8, 0.04, '#6a4630')
      .box(0.1, 0, -0.3, 0.04, 0.8, 0.04, '#6a4630')
      .box(-0.2, 0.74, -0.3, 0.7, 0.03, 0.03, '#6a4630');
    for (let i = 0; i < 4; i++)
      y.box(-0.42 + i * 0.15, 0.42, -0.29, 0.1, 0.32, 0.02, i % 2 ? '#c98a5a' : '#a8643c', { sway: 0.1 });
    y.box(0.5, 0, -0.25, 0.34, 0.34, 0.08, '#a08660', { t: PLANK, rz: 0.2 }).rock(-0.6, 0.3, 0.25);
    S.spot(0.05, 0.3, 'push', { face: 1.57, dur: 7 })
      .spot(-0.35, 0.25, 'hammer', { item: 3, dur: 6 })
      .spot(0.62, 0.35, 'laugh', { face: -1.3 })
      .folk(4, { hats: [0, 5] })
      .move((q, t) => {
        const u = (t * 0.25) % 1,
          a = Math.min(u * 1.6, 1),
          e = (a * a * (3 - 2 * a) * Math.PI) / 2;
        q.at(0.28, 0, 0.28, 0, 1, (z) =>
          z.box(
            Math.sin(e * 2) * 0.07,
            0.02 + Math.abs(Math.sin(e * 2)) * 0.05,
            0,
            0.26,
            0.26,
            0.07,
            '#9a7a4c',
            { t: PLANK, rz: -e },
          ),
        );
      });
  },
  '2.0.1'(y, S) {
    y.water(0.25, 0, 1.2, 1.6, '#c0603a').rock(-0.55, 0.3, 0.3);
    for (let i = 0; i < 6; i++)
      y.cyl(0.05 + i * 0.09, 0.06, -0.35, 0.085, 0.7, null, '#8a5c38', { rx: 1.57, t: PLANK });
    y.box(0.28, 0.1, 0, 0.025, 0.85, 0.025, '#6a4630')
      .p(4, 0.28, 0.3, 0.0, 0.44, 0.55, 0.02, '#e8d3a8', { rz: 0, sway: 0.06 })
      .reeds(-0.55, -0.3, 0.3, 7, 0.9, '#b08a3c');
    S.spot(0.1, 0.15, 'sit', { y: 0.13, face: 1.5, dur: 9 })
      .spot(0.45, 0.1, 'fish', { y: 0.13, face: 0.4, item: 15, dur: 12 })
      .spot(-0.5, 0.1, 'wave', { face: 1.2 })
      .folk(4);
  },
  '2.1.0'(y, S, h) {
    // three fires, three tellers
    [-2.05, 0.05, 2.1].forEach((x, i) => {
      y.fire(x, 0.1, 1.05, 1.9);
      W0(S).talks.push({ x: S.c.x + x, y: S.c.y, z: 0.1 });
      for (let j = 0; j < 9; j++) {
        const a = 0.35 + (j / 9) * TAU,
          d = j % 2 ? 0.62 : 0.45;
        S.spot(x + Math.cos(a) * d, 0.1 + Math.sin(a) * d * 0.7, j === 6 ? 'tell' : 'sit', {
          face: Math.atan2(-Math.cos(a), -Math.sin(a) * 0.7),
          dur: 14,
          role: 10 + i,
        });
      }
    });
    y.tent(-1.05, -0.4, 0.6, 0.75, '#a8643c', 0.2)
      .tent(1.1, -0.42, 0.65, 0.8, '#8a4a30', -0.15)
      .hut(-2.95, -0.25, 0.6, 0.85)
      .hut(3.0, -0.2, 0.6, 0.85, '#8a5c3c', '#b98a4a');
    for (const x of [-1.05, 1.1]) y.barrel(x + 0.35, 0.2, 0.14);
    for (let i = 0; i < 3; i++) S.folk(8, { role: 10 + i, hats: [0, 5, 0, 0] });
  },

  /* N: fields and boats */
  '3.0.0'(y, S) {
    y.water(0, 0, 1.8, 1.9, '#7fc0c8', 0.02);
    for (let i = 0; i < 3; i++) y.box(0, 0, -0.5 + i * 0.45, 1.9, 0.07, 0.05, '#9a7a4a', { t: EARTH });
    S.many(34, (i) =>
      y.cone(-0.7 + (i % 9) * 0.17, 0.02, -0.32 + Math.floor(i / 9) * 0.2, 0.04, 0.16, '#8fc83c', {
        sway: 0.06,
      }),
    );
    for (let i = 0; i < 6; i++)
      S.spot(-0.55 + i * 0.22, 0.05 + (i % 2) * 0.3, 'hoe', { face: i % 2 ? 0.5 : -0.5, dur: 6 });
    S.folk(6, { hats: [1] });
  },
  '3.1.0'(y, S) {
    y.tree(-0.45, -0.2, 1.15, '#6fa03a', { fruit: '#d9402b' })
      .tree(0.4, -0.3, 1.25, '#5f963a', { fruit: '#d9402b' })
      .grass(0, 0.1, 1.7, 1, 46, '#8fbf4a', 0.08)
      .ladder(0.32, 0.02, 0.7);
    for (const x of [-0.1, 0.12])
      y.cut(x, 0, 0.42, 0.15, 0.2, '#e0b050', { t: THATCH }).box(x, 0.02, 0.5, 0.04, 0.03, 0.02, '#2a1a10');
    S.spot(-0.35, 0.2, 'pick', { item: 4 })
      .spot(0.35, 0.12, 'pick', { y: 0.45, dur: 8, face: 3.1 })
      .spot(0.6, 0.3, 'eat')
      .folk(4, { hats: [1, 4, 0] })
      .move((q, t) => {
        for (let i = 0; i < 9; i++)
          q.ball(
            Math.sin(t * 2 + i * 1.7) * 0.3,
            0.28 + 0.14 * Math.sin(t * 3.1 + i),
            0.4 + 0.1 * Math.cos(t * 2.6 + i * 2),
            0.025,
            '#3a2a10',
          );
      });
  },
  '3.2.0'(y, S) {
    y.grass(0, 0.05, 1.7, 1.1, 80, '#7fb84a', 0.07)
      .fence(-0.8, 0.8, -0.42)
      .flowers(0, 0.2, 1.4, 0.5, 12)
      .rock(0.6, 0.35, 0.2);
    S.spot(0.5, 0.15, 'sit', { face: -1.2, item: 1, dur: 14 })
      .spot(-0.1, 0.45, 'sleep', { dur: 20 })
      .folk(2, { hats: [1] })
      .move((q, t) => {
        for (let i = 0; i < 6; i++) {
          const x = -0.6 + i * 0.2 + 0.06 * Math.sin(t * 0.4 + i),
            z = -0.2 + ((i * 0.37) % 1) * 0.5;
          q.at(x, 0, z, i % 2 ? 0 : 2.6, 0.95, (k) => beast(k, 'sheep', t + i, t * 0.05));
        }
        q.at(0.15 + 0.5 * Math.sin(t * 0.9), 0, 0.42, Math.cos(t * 0.9) > 0 ? 0 : Math.PI, 0.8, (k) =>
          beast(k, 'dog', t, t * 0.8),
        );
      });
  },
  '3.3.0'(y, S, h) {
    S.many(5, (j) =>
      S.many(24, (i) =>
        y
          .box(
            -1.35 + i * 0.085 + (j % 2) * 0.04,
            0,
            -0.55 + j * 0.13,
            0.018,
            0.34 * y.n(0.8, 1.1),
            0.018,
            '#e0a83a',
            { sway: 0.13, seed: i / 24 },
          )
          .ball(-1.35 + i * 0.085 + (j % 2) * 0.04, 0.3, -0.55 + j * 0.13, 0.05, '#f0c050', {
            h: 0.1,
            sway: 0.13,
            seed: i / 24,
          }),
      ),
    );
    y.box(-0.2, 0, 0.3, 0.03, 0.6, 0.03, '#6a4a30')
      .box(-0.2, 0.4, 0.3, 0.5, 0.03, 0.03, '#6a4a30')
      .box(-0.2, 0.22, 0.3, 0.2, 0.24, 0.08, '#4f7fae')
      .ball(-0.2, 0.56, 0.3, 0.16, '#e8c890')
      .cone(-0.2, 0.67, 0.3, 0.3, 0.16, '#c9a24a', { t: THATCH });
    for (let i = 0; i < 3; i++)
      y.cone(0.95 + (i % 2) * 0.22, 0, -0.2 + i * 0.2, 0.22, 0.36, '#e8bc58', { t: THATCH });
    for (let i = 0; i < 6; i++)
      S.spot(-1.2 + i * 0.3, 0.28 + (i % 2) * 0.14, 'hoe', { item: 2, face: 3.1, dur: 5, give: 5 });
    S.spot(1.0, 0.4, 'stack', { role: 0, dur: 2, take: 1 })
      .spot(1.3, 0.3, 'drink')
      .folk(9, { hats: [1, 1, 0] })
      .move((q, t) => {
        for (let i = 0; i < 3; i++) {
          const a = t * 0.5 + i * 2;
          q.at(-0.2 + 0.5 * Math.cos(a), 0.8 + 0.15 * Math.sin(a * 2), 0.2 + 0.2 * Math.sin(a), 0, 1, (k) =>
            bird(k, 0, 0, 0, 0.16, -Math.sin(a), t + i, '#2a2a2e'),
          );
        }
        q.at(1.3 + 0.1 * Math.sin(t * 0.3), 0, 0.1, 0, 0.85, (k) => beast(k, 'ox', t, 0));
      });
  },
  '3.4.0'(y, S) {
    // where the river starts
    y.rock(-0.3, -0.35, 1.2, '#8f9488')
      .rock(0.35, -0.4, 0.9, '#a0a498')
      .rock(0.1, -0.1, 0.5, '#8f9488')
      .water(0.4, 0.25, 0.9, 0.5, '#4fa8d0', 0.03)
      .box(0.12, 0.05, -0.02, 0.24, 0.62, 0.06, '#a8e0f0', { t: WATER, gl: 1, em: 0.25 })
      .pine(-0.6, 0.1, 0.8)
      .pine(0.68, -0.1, 0.7)
      .flowers(-0.35, 0.35, 0.7, 0.3, 10);
    S.spot(-0.1, 0.4, 'drink', { dur: 6, face: 1 })
      .spot(-0.5, 0.35, 'sit', { dur: 9 })
      .folk(2, { hats: [1, 4] })
      .move((q, t) => q.at(-0.32, 0.62, -0.1, 0, 0.8, (k) => beast(k, 'goat', t, 0)));
  },
  '3.2.1'(y, S) {
    y.water(-0.45, 0.2, 0.8, 0.8, '#4fa8d0', 0.03)
      .box(-0.82, -0.1, 0.1, 0.2, 1.8, 0.5, '#9fdcf0', { t: WATER, gl: 1, em: 0.2 })
      .house(0.35, -0.15, 0.75, 0.7, 0.7, { wall: '#d9c8a4', roof: '#a86a3c', rt: THATCH, t: STONE })
      .barrel(0.72, 0.36, 0.15);
    S.spot(0.1, 0.35, 'carry', { give: 6, dur: 2 })
      .spot(0.6, 0.3, 'stack', { dur: 3 })
      .spot(-0.1, 0.45, 'fish', { item: 15, face: -1.2, dur: 14 })
      .folk(4, { hats: [1, 0] })
      .move((q, t) => {
        q.at(-0.16, 0.42, 0.22, 0, 1, (k) => {
          for (let i = 0; i < 8; i++) {
            const a = t * -0.9 + (i / 8) * TAU;
            k.box(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0, 0.4, 0.03, 0.05, '#7a5232', { rz: a }).box(
              Math.cos(a) * 0.37,
              Math.sin(a) * 0.37 - 0.05,
              0.04,
              0.03,
              0.12,
              0.2,
              '#8f6440',
              { rz: a },
            );
          }
          k.ring(0, -0.36, 0, 0.72, '#6a4428').cyl(0, 0, 0.1, 0.08, 0.1, null, '#3a2a1c', { rx: -1.57 });
        });
      });
  },
  '3.1.1'(y, S, h) {
    y.water(-0.35, 0, 2.4, 1.9, '#3f9fd0', 0.03)
      .box(1.1, 0, -0.1, 0.9, 0.14, 1, '#a07a4c', { t: PLANK })
      .stall(1.05, -0.1, '#3f7fae', '#e8703a')
      .crate(1.35, 0.3)
      .crate(0.95, 0.38, 0.14)
      .box(-1.42, -0.1, 0.1, 0.2, 1.9, 0.5, '#9fdcf0', { t: WATER, gl: 1, em: 0.2 });
    S.spot(0.8, 0.3, 'stack', { y: 0.14, face: -1.5, dur: 3 })
      .spot(1.2, 0.45, 'carry', { y: 0.14, give: 6, dur: 2 })
      .spot(1.4, 0.1, 'wave', { y: 0.14, face: -1.3 })
      .folk(5, { hats: [1, 0, 4] })
      .move((q, t) => {
        for (let i = 0; i < 2; i++) {
          const a = t * 0.14 + i * 3.1,
            x = -0.45 + 0.62 * Math.sin(a),
            d = Math.cos(a) > 0 ? 0 : Math.PI,
            yy = 0.06 + 0.015 * Math.sin(t * 1.4 + i);
          q.at(x, yy, -0.3 + i * 0.55, d, 0.9, (k) => {
            k.p(6, 0, 0.12, 0, 0.8, -0.13, 0.3, '#8a5232', { t: PLANK })
              .box(0, 0.11, 0, 0.84, 0.03, 0.32, '#c98a4c')
              .box(0, 0.1, 0, 0.03, 0.95, 0.03, '#6a4630')
              .p(4, 0.02, 0.3, 0, 0.62, 0.6, 0.03, i ? '#f2ead6' : '#d9583a', { t: i ? 0 : BARS, sway: 0.05 })
              .ball(-0.25, 0.12, 0, 0.13, '#4f7fae', { h: 0.22 })
              .ball(-0.25, 0.3, 0, 0.12, '#c98f68')
              .cone(-0.25, 0.37, 0, 0.22, 0.1, '#e0c070', { t: THATCH });
          });
        }
      });
  },
  '3.0.1'(y, S) {
    y.at(-0.35, 0, -0.2, 0, 1, (k) =>
      k
        .ball(0, -0.2, 0, 0.85, '#b0663c', { h: 0.95, t: STONE })
        .box(0.05, 0, 0.38, 0.22, 0.22, 0.1, '#ff8a2c', { em: 0.8 })
        .cyl(0, 0.6, 0, 0.16, 0.35, null, '#8a4a30'),
    ).lamp(-0.3, 0.2, 0.35, 0.9, '#ff8a3c', 0.3);
    for (let i = 0; i < 9; i++)
      y.cut(
        0.25 + (i % 3) * 0.2,
        Math.floor(i / 3) * 0.0,
        0.05 + Math.floor(i / 3) * 0.2 - 0.2,
        0.14,
        0.16 + (i % 2) * 0.06,
        ['#c8623a', '#d98a4a', '#3f7fae'][i % 3],
        { rz: Math.PI * 0 },
      );
    S.spot(-0.1, 0.42, 'stir', { face: 0, dur: 12 })
      .spot(0.4, 0.5, 'hammer', { face: 0.4, dur: 6 })
      .spot(-0.55, 0.4, 'carry', { give: 4 })
      .folk(4, { hats: [0, 4] });
  },
  '3.2.2'(y, S) {
    y.at(-0.05, 0, -0.15, 0, 1, (k) => {
      for (const a of [-0.4, 0.4]) for (const b of [-0.25, 0.25]) k.box(a, 0, b, 0.06, 0.3, 0.06, '#6a4a30');
      k.box(0, 0.3, 0, 0.95, 0.5, 0.62, '#a87a48', { t: PLANK })
        .roof(0, 0.8, 0, 1.15, 0.5, 0.85, '#d0a850', { t: THATCH })
        .ladder(0, 0.36, 0.34);
    }).barrel(0.68, 0.3, 0.15);
    S.spot(0.3, 0.4, 'carry', { give: 5 })
      .spot(0, 0.45, 'stack')
      .spot(-0.55, 0.4, 'sit', { dur: 8 })
      .folk(4, { hats: [1] })
      .move((q, t) => {
        for (let i = 0; i < 4; i++) {
          const x = -0.5 + i * 0.3 + 0.05 * Math.sin(t + i),
            n = Math.max(0, Math.sin(t * 3 + i * 2));
          q.ball(x, 0.05, 0.52 - (i % 2) * 0.1, 0.1, '#f2eee0', { h: 0.09 })
            .ball(x + 0.05, 0.12 - n * 0.08, 0.53 - (i % 2) * 0.1, 0.05, '#f2eee0')
            .cone(x + 0.08, 0.14 - n * 0.08, 0.53 - (i % 2) * 0.1, 0.02, 0.05, '#e8902c', { rz: -1.57 });
        }
      });
  },
  '3.3.1'(y, S) {
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.4;
      y.box(x, 0, -0.35, 0.03, 0.8, 0.03, '#7a5a3a').leaf(x + 0.1, 0.45, -0.3, 0.4, '#5f8f3a');
      for (let j = 0; j < 3; j++) y.ball(x + 0.1 + j * 0.06, 0.42 - (j % 2) * 0.07, -0.14, 0.09, '#5a2a5e');
    }
    y.cyl(0.1, 0, 0.2, 0.7, 0.22, null, '#8a5c34', { t: PLANK })
      .cyl(0.1, 0.16, 0.2, 0.6, 0.07, null, '#6a2450', { gl: 0.6 })
      .barrel(-0.6, 0.3, 0.2);
    S.spot(0, 0.2, 'dance', { y: 0.14, dur: 20 })
      .spot(0.22, 0.24, 'dance', { y: 0.14, dur: 20 })
      .spot(-0.35, 0.42, 'drink', { dur: 7 })
      .spot(0.65, 0.35, 'laugh')
      .folk(4, { hats: [4, 1, 0] });
  },
  '3.4.1'(y, S) {
    // the stone for the day the sky knocked
    y.steps(-0.02, -0.1, 1, 0.8, '#a8a294')
      .cyl(0, 0, -0.1, 0.95, 0.08, null, '#a8a294', { t: STONE })
      .flowers(0, 0.32, 1.3, 0.3, 12)
      .grass(0, 0, 1.6, 1, 30);
    S.spot(-0.45, 0.25, 'pray', { face: 2.4, dur: 8 })
      .spot(0.45, 0.25, 'pray', { face: -2.4, dur: 8 })
      .spot(0, 0.45, 'dance', { face: 3.1, dur: 8 })
      .spot(-0.25, 0.42, 'dance', { dur: 8 })
      .folk(5, { hats: [1, 4, 0] })
      .move((q, t, p, w) => {
        const g = w.memory(S.c.t);
        q.box(0, 0.08, -0.1, 0.3, 0.7 * (1 - g * 0.9), 0.2, '#8f8a7c', { t: STONE });
        if (g > 0.01) {
          q.X.g = g;
          finger(q, 0, 0.08, -0.1, 1.12, '#b9ae97', '#d8ccb2', 0);
          for (let i = 0; i < 8; i++)
            q.ball(
              Math.cos((i / 8) * TAU) * 0.42,
              0.09,
              -0.1 + Math.sin((i / 8) * TAU) * 0.36,
              0.08,
              i % 2 ? '#e8582c' : '#f4c23a',
            );
          q.X.g = 1;
        }
      });
  },
};
const W0 = (S) => S.W;
// what they think you look like
export function finger(q, x, y, z, h, c, nail, gl) {
  q.cyl(x, y, z, h * 0.46, h * 0.12, null, '#a89a84', { t: STONE })
    .cut(x, y + h * 0.12, z, h * 0.36, h * 0.4, c, { gl })
    .cyl(x, y + h * 0.5, z, h * 0.3, h * 0.26, null, c, { gl })
    .ball(x, y + h * 0.6, z, h * 0.31, c, { h: h * 0.36, gl })
    .ball(x, y + h * 0.7, z + h * 0.1, h * 0.19, nail, { h: h * 0.23, d: h * 0.13, gl: gl + 0.2 });
  for (const e of [0.46, 0.52]) q.cyl(x, y + h * e, z, h * 0.325, h * 0.018, null, c, { gl });
}
// a post box each: a house that lights up when its title is pointed at
export function post(y, S, x, z) {
  S.W.posts.push({ x: S.c.x + x, y: S.c.y, z });
}
// people walking through, left to right, for ever
export function march(S, n, pose, items) {
  n = Math.round(n * (S.c.k > 7 ? 1.7 : 1));
  for (let i = 0; i < n; i++)
    S.W.folk.push({
      c: S.c,
      role: 20,
      walk: 1,
      i,
      n,
      pose,
      cloth: CLOTH[S.c.k],
      hats: pose === 'play' ? [2] : CROWD.hats,
      items: pose === 'play' ? [items] : [0, 10, 0, 11, 0, 16, 0],
      seed: S.c.r(),
    });
}
export function lift(y, S, x, z) {
  y.box(x - 0.13, 0, z, 0.02, 1.8, 0.02, '#c8d0d4').box(x + 0.13, 0, z, 0.02, 1.8, 0.02, '#c8d0d4');
  S.move((q, t) => {
    const h = 0.8 + 0.8 * Math.sin(t * 0.35 + S.c.j * 1.7);
    q.box(x, h * 0.85, z, 0.24, 0.42, 0.22, '#dfeef2', { gl: 0.8, em: 0.14 })
      .ball(x, h * 0.85 + 0.04, z + 0.1, 0.12, '#d9482b', { h: 0.22 })
      .ball(x, h * 0.85 + 0.23, z + 0.1, 0.1, '#e0b08a');
  });
}
// a quiet machine that waters things. It is polite
export function robot(S, x, z, f, tea) {
  S.move((q, t, p, w) => {
    const a = tea ? 0 : t * 0.25 + x * 3,
      X = x + (tea ? 0 : 0.25 * Math.sin(a)),
      n = w.scare(S.c.x + X, S.c.y + 0.3);
    q.at(X, 0.01 + 0.01 * Math.sin(t * 2), z, f + 0.5 * Math.sin(t * 0.4 + x), 0.95, (k) => {
      k.ball(0, 0, 0, 0.24, '#f2f0ea', { h: 0.26, gl: 0.4 })
        .ball(0, 0.24 + n * 0.06, 0, 0.2, '#f2f0ea', { h: 0.17, gl: 0.4 })
        .box(0, 0.29 + n * 0.06, 0.085, 0.12, 0.05, 0.03, '#1c2a30')
        .ball(-0.03, 0.3 + n * 0.06, 0.1, 0.022, '#7af0d8', { em: 1 })
        .ball(0.03, 0.3 + n * 0.06, 0.1, 0.022, '#7af0d8', { em: 1 })
        .box(0, 0.4 + n * 0.06, 0, 0.01, 0.08, 0.01, '#8a9090')
        .ball(0, 0.47 + n * 0.06, 0, 0.03, '#f07a3a', { em: 0.6 });
      if (tea) k.box(0.13, 0.16, 0.08, 0.14, 0.03, 0.03, '#c8ccd0', { rz: 0.3 + 0.3 * Math.sin(t) });
      else {
        k.cut(0.16, 0.1, 0.06, 0.09, 0.1, '#4fae9a').box(0.22, 0.14, 0.06, 0.1, 0.02, 0.02, '#4fae9a', {
          rz: -0.4,
        });
        for (let i = 0; i < 5; i++) {
          const u = (t * 1.6 + i / 5) % 1;
          k.ball(0.27 + u * 0.08, 0.13 - u * 0.12, 0.06, 0.016, '#a8e8f8', { em: 0.3 });
        }
      }
    });
  });
}
