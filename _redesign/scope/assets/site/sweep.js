/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How one app gives way to the next: the spot runs across the glass, and what it has passed is new.
import { mix, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { state } from './state.js';
import { sound } from './noise.js';
import { still } from './page.js';
import { even } from './curves.js';

const LONG = 1.35; // seconds for one sweep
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

let done = null;
// apps.js has shown the new words already; the beam still has to get there
apps.words = (old, now) => {
  const from = [...now.parentElement.children].indexOf(old);
  done?.();
  if (still) return;
  state.sweep = { from, p: 0 };
  sound.play('sweep');
  return new Promise((ok) => (done = ok));
};
export const advance = (dt) => {
  if (!state.sweep) return;
  state.sweep.p += dt / LONG;
  if (state.sweep.p < 1) return;
  state.sweep = null;
  done?.();
  done = null;
};
