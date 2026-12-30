/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two things sound here. The wood: one bowed tone that goes with the figure on the sheet, so what is heard is what
// is seen. And a tune in three. It is plucked while the violin is being made, it comes through the wood from outside
// while we are in there, and at the end the finished violin plays it.
import { hz, midi } from './sound/theory.js';
import { song } from './sound/score.js';

const ROOT = 'D4';
// The plate's own pitch, moved to the nearest note of the tune's scale: higher figures stay higher
const SCALE = [0, 2, 3, 5, 7, 9, 10];
export function tuned(note) {
  const at = 69 + 12 * Math.log2((note * 20) / 440) - midi(ROOT);
  let best = 0;
  for (let k = -36; k < 48; k++)
    if (SCALE.includes(((k % 12) + 12) % 12) && Math.abs(k - at) < Math.abs(best - at)) best = k;
  return hz(midi(ROOT) + best);
}

const filter = (ctx, type, frequency, Q, gain = 0) => new BiquadFilterNode(ctx, { type, frequency, Q, gain });
const chain = (...all) => all.reduce((a, b) => (a.connect(b), b));

// What a violin's box does to a string: three broad humps, and not much above 6000
const boxes = new WeakMap();
function box(b, thick) {
  const mine = boxes.get(b.bus) ?? boxes.set(b.bus, {}).get(b.bus);
  return (mine[thick] ??= (() => {
    const { ctx } = b,
      into = ctx.createGain();
    chain(
      into,
      filter(ctx, 'highpass', 170, 0.6),
      filter(ctx, 'peaking', 285, 2.2, 7),
      filter(ctx, 'peaking', 470, 2.6, 6),
      filter(ctx, 'peaking', 1300, 1.2, -5),
      filter(ctx, 'peaking', 2700, 1.1, 6),
      filter(ctx, 'lowpass', thick ? 620 : 5600, 0.5),
      b.bus,
    );
    return into;
  })());
}
const hiss = new WeakMap();
function rough(ctx) {
  if (!hiss.has(ctx)) {
    const sound = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      d = sound.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < d.length; i++) d[i] = ((seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1) * 0.7;
    hiss.set(ctx, sound);
  }
  return new AudioBufferSourceNode(ctx, { buffer: hiss.get(ctx), loop: true });
}

// One stroke of the bow. from: the note it slides up from; thick: heard through the wood
function stroke(b, t, { hz: to, len, gain, from = 0, thick = false }) {
  const { ctx } = b,
    into = ctx.createGain(),
    rise = Math.min(0.09, len * 0.3),
    end = t + len + 0.16,
    g = into.gain;
  g.setValueAtTime(0.0001, t);
  g.linearRampToValueAtTime(gain * 0.72, t + rise);
  g.linearRampToValueAtTime(gain, t + len * 0.55);
  g.linearRampToValueAtTime(gain * 0.62, t + len);
  g.linearRampToValueAtTime(0.0001, end);
  into.connect(box(b, thick));
  // the finger rocks only once the note is found
  const rock = ctx.createOscillator(),
    deep = ctx.createGain();
  rock.frequency.value = 5.4;
  deep.gain.setValueAtTime(0, t);
  deep.gain.linearRampToValueAtTime(0, t + Math.min(0.22, len * 0.4));
  deep.gain.linearRampToValueAtTime(15, t + Math.min(0.7, len));
  rock.connect(deep);
  for (const [shape, off, loud] of [['sawtooth', -2, 0.6], ['sawtooth', 3, 0.4], ['triangle', 0, 0.4]]) {
    const o = ctx.createOscillator(),
      l = ctx.createGain();
    o.type = shape;
    o.frequency.setValueAtTime(from || to, t);
    if (from) o.frequency.exponentialRampToValueAtTime(to, t + 0.07);
    o.detune.value = off;
    l.gain.value = loud;
    deep.connect(o.detune);
    chain(o, l, into);
    o.start(t);
    o.stop(end);
  } // prettier-ignore
  const hair = rough(ctx),
    air = ctx.createGain();
  air.gain.setValueAtTime(0.16, t);
  air.gain.linearRampToValueAtTime(0.035, t + 0.12);
  chain(hair, filter(ctx, 'bandpass', 2900, 0.8), air, into);
  hair.start(t);
  hair.stop(end);
  rock.start(t);
  rock.stop(end);
}

