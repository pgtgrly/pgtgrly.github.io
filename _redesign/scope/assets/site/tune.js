/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the scope sounds like. The melody has no sound of its own: it plays whatever the beam is drawing at that moment,
// left ear across and right ear up, once round the drawing for every swing of the note. The robot's bars go in steps and the
// dog's slide, but it is still the picture you hear. Under it there is only the box: a hum, a pulse and a few relays.
import { song } from './sound/score.js';
import { env } from './sound/voices.js';
import { hz } from './sound/theory.js';

/* the picture. heard.js says what is on the glass (`now`), and reads from `struck` what is being played, to draw that too */
export const picture = { now: null, struck: [], live: false };
const mark = (n) => {
  if (!picture.live) return;
  picture.struck.push(n);
  if (picture.struck.length > 24) picture.struck.shift();
};
const turn = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2));
// what it draws when nobody has said: a ring, a bow and a loop
const PLAIN = [
  [turn(40, (a) => [Math.cos(a), Math.sin(a)])],
  [turn(60, (a) => [Math.sin(a), Math.sin(2 * a) * 0.8])],
  [turn(60, (a) => [Math.sin(2 * a) * 0.8, Math.sin(3 * a)])],
];

// some lines as one swing of a wave: along all of them and back again, so that it closes
export function wave(lines, size, left, right) {
  const all = lines.flat(),
    far = [0],
    half = size >> 1;
  for (let i = 1; i < all.length; i++)
    far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
  const long = far.at(-1) || 1;
  for (let i = 0, j = 1; i <= half; i++) {
    const d = (i / half) * long;
    while (j < all.length - 1 && far[j] < d) j++;
    const [a, b] = [all[j - 1], all[j] ?? all[j - 1]],
      t = (d - far[j - 1]) / (far[j] - far[j - 1] || 1);
    left[i] = left[(size - i) % size] = a[0] + (b[0] - a[0]) * t;
    right[i] = right[(size - i) % size] = a[1] + (b[1] - a[1]) * t;
  }
  let power = 0;
  for (const to of [left, right]) {
    const mid = to.reduce((a, v) => a + v, 0) / size;
    for (let pass = 0; pass < 2; pass++) {
      const first = to[0];
      for (let i = 0, last = to[size - 1]; i < size; i++) {
        const here = to[i];
        to[i] = here * 0.5 + (last + (to[i + 1] ?? first)) * 0.25;
        last = here;
      }
    }
    for (let i = 0; i < size; i++) {
      to[i] -= mid;
      power += to[i] ** 2;
    }
  }
  const k = 0.34 / Math.sqrt(power / (2 * size) || 1);
  // a line straight up would leave one ear with nothing: each gets a little of the other
  for (let i = 0; i < size; i++) {
    const [a, b] = [left[i] * k, right[i] * k];
    left[i] = a * 0.8 + b * 0.25;
    right[i] = b * 0.8 + a * 0.25;
  }
}
// lines, heard as a note. from: the note it slides up or down from
export function trace(band, when, { note, len, lines, gain = 0.3, cut = 2600, attack = 0.012, from = 0 }) {
  const { ctx } = band,
    size = Math.max(32, Math.round(ctx.sampleRate / note)) & ~1,
    b = ctx.createBuffer(2, size, ctx.sampleRate),
    s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    rate = (note * size) / ctx.sampleRate;
  wave(lines, size, b.getChannelData(0), b.getChannelData(1));
  s.buffer = b;
  s.loop = true;
  s.playbackRate.setValueAtTime(from ? (rate * from) / note : rate, when);
  if (from) s.playbackRate.exponentialRampToValueAtTime(rate, when + Math.min(0.13, len * 0.5));
  f.type = 'lowpass';
  f.frequency.setValueAtTime(cut * 1.7, when);
  f.frequency.setTargetAtTime(cut * 0.45, when + 0.03, 0.22);
  s.connect(f).connect(env(ctx, band.bus, when, { attack, hold: len * 0.35, decay: len * 0.75, gain }));
  s.start(when);
  s.stop(when + attack + len * 1.12 + 0.05);
}

