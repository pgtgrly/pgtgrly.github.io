// The closer you fall, the slower it plays. The tempo really does drop at every stop, and the last chord takes most of a minute.
import { song } from './sound/score.js';
import { hz } from './sound/theory.js';

const FALL = [54, 48, 42, 36, 30, 25, 22];
export const plan = {
  room: { size: 6, wet: 0.5, dull: 0.6 },
  places: { deep: { what: 'room', gain: 0.4 } },
  music: song({
    bpm: (stop) => FALL[Math.min(FALL.length - 1, stop)],
    steps: 4,
    bar: 4,
    root: 'C4',
    mode: 'lydian',
    chords: '0 1 0 6 | 5 1 2 1 | 4 1 5 4 | 1 0 0 0',
    parts: [
      {
        hold: 'x - - -',
        size: 4,
        near: 'G3',
        play: (band, when, n) =>
          n.notes.forEach((h, i) =>
            band.pan(i * 0.6 - 0.9).pad(when + i * 0.3, {
              hz: h,
              len: n.len * 0.9,
              gain: 0.05,
              attack: 1.8,
              release: 3,
              cut: 420 - n.mood * 30,
              open: 2.6,
              spread: 11,
            }),
          ),
      },
      {
        bass: 'x - - -',
        play: (band, when, n) => {
          band.pad(when, { hz: n.hz, len: n.len * 0.95, gain: 0.06, attack: 1, release: 2.4, cut: 200 });
          band.pad(when, {
            hz: n.hz / 2,
            len: n.len * 0.95,
            gain: 0.04,
            attack: 1,
            release: 2.4,
            cut: 130,
            shape: 'triangle',
          });
        },
      },
      {
        tune: `4 - 7 6 | 8 - - - | 9 - 7 4 | 8 - - - | 7 - 9 11 | 10 - 8 - | 6 - 4 6 | 5 - - - | 8 - 11 - | 10 - 8 5 | 7 - 9 - | 8 - 6 4 | 5 - 3 - | 4 - - - | 0 - - - | . . . .`,
        play: (band, when, n) =>
          band.struck(when, {
            hz: n.hz * (n.mood > 3 ? 1 : 2),
            kind: 'glass',
            len: 3.6,
            gain: 0.12 * n.loud,
            attack: 0.03,
          }),
      },
      {
        hits: 'x . . . . . . . . . . . . . . .',
        play: (band, when) => band.struck(when, { hz: 65.4, kind: 'gong', len: 8, gain: 0.34, attack: 0.05 }),
      },
    ],
  }),
  // what the visitor does, and the noise it makes (see sound/along.js)
  on: { '[data-drop]': 'fall', scene: 'ping', stop: 'pass', app: 'ping' },
  effects: {
    ping: (band, when, o) =>
      band.struck(when, { hz: 1320 * o.pitch, kind: 'glass', len: 2.4, gain: 0.16 * o.gain }),
    fall: (band, when, o) => {
      band.blown(when, {
        hz: 90,
        from: 900,
        len: 2.6,
        gain: 0.2 * o.gain,
        shape: 'sine',
        cut: 1800,
        breath: 0.2,
        vibrato: 30,
      });
      band.boom(when + 2.5, { gain: 0.35 * o.gain, len: 2.2, hz: 36 });
    },
    pass: (band, when, o) => band.whoosh(when, { from: 260, to: 900, len: 1.6, gain: 0.2 * o.gain }),
    hello: (band, when, o) =>
      ['G5', 'C6'].forEach((n, i) =>
        band.keys(when + i * 0.18, { hz: hz(n), len: 1.2, gain: 0.2 * o.gain, bite: 0.8 }),
      ),
    bark: (band, when, o) =>
      [0, 0.2].forEach((d) =>
        band.blown(when + d, {
          hz: 220,
          from: 330,
          len: 0.08,
          gain: 0.34 * o.gain,
          shape: 'square',
          cut: 900,
          vibrato: 0,
        }),
      ),
  },
};
