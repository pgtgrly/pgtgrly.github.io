/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Before anybody: buffs, other people’s fat letters, half of it gone.
import { Art, lineUp, letters } from '../spray/art.js';
import { FAT } from '../spray/letters.js';
import { roll, grad } from './tools.js';

/* Before anybody: buffs, other people's fat letters, half of it gone. */
export function past(W, H, S, B) {
  const A = new Art(W, H, S, 77),
    o = A.o,
    f = A.f,
    g = B.ground,
    k = B.small ? 0.6 : B.scale;
  const buff = ['#b9b4a4', '#8f9a94', '#c9a98c', '#7f8c9a', '#d9d2bf', '#a7604a', '#6f7f6a'];
  for (let i = 0; i < 9; i++) {
    const x = o() * W * 0.9,
      y = o() * g * 0.8;
    roll(
      A,
      [x, y, x + W * (0.14 + 0.3 * o()), Math.min(g - 8, y + g * (0.2 + 0.4 * o()))],
      buff[i % 7],
      i / 9,
      (i + 1) / 9,
      { w: 90 * k + 20, dry: 0.8, across: o() < 0.5 },
    );
  }
  const set = [
    ['#e8b730', '#24456e'],
    ['#e6e0d0', '#7c1f3a'],
    ['#3f9a8c', '#1b1b20'],
    ['#d9654a', '#1d2c52'],
    ['#c8d2d4', '#2d2d2d'],
    ['#e39ab0', '#5a1838'],
  ];
  for (let i = 0; i < 6; i++) {
    const h = (150 + o() * 190) * k,
      x = [-0.06, 0.7, 0.3, 0.82, 0.02, 0.46][i] * W,
      y = [0.04, 0.02, 0.7, 0.52, 0.6, 0.3][i] * g,
      L = lineUp(['GOAP', 'QUR', 'BOGA', 'PAGO', 'ROUA', 'OGAP'][i], x, y, h, {
        set: FAT,
        tight: 0.82,
        bounce: 0.08,
        seed: i + 3,
      });
    letters(A, L, {
      line: 8 * k,
      block: [9 * k, 9 * k],
      side: () => set[i][1],
      fill(x, b) {
        x.fillStyle = grad(x, 0, b[1], 0, b[3], [
          [0, set[i][0]],
          [1, set[i][0]],
        ]);
        x.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
      },
    });
  }
  f.globalCompositeOperation = 'source-atop';
  f.fillStyle = 'rgba(190,180,165,.30)';
  f.fillRect(0, 0, W, H);
  return { A, ink: ['#26262b', '#dcd8cc', '#dcd8cc'], metal: 0, fluo: 0, peel: 0.6, big: 0 };
}
