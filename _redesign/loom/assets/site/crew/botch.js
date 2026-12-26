/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, woven. A loom like this one is told what to weave by a chain of cards with holes in them; Botch is the one who reads the cards.
import { Pen, elbow } from './draw.js';

export const SIZE = [84, 106]; // threads across, threads down
export const ONLY = ['orange', 'rust', 'ivory', 'night', 'gold', 'frost'];
const MID = 40,
  SHOULDER = [15, 55];

const hole = (row, k) => (((row * 7919 + k * 104729 + 13) ^ (row * 31)) >>> 2) % 3 > 0;
function card(pen, a, b, cols, rows, step, from) {
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++)
      if (hole(r + from, k)) pen.rect(a + k * step, b + r * step, step * 0.56, step * 0.56, 'night');
}

function body(pen, p) {
  const sway = p.lean ?? 0;
  // legs, wound with thread, and boots like the spires on the edge of a sari
  for (const [s, up] of [
    [-1, p.stepL ?? 0],
    [1, p.stepR ?? 0],
  ]) {
    const a = MID + s * 9;
    pen.limb(
      [
        [a, 76],
        [a, 94 - up],
      ],
      'orange',
      'night',
      5.4,
    );
    pen.shape(
      [
        [a - 3.5, 91 - up],
        [a + 3.5, 91 - up],
        [a + 7.5, 101 - up],
        [a - 7.5, 101 - up],
      ],
      'night',
    );
    pen.rect(a - 6, 98 - up, 12, 1.6, 'gold');
  }
  const y = p.y ?? 0;
  pen.rect(MID - 4, 45 + y, 8, 8, 'night');
  pen.rect(MID - 4, 47 + y, 8, 1.6, 'gold');
  pen.shape(
    [
      [MID - 13 + sway, 51 + y],
      [MID + 13 + sway, 51 + y],
      [MID + 19, 79],
      [MID - 19, 79],
    ],
    'orange',
  );
  for (let i = -3; i <= 3; i++)
    pen.shape(
      [
        [MID + i * 5.2 - 2.4, 78],
        [MID + i * 5.2 + 2.4, 78],
        [MID + i * 5.2, 73.5],
      ],
      'rust',
      0,
    );
  // the card that is being read
  pen.box(MID - 9 + sway, 54 + y, 18, 17, 'ivory', 0, 2.4);
  card(pen, MID - 7.4 + sway, 55.8 + y, 5, 5, 3.2, p.card ?? 0);
}

function head(pen, p) {
  const a = MID + (p.lean ?? 0) + (p.nod?.[0] ?? 0),
    b = (p.y ?? 0) + (p.nod?.[1] ?? 0);
  pen.rect(a - 1, 7 + b, 2.2, 10, 'night');
  pen.diamond(a, 6 + b, 4.4, p.glow ? 'frost' : 'gold', 2.4);
  for (const s of [-1, 1])
    pen.shape(
      [
        [a + s * 21, 22 + b],
        [a + s * 30, 30 + b],
        [a + s * 21, 38 + b],
      ],
      'gold',
    );
  pen.box(a - 23, 14 + b, 46, 33, 'orange', 4);
  for (let i = -3; i <= 3; i++) pen.diamond(a + i * 5.4, 17.6 + b, 1.7, 'rust');
  pen.box(a - 18, 21 + b, 36, 21, 'night', 0, 0);
  for (const y of [21, 41]) pen.rect(a - 18, y + b, 36, 1.2, 'ivory');
  for (const s of [-18, 16.8]) pen.rect(a + s, 21 + b, 1.2, 21.2, 'ivory');
  const [u, v] = p.look ?? [0, 0];
  pen.eyes(a, 29.6 + b + v, 8, 5.4, 8.4, p.eyes ?? 'open', u);
  const m = p.mouth ?? 'smile';
  if (m === 'oh') pen.rect(a - 1.8 + u, 36 + b, 3.6, 3.6, 'frost');
  else
    for (const [q, w, k] of [
      [-4, 2, 0],
      [-2, 4, 1.5],
      [2, 2, 0],
    ])
      pen.rect(a + q + u, 36 + b + k, w, 1.7, 'frost');
}

function arm(pen, p, s, to) {
  const from = [MID + s * SHOULDER[0] + (p.lean ?? 0), SHOULDER[1] + (p.y ?? 0)],
    hand = [MID + s * to[0], to[1]];
  pen.limb([from, elbow(from, hand, 14, 14, s), hand], 'orange', 'rust', 5);
  pen.disc(...hand, 4.2, 'ivory');
  return hand;
}

// the chain of cards comes out of one hand and folds up on the floor
function chain(pen, [a, b], from) {
  const long = Math.max(8, 97 - b);
  for (let k = 0; k * 11 < long; k++) {
    const y = b + 3 + k * 11,
      q = a - 5 + (k & 1 ? 1.4 : -1.4);
    pen.box(q, y, 11, Math.min(9, 101 - y), 'ivory', 0, 2);
    card(pen, q + 1.4, y + 1.4, 3, Math.min(2, Math.floor((100 - y) / 3)), 3.1, from + k * 5);
  }
}

export function botch(x, p, k = 1) {
  const pen = new Pen(x, k);
  body(pen, p);
  const [left, right] = [p.left ?? [24, 76], p.right ?? [24, 76]];
  if (p.chain !== false) chain(pen, [MID - left[0], left[1]], p.card ?? 0);
  head(pen, p);
  arm(pen, p, -1, left);
  const hand = arm(pen, p, 1, right);
  if (p.match) {
    pen.limb([hand, [hand[0] + 8, hand[1] - 7]], 'ivory', 'ivory', 1.6);
    pen.diamond(hand[0] + 9, hand[1] - 9, 3.6, 'gold', 1.6);
  }
}
