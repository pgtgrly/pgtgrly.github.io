/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The music of the climb, and the lines the ridges are cut to. About five minutes, one place after another.
//
// One tune goes all the way up. At the bottom its second, third, sixth and seventh notes are lowered; a third is raised at the
// stones; at the top they are all raised and it is a major tune. The notes on the page stay the same: only the scale under them moves.
// On the way up a bar has seven beats, one too few. At the top it has eight.
import { song } from './sound/score.js';
import { degree, hz } from './sound/theory.js';

const BPM = 70;
const HOME = 'D4';
const LOW = 'D3';
const BEAT = 4; // steps
const HOLD = 2; // bars a phrase lasts: the music changes places only between phrases
export const NIGHT = 'phrygian';
export const STONE = 'hijaz';
export const DAY = 'major';

// eighth notes, written one to a mark; the song counts in sixteenths
const eighths = (text) =>
  text
    .replaceAll('|', ' ')
    .trim()
    .split(/\s+/)
    .map((m) => `${m} ${m === '.' ? '.' : '-'}`)
    .join(' ');
// '0*4 3*3': a chord for four beats, then another for three
const beats = (text) =>
  text
    .replaceAll('|', ' ')
    .trim()
    .split(/\s+/)
    .flatMap((m) => {
      const [chord, times = 1] = m.split('*');
      return Array(Number(times)).fill(chord);
    })
    .join(' ');
const strings = (mode) => [-7, -3, 0, 1, 2, 3, 4, 5, 7, 8, 9].map((n) => hz(degree(HOME, mode, n)));

/* ---- who plays ---- */
const rings = Object.fromEntries([NIGHT, STONE, DAY].map((m) => [m, strings(m)]));
const DEPTH = [0.78, 0.78, 0.82, 0.88, 1, 1]; // how far each place lets the players come forward
const players = {
  // four strings, plucked one after another from the first moment to the last
  drone: {
    kind: 'tune',
    root: LOW,
    free: true,
    loose: 0.03,
    pan: -0.12,
    play: (band, when, n) =>
      band.string(when, { hz: n.hz, len: 7, gain: 0.135 * n.loud, buzz: 0.95, bright: 0.42 }),
  },
  // the one held note
  thread: {
    kind: 'hits',
    play: (band, when, n) => {
      for (const [h, g] of [
        [146.83, 0.034],
        [293.66, 0.03],
        [440, 0.009],
      ])
        band.pad(when, {
          hz: h,
          len: n.len,
          gain: g * n.loud,
          attack: 3.2,
          release: 4.5,
          shape: 'triangle',
          cut: 700,
          open: 1.7,
          spread: 3,
        });
    },
  },
  flute: {
    kind: 'tune',
    pan: 0.1,
    play: (band, when, n) =>
      band.flute(when, {
        hz: n.hz,
        len: n.len,
        gain: 0.155 * n.loud,
        slide: n.len > 0.5 ? 0.15 : 0.08,
        from: n.len > 1.6 ? n.hz * 1.06 : 0,
        sway: 14,
      }),
  },
  // the long-necked lute, and the strings under its strings
  lute: {
    kind: 'tune',
    loose: 0.012,
    pan: -0.42,
    play: (band, when, n) =>
      band.string(when, {
        hz: n.hz,
        len: 3.2,
        gain: 0.17 * n.loud,
        buzz: 0.8,
        bright: 0.8,
        from: n.len > 0.6 ? n.hz * 0.944 : 0,
        shake: n.len > 1.1 ? 16 : 0,
        ring: rings[band.scale ?? NIGHT],
        ringing: 0.34,
      }),
  },
  hand: {
    kind: 'hand',
    near: 'A3',
    size: 3,
    loose: 0.014,
    pan: -0.42,
    play: (band, when, n) =>
      band.string(when, {
        hz: n.hz,
        len: 2.4,
        gain: 0.085 * n.loud,
        buzz: 0.55,
        bright: 0.62,
        ring: rings[band.scale ?? NIGHT],
        ringing: 0.3,
      }),
  },
  // the deep one, no frets: it slides into everything
  deep: {
    kind: 'tune',
    root: LOW,
    loose: 0.012,
    pan: 0.42,
    play: (band, when, n) =>
      band.string(when, {
        hz: n.hz,
        len: 3.2,
        gain: 0.24 * n.loud,
        buzz: 0.22,
        bright: 0.5,
        from: n.len > 0.4 ? n.hz * 0.891 : 0,
        slide: 0.18,
        shake: n.len > 1.1 ? 11 : 0,
      }),
  },
  ringing: {
    kind: 'hits',
    pan: 0.2,
    loose: 0.008,
    play: (band, when, n) => band.drum(when, { hz: 293.66, kind: 'ring', gain: 0.2 * n.loud }),
  },
  dry: {
    kind: 'hits',
    pan: 0.26,
    loose: 0.01,
    play: (band, when, n) => band.drum(when, { hz: 293.66, kind: 'dry', gain: 0.15 * n.loud }),
  },
  heel: {
    kind: 'hits',
    pan: -0.16,
    loose: 0.008,
    play: (band, when, n) => band.drum(when, { hz: 73.42, kind: 'deep', gain: 0.42 * n.loud }),
  },
  horns: {
    kind: 'hold',
    near: 'F3',
    size: 3,
    play: (band, when, n) =>
      n.notes.forEach((h, i) =>
        band
          .pan([-0.5, 0.05, 0.5][i])
          .horn(when, { hz: h, len: n.len * 0.86, gain: 0.062 * n.loud, attack: Math.min(0.5, n.len * 0.3) }),
      ),
  },
  bass: {
    kind: 'bass',
    root: 'D2',
    play: (band, when, n) =>
      band.bass(when, { hz: n.hz, len: Math.min(1.5, n.len * 0.95), gain: 0.4 * n.loud }),
  },
  claps: {
    kind: 'hits',
    play: (band, when, n) => band.clap(when, { gain: 0.3 * n.loud, hands: 9 }),
  },
};

