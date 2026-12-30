/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How one app gives way to the next: the spot runs across the glass, and what it has passed is new.
import { mix, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { state } from './state.js';
import { sound } from './noise.js';
import { still, signal } from './page.js';
import { even } from './curves.js';

const LONG = 1.35; // seconds for one sweep: slow enough to watch the spot draw
// Another app is a sweep: what the spot has not reached yet is as it was, what it has passed is new, and right at the spot all is flat
export const swept = (strokes, at, old, flat, near = 1.1) => {
  const out = [];
  for (const k of strokes) {
    let run = [];
    const end = () => {
      if (run.length > 1) out.push({ ...k, p: run });
      run = [];
    };
    for (const [x, y] of even(k.p, 0.09)) {
      if (old ? x < at : x > at) end();
      else run.push([x, mix(flat, y, smooth(0, near, Math.abs(x - at)))]);
    }
    end();
  }
  return out;
};

// The words on the glass change under the same spot. Their place is
// measured once: the print is in hundredths of a division, like the beam.
const left = (el) => (!el || el.matches('.glass') ? 0 : el.offsetLeft + left(el.offsetParent));
const uncover = ({ p, old, now, from }) => {
  const at = (mix(-0.6, state.L.TW * 2 + 0.6, p) * 100 - from).toFixed(1);
  old.style.clipPath = `inset(-1em -1em -1em ${at}px)`;
  now.style.clipPath = `inset(-1em calc(100% - ${at}px) -1em -1em)`;
};

let finish = null;
apps.words = (old, now) => {
  finish?.();
  if (still || !state.ready) return;
  const from = [...now.parentElement.querySelectorAll('.app')].indexOf(old);
  const words = { old, now, from: left(now) };
  state.sweep = { from, p: 0, words };
  uncover({ p: 0, ...words });
  sound.play('sweep');
  return new Promise((done) => {
    // A sleeping tube cannot keep the old link around.
    finish = () => {
      clearTimeout(timer);
      finish = null;
      state.sweep = null;
      old.style.clipPath = now.style.clipPath = '';
      // The old picture can trail the sweep, even on the long-glow
      // setting. When the beam has passed, only the new signal stays.
      state.freshSignal = true;
      done();
    };
    const timer = setTimeout(finish, LONG * 1000 + 300);
  });
};
signal.addEventListener(
  'abort',
  () => {
    finish?.();
    apps.words = null;
  },
  { once: true },
);
export const advance = (dt) => {
  if (!state.sweep) return;
  state.sweep.p += dt / LONG;
  if (state.sweep.p >= 1) finish();
  else uncover({ p: state.sweep.p, ...state.sweep.words });
};
