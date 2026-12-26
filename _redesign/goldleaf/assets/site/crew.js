/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two as a painter of small pictures would have had them: Botch, a clockwork man in a painted coat, and Fetch, his hound.
// Parts are made as in beasts.js.
import { eyes, tube, box, ALL } from './shapes.js';

const HATCH = { a: 0.6 },
  coat = { dark: 'red', lit: 'straw' },
  hide = { dark: 'grey', lit: 'white' },
  cloth = { dark: 'moss', lit: 'leaf' };
const glass = (s, x, y, w, h) => {
  const d = box(x, y, w, h, h * 0.2);
  s.shape(d, 'night', {
    dark: 'ink',
    lit: 'lapis',
    w: 2.2,
    s: 5,
    in: () => s.hatch(ALL, [x, y, x + w * 0.42, y + h], 14, 7, 2.3, 'sky', 1.1, { a: 0.5 }),
  });
};

export const botch = {
  w: 200,
  h: 250,
  parts: [
    [
      'flipB',
      [132, 106, 188, 206],
      [142, 120],
      (s) => {
        s.shape(tube(142, 120, 168, 176, 11), 'coral', { ...coat, w: 2.4, s: 5 });
        s.shape(box(152, 172, 30, 14, 4, 0.0), 'gold', { w: 2 });
        s.shape('M156,186 C154,200 162,206 170,204 C180,202 184,194 180,186 Z', 'coral', {
          ...coat,
          w: 2.2,
          s: 4,
        });
      },
      'body',
    ],
    [
      'feet',
      [50, 198, 150, 250],
      [100, 246],
      (s) => {
        for (const x of [78, 122]) {
          s.shape(box(x - 9, 200, 18, 34, 4), 'grey', { dark: 'ink', lit: 'ash', w: 2.2, s: 4 });
          s.line(`M${x - 8},212 h16 M${x - 8},222 h16`, 'ink', 1.4);
          s.shape(
            `M${x - 22},246 C${x - 22},232 ${x - 8},228 ${x},228 C${x + 10},228 ${x + 22},233 ${x + 22},246 Z`,
            'red',
            { dark: 'wine', lit: 'coral', w: 2.4, s: 5 },
          );
        }
      },
    ],
    [
      'body',
      [50, 100, 150, 218],
      [100, 214],
      (s) => {
        // a tin trunk under a tabard, with what holds him together drawn on it
        s.shape(box(58, 104, 84, 96, 18), 'coral', {
          ...coat,
          w: 2.8,
          s: 10,
          da: 0.42,
          in: () => s.hatch(ALL, [58, 104, 142, 200], 34, 14, 1.5, 'straw', 1.3, { a: 0.6 }),
        });
        s.shape('M68,110 L132,110 L138,214 L118,206 L100,215 L82,206 L62,214 Z', 'lapis', {
          dark: 'night',
          lit: 'sky',
          w: 2.4,
          s: 9,
          in: () => s.hatch(ALL, [60, 110, 140, 214], 40, 16, 1.55, 'sky', 1.1, HATCH),
        });
        s.line('M66,204 L82,197 L100,206 L118,197 L134,204', 'gold', 3);
        s.shape('M100,128 m-20,0 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0 Z', 'gold', { w: 2 });
        s.line('M100,128 m-14,0 l7,-8 l5,11 l6,-9 l8,9', 'ink', 2.6);
        s.shape(box(60, 166, 80, 10, 3), 'red', { dark: 'wine', lit: 'coral', w: 2, s: 3 });
        s.dot(100, 171, 6, 'gold');
      },
    ],
    [
      'head',
      [28, 0, 172, 108],
      [100, 102],
      (s) => {
        s.line('M108,28 C108,16 112,14 124,9', 'ink', 3.4);
        s.line('M108,28 C108,16 112,14 124,9', 'gold', 1.6);
        s.shape(box(119, 2, 13, 13, 3), 'gold', { w: 1.8 });
        for (const x of [31, 157]) s.shape(box(x, 50, 12, 32, 4), 'gold', { w: 2 });
        s.shape(box(41, 26, 118, 78, 20), 'coral', {
          ...coat,
          w: 2.9,
          s: 10,
          da: 0.4,
          in: () => {
            s.hatch(ALL, [42, 26, 158, 48], 40, 9, 1.4, 'straw', 1.3, { a: 0.8 });
            s.hatch(ALL, [42, 88, 158, 104], 40, 8, 1.6, 'red', 1.2, HATCH);
          },
        });
        glass(s, 54, 39, 92, 50);
        for (const x of [82, 118])
          s.shape(box(x - 6, 51, 12, 24, 5), 'lemon', { dark: 'coral', w: 1.5, s: 2 });
        s.dots(
          [
            [49, 34],
            [151, 34],
            [49, 96],
            [151, 96],
          ],
          2.6,
          'gold',
        );
      },
      'body',
    ],
    [
      'lid',
      [66, 46, 134, 82],
      [100, 64],
      (s) => {
        s.fill(box(70, 47, 60, 33, 4), 'night');
        eyes(s, [82, 118], 66, 9);
      },
      'head',
    ],
    [
      'flipF',
      [10, 106, 72, 206],
      [58, 120],
      (s) => {
        s.shape(tube(58, 120, 32, 176, 11), 'coral', { ...coat, w: 2.4, s: 5 });
        s.shape(box(18, 172, 30, 14, 4), 'gold', { w: 2 });
        s.shape('M20,186 C16,194 20,202 30,204 C38,206 46,200 44,186 Z', 'coral', { ...coat, w: 2.2, s: 4 });
      },
      'body',
    ],
  ],
};