/* ---- where they play it ---- */
const DRONE_7 = '-3 - - - - - 0 - - - - - 0 - - - - - -7 - - - - - - - - -';
const DRONE_8 = '-3 - - - - - 0 - - - - - 0 - - - - - - - -7 - - - - - - - - - - -';
const HELD = `x ${'- '.repeat(55)}`;
const places = [
  // before first light: a note, then somebody breathing into it
  {
    mode: NIGHT,
    chords: '0*21 3*4 0*3 5*7 3*3 1*4 0*14',
    lines: {
      drone: DRONE_7,
      thread: HELD,
      flute: eighths(`. . . . . . . . . . . . . . | 0 - - - - - - - - - 1 0 - -
                      - - . . 0 - 3 - 4 - - - - - | - - 5 4 3 - 4 - - - - - . .
                      . . 4 - 5 - 7 - - - - - 6 5 | 4 - - - - - 3 - 1 - - - - -
                      2 1 0 - - - - - - - - - - - | . . . . . . . . . . . . . .`),
      lute: eighths(`. . . . . . . . . . -3 - 0 - | . . . . . . . . . . . . . .
                     . . . . . . . . . . . . . . | . . . . . . . . . . . . 0 1
                     3 - . . . . . . . . . . . . | . . . . . . . . . . . . . .
                     . . . . . . . . . . . . . . | . . 0 - 3 - 4 - 3 - 1 - 0 -`),
    },
  },
  // the river: the tune, all of it, and the lute that answers
  {
    mode: NIGHT,
    chords: '0*7 1*4 0*3 | 0*3 5*4 2*5 3*2 | 3*4 5*3 3*4 1*3 | 6*4 1*3 0*7',
    lines: {
      drone: DRONE_7,
      thread: HELD,
      flute: eighths(`0 - - - 3 - 4 - - - 5 4 - - | 3 - - 4 3 1 - - 0 - - - . .
                      0 - - - 4 - 5 - - - 7 - - - | 6 - 5 - 4 - - - - - . . 3 4
                      7 - - - 8 7 6 - 7 - - - - - | 5 - - 6 5 4 - - 3 - - - . .
                      3 - - - 2 - 1 - - - - - 2 1 | 0 - - - - - - - - - . . . .`),
      lute: eighths(`. . . . . . . . . . . . . . | . . . . . . . . . . 4 5 4 3
                     4 - . . . . . . . . . . . . | . . . . . . 4 5 6 5 4 2 . .
                     . . . . . . . . . . . . . . | . . . . . . . . . . 3 4 5 5
                     6 - - - . . . . . . . . . . | . . . . 7 - 6 5 4 3 4 3 1 0`),
      hand: eighths('0 . 1 . 2 . . 1 . 0 . 2 . 1'),
    },
  },
  // the gorge: the deep one takes the tune, the flute is the far side
  {
    mode: NIGHT,
    chords: '0*7 1*4 0*3 | 0*3 5*4 2*5 3*2 | 3*7 3*4 1*3 | 6*4 1*3 0*7',
    lines: {
      drone: DRONE_7,
      thread: HELD,
      deep: eighths(`0 - 0 1 3 - 4 - - - 5 4 3 4 | 3 - - 4 3 1 - - 0 - - - 0 1
                     0 - 3 - 4 - 5 - - - 7 - 8 7 | 6 - 5 - 4 - - - 2 - - - 3 4
                     7 - - 8 7 6 - - 5 - 7 - - - | 5 - - 6 5 4 - - 3 - 3 4 3 1
                     6 - - - 5 - 3 - 1 - - - 2 1 | 0 - - - - - - - . . . . . .`),
      flute: eighths(`. . . . . . . . . . . . . . | . . . . . . . . 7 - - - - -
                      - - - - . . . . . . . . . . | . . . . . . 9 - - - 8 7 - -
                      - - - - . . . . . . . . . . | . . . . . . . . 10 - - - - -
                      9 8 - - - - - - . . . . . . | . . . . 7 - - - 8 7 - - - -`),
      hand: eighths('0 1 2 1 . . 0 1 2 1 . . 2 1'),
    },
  },
  // the stones: the hands start, and two old friends finish each other's sentences
  {
    mode: STONE,
    chords: '0*14 | 1*4 0*3 0*7 | 3*14 | 1*4 6*3 1*3 0*4',
    lines: {
      drone: DRONE_7,
      thread: HELD,
      lute: `0 - 1 - 2 - 3 - 4 - - - 5 4 3 4 - - - - 5 - 4 - 3 - 2 -
             . . . . . . . . . . . . . . . . . . . . . . . . . . . .
             3 - - - 5 - 6 - 7 - - - 6 5 6 - 5 - 4 - 2 - 3 - 4 - - -
             . . . . . . . . . . . . . . . . . . . . . . . . 5 - 6 -
             7 - - - 8 - 7 - 5 - - - 6 5 3 - 5 - - - 4 - 3 - 4 - - -
             . . . . . . . . . . . . . . . . . . . . . . . . . . . .
             1 - 3 - 5 - 7 - 8 - - - 7 5 7 - 6 - 8 - 6 - 5 - 3 - - -
             1 - 2 - 3 - 4 - 3 - 1 - 0 - - - - - - - . . . . . . . .`,
      deep: `. . . . . . . . . . . . . . . . . . . . . . . . . . . .
             0 - - - 2 - 3 - 4 - - - 5 4 3 2 3 - 2 - 1 - 1 - 0 - - -
             . . . . . . . . . . . . . . . . . . . . . . . . . . . .
             4 - - - 5 - 4 - 2 - - - 3 2 1 - 2 - 1 - 0 - - - . . . .
             . . . . . . . . . . . . . . . . . . . . . . . . . . . .
             3 - - - 5 - 6 - 7 - - - 6 5 3 - 4 - 3 - 5 - - - . . . .
             1 - - - - - - - 5 - - - - - - - 6 - - - - - - - 3 - - -
             1 - 2 - 3 - 4 - 3 - 1 - 0 - - - - - - - . . . . . . . .`,
      flute: eighths(`. . . . . . . . . . . . . . | . . . . . . . . . . . . . .
                      . . . . . . . . . . . . . . | . . . . . . . . . . . . . .
                      10 - - - 11 - 10 - - - 8 - 7 - | - - - - - - . . . . . . . .
                      8 - - - - - - - 10 - - - 8 - | 8 - 9 8 - - 7 - - - - - - -`),
      heel: 'X . . . . . o . . . . . x . . . . . o . x . . . . . . .',
      ringing: '. . . . x . . . x . . o . . . . x . . . . . o . x . o .',
      dry: '. . o . . . . o . . o . . o . o . . o . . o . . . o . o',
      bass: 'x - - - - - - - - - - - x - - - . . . . x - - - - - . .',
    },
  },
  // the snow: horns, very low, and everybody climbing
  {
    mode: STONE,
    chords: '3*7 4+*7 | 1*7 0*7 | 3*7 6*7 | 1*7 4+*7', // the first and the last phrase both lean on the door to the top
    lines: {
      drone: DRONE_7,
      thread: HELD,
      horns: eighths('x - - - - - - - - - - - - .'),
      flute: eighths(`7 - - - - - - - 8 - 7 - 5 - | 8 - - - - - - - - - 7 - 8 -
                      10 - - - - - - - 9 - 8 - - - | 9 - - - - - - - - - 10 - 11 -
                      12 - - - - - 11 - 10 - - - - - | 10 - - - 11 - 12 - 13 - - - - -
                      12 - - - - - 10 - 12 - - - 13 - | 11 - - - - - - - 12 - 13# - - -`),
      deep: eighths(`0 - - - 3 - 5 - 4 - 3 - - - | 4 - - - 3 - 1 - - - 0 - 1 -
                     1 - - - 3 - 5 - 4 - 3 - - - | 4 - - - 5 - 4 - 2 - 0 - - -
                     3 - - - 5 - 7 - 6 - 5 - - - | 6 - - - 8 - 6 - 5 - 3 - - -
                     5 - - - 3 - 1 - 3 - 5 - 7 - | 4 - - - - - 4 - 3 - 1 - - -`),
      hand: '0 . 1 . 2 . 1 . 3 . 2 . 0 . 1 . 2 . 1 . 0 . 2 . 3 . 2 .',
      heel: 'X . . o . . o . . . . . x . . . x . o . X . . . . . o .',
      ringing: '. . x . x . . o x . x . . . x . x . . o . . x . x . x o',
      dry: '. o . . . o . . . o . o . o . o . o . . . o . o . o . .',
      bass: 'x - - - - - - - - - x - x - - - - - - - 4 - - - x - - -',
    },
  },
  // the top: the same tune in the light, and the beat that was missing
  {
    mode: DAY,
    chords: '0*8 3*4 0*4 | 0*3 3*5 4*8 | 5*4 3*4 3*4 1*4 | 1*4 4*4 0*8',
    lines: {
      drone: DRONE_8,
      thread: HELD,
      lute: eighths(`0 - - - 3 - 4 - - - - - 5 4 - - | 3 - - 4 3 1 - - 0 - - - - - 0 1
                     2 - - - 4 - 5 - - - 7 - - - - - | 6 - 5 - 4 - - - - - - - - - 3 4
                     7 - - - 8 7 6 - 7 - - - - - - - | 5 - - 6 5 4 - - 3 - - - - - 3 4
                     3 - - - 2 - 1 - - - - - 2 - 1 - | 0 - - - - - - - - - - - - - - -`),
      deep: eighths(`0 - - - 3 - 4 - - - - - 5 4 - - | 3 - - 4 3 1 - - 0 - - - - - 0 1
                     2 - - - 4 - 5 - - - 7 - - - - - | 6 - 5 - 4 - - - - - - - - - 3 4
                     7 - - - 8 7 6 - 7 - - - - - - - | 5 - - 6 5 4 - - 3 - - - - - 3 4
                     3 - - - 2 - 1 - - - - - 2 - 1 - | 0 - - - - - 0 - 1 - 2 - 4 - - -`),
      flute: eighths(`14 - - - - - - - 13 - 12 - 11 - - - | 12 - - - 11 - 10 - 9 - - - - - - -
                      11 - - - - - 12 - - - 14 - - - - - | 13 - 12 - 11 - - - - - - - . . . .
                      7 - - - 8 7 6 - 7 - - - - - - - | 5 - - 6 5 4 - - 3 - - - - - 3 4
                      3 - - - 2 - 1 - - - - - 2 - 1 - | 0 - - - - - - - - - - - . . . .`),
      horns: eighths('x - - - - - - . x - - - - - - .'),
      hand: '0 . 1 2 . 1 3 . 2 . 1 2 0 . 1 . 0 . 1 2 . 1 3 . 2 . 3 2 1 . 2 .',
      heel: 'X . . . . . x . . . X . . . o . X . . . . . x . . . X . o . x .',
      ringing: '. . x . x . . x . . x . x . x . . . x . x . . x . . x . x o x o',
      dry: '. o . o . o . . o . . o . o . o . o . o . o . . o . . o . . o .',
      bass: 'x - - - - - x - - - x - - - 4 - x - - - - - x - - - 4 - 7 - 4 -',
      claps: '. . . . X . . . . . . . X . . . . . . . X . . . . . . . X . x .',
    },
  },
];

