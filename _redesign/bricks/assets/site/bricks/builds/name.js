/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: a sign with a band of running lights, tall enough to need a scaffold. Botch stands at the back of it with his coffee.
import { rng } from '../../kit/shape.js';
import {
  B12,
  B22,
  B24,
  BLUE,
  BROWN,
  BULB,
  DARK,
  GREEN,
  GREY,
  H,
  KIND,
  LIME,
  ORANGE,
  PINK,
  R11,
  RED,
  WHITE,
  YELLOW,
  fill,
  slab,
} from '../pieces.js';
import { animal, flower } from '../animals.js';
import { botch } from '../crew.js';
import { word } from '../letters.js';
import { board } from './board.js';

const SIX = [RED, BLUE, ORANGE, YELLOW, GREEN, RED, BLUE, ORANGE],
  FOUR = [YELLOW, RED, BLUE, GREEN, ORANGE, YELLOW, RED, BLUE];
// letters as wide as the sign lets them be, and what is left over goes into the middle gap
const share = (text, wide, gap) => {
  const n = text.length,
    w = Math.floor((wide - gap * (n - 1)) / n),
    gaps = Array(n).fill(gap);
  gaps[Math.max(0, (n >> 1) - 1)] += wide - w * n - gap * (n - 1);
  return { w, gaps };
};
export default function name(o, { tall, first, last }) {
  const wide = tall ? 66 : 130,
    x = -wide / 2,
    A = share(first, wide, tall ? 1 : 2),
    B = share(last, wide, tall ? 2 : 3),
    h1 = tall ? 23 : 20,
    h2 = tall ? 21 : 19;
  slab(o, x - 1, 0, -4, wide + 2, 8, DARK);
  word(o, last, x, 1, -3, B.w, h2, 6, tall ? 4 : 7.4, B.gaps, FOUR, 40);
  // the band: a dark box with the little tiles on its face, and a row of bulbs on top
  const lit = tall ? { cols: 64, rows: 9 } : { cols: 82, rows: 7 },
    low = 1 + h2,
    layers = tall ? 8 : 6;
  fill(
    o,
    [x - 1, x + wide + 1],
    [low, low + layers],
    [-3, 2],
    (X, Y, Z, l) => (l === low || l === low + layers - 1 ? WHITE : DARK),
    {
      seed: 5,
    },
  );
  board(o, -lit.cols / 2, low * H + (layers * H - lit.rows) / 2, 2.2, lit);
  if (!tall)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++)
          o.lay(
            R11,
            BULB,
            [s * (45.5 + i * 4.2), (low + 1.9 + j * 2.4) * H, 2.4],
            [Math.SQRT1_2, 0, 0, Math.SQRT1_2],
            0,
            KIND.bulb,
          );
  const top = low + layers;
  const roof = (top + h1) * H,
    third = Math.min(2, first.length - 1),
    gap = Math.round(x + third * A.w + A.gaps.slice(0, third).reduce((a, g) => a + g, 0) + A.w / 2) - 2; // where the last brick goes
  word(
    o,
    first,
    x,
    top,
    -2,
    A.w,
    h1,
    5,
    tall ? 3 : 5.8,
    A.gaps,
    SIX,
    10,
    (X, l) => l === h1 - 1 && X > gap && X < gap + 4,
  );
  // the brick that is still missing when the page opens. Nothing stands behind it, so that everybody can see the gap
  o.put(B24, SIX[third], gap, roof - H, 1);
  o.hole = o.s.at(-1);
  // the scaffold at the back, and who stands on it
  const bx = Math.round(o.hole.x + (tall ? 9 : 11)),
    deck = top + h1 - (tall ? 6 : 5);
  for (const X of [bx - 9, bx + 8])
    for (const Z of [-12, -6])
      fill(o, [X, X + 1], [0, deck], [Z, Z + 1], (a, b, c, l) => (l % 6 === 5 ? RED : YELLOW), {
        seed: 61,
        big: 1,
      });
  for (let l = 5; l < deck; l += 12)
    fill(o, [bx - 9, bx + 9], [l, l + 1], [-12, -11], () => YELLOW, { seed: 62 });
  fill(o, [bx - 10, bx + 10], [deck, deck + 1], [-13, -5], () => BROWN, { seed: 63 });
  o.botch = botch(o, bx, (deck + 1) * H, -9, { wave: 0.5 });
  for (const [X, l, n, c] of [
    [bx + 7, 0, B12, RED],
    [bx + 7, 1, B12, BLUE],
    [bx - 9, 0, B22, YELLOW],
  ])
    o.put(n, c, X, (deck + 1 + l) * H, -7);
  // what else is round the back: a prop for the big letters, and bricks that are still to go in
  for (const X of [x + 8, -x - 10])
    fill(
      o,
      [X, X + 2],
      [0, 18],
      [-13, -4],
      (a, b, c) => (Math.abs(b - (c + 13) * 2.3) < 1.6 || b < H ? GREY : 0),
      { seed: 64 },
    );
  for (const [X, c] of [
    [x + 18, RED],
    [x + 22, GREEN],
    [-x - 24, ORANGE],
  ])
    fill(o, [X, X + 4], [0, 3], [-13, -9], () => c, { seed: 65 });
  // the animals that have come to look
  if (tall) {
    animal(o, 'owl', BROWN, x + 5, roof, 0, 0.3);
    animal(o, 'duck', YELLOW, x + 4, 0, 14, 0.5);
    animal(o, 'frog', LIME, x + 60, roof, 0, -0.2);
  } else {
    animal(o, 'owl', BROWN, x + 9, roof, 0, 0.3);
    animal(o, 'duck', YELLOW, x + 98, roof, 0, -0.4);
    animal(o, 'pig', PINK, x + 6, 0, 13, 0.6);
    animal(o, 'rabbit', WHITE, x + 124, 0, 12, -0.6);
    animal(o, 'frog', GREEN, x + 127, roof, 0, -0.2);
  }
  for (let i = 0; i < (tall ? 10 : 30); i++) {
    const r = rng(i * 91 + 7),
      X = Math.floor(x + r() * wide),
      Z = Math.floor(8 + r() * 4);
    if (Math.abs(X - x - 6) > 6 && Math.abs(X - x - wide) > 8)
      flower(o, X, Z, [RED, YELLOW, PINK, WHITE][Math.floor(r() * 4)]);
  }
  o.box = [x - 1, x + wide + 1, 0, roof + (tall ? 5 : 4), -3, 4];
}
