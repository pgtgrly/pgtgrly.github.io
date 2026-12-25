// Slow strings for a sky going dark. Each chord leans into the next the way the flock leans.
import { song } from './sound/score.js';

export const plan = {
  room: { size: 3.4, wet: 0.38, dull: 0.5 },
  places: { marsh: { what: 'wind', gain: 0.06 } },
  music: song({
    bpm: 50,
    steps: 8,
    bar: 12,
    root: 'D4',
    mode: 'major',
    chords: '0 5 3 1 | 2 5 1 4',
    parts: [
      {
        hold: 'x - - - - - - - - - - -',
        size: 4,
        near: 'F#3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band
              .pan(i / 2 - 0.75)
              .pad(when + i * 0.12, {
                hz: h,
                len: n.len - 1,
                gain: 0.05,
                attack: 2.2,
                release: 2.6,
                cut: 700,
                open: 2.4,
              }),
          ),
      },
      {
        bass: 'x - - - - - - - 4 - - -',
        play: (band, when, n) =>
          band.pad(when, { hz: n.hz, len: n.len * 0.8, gain: 0.12, attack: 0.9, release: 1.6, cut: 260 }),
      },
      {
        tune: `4 - - - - - 2 - 4 - 6 - | 7 - - - - - 4 - 2 - - - | 5 - - - - - 7 - 9 - 7 - | 8 - - - - - 5 - 3 - - - |
               4 - - - 6 - 8 - - - 6 - | 7 - - - - - 9 - 7 - 4 - | 5 - - - 3 - 1 - - - 3 - | 4 - - - - - 1 - - - . .`,
        round: (r) => r % 2 === 0,
        loose: 0.06,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            len: n.len * 0.98,
            gain: 0.09,
            attack: 0.18,
            release: 0.4,
            shape: 'sawtooth',
            cut: 2200,
            breath: 0.06,
            vibrato: 16,
          }),
      },
      // a few birds that did not hear
      {
        hand: '. . . 5 . . . . . . . . . 7 . . . . . . . 6 . . . . . . . .',
        near: 'A5',
        pan: 0.6,
        play: (band, when, n) =>
          band.blown(when, {
            hz: n.hz * 2,
            from: n.hz * 2.4,
            len: 0.05,
            gain: 0.03,
            shape: 'sine',
            breath: 0.8,
          }),
      },
    ],
  }),
  effects: {
    hello: (band, when, o) =>
      [0, 0.12, 0.22].forEach((d, i) =>
        band.blown(when + d, {
          hz: 1800 + 350 * i,
          from: 1400,
          len: 0.06,
          gain: 0.12 * o.gain,
          shape: 'sine',
          breath: 0.4,
        }),
      ),
    bark: (band, when, o) =>
      [0, 0.18].forEach((d) =>
        band.blown(when + d, {
          hz: 620,
          from: 900,
          len: 0.07,
          gain: 0.2 * o.gain,
          shape: 'sawtooth',
          cut: 1900,
          breath: 0.6,
        }),
      ),
  },
};