/* ---- the whole way ---- */
// Several songs, one after another, heard as one. `play` follows the visitor: it goes on to the place they have reached at the end
// of a phrase, never inside one. `at` and `parts` give it as a single long score, which is what the ridges are drawn from.
function journey() {
  const songs = places.map((p) =>
    song({
      bpm: BPM,
      steps: 16,
      bar: BEAT,
      root: HOME,
      mode: p.mode,
      chords: beats(p.chords),
      // everybody is in every song, silent or not, so that each keeps one seat in the room
      parts: Object.entries(players).map(([who, player]) => ({
        loud: (mood) => DEPTH[mood] ?? 1,
        ...player,
        who,
        [player.kind]: p.lines[who] ?? '.',
      })),
    }),
  );
  const starts = [];
  let long = 0;
  for (const s of songs) (starts.push(long), (long += s.long));
  const place = (step) => {
    const to = ((step % long) + long) % long;
    let i = starts.length - 1;
    while (starts[i] > to) i--;
    return [i, to - starts[i]];
  };
  const parts = Object.entries(players).map(([who, p]) => ({
    ...p,
    who,
    steps: songs.flatMap((s) => {
      const own = s.parts.find((q) => q.who === who);
      return Array.from({ length: s.long }, (_, i) => own.steps[i % own.steps.length]);
    }),
  }));
  let [here, count] = [0, 0];
  return {
    bpm: BPM,
    steps: 16,
    long,
    starts,
    parts,
    at(part, step) {
      const [i, local] = place(step);
      return songs[i].at(
        songs[i].parts.find((q) => q.who === part.who),
        local,
      );
    },
    chordAt(step) {
      const [i, local] = place(step);
      return songs[i].chordAt(local);
    },
    play(step, when, band) {
      if (!step) [here, count] = [Math.min(band.mood, songs.length - 1), 0];
      const phrase = (songs[here].long / 8) * HOLD;
      const next = Math.min(band.mood, songs.length - 1);
      if (count % phrase === 0 && next !== here) [here, count] = [next, 0];
      band.scale = places[here].mode;
      songs[here].play(count, when, band);
      count++;
    },
  };
}

