/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talks, at night, in paint that keeps some daylight for itself.
import { Art, fit, letters, cloud, gleam, boxOf } from '../spray/art.js';
import { FAT } from '../spray/letters.js';
import { roll, calm, grad, bubbles, drips } from './tools.js';

export function talks(W, H, S, B) {
  const A = new Art(W, H, S, 31),
    sm = B.small,
    f = A.f,
    o = A.o,
    k = B.scale;
  roll(
    A,
    [sm ? 5 : W * 0.02, sm ? 6 : 12, W - (sm ? 6 : W * 0.015), B.ground - (sm ? 9 : 26)],
    '#2b2338',
    0,
    0.78,
    { w: sm ? 82 : 128, dry: 0.4 },
  );
  calm(A, B.words[3][0], '#17131f', 0.78, 1, B);
  const [x, y, w, h] = B.talk,
    L = fit('TALKS', x, y, w, h, {
      set: FAT,
      tall: sm,
      tight: 0.92,
      bounce: 0.06,
      turn: 0.06,
      tilt: sm ? 0 : 0.015,
      seed: 6,
    }),
    all = L;
  cloud(
    A,
    all.map((g) => ({ bars: g.lines })),
    (sm ? 30 : 64) * k,
    grad(f, x, y, x + w, y + h, [
      [0, '#173f9c'],
      [0.5, '#0d8f86'],
      [1, '#1d6b2d'],
    ]),
    9,
  );
  letters(A, L, {
    line: 13 * k,
    rim: 6.5 * k,
    block: [20 * k, 22 * k],
    side: (e) => (e < 0.5 ? '#5a1fd0' : '#331080'),
    shine: 7 * k,
    order: [0, 4, 1, 3, 2],
    fill(x, b) {
      x.fillStyle = grad(x, b[0], b[1], b[0] + 30, b[3], [
        [0, '#fff04a'],
        [0.34, '#ff9a2b'],
        [0.62, '#ff3d74'],
        [1, '#f0149a'],
      ]);
      x.fillRect(b[0] - 4, b[1] - 4, b[2] - b[0] + 8, b[3] - b[1] + 8);
      bubbles(x, b, o, sm ? 6 : 12, 0.5, sm ? 0.6 : k);
    },
  });
  const b = boxOf(L);
  gleam(A, b[0] + 60 * k, b[1] + 46 * k, 54 * k, 0.4);
  drips(A, L, sm ? 6 : 12, 1, 5 * k, '#f0149a', 0.72, 96 * k);
  drips(A, L, 4, 2, 4 * k, '', 0.8, 60 * k);
  return {
    A,
    ink: ['#0d0b12', '#fffef0', '#8dff3a'],
    metal: 0,
    fluo: 1,
    peel: 0.715,
    can: ['#ff3d74', '#0d0b12', '#8dff3a'],
  };
}
