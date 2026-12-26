/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio, before dawn. The workshop on its island: letter blocks to push into place, and the bomb of the studio's mark, whose spark is buried.
import { rest, go, dig, mend } from './goals.js';
import { THICK } from './talks.js';

const FIRST = 6.9; // where the word begins
const WALL = 4.1; // how high the rubble lies
const SOIL = 3.1;
const box = (x0, y0, x1, y1, tag) => ({
  points: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  tag,
});

/** `tiles` as in words.js: [{ letter, late }]. None, and there are no blocks. */
export const buildStudio = (tiles, [x, y], slim, apps) => {
  const BLOCK = slim ? 0.78 : 0.95; // a long word has to fit on a phone
  const early = tiles.filter((t) => !t.late).length;
  const spot = (i) => x + FIRST + i * BLOCK;
  const out = 1.35; // how far the first block has slipped
  const blocks = tiles.slice(0, early).map((t, i) => ({
    at: [spot(i) - (i ? 0 : out), y],
    size: BLOCK,
    home: spot(i),
    reach: [spot(i) - (i ? 0 : out + 0.6), spot(i)],
    letter: t.letter,
  }));
  const wordEnd = spot(early || 2);
  const bomb = [wordEnd + 1.6, y];
  const rubble = [bomb[0] + 0.75, bomb[0] + 2.6];
  const lateEnd = spot(tiles.length);
  const x1 = Math.max(rubble[1], lateEnd) + 2.4;
  const late = tiles
    .slice(early)
    .map((t, i) => ({ letter: t.letter, at: [spot(early + i), y], size: BLOCK }));
  const work = [
    go('dog', x + SOIL + 0.9, { arrive: true }),
    dig(x + SOIL, 'spark'),
    rest(0.4),
    ...(early
      ? [
          go('dog', x + SOIL + 0.4),
          {
            say: 'Botch pushes the block',
            lead: 'robot',
            want: (w) => ({ move: 1, jump: false }),
            until: (w) => w.blocks[0].placed,
          },
          rest(0.8),
        ]
      : [rest(0.5)]),
  ];
  const bang = [
    go('dog', bomb[0] - 0.75, { arrive: true }),
    ...mend(bomb[0] - 0.85, 'bomb', 0.5),
    {
      say: 'they run',
      lead: 'dog',
      want: (w) => (w.pair.dog.x > bomb[0] - 3.4 ? { move: -1, jump: w.pair.dog.wall === -1 } : {}),
      second: (w) => (w.pair.robot.x > bomb[0] - 2.6 ? { move: -1, jump: w.pair.robot.wall === -1 } : {}),
      until: (w) => !w.broken.find((b) => b.id === 'bomb').burning,
    },
    rest(1.8),
  ];
  return {
    name: 'studio',
    x0: x,
    x1,
    floor: y,
    solids: [box(x, y - THICK, x1, y), box(rubble[0], y, rubble[1], y + WALL, 'rubble')],
    blocks,
    late,
    soils: [{ at: [x + SOIL, y], wide: 1.1, gives: 'spark' }],
    pieces: [{ id: 'spark', at: [x + SOIL, y + 0.34], hidden: true, spark: true }],
    broken: [
      {
        id: 'bomb',
        at: bomb,
        needs: 'spark',
        fuse: true,
        gives: { drop: ['rubble'], solids: late.length ? [box(late[0].at[0], y, lateEnd, y + BLOCK)] : [] },
      },
    ],
    parts: apps
      ? [
          { goals: work },
          {
            goals: bang,
            home: slim
              ? {
                  x: [spot(0) - 0.35, Math.max(lateEnd + 0.35, rubble[0] + 0.9)],
                  tall: 14.5,
                  y: [y - 7.4, y + 7.1],
                  foot: y,
                }
              : { x: [x + 5.1, x + 24.7], y: [y - 5, y + 7.3] },
          },
        ]
      : [{ goals: [...work, ...bang.map((g) => ({ ...g, arrive: false }))] }],
    app: slim ? [Math.min((spot(0) + lateEnd) / 2 + 1.2, spot(0) + 4.6), y + 3.5] : [x + 21.6, y + 2.5], // where the island with the app's picture floats
    bomb,
    rubble: [...rubble, y + WALL],
    word: [spot(0), lateEnd, BLOCK],
    next: [x1, y],
    home: slim
      ? { x: [x + 0.2, x1 - 0.2], tall: 14.5, y: [y - 7.4, y + 7.1], foot: y }
      : { x: [x - 0.9, x + 18.9], y: [y - 5, y + 7.3], foot: y },
  };
};
