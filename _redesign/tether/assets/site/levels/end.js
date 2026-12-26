/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the way, at sunrise. A bell for every link; when they have rung, the two sit down on the edge with one mug.
import { go, tap } from './goals.js';
import { THICK } from './talks.js';

const HOP = 1.6;
const DOWN = 0.8;
const BELL = 2.3; // how high they hang
const APART = { wide: 2.5, slim: 1.42 };
const WIDE = 19.4; // how much of the world is seen from side to side
const box = (x0, y0, x1, y1) => ({
  points: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
});

export const buildEnd = (count, [px, py], slim) => {
  const x = px + HOP;
  const y = py - DOWN;
  const apart = slim ? APART.slim : APART.wide;
  const bells = Array.from({ length: count }, (_, i) => ({
    id: `bell${i}`,
    at: [x + 2.1 + apart * i, y + BELL],
  }));
  const seat = bells.at(-1).at[0] + (slim ? 0.95 : 1.8);
  const x1 = seat + 0.9;
  const right = Math.max(x + 16, x1 + 0.7); // however many bells there are, the seat is in the picture
  const goals = [
    go('dog', x + 0.8),
    go('robot', x + 0.6, { arrive: true }),
    ...bells.map((b) => ({
      say: `rings ${b.id}`,
      lead: 'dog',
      want: (w, t) => {
        const d = w.pair.dog;
        const far = b.at[0] - d.x;
        if (d.ground && Math.abs(far) > 0.5) return { move: Math.sign(far) };
        return { move: Math.abs(far) > 0.2 ? Math.sign(far) * 0.6 : 0.2, jump: tap(d, t) };
      },
      until: (w) => w.bells.find((q) => q.id === b.id).quiet > 0,
    })),
    go('dog', x1 - 0.55),
    go('robot', x1 - 1.35),
    { say: 'they sit down', lead: 'dog', want: () => ({}), until: (_, t) => t > 2.5 },
  ];
  return {
    name: 'end',
    x0: x,
    x1,
    floor: y,
    solids: [box(x, y - THICK, x1, y)],
    bells,
    parts: [{ goals }],
    seat: [x1 - 0.95, y],
    next: [x1, y],
    home: slim
      ? { x: [x + 0.8, x1 + 0.3], tall: 14.5, y: [y - 6.2, y + 8.3], foot: y }
      : { x: [Math.min(x - 1.8, right - WIDE), right], y: [y - 4.7, y + 7.4] },
  };
};
