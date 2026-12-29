/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bright cut-paper coat. The dark stripes end in points of bare silk.
import { place, brush, line, oval, wash, bloom, random, spray, cos } from './paintbox.js';
import { panel } from './silk.js';
const fur = '#ff7620',
  milk = '#fffbbf',
  deep = '#2b1432',
  gold = '#ffcf4e',
  edge = '#863325';
function trunk(c) {
  c.translate(214, 148);
  const body = new Path2D(
    'M-167 -72Q-94 -124 -22 -95C44 -68 85 -116 158 -83Q211 -54 200 17Q174 90 91 75C10 56 -17 104 -99 93Q-172 96 -191 29Q-202 -24 -167 -72',
  );
  brush(c, body, bloom(c, -27, 14, 220, '#fff897', '#ffbf21', '#ff7822', '#df3a19', '#811b2c'), deep, 7);
  c.save();
  c.clip(body);
  brush(
    c,
    'M-210 -56Q-132 76 -53 60Q69 18 204 58V127H-215Z',
    wash(c, -48, 27, -48, 99, '#ffac27', '#fffbc0', '#fd9262'),
    edge,
    3,
  );
  for (let i = -9; i <= 9; i++) {
    const x = i * 22;
    line(c, 'M' + x + ' -123q-22 109 7 241', '#9a36265c', 2.6);
    line(c, 'M' + (x + 3) + ' -123q-22 109 7 241', '#fffbb966', 1.6);
  }
  for (let i = -4; i <= 4; i++) line(c, 'M-173 ' + i * 23 + 'q281 -29 401 -4', '#ac2a275a', 1.7);
  for (let i = 0; i < 9; i++) {
    const x = -131 + i * 38,
      y = -96 - 7 * cos(i * 3.4);
    place(c, x, y, 0.17 * cos(i * 4), 0.87 + 0.17 * cos(i * 2.65), () => {
      const stripe = 'M-13 -29Q-20 23 -7 47Q9 70 -2 107Q26 80 15 35Q8 21 17 -16Z';
      brush(c, stripe, deep, gold, 1.8);
      line(c, 'M-6 34Q11 47 8 70', '#801733', 2.6);
    });
    if (i % 2 === 0) brush(c, 'M' + (x - 16) + ' 70q29 -18 25 -65q29 58 3 75Z', deep, gold, 2);
  }
  spray(c, random(172), 919, -208, -103, 429, 195, '#7f322243', 1.7);
  c.restore();
  line(c, body, gold, 2);
}
function ears(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    const tip = 'M-23 17C-67 -43 -28 -68 6 -56Q47 -36 29 24Z';
    brush(c, tip, deep, gold, 3.6);
    brush(c, 'M-12 2Q-39 -45 -14 -45Q18 -49 22 7', wash(c, 0, -41, 1, 4, milk, '#ff8f3b', '#761133'));
    line(c, 'M-14 -36Q7 -23 3 -5', edge, 5);
  });
}
function skull(c) {
  c.translate(165, 165);
  ears(c, -45, -73, -0.31);
  ears(c, 60, -69, 0.57);
  const head =
    'M-82 -49Q-45 -103 22 -92Q88 -99 103 -18L126 0L107 9L124 39L103 38L99 68Q52 94 -7 98Q-74 106 -94 66Q-119 11 -82 -49';
  brush(c, head, bloom(c, -7, -11, 124, '#fff8af', '#ffb226', fur, '#99102d'), deep, 6.8);
  line(c, head, gold, 2.9);
  for (let i = 0; i < 6; i++) line(c, 'M' + (-63 + i * 25) + ' -69q-12 57 5 136', '#912b264e', 2.4);
  for (let i = 0; i < 3; i++) {
    place(c, -52 + i * 36, -73 + i * -9, -0.15 + i * 0.26, 1.13 - i * 0.12, () => {
      brush(c, 'M-18 -9Q0 7 6 37Q17 1 13 -8Z', deep, gold, 1.8);
    });
  }
  for (let i = 0; i < 3; i++) {
    place(c, 94 + i * 3, -37 + i * 33, -0.36 + i * 0.39, 1.1 - 0.16 * (i % 2), () => {
      brush(c, 'M6 -13Q-48 -10 -81 13Q-25 1 5 18Z', deep, gold, 1.83);
    });
  }
  line(c, 'M-15 -47Q-4 -57 16 -52M-16 -32Q1 -37 10 -34', deep, 6.7);
  const white = wash(c, -87, 7, -64, 106, '#ffe68e', '#fffdd4', '#ffb72c');
  brush(
    c,
    'M-83 -15Q-127 4 -116 39Q-96 69 -42 63Q3 89 63 68Q28 68 14 58Q62 64 73 44Q42 53 13 31Q-1 12 -29 9Z',
    white,
    deep,
    4,
  );
  const mouth = 'M-95 46Q-27 59 14 35Q14 78 -32 90Q-83 93 -95 46';
  brush(c, mouth, deep, edge, 3.52);
  brush(c, 'M-68 77Q-42 48 -16 72Q-35 93 -68 77', '#ed3134', gold, 1.7);
  brush(c, 'M-92 47Q-60 91 -49 88L-63 50Z M-23 49L-30 73Q-9 66 -7 43Z', milk, gold, 2.3);
  brush(c, 'M-82 74Q-48 99 -22 76L-18 88Q-51 106 -81 91Z', white, deep, 3.4);
  brush(c, 'M-102 -4Q-122 -26 -141 10Q-150 43 -123 45Q-93 54 -78 21Q-72 -8 -102 -4', white, edge, 2.6);
  oval(c, -73, 28, 36, 27, white, 0.23, edge, 1.84);
  brush(c, 'M-131 4Q-110 -17 -83 1Q-89 22 -116 24Q-130 20 -131 4', deep, edge, 3.3);
  line(c, 'M-123 4Q-108 -3 -99 3', '#fa9b48', 3.4);
  line(c, 'M-115 24Q-123 40 -102 42Q-89 44 -82 36', deep, 3.8);
  for (const [x, y] of [
    [-76, 19],
    [-53, 26],
    [-59, 36],
  ])
    oval(c, x, y, 3, 3, deep);
  line(c, 'M-70 25Q-28 20 41 37 M-65 31Q-9 29 39 52 M-72 34Q-17 43 23 61', edge, 1.83);
  const brow = 'M-100 -31Q-76 -58 -21 -46Q13 -46 41 -78Q28 -42 7 -23Q-35 19 -86 -3Z';
  brush(c, brow, milk, deep, 4.7);
  line(c, 'M-84 -24Q-54 -25 -27 -20Q4 -18 21 -51', edge, 4);
  oval(c, -50, -9, 28, 24, bloom(c, -54, -7, 28, '#e5ffc2', '#51e794', '#028680'), -0.14, deep, 5);
  oval(c, -57, -10, 10, 21, deep);
  oval(c, -65, -21, 5.9, 5.9, milk);
  line(c, 'M-87 -28Q-55 -45 -31 -31Q-13 -25 5 -36', deep, 5);
  line(c, 'M-88 -39Q-59 -60 -33 -50Q-3 -40 19 -63', gold, 3.8);
}
function wand(c) {
  c.translate(29, 27);
  oval(c, 0, 0, 23, 22, wash(c, -5, -24, 9, 20, milk, fur, '#bf1930'), 0, deep, 3);
  line(c, 'M-11 -19q-7 17 0 35', '#ad1a34', 2.31);
}
function ring(c) {
  c.translate(29, 27);
  oval(c, 0, 0, 22, 23, wash(c, -3, -19, 4, 25, '#561641', deep, '#10112e'), 0, gold, 2);
}
export function stripes() {
  return {
    body: panel(438, 281, trunk, 1.29),
    head: panel(321, 303, skull, 1.53),
    gold: panel(58, 54, wand, 1.4),
    black: panel(58, 54, ring, 1.4),
  };
}