export const music = journey();
export const plan = {
  room: { size: 3.6, wet: 0.34, dull: 0.55 },
  bright: 4,
  musicLevel: 0.62,
  places: {
    wind: { what: { kind: 'pink', type: 'bandpass', hz: 380, q: 0.6, sway: [0.0417, 190] }, gain: 0.03 }, // one breath every four bars
    river: { what: { kind: 'pink', type: 'bandpass', hz: 1250, q: 0.4, sway: [0.21, 300] }, gain: 0.016 },
  },
  music,
  moved(places, mood, when) {
    places.wind.level([0.5, 0.35, 0.8, 0.7, 1.5, 0.9][mood] ?? 0.6, when, 4);
    places.river.level([0.15, 1, 0.4, 0.05, 0, 0][mood] ?? 0, when, 4);
  },
  effects: {
    // cloth lifted by a breath, and let go
    lift(band, when, o) {
      band.whoosh(when, { len: 0.7, gain: 0.13 * o.gain, from: 260, to: 900 * o.pitch, q: 0.7 });
      band.tap(when + 0.5, { what: 'cloth', gain: 0.1 * o.gain, size: 1.6 });
    },
    // the whole valley moves: a gust from one side to the other
    gust(band, when, o) {
      band.whoosh(when, { len: 1.9, gain: 0.2 * o.gain, from: 190, to: 620, q: 0.55 });
      for (let i = 0; i < 4; i++)
        band
          .pan(-0.6 + i * 0.4)
          .tap(when + 0.3 + i * 0.22, { what: 'cloth', gain: 0.07 * o.gain, size: 1.9 - i * 0.2 });
    },
    // one cloth turned back over another
    fold(band, when, o) {
      band.tap(when, { what: 'cloth', gain: 0.12 * o.gain, size: 1.2 });
      band.whoosh(when + 0.05, {
        len: 0.75,
        gain: 0.16 * o.gain,
        from: 300 * o.pitch,
        to: 1300 * o.pitch,
        q: 0.8,
      });
      band.tap(when + 0.86, { what: 'cloth', gain: 0.2 * o.gain, size: 2.2 });
    },
    // somebody is woken and lights a lamp
    window: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('D5', NIGHT, [0, 3, 4, 7, 8][Math.abs(o.i ?? 0) % 5])),
        kind: 'glass',
        len: 1.6,
        gain: 0.14 * o.gain,
      }),
    // a letter turned round on its line: small brass, on the notes of the place
    letter: (band, when, o) =>
      band.struck(when, {
        hz: hz(degree('D5', STONE, (o.i ?? 0) * 1)),
        kind: 'kalimba',
        len: 1.2,
        gain: 0.2 * o.gain,
      }),
    step: (band, when, o) => band.tap(when, { what: 'cloth', gain: 0.14 * o.gain, size: 0.7 }),
    // the robot says hello: a small reed, two notes and a question
    hello(band, when, o) {
      const says = o.mood === 'glad' ? [0, 4, 7, 11] : [0, 4, 7];
      says.forEach((n, i) => {
        const last = i === says.length - 1;
        band.blown(when + i * 0.115, {
          hz: hz(degree('D5', DAY, n)) * o.pitch,
          from: last ? hz(degree('D5', DAY, n - 2)) * o.pitch : 0,
          len: last ? 0.26 : 0.07,
          attack: 0.01,
          release: 0.05,
          shape: 'square',
          cut: 1900,
          breath: 0.3,
          gain: 0.085 * o.gain,
        });
      });
    },
    // the dog: short, and from low to high
    bark(band, when, o) {
      for (const [at, k] of [
        [0, 1],
        [0.2, 1.18],
      ])
        band.chip(when + at, {
          hz: 290 * k * o.pitch,
          len: 0.09,
          duty: 0.5,
          slide: 2.1,
          gain: 0.07 * o.gain,
        });
    },
    fuse(band, when) {
      band.whoosh(when, { len: 2.4, gain: 0.3, from: 3800, to: 7000, q: 0.9 });
      for (let i = 0; i < 12; i++)
        band.tap(when + 0.05 + i * 0.135, { what: 'cloth', gain: 0.05 + i * 0.004, size: 0.3, hard: 1 });
    },
    // every dye they have, all at once: a deep thump, a cloud, and a chord in the light
    bang(band, when) {
      band.duck(when, 0.3, 1.5);
      band.boom(when, { hz: 52, len: 1.5, gain: 0.7 });
      band.whoosh(when, { len: 2.6, gain: 0.4, from: 900, to: 140, q: 0.35 });
      [0, 2, 4, 7, 9, 11].forEach((n, i) =>
        band.string(when + 0.09 + i * 0.05, {
          hz: hz(degree('D4', DAY, n)),
          len: 3.4,
          gain: 0.12,
          buzz: 0.6,
          bright: 0.8,
        }),
      );
      [0, 0.34, 0.68].forEach((t, i) => band.clap(when + 0.5 + t, { gain: 0.26 - i * 0.05, hands: 8 }));
    },
    // a handful of colour
    puff(band, when, o) {
      band.whoosh(when, { len: 0.9, gain: 0.2 * o.gain, from: 700, to: 220, q: 0.5 });
      band.string(when + 0.03, {
        hz: hz(degree('D5', DAY, Math.floor(o.i ?? 4))),
        len: 2.2,
        gain: 0.08 * o.gain,
        buzz: 0.6,
        bright: 0.8,
      });
    },
    // the kettle sings
    kettle(band, when, o) {
      band.blown(when, {
        hz: 1660,
        from: 1100,
        len: 0.7,
        attack: 0.12,
        release: 0.3,
        shape: 'sine',
        breath: 0.7,
        vibrato: 30,
        gain: 0.05 * o.gain,
        cut: 5000,
      });
      band.whoosh(when + 0.1, { len: 1.3, gain: 0.12 * o.gain, from: 2600, to: 5200, q: 0.8 });
    },
    clink: (band, when, o) => band.struck(when, { hz: 1480, kind: 'glass', len: 0.7, gain: 0.14 * o.gain }),
  },
};
