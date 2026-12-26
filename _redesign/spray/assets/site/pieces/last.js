/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Morning. A clean wall, a sketch of three letters, and the cans.
import { Art, fit, letters } from '../spray/art.js';
import { FAT } from '../spray/letters.js';
import { roll, calm } from './tools.js';

export function last(W, H, S, B) {
  const A = new Art(W, H, S, 51),
    sm = B.small,
    k = B.scale;
  roll(
    A,
    [sm ? 6 : W * 0.016, sm ? 8 : 12, W - (sm ? 6 : W * 0.014), B.ground - (sm ? 9 : 24)],
    '#cfcabf',
    0,
    0.8,
    { w: sm ? 82 : 134, dry: 0.3 },
  );
  calm(A, B.words[5][0], '#e9e4d6', 0.8, 1, B);
  const [x, y, w, h] = B.you,
    L = fit('YOU', x, y, w, h, {
      set: FAT,
      tall: sm,
      tight: B.small ? 1.12 : 1,
      bounce: 0.05,
      turn: 0.05,
      seed: 12,
    });
  letters(A, L, { line: 7 * k, order: [0, 2, 1] }); // only an outline: colour it in
  A.ink('#f00', (c) => {
    c.globalAlpha = 0.5;
    c.lineWidth = 2.6 * k;
    c.lineCap = 'round';
    for (const e of [-0.06, 1.06]) {
      c.beginPath();
      c.moveTo(x - 20 * k, y + h * e + 8);
      c.lineTo(x + w + 26 * k, y + h * e - 6);
      c.stroke();
    }
  });
  return {
    A,
    ink: ['#c23222', '#ffffff', '#ffffff'],
    metal: 0,
    fluo: 0,
    peel: 0.74,
    can: ['#cfcabf', '#c23222', '#ffffff'],
  };
}
