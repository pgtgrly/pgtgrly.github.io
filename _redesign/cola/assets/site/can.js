/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A can being opened: a nail under the tab, the crack, the pssht, the tab bending the lid in, and a fizz that settles.
import { hiss, env } from './sound/voices.js';
import { dice } from './sound/theory.js';

const LID = [1870, 2630, 3490, 4720, 6100]; // what a thin round of aluminium rings at

const ring = (ctx, out, when, { hz, to = hz, len, gain }) => {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(hz, when);
  if (to !== hz) o.frequency.exponentialRampToValueAtTime(to, when + len);
  o.connect(env(ctx, out, when, { attack: 0.0008, decay: len, gain }));
  o.start(when);
  o.stop(when + len + 0.05);
};
const air = (
  ctx,
  out,
  when,
  { type = 'bandpass', hz, to = hz, q = 0.7, attack = 0.001, len, gain, from = 0 },
) => {
  const s = ctx.createBufferSource();
  const f = new BiquadFilterNode(ctx, { type, frequency: hz, Q: q });
  s.buffer = hiss(ctx, 'white', 3);
  if (to !== hz) f.frequency.exponentialRampToValueAtTime(to, when + len);
  s.connect(f).connect(env(ctx, out, when, { attack, decay: len, gain }));
  s.start(when, from);
  s.stop(when + attack + len + 0.05);
};
const click = (ctx, out, when, gain, size = 1) => {
  air(ctx, out, when, { hz: 4200 / size, q: 0.6, len: 0.012, gain, from: size });
  LID.forEach((hz, i) =>
    ring(ctx, out, when, { hz: hz / size, len: 0.05 / (1 + i * 0.35), gain: (gain * 0.3) / (1 + i * 0.5) }),
  );
};

export const can = ({ ctx, bus: out }, when, { gain = 1 }) => {
  const r = dice(31);
  click(ctx, out, when, 0.1 * gain, 0.8);
  click(ctx, out, when + 0.13, 0.15 * gain, 0.9);
  const at = when + 0.34;
  // the crack: the lid tears, and the can behind it answers with one low note
  click(ctx, out, at, 0.8 * gain);
  ring(ctx, out, at, { hz: 760, to: 240, len: 0.08, gain: 0.55 * gain });
  ring(ctx, out, at + 0.004, { hz: 320, to: 130, len: 0.1, gain: 0.4 * gain });
  // the pssht
  air(ctx, out, at + 0.004, { hz: 2600, to: 1500, len: 0.3, gain: 0.5 * gain, from: 0.4 });
  air(ctx, out, at + 0.006, {
    hz: 8200,
    to: 4300,
    q: 0.5,
    attack: 0.012,
    len: 1.25,
    gain: 0.7 * gain,
    from: 0.9,
  });
  // the tab goes on down: a run of small cracks, then the piece folds in
  for (let i = 0; i < 6; i++)
    click(ctx, out, at + 0.1 + i * 0.021 + r() * 0.012, (0.16 + r() * 0.2) * gain, 1.1 + r() * 0.3);
  click(ctx, out, at + 0.27, 0.4 * gain, 1.35);
  ring(ctx, out, at + 0.27, { hz: 520, to: 210, len: 0.08, gain: 0.34 * gain });
  // what is left: thousands of bubbles, fewer every moment
  air(ctx, out, at + 0.2, {
    type: 'highpass',
    hz: 5200,
    attack: 0.3,
    len: 3.2,
    gain: 0.1 * gain,
    from: 0.2,
  });
  for (let i = 0; i < 260; i++) {
    const late = r() ** 1.7 * 2.7;
    ring(ctx, out, at + 0.35 + late, {
      hz: 2600 + r() * 6400,
      len: 0.005 + r() * 0.012,
      gain: (0.012 + r() ** 5 * 0.06) * (1 - late / 3.2) * gain,
    });
  }
};
