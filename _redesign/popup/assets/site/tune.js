/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A paper waltz for a music box and a concertina. The box winds itself up first; then the dog takes over; then both.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const NAME = 0,
  CITY = 4;
const quiet = (bars) => '. . . . . . | '.repeat(bars),
  over = (bars, bar) => `${bar} | `.repeat(bars);

// sixteen bars each
const FIRST = `4 - 2 - 4 - | 7 - - - 4 - | 5 - 3 - 5 - | 4 - - - . . |
    3 - 5 - 8 - | 6 - 4 - 1 - | 2 - 4 3 2 1 | 1 - - - . . |
    4 - 2 - 4 - | 6 - - - 4 - | 5 - 7 - 5 - | 3 - 5 4 3 1 |
    2 - 0 - 2 - | 3 - 1 - 3 - | 1 - -1 - 1 - | 0 - - - . . | `,
  SECOND = `5 - - - 4 3 | 5 - 7 - 8 - | 7 - - - 4 - | 2 - - - . . |
    3 - - - 2 1 | 4 - 6 - 8 - | 7 - - - 9 8 | 7 - - - . . |
    7 - 5 - 3 - | 5 - - - 4 3 | 6 - 4 - 2 - | 5 - - - . . |
    3 - 4 - 5 - | 6 - 5 - 4 - | 0 - 2 - 4 - | 2 - - - . . | `,
  THIRD = `7 - - - 8 9 | 7 - 5 - 7 - | 6 - - - 5 4 | 4 - - - . . |
    5 - 7 - 10 - | 8 - 7 - 5 - | 7 - - - 4 - | 6 - - - . . |
    7 - 9 - 7 - | 6 - 4 - 6 - | 5 - 3 - 5 - | 3 - 1 - 3 - |
    4 - - - 1 - | 4 - 6 - 8 - | 11 - - - 8 - | 6 - 5 4 3 1 | `,
  UNDER = `5 - - - - - | 2 - - - - - | 4 - - - - - | 2 - - - . . |
    3 - - - - - | 5 - - - - - | 2 - - - - - | 1 - - - . . |
    5 - - - - - | 4 - - - - - | 3 - - - - - | 1 - - - . . |
    1 - - - - - | 4 - - - - - | 6 - - - - - | 4 - - - . . | `;

const box = (band, when, n) =>
  band.struck(when, { hz: n.hz * 2, kind: 'musicbox', len: 1.3, gain: 0.26 * n.loud });
// two reeds that don't quite agree
const squeeze = (band, when, n, gain) =>
  [1, 1.006].forEach((off) =>
    band.blown(when, {
      hz: n.hz * off,
      len: n.len * 0.92,
      gain: gain * n.loud,
      shape: 'sawtooth',
      attack: 0.05,
      release: 0.09,
      breath: 0.05,
      vibrato: 5,
      cut: 1700,
    }),
  );
const softer = (stop) => (stop === CITY ? 0.55 : stop === NAME ? 0.85 : 1);

const music = song({
  bpm: 144,
  steps: 8,
  bar: 6,
  root: 'G4',
  mode: 'major',
  chords: `0 0 3 0 | 1 4 0 4 | 0 2 3 1 | 5 1 4 0 |
    3 3 0 0 | 1 4 0 0 | 3 3 2 5 | 1 4 0 0 |
    5 5 2 2 | 3 3 0 4 | 5 2 3 1 | 4 4 4 4`,
  parts: [
    { tune: FIRST + quiet(16) + THIRD, play: box },
    {
      tune: quiet(16) + SECOND + UNDER,
      loud: softer,
      pan: 0.22,
      play: (band, when, n) => squeeze(band, when, n, 0.08),
    },
    {
      hold: quiet(16) + over(16, '. . x - x -') + quiet(16),
      near: 'D4',
      loud: softer,
      pan: 0.22,
      play: (band, when, n) =>
        n.notes.forEach((note) => squeeze(band, when, { ...n, hz: note, len: n.len * 0.55 }, 0.017)),
    },
    {
      hand: over(16, '. . 1 . 2 .') + quiet(16) + over(16, '. . 1 . 2 .'),
      near: 'B4',
      loose: 0.012,
      play: (band, when, n) => band.struck(when, { hz: n.hz, kind: 'musicbox', len: 0.7, gain: 0.15 }),
    },
    {
      bass: 'x - - - - - | 4 - - - - -',
      play: (band, when, n) => band.pluck(when, { hz: n.hz, len: 1.1, gain: 0.3, bright: 0.15 }),
    },
    {
      hits: '. . o . o . | . . o . x .',
      in: [1, 2, 3],
      pan: 0.3,
      play: (band, when, n) => band.tap(when, { what: 'paper', gain: 0.22 * n.loud }),
    },
  ],
});

