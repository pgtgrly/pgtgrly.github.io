/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tiles on the edge of the apps' disc: what each of them is doing at each of the ten moments. They spell the first word until the
// bang, are thrown up by it, and come down as the longer one.
import { at, box, join, paint } from '../kit/geo.js';
import { solid } from '../kit/letters.js';
import { tiles } from '../speller.js';
import { star } from '../parts.js';
import { HIGH } from '../turntable.js';

export const BEFORE = 1, // the moments to stop at to read the one word or the other
  AFTER = 9;
const RING = 3.86, // where they stand
  WIDEST = 0.44, // a tile and the gap beside it
  ARC = 2.3, // the room a word has before it meets the next one
  INK = '#17307a',
  LIGHT = '#ffffff',
  WARM = '#ffbe2e';

const across = Math.min(WIDEST, ARC / Math.max(1, tiles.length)),
  W = across * 0.93;
const still = [0, 1, 1, 0, 0]; // how high, how wide, how tall, how far tipped back, how far round

const pick = (list, i) => list[i % list.length];
const hop = [0.07, 0.96, 1.06, 0, 0];
const MOMENT = {
  2: ({ i }) => (i % 3 === 1 ? hop : still),
  3: ({ i }) => (i % 3 === 2 ? hop : still),
  4: ({ i }) =>
    pick(
      [
        [0, 1.06, 0.92, 0.1, 0.05],
        [0, 1.06, 0.92, 0.12, 0],
        [0, 1.06, 0.92, 0.1, -0.05],
      ],
      i,
    ),
  5: ({ i }) =>
    pick(
      [
        [0.3, 1, 1, 0.5, 0.3],
        [0.42, 1, 1, 0.7, -0.1],
        [0.28, 1, 1, 0.45, -0.35],
      ],
      i,
    ),
  6: ({ i, late }) =>
    late
      ? pick(
          [
            [1.25, 0.9, 0.9, 1.2, -0.4],
            [1.05, 0.9, 0.9, 0.8, 0.5],
          ],
          i,
        )
      : pick(
          [
            [0.72, 1, 1, 1.6, 0.5],
            [0.95, 1, 1, 2.4, -0.2],
            [0.8, 1, 1, 1.9, 0.3],
          ],
          i,
        ),
  7: ({ i }) =>
    pick(
      [
        [0.4, 0.97, 1.05, 0.25, 0.1],
        [0.52, 0.97, 1.05, 0.3, -0.1],
        [0.36, 0.97, 1.05, 0.2, 0],
        [0.62, 0.97, 1.05, 0.3, 0.12],
      ],
      i,
    ),
  8: ({ i }) =>
    pick(
      [
        [0, 1.12, 0.8, 0, 0],
        [0.03, 1.08, 0.88, 0, 0],
      ],
      i,
    ),
};
const there = ({ late }, f) => !late || f > 5 || f === 0;

const face = (letter) => {
  const { g } = solid([letter], { height: 0.25, weight: 0.17, depth: 0.18, bevel: 0.02, steps: 1 })
    .letters[0];
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  return g.translate(-(min.x + max.x) / 2, -(min.y + max.y) / 2, 0).scale(W / 0.4, W / 0.4, W / 0.4);
};

// Cast the outer ring while the worker is modelling the opening
// figures. The moulds are local to this job and released together.
export function* ring(k, use) {
  if (!tiles.length) return;
  const blocks = [];
  for (const t of tiles) {
    blocks.push(
      join([
        paint(box(W, W, W * 0.55, W * 0.16, 3), t.i % 3 === 1 ? WARM : LIGHT, 0.35),
        paint(face(t.letter).translate(0, 0, W * 0.29), INK, 0.5),
      ]),
    );
    yield;
  }
  for (let f = 0; f < k; f++) {
    use(f, word(f, blocks), 'word');
    yield;
  }
}

function word(f, blocks) {
  const out = [],
    middle = (tiles.length - 1) / 2,
    stand = (g, i) => g.translate(0, HIGH, RING).rotateY(((i - middle) * across) / RING);
  for (const t of tiles) {
    if (!there(t, f)) continue;
    const small = t.late && f === 0 ? 0.62 : 1, // on their way out again
      [y, sx, sy, tip, roll] = MOMENT[f]?.(t) ?? still,
      g = blocks[t.i].clone();
    g.scale(sx * small, sy * small, sx * small)
      .rotateX(-tip)
      .rotateZ(roll)
      .translate(0, (W / 2) * sy * small + y, 0);
    out.push(stand(g, t.i));
    if (t.late && f === AFTER)
      out.push(
        stand(
          at(star(10, 0.19, 0.045, [WARM, LIGHT], 0.09, LIGHT), 0.02, W * 1.25, 0.02, 0, 0, 0, W / 0.4),
          t.i,
        ),
      );
  }
  return out;
}