// the interval between two notes, as the two whole numbers that make the figure on the glass stand still
const WHOLE = [
  [1, 1],
  [16, 15],
  [9, 8],
  [6, 5],
  [5, 4],
  [4, 3],
  [45, 32],
  [3, 2],
  [8, 5],
  [5, 3],
  [9, 5],
  [15, 8],
];
const between = (a, b) => {
  const up = Math.round(12 * Math.log2(b / a)),
    [p, q] = WHOLE[((up % 12) + 12) % 12],
    octave = Math.floor(up / 12);
  return octave < 0 ? [q * 2 ** -octave, p] : [q, p * 2 ** octave];
};
// two notes at once, one across and one up: what an oscilloscope was made to look at
const pair = (band, when, a, b, len, gain) => {
  for (const [side, note] of [
    [-0.85, a],
    [0.85, b],
  ]) {
    const o = band.ctx.createOscillator();
    o.frequency.value = note;
    o.connect(
      env(band.ctx, band.pan(side).bus, when, { attack: 0.02, hold: len * 0.5, decay: len * 0.6, gain }),
    );
    o.start(when);
    o.stop(when + len * 1.1 + 0.1);
  }
  mark({ when, len, loud: 0.8, notes: between(a, b) });
};
const PLAY = 4;
// one note of the melody. who: whose bars these are; in the studio's channel that one is what you hear
const sing = (band, when, n, { who, gain, len = n.len * 1.15, slide, cut }) => {
  const m = band.memory,
    count = (m.count = (m.count ?? -1) + 1);
  if (n.mood === PLAY) pair(band, when, m.last ?? n.hz, n.hz, len, 0.19 * n.loud);
  else {
    const it = picture.now?.(n.mood, count, who) ?? { lines: PLAIN[count % 3] };
    trace(band, when, { note: n.hz, len, lines: it.lines, gain: gain * n.loud, cut, from: slide && m.last });
    mark({ when, len, loud: n.loud, what: it.what });
  }
  m.last = n.hz;
};
const pulse = (band, when, note, len, gain) => band.chip(when, { hz: note, len, gain, duty: 0.5 });

/* the tune: eight bars alone, eight in which the robot asks and the dog answers, two bars each, and eight with everything.
   Written in eighths, played in sixteenths */
const eighths = (text) => text.replace(/[^\s|]+/g, (m) => (m === '.' ? '. .' : `${m} -`)),
  bars = (n, bar) => `${bar} | `.repeat(n);
const FIRST = `4 - - 2 4 - 7 - | 5 - - 3 5 - 7 - | 8 - - 6 8 - 10 - | 9 - - - 6 - 4 - |
    7 - - 4 7 - 9 - | 7 - 5 - 3 - 5 - | 4 - - 6 8 - 6 - | 4 - - - . . . . | `,
  TALK = `2 . 4 . 6 . 4 . | 6 . 3 . 1 . 3 . | 5 - - - 7 - - - | 9 - - 7 4 - - . |
    4 . 6 . 9 . 6 . | 8 . 6 . 3 . 6 . | 8 - - - 5 - - - | 6 - - 5 4 - - . | `,
  LAST = `7 - - 4 7 - 9 - | 7 - 5 - 3 - 5 - | 8 - - 6 8 - 10 - | 9 - - - 8 - 6 - |
    8 - - 6 10 - 8 - | 7 - 5 - 7 - 10 - | 8 - - 6 4 - 6 - | 7 - - - - - . . | `;
const MANNER = {
  alone: { gain: 0.5 },
  robot: { who: 'robot', gain: 0.52, len: 0.16, cut: 3400 },
  dog: { who: 'dog', gain: 0.54, slide: true, cut: 1500 },
};
const whose = (step) => {
  const bar = Math.floor(step / 16) % 24;
  return bar < 8 || bar > 15 ? 'alone' : bar % 4 < 2 ? 'robot' : 'dog';
};