/* ---- the wood ---- */
let wood = null;
// It is made once and then goes on for good; only how loud it is and how high change
export function singer(b) {
  const { ctx } = b,
    tone = ctx.createGain(),
    sand = ctx.createGain(),
    voices = [['sawtooth', 1, 0.34], ['triangle', 1.003, 0.55], ['sine', 2.01, 0.2]].map(([type, times, loud]) => {
      const o = new OscillatorNode(ctx, { type, frequency: 200 }),
        g = new GainNode(ctx, { gain: loud });
      chain(o, g, tone);
      o.start();
      return [o, times];
    }); // prettier-ignore
  const mouth = filter(ctx, 'lowpass', 900, 1.4),
    hair = rough(ctx),
    grains = rough(ctx);
  tone.gain.value = sand.gain.value = 0;
  chain(tone, filter(ctx, 'highpass', 90, 0.5), mouth, b.bus);
  chain(hair, filter(ctx, 'bandpass', 2300, 1.1), new GainNode(ctx, { gain: 0.2 }), tone);
  // thousands of grains landing on spruce
  chain(grains, filter(ctx, 'bandpass', 5200, 0.7), sand, b.bus);
  hair.start();
  grains.start(0, 0.7);
  let last = 0;
  return (note, loud) => {
    const t = ctx.currentTime,
      f = tuned(note);
    if (f !== last) {
      for (const [o, times] of voices) o.frequency.setTargetAtTime(f * times, t, last ? 0.05 : 0.001);
      mouth.frequency.setTargetAtTime(Math.min(3400, 500 + f * 2.6), t, 0.05);
      last = f;
    }
    tone.gain.setTargetAtTime(0.3 * loud * loud, t, 0.06);
    sand.gain.setTargetAtTime(0.075 * loud * loud, t, 0.04);
  };
}
let told = null;
addEventListener('tone', ({ detail: { note, loud } }) => {
  if (!wood) return;
  // sixty times a second it is told the same thing
  const says = `${note.toFixed(2)} ${loud.toFixed(2)}`;
  if (says !== told) wood(note, loud);
  told = says;
});

/* ---- the tune ---- */
const AIR = [
  '4 - - 5 4 2 | 6 - 4 - 3 - | 5 - - 4 3 1 | 0 - - - . 0',
  '4 - - 5 6 7 | 9 - 8 7 6 - | 8 - - 6 4 3 | 4 - - - . 7',
  '10 - 9 8 7 - | 9 - 7 - 4 - | 6 - 5 4 2 - | 3 - - 1 . 1',
  '2 - 4 - 7 - | 6 - 5 4 1 - | 0 - - 1 0 -1 | 0 - - - . .',
].join(' | ');
const END = 4,
  INSIDE = 3;
let before = 0;

const music = song({
  root: ROOT,
  mode: 'dorian',
  bpm: 76,
  steps: 8,
  bar: 6,
  chords: '0 6 3 0 | 0 2 6 4 | 3 0 2 6 | 2 4 0 0',
  parts: [
    {
      tune: AIR,
      in: [INSIDE, END],
      pan: 0.12,
      loose: 0.012,
      play: (b, t, n) => {
        const len = n.len * b.step;
        // a step of the scale is slid into, a leap is not
        const from = before && Math.abs(Math.log2(n.hz / before)) < 0.2 ? before : 0;
        before = n.hz;
        if (b.mood >= END) stroke(b, t, { hz: n.hz, len: len * 0.96, gain: 0.27 * n.loud, from });
        else stroke(b, t, { hz: n.hz, len: len * 0.96, gain: 0.24 * n.loud, from, thick: true });
      },
    },
    // two strings below it, one long bow for each bar
    {
      hold: 'x - - - - -',
      near: 'A3',
      size: 3,
      in: [END],
      pan: -0.1,
      play: (b, t, n) =>
        n.notes.slice(0, 2).forEach((h) => stroke(b, t, { hz: h, len: 5.6 * b.step, gain: 0.07 })),
    },
    {
      hand: '. 0 1 . 2 1 | . 0 2 . 1 . | . 0 1 . 2 3 | . 0 2 . . 1',
      near: 'A3',
      pan: -0.22,
      loose: 0.014,
      in: [0, 1, 2, END],
      loud: (at) => [0.5, 1, 0.8, 0, 0.7][at] ?? 1,
      play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 0.9, bright: 0.3, gain: 0.15 * n.loud }),
    },
    {
      bass: 'x - - - 4 - | x - - - . .',
      root: 'D2',
      loud: (at) => [0.6, 1, 0.9, 1.1, 1][at] ?? 1,
      play: (b, t, n) => b.pluck(t, { hz: n.hz, len: 1.7, bright: 0.24, gain: 0.26 * n.loud }),
    },
  ],
});
const play = music.play;
music.play = (step, when, b) => {
  wood ??= singer(b);
  play(step, when, b);
};