const paper = (band, when, size, gain) => band.tap(when, { what: 'paper', size, gain });
const effects = {
  // something springs up, or is touched
  card: (band, when, o) => {
    paper(band, when, 0.8, 0.5 * o.gain);
    paper(band, when + 0.09, 0.6, 0.22 * o.gain);
  },
  slide: (band, when, o) => {
    band.brush(when, { hz: 2400, len: 0.3, gain: 0.3 * o.gain });
    paper(band, when + 0.26, 1.2, 0.4 * o.gain);
  },
  turn: (band, when, o) => {
    band.brush(when, { hz: 1900, len: 0.2, gain: 0.26 * o.gain });
    band.tap(when + 0.2, { what: 'wood', size: 0.6, gain: 0.2 * o.gain });
  },
  page: (band, when, o) => {
    band.whoosh(when, { from: 700, to: 2600, len: 0.5, gain: 0.3 * o.gain });
    [0.4, 0.47, 0.56].forEach((d) => paper(band, when + d, 1, 0.3 * o.gain));
  },
  // down through the slits, and up again as something else
  change: (band, when, o) => {
    [0, 0.07, 0.14].forEach((d) =>
      band.brush(when + d, { hz: 1700 - d * 4000, len: 0.16, gain: 0.2 * o.gain }),
    );
    [0.46, 0.53].forEach((d) => paper(band, when + d, 1.4, 0.4 * o.gain));
    ['D4', 'G4'].forEach((note, i) =>
      squeeze(band, when + 0.42 + i * 0.12, { hz: hz(note), len: 0.14, loud: 1 }, 0.07 * o.gain),
    );
  },
  // he is a concertina, so this is how he barks
  bark: (band, when, o) =>
    [0, 0.15].forEach((d, i) => {
      squeeze(band, when + d, { hz: hz(i ? 'E5' : 'C5') * o.pitch, len: 0.075, loud: 1 }, 0.13 * o.gain);
      paper(band, when + d, 0.6, 0.4 * o.gain);
    }),
  key: (band, when, o) => {
    band.tap(when, { what: 'wood', size: 0.5, gain: 0.16 * o.gain });
    paper(band, when + 0.012, 0.7, 0.3 * o.gain);
  },
  bell: (band, when, o) => {
    band.brush(when, { hz: 1500, len: 0.22, gain: 0.2 * o.gain });
    band.struck(when + 0.2, { hz: hz('D6'), kind: 'bell', len: 0.8, gain: 0.16 * o.gain });
  },
  fuse: (band, when, o) => band.brush(when, { hz: 5200, len: 0.75, gain: 0.16 * o.gain }),
  bang: (band, when, o) => {
    band.boom(when, { gain: 0.6 * o.gain, len: 0.9, hz: 52 });
    band.whoosh(when + 0.02, { from: 2600, to: 500, len: 0.9, gain: 0.34 * o.gain });
    // and everything that comes down again
    for (let i = 0; i < 22; i++)
      paper(band, when + 0.5 + i * 0.085, 0.5 + (i % 4) * 0.2, (0.26 - i * 0.009) * o.gain);
  },
};

export const plan = { room: { size: 0.8, wet: 0.12, dull: 0.5 }, music, effects };
