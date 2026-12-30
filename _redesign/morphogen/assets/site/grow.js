/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few hands can dress a whole wall. Each job carves an animal, then runs a reaction-diffusion on its own surface,
// point to neighbouring point, and sends the pattern back many times a second while it grows.
//
//   make { name, quality, mode, still, … }         carve it. Answers { t: 'body', … }
//        letters, say, picture                     one fish for each letter; the words on its side; a picture on its back
//   grow                                           let the coat come up. Answers { t: 'skin', a, h, done } again and again
//   wash                                           all of it off, and again
//   wipe { p, r, soft }                            only around a point
//   mode { mode, wash }                            another kind of pattern
//   picture { picture }                            hold a picture on its back (see drawn() in grow/react.js), or null
//   flat { … }                                     a sheet instead of an animal: see grow/sheet.js
import { FORMS } from './forms/index.js';
import { skin } from './grow/skin.js';
import { Reaction } from './grow/react.js';
import { flat } from './grow/sheet.js';

// Each animal keeps its own reaction, pacing and pair of transfer buffers.
// The worker and module graph are shared. A strip on an article never needs a job.
const jobs = new Map();
let paused = false;
onmessage = ({ data: m }) => {
  if (m.t === 'flat') return flat(m);
  if (m.t === 'pause') {
    paused = m.yes;
    if (!paused) for (const job of jobs.values()) job.wake();
    return;
  }
  if (m.t === 'make') jobs.set(m.slot, animal(m.slot));
  jobs.get(m.slot)?.message(m);
};

function animal(slot) {
  let R = null, // the reaction on this animal
    still = false, // no growing to watch: do it all and show the end
    need = 0, // steps for a whole coat
    pace = 0, // steps in a second
    left = 0,
    on = false,
    last = 0,
    shown = 0;
  const mode = { C: 0.1, grain: 0, size: 1 },
    ping = new MessageChannel(),
    again = () => ping.port2.postMessage(0);
  ping.port1.onmessage = work;

  // At most one coat in flight. When drawing is slower than the worker
  // the next message contains the newest state, including the final coat.
  let free = null,
    busy = false,
    waiting = false;
  function show() {
    if (busy) {
      waiting = true;
      return;
    }
    const { a, h } = R.seen(free);
    free = null;
    busy = true;
    waiting = false;
    postMessage({ t: 'skin', slot, a, h, done: left <= 0 }, h ? [a.buffer, h.buffer] : [a.buffer]);
  }
  function work() {
    if (paused || !on || left <= 0) {
      on = false;
      return;
    }
    const t0 = performance.now(),
      since = Math.min(0.05, Math.max(0, t0 - last) / 1000 || 0.016),
      n = Math.max(1, Math.min(left, still ? 60 : Math.ceil(pace * since)));
    last = t0;
    R.step(n);
    left -= n;
    const now = performance.now();
    if (now - shown > 33 || left <= 0) {
      if (!still || left <= 0) show();
      shown = now;
    }
    const rest = 16 - (now - t0);
    if (!still && rest > 2) setTimeout(work, rest);
    else again();
  }
  function run(n) {
    left = Math.max(left, n);
    if (paused || on || left <= 0) return;
    on = true;
    last = performance.now();
    again();
  }
  function make(m) {
    const form = FORMS[m.name],
      F = typeof form === 'function' ? form(m.letters) : form,
      s = skin(F, m.quality || 1);
    R = new Reaction(F, s, mode, m);
    need = Math.round(66 / R.dt);
    pace = need / (F.grows || 3.2);
    // the points stay here too: the reaction walks on them
    const move = Object.entries(s.parts).filter(([k]) => k !== 'P');
    postMessage(
      { t: 'body', slot, seen: s.seen, ...s.parts },
      move.map(([, a]) => a.buffer),
    );
  }
  function message(m) {
    if ('still' in m) still = m.still;
    if (m.mode) Object.assign(mode, m.mode);
    if (m.t === 'make') {
      make(m);
      if (still) run(need);
    }
    if (!R) return;
    if (m.t === 'reuse') {
      busy = false;
      free = m;
      if (waiting) show();
      return;
    }
    if (m.t === 'grow') run(need);
    if (m.t === 'wash') {
      R.seed();
      run(need);
    }
    if (m.t === 'wipe') {
      R.seed(m.p, m.r, m.soft);
      run(need * 0.7);
    }
    if (m.t === 'picture') {
      R.picture = m.picture;
      R.pins = R.words();
      R.seed();
      run(need);
    }
    if (m.t === 'mode') {
      if ('small' in m.mode) R.pins = R.words();
      R.weigh();
      if (m.wash) R.seed();
      run(need);
    }
  }
  return { message, wake: () => run(0) };
}