/* ---- what one hears besides ---- */
const D = (n) => hz(midi(ROOT) + n);
const pick = (b, all) => all[Math.floor(b.dice() * all.length)];
export const plan = {
  room: { size: 1.5, wet: 0.24 },
  bright: 1.5,
  music,
  effects: {
    knock: (b, t, o) => {
      b.tap(t, { what: 'wood', size: 1.7, hard: 0.7, gain: 0.5 * o.gain });
      b.struck(t, { hz: D(-12), kind: 'marimba', len: 0.5, gain: 0.16 * o.gain });
    },
    tile: (b, t, o) => b.tap(t, { what: 'glass', size: 1.8, gain: 0.13 * o.gain }),
    pop: (b, t, o) =>
      b.pluck(t, { hz: D(pick(b, [12, 14, 15, 19])), len: 0.8, bright: 0.7, gain: 0.25 * o.gain }),
    chord: (b, t, o) =>
      [0, 7, 12, 15, 19].forEach((n, i) =>
        b.pluck(t + i * 0.035, { hz: D(n), len: 1.7, bright: 0.55, gain: 0.2 * o.gain }),
      ),
    // a dog in a violin
    howl: (b, t, o) => {
      b.blown(t, {
        hz: D(7),
        from: D(-1),
        len: 1.5,
        attack: 0.12,
        release: 0.5,
        breath: 0.05,
        vibrato: 34,
        cut: 1500,
        gain: 0.16 * o.gain,
      });
      b.blown(t + 1.75, {
        hz: D(3),
        from: D(7),
        len: 0.8,
        attack: 0.05,
        release: 0.6,
        breath: 0.05,
        vibrato: 30,
        cut: 1100,
        gain: 0.1 * o.gain,
      });
    },
    gate: (b, t, o) => b.pluck(t, { hz: D(pick(b, [0, 3, 7])), len: 0.6, bright: 0.35, gain: 0.24 * o.gain }),
    bead: (b, t, o) => b.tap(t, { what: 'glass', size: 0.9 + b.dice() * 0.5, gain: 0.09 * o.gain }),
    crack: (b, t, o) => {
      b.tap(t, { what: 'glass', size: 0.7, gain: 0.18 * o.gain });
      b.tap(t + 0.03, { what: 'stone', size: 0.6, gain: 0.2 * o.gain });
    },
    pour: (b, t, o) => b.brush(t, { hz: 5200, len: 0.34, gain: 0.05 * o.gain }),
    hum: (b, t, o) => b.pad(t, { hz: D(-12), len: 0.5, gain: 0.05 * o.gain }),
    // one push of the plane: long, dry, and a little higher at the end
    plane: (b, t, o) => b.whoosh(t, { from: 1500, to: 3400, len: 0.5, q: 0.8, gain: 0.3 * o.gain }),
    pluck: (b, t, o) =>
      [-7, 0, 7, 14].forEach((n, i) =>
        b.pluck(t + i * 0.06, { hz: D(n), len: 2, bright: 0.6, gain: 0.26 * o.gain }),
      ),
  },
  on: { app: [['tile', { gain: 1.4 }]] },
};
