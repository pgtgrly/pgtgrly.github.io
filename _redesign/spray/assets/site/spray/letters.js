/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lettering. Every letter is a pile of bars: cut the ends at a slant, let them run past each other, and the pile reads as one letter once it has an outline.
// A letter here is 100 high, y down. Bars may stick out of the box; that is where the swing comes from.
import { GLYPH } from '../kit/strokes.js';
export const WILD = {
  P: {
    w: 92,
    bars: [
      'M15 10 L45 2 L42 42 L43 72 L56 95 L24 103 L-3 99 L12 76 Z',
      'M-9 13 L9 -7 L61 -6 C93 -5 106 13 100 36 C95 58 73 68 43 66 L41 45 C60 46 69 41 70 31 C71 23 64 19 51 19 L14 21 Z',
    ],
  },
  R: {
    w: 96,
    bars: [
      'M16 8 L46 2 L43 50 L45 76 L53 97 L22 104 L1 98 L14 76 Z',
      'M42 47 L70 42 L84 70 L113 84 L105 105 L72 103 L57 80 Z',
      'M-4 14 L10 -6 L60 -7 C89 -6 100 9 95 28 C90 48 71 57 43 56 L42 37 C58 38 66 33 67 26 C68 18 61 15 50 15 L12 21 Z',
    ],
  },
  A: {
    w: 94,
    bars: [
      'M27 6 L38 -9 L68 -6 L46 50 L44 80 L33 103 L-10 101 L8 78 Z',
      'M42 -8 L68 -6 L90 72 L109 92 L98 105 L64 102 L63 78 Z',
      'M8 60 L30 51 L84 50 L88 68 L26 74 Z',
    ],
  },
  N: {
    w: 98,
    bars: [
      'M4 6 L36 1 L35 70 L47 97 L12 104 L-7 98 L8 72 Z',
      'M66 4 L82 -10 L108 -6 L95 24 L94 74 L104 98 L72 106 L65 80 Z',
      'M-4 -2 L12 -9 L40 -5 L90 74 L88 105 L62 101 Z',
    ],
  },
  V: {
    w: 92,
    bars: [
      'M108 -14 L74 -6 L79 12 L40 98 L52 106 L68 101 L103 18 Z',
      'M-14 8 L4 -8 L31 -4 L51 58 L66 101 L42 106 L28 92 L9 22 Z',
    ],
  },
  G: {
    w: 96,
    bars: [
      'M95 30 L67 35 C63 24 54 20 45 22 C33 25 28 37 28 50 C28 66 35 80 49 80 C61 80 67 74 68 67 L46 68 L38 52 L52 44 L98 41 L106 56 L95 72 L94 101 L72 104 L69 93 C61 101 53 105 41 105 C13 105 -1 80 0 51 C1 20 17 -6 49 -6 C76 -6 91 8 95 30 Z',
    ],
  },
};
// arrows and swings that leave a letter
export const SWING = {
  tail: 'M0 0 C-30 4 -52 -4 -70 -22 L-60 -34 L-104 -38 L-94 6 L-83 -7 C-60 18 -30 26 4 24 Z',
  up: 'M0 0 C6 -24 20 -40 40 -50 L33 -64 L76 -62 L62 -20 L52 -33 C36 -24 28 -12 24 4 Z',
  right: 'M0 0 C30 10 60 8 86 -8 L80 -22 L122 -14 L104 24 L97 10 C66 30 30 32 -4 22 Z',
};
// everything else is drawn as one fat line per stroke, so any word can be written: round ends for bubble letters, square ones for block letters
export const lines = (thick, round, gap) =>
  new Proxy(
    {},
    {
      get(all, c) {
        if (typeof c !== 'string') return;
        if (all[c]) return all[c];
        const g = GLYPH[c.toUpperCase()];
        if (!g || c === ' ') return;
        return (all[c] = {
          w: g[0] * 100 + gap,
          thick,
          round,
          off: gap * 0.5,
          lines: g[1].map((l) => l.map(([x, y]) => [x * 100 + gap * 0.5, (1 - y) * 100])),
        });
      },
    },
  );
export const FAT = lines(33, true, 34),
  BLOCK = lines(25, false, 34);
