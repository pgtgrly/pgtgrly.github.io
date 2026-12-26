/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the play hangs in: the cloth border at the top, the rods, and the boards that carry the words.
import { mix } from '../kit/shape.js';
import { DYE, piece, smooth, box, inset } from '../hide.js';
import { once } from './store.js';

const { black: K, soot, red, green, blue, gold } = DYE;

export const valance = (w, h) =>
  piece(
    [0, 0, w, h + 46],
    (H) => {
      const c = H.c;
      c.fillStyle = K;
      c.fillRect(-20, -20, w + 40, h + 20);
      H.ribbon(
        [
          [-20, h - 14],
          [w + 20, h - 14],
        ],
        17,
        red,
        { kind: 'diamond', step: 13, r: 3.6 },
      );
      H.row(
        [
          [-20, h - 30],
          [w + 20, h - 30],
        ],
        9,
        'dot',
        1.8,
      );
      const n = Math.round(w / 62),
        s = w / n;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * s,
          dye = [red, green, gold, blue][i % 4],
          P = smooth([
            [x - s * 0.47, h - 4],
            [x - s * 0.4, h + 16],
            [x, h + 42],
            [x + s * 0.4, h + 16],
            [x + s * 0.47, h - 4],
          ]);
        H.cut(P, dye, 3.2);
        H.row(inset(P, 6), 7, 'dot', 1.5, true);
        H.punch(x, h + 14, 0, 'petal', 6.4);
        for (const k of [-1, 1]) H.punch(x + k * 12, h + 9, k * 0.5, 'petal', 3.8);
      }
    },
    { pad: 0 },
  );
export const stick = () =>
  once('stick', () =>
    piece(
      [-6, 0, 6, 100],
      (H) => {
        H.dye(box(-4.2, 0, 8.4, 100), soot);
      },
      { pad: 3, res: 0.5 },
    ),
  );
// the board the words hang on: solid black, so they can be read whatever the lamp does, with light coming through its edge
export const board = (w, h) =>
  piece(
    [-w / 2 - 14, -14, w / 2 + 14, h + 26],
    (H) => {
      const n = Math.max(4, Math.round(w / 46)),
        P = [];
      for (let i = 0; i <= n * 8; i++) {
        const u = i / (n * 8);
        P.push([mix(-w / 2, w / 2, u), -Math.abs(Math.sin(u * n * Math.PI)) * 9]);
      }
      P.push([w / 2, h]);
      for (let i = 0; i <= n * 8; i++) {
        const u = i / (n * 8);
        P.push([mix(w / 2, -w / 2, u), h + Math.abs(Math.sin(u * n * Math.PI)) * 15]);
      }
      P.push([-w / 2, h]);
      H.dye(P, '#120301').line(P, 4, true);
      const B = box(-w / 2 + 9, 7, w - 18, h - 14);
      H.line(B, 7, true, red);
      H.row(B, 10, 'dot', 2, true);
      for (let i = 0; i < n; i++) {
        const x = mix(-w / 2, w / 2, (i + 0.5) / n);
        H.punch(x, h + 6.5, 0, i % 2 ? 'petal' : 'flower', i % 2 ? 4 : 2.6);
      }
    },
    { pad: 4 },
  );