const music = song({
  bpm: 96,
  steps: 16,
  bar: 16,
  root: 'D4',
  mode: 'dorian',
  chords: '0 3 6 2 | 0 3 4 0 | 2 6 3 0 | 2 6 1 4 | 0 3 6 2 | 6 3 4 0',
  parts: [
    {
      tune: eighths(FIRST + TALK + LAST),
      play: (band, when, n) => sing(band, when, n, MANNER[whose(n.step)]),
    },
    {
      hand:
        bars(8, '. . . . . . . . . . . . . . . .') +
        bars(8, '0 . 1 . 2 . 1 . 0 . 1 . 2 . 1 .') +
        bars(8, '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1'),
      near: 'A3',
      pan: -0.35,
      play: (band, when, n) => pulse(band, when, n.hz, 0.05, 0.034 * n.loud),
    },
    {
      hold: 'x - - - - - - - - - - - - - - -',
      near: 'F3',
      loud: 0.8,
      play: (band, when, n) =>
        n.notes.forEach((note) =>
          band.pad(when, {
            hz: note,
            len: n.len,
            gain: 0.02 * n.loud,
            attack: 0.5,
            release: 0.7,
            shape: 'triangle',
          }),
        ),
    },
    {
      bass: 'x - - - - - . x x - - - 4 - - -',
      play: (band, when, n) => {
        band.bass(when, { hz: n.hz, len: n.len, gain: 0.4 * n.loud, cut: 300 });
        mark({ when, len: n.len, loud: n.loud, hum: n.hz });
      },
    },
    // the relays inside the box
    {
      hits: 'o . . . x . . o . . o . x . . .',
      pan: 0.2,
      play: (band, when, n) => band.tap(when, { what: 'plastic', size: 0.7, gain: 0.15 * n.loud }),
    },
    {
      hits: '. . o . . . o . . . o . . . x .',
      pan: -0.2,
      play: (band, when, n) => band.hat(when, { gain: 0.05 * n.loud, len: 0.03 }),
    },
  ],
});