export const fetch = {
  w: 190,
  h: 170,
  parts: [
    [
      'tail',
      [2, 66, 48, 148],
      [42, 138],
      (s) => {
        s.shape('M46,144 C20,142 6,116 12,84 C14,74 24,74 24,84 C24,106 32,122 48,128 Z', 'ash', {
          ...hide,
          w: 2.3,
          s: 5,
        });
        s.shape('M12,90 C10,74 14,68 19,68 C25,68 27,78 24,92 Z', 'green', { ...cloth, w: 2, s: 3 });
      },
    ],
    [
      'body',
      [24, 74, 146, 170],
      [84, 166],
      (s) => {
        s.shape('M112,92 L128,92 L128,150 C138,152 142,158 142,166 L110,166 Z', 'ash', {
          ...hide,
          w: 2.3,
          s: 5,
        });
        s.shape(
          'M28,166 C20,136 32,110 58,102 C76,96 82,92 90,80 L122,84 C130,106 122,132 118,146 C128,150 132,158 132,166 Z',
          'white',
          {
            ...hide,
            w: 2.8,
            s: 9,
            da: 0.4,
            in: () => {
              s.hatch(ALL, [30, 100, 80, 166], 40, 13, 1.1, 'grey', 1.2, HATCH);
              s.hatch(ALL, [92, 100, 120, 150], 22, 9, 1.5, 'grey', 1.1, { a: 0.45 });
            },
          },
        );
        s.line(
          'M58,166 C46,150 50,128 72,124 C88,122 94,136 88,150 L98,154 C104,156 106,162 104,166',
          'ink',
          2.3,
        );
        s.shape('M84,84 L126,88 L123,102 L82,97 Z', 'green', { ...cloth, w: 2.2, s: 3 });
        s.dots(
          [
            [92, 91],
            [104, 93],
            [116, 95],
          ],
          3,
          'gold',
        );
        s.shape('M104,100 a8,8 0 1,0 .1,0 Z', 'gold', { w: 1.8 });
      },
    ],
    [
      'head',
      [48, 0, 188, 96],
      [106, 88],
      (s) => {
        s.line('M104,18 C104,10 106,8 108,5', 'ink', 2.8);
        s.dot(109, 5, 4.6, 'gold');
        s.shape('M138,26 C152,30 158,50 152,70 C146,76 138,70 138,60 Z', 'green', { ...cloth, w: 2.3, s: 4 });
        s.shape(box(62, 16, 90, 68, 18), 'white', {
          ...hide,
          w: 2.8,
          s: 9,
          in: () => s.hatch(ALL, [62, 70, 152, 84], 34, 8, 1.6, 'grey', 1.2, HATCH),
        });
        glass(s, 78, 26, 66, 34);
        for (const x of [100, 124])
          s.shape(box(x - 4.5, 33, 9, 18, 4), 'leaf', { dark: 'green', w: 1.4, s: 2 });
        s.shape(
          'M94,66 C94,56 104,55 114,55 C126,55 136,58 136,68 C136,80 126,86 114,86 C102,86 94,78 94,66 Z',
          'white',
          { ...hide, w: 2.4, s: 5 },
        );
        s.shape('M106,60 C106,55 126,55 126,60 C126,66 119,70 116,70 C112,70 106,66 106,60 Z', 'ink', {
          w: 1,
        });
        s.line('M116,70 v5 q-6,6 -11,1 M116,75 q6,6 11,1', 'ink', 1.8);
        s.shape('M74,18 C58,20 50,44 54,72 C58,82 70,80 74,68 C78,52 82,36 82,24 Z', 'green', {
          ...cloth,
          w: 2.5,
          s: 5,
          in: () => s.hatch(ALL, [54, 22, 80, 78], 14, 12, 1.5, 'leaf', 1.2, HATCH),
        });
      },
      'body',
    ],
    [
      'lid',
      [88, 28, 136, 56],
      [112, 42],
      (s) => {
        s.fill(box(92, 31, 40, 23, 3), 'night');
        eyes(s, [100, 124], 45, 7, 'leaf');
      },
      'head',
    ],
  ],
};