// a line of heights, heard while the beam goes along it: steps for the robot, a curve for the dog
function along(band, when, { path, len, gain }) {
  const { ctx } = band;
  for (const [type, k, loud] of [
    ['triangle', 1, 1],
    ['sine', 2, 0.35],
  ]) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueCurveAtTime(
      Float32Array.from(path, (v) => v * k),
      when,
      len,
    );
    o.connect(
      env(ctx, band.bus, when, {
        attack: 0.04,
        hold: len - 0.1,
        decay: 0.12,
        gain: gain * loud,
        curve: 'line',
      }),
    );
    o.start(when);
    o.stop(when + len + 0.1);
  }
}
const whine = (band, when, from, to, len, gain) => {
  const o = band.ctx.createOscillator();
  o.frequency.setValueAtTime(from, when);
  o.frequency.exponentialRampToValueAtTime(to, when + len);
  o.connect(env(band.ctx, band.bus, when, { attack: 0.02, hold: len * 0.5, decay: len * 0.5, gain }));
  o.start(when);
  o.stop(when + len + 0.1);
};
const UP = [200, 220, 220, 420, 420, 220, 260, 380, 300, 520];
const effects = {
  // one letter, or anything else that was touched, as it sounds when the beam goes round it
  letter: (band, when, o) =>
    trace(band, when, { note: hz('A3') * o.pitch, len: 0.5, lines: o.lines ?? PLAIN[1], gain: 0.4 * o.gain }),
  blip: (band, when, o) =>
    trace(band, when, {
      note: hz('D5') * o.pitch,
      len: 0.16,
      lines: o.lines ?? PLAIN[0],
      gain: 0.2 * o.gain,
    }),
  bark: (band, when, o) =>
    [0, 0.17].forEach((d) =>
      trace(band, when + d, {
        from: 250 * o.pitch,
        note: 520 * o.pitch,
        len: 0.1,
        lines: o.lines ?? PLAIN[2],
        gain: 0.5 * o.gain,
      }),
    ),
  // the hum of a line that nobody has thumped for a while. The thump ends it
  hum: (band, when, o) => {
    const { ctx } = band,
      g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.13 * o.gain, when + 2.2);
    g.gain.setTargetAtTime(0, when + 4, 0.1);
    g.connect(band.bus);
    band.memory.hum = g;
    for (const [note, loud] of [
      [98, 0.6],
      [147, 0.3],
      [196.8, 0.22],
      [294, 0.12],
    ]) {
      const s = ctx.createOscillator(),
        k = ctx.createGain();
      s.type = 'triangle';
      s.frequency.value = note;
      k.gain.value = loud;
      s.connect(k).connect(g);
      s.start(when);
      s.stop(when + 4.8);
    }
  },
  thump: (band, when, o) => {
    band.memory.hum?.gain.cancelScheduledValues(when);
    band.memory.hum?.gain.setTargetAtTime(0, when, 0.012);
    band.kick(when, { hz: 62, len: 0.28, gain: 0.7 * o.gain });
    band.tap(when, { what: 'metal', size: 1.8, gain: 0.16 * o.gain });
    whine(band, when + 0.03, 520, 130, 0.42, 0.16 * o.gain);
  },
  // the spot on its way across the glass
  sweep: (band, when, o) => {
    const p = band.ctx.createStereoPanner(),
      over = Object.create(band);
    p.pan.setValueAtTime(-0.8, when);
    p.pan.linearRampToValueAtTime(0.8, when + 1.3);
    p.connect(band.bus);
    over.bus = p;
    whine(over, when, 220, 880, 1.3, 0.13 * o.gain);
    band.brush(when + 0.1, { hz: 3600, len: 1.1, gain: 0.07 * o.gain });
    pulse(band, when + 1.32, hz('D5'), 0.07, 0.12 * o.gain);
  },
  fuse: (band, when, o) => {
    const len = o.len ?? 3;
    along(band, when, { path: o.path ?? UP.toReversed(), len, gain: 0.1 * o.gain });
    band.brush(when, { hz: 5200, len, gain: 0.15 * o.gain });
    for (let t = 0; t < len; t += 0.11)
      band.hat(when + t + band.dice() * 0.05, { gain: 0.07 * o.gain, len: 0.02 });
  },
  // the tube gives up, and you hear it run down in the dark
  bang: (band, when, o) => {
    band.duck(when, 0.1, 2.2);
    band.boom(when, { gain: 0.7 * o.gain, len: 1.1, hz: 46 });
    band.brush(when + 0.05, { hz: 1500, len: 0.7, gain: 0.25 * o.gain });
    whine(band, when + 0.75, 1900, 45, 0.7, 0.12 * o.gain);
  },
  draw: (band, when, o) => along(band, when, { path: o.path ?? UP, len: o.len ?? 1.7, gain: 0.16 * o.gain }),
  pair: (band, when, o) => {
    band.duck(when, 0.3, 1.2);
    pair(band, when, o.a ?? 293.7, o.b ?? 440, 1.3, 0.26 * o.gain);
  },
  click: (band, when, o) => {
    band.tap(when, { what: 'plastic', size: 1.3, gain: 0.35 * o.gain });
    band.tap(when + 0.035, { what: 'metal', size: 0.6, gain: 0.06 * o.gain });
  },
  touch: (band, when, o) => band.tap(when, { what: 'glass', size: 1.2, gain: 0.12 * o.gain }),
};

export const plan = { room: { size: 1.7, wet: 0.2, dull: 0.55 }, bright: 3, music, effects };
