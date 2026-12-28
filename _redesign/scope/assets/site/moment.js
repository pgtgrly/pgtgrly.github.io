/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment of the scope.
import { still } from './page.js';
import { state } from './state.js';
import { where } from './tuner.js';
import { w, sheets, S, knob, rest, u, seen, tube } from './box.js';
import { ring, told } from './touch.js';
import { set, hands, place } from './dials.js';
import * as F from './figures.js';
import { magnet, mouse, compose, out } from './beam.js';
import { mix } from './kit/shape.js';
import { listen } from './heard.js';
import { sound } from './noise.js';
import { heights } from './studio.js';
import { advance } from './sweep.js';

const DRAW = 1.7; // seconds in which the line is drawn again after the bang
// dt: how far the scene moves on; real: how long it has been. On a slow machine the scene slows down, but another app never keeps anyone waiting
export function tick(dt, blind, real = dt, traceOnly = false) {
  w.dt = dt;
  w.t += dt;
  const pos = where();
  state.shown = still || state.pin != null ? pos : state.shown + (pos - state.shown) * Math.min(1, dt * 13);
  if (Math.abs(state.shown - pos) < 0.002) state.shown = pos;
  const c = Math.round(state.shown);
  const changed = c !== state.current;
  if (changed) {
    if (state.current >= 0) sound.play('click');
    state.current = c;
    sound.mood(c);
    sheets.forEach((e, i) => e.classList.toggle('here', i === c));
    state.hover = null;
    if (document.activeElement?.closest?.('.here')) ring(document.activeElement);
    w.pick = null;

    for (const k of ['turn', 'sweep', 'width', 'height']) if (knob[k] !== rest[k]) set(k, rest[k]);
  }
  const st = S[1];
  if (st.state) {
    st.when += dt;
    if (st.state === 'lit' && st.when > st.burn) {
      st.state = 'gone';
      st.when = 0;
      sound.play('bang');
      state.boom = 0.001;
    } else if (st.state === 'gone') {
      state.boom = 2.6 * (1 - Math.exp(-st.when * 5));
      if (st.when > 0.75) {
        state.off = st.when - 0.75;
        if (st.when > 1.6) {
          state.boom = 0;
          if (st.when - dt <= 1.6) F.shuffle(st);
        }
      }
      if (st.when > 2.3) {
        st.state = null;
        st.drawn = 0;
        sound.play('draw', { path: heights(st), len: DRAW });
        state.off = 0;
        state.boom = 0;
        st.hit = 1;
      }
    }
  }
  st.drawn = Math.min(1, (st.drawn ?? 1) + dt / DRAW);
  advance(real);
  if (c !== 1 && st.state) {
    st.drawn = 1;
    st.state = null;
    state.off = state.boom = 0;
  }
  if (state.off) state.off = Math.max(0.001, state.off);
  state.buzz *= Math.exp(-dt * 9);
  listen();
  if (state.warmup < 1) state.warmup = Math.min(1, state.warmup + dt / 0.9);
  magnet.k += ((magnet.on ? 0.9 : 0) - magnet.k) * Math.min(1, dt * 8);
  knob.channel = pos;
  for (const k in seen) seen[k] += (knob[k] - seen[k]) * Math.min(1, dt * (still ? 60 : 14));
  if (knob.turn === 0 && Math.abs(seen.turn) < 0.002) seen.turn = 0;
  for (const k of ['x', 'y']) {
    const d = mouse[k] - mouse['s' + k];
    mouse['s' + k] = Math.abs(d) < 0.002 ? mouse[k] : mouse['s' + k] + d * Math.min(1, dt * 2.5);
  }
  compose(state.shown, traceOnly);
  // The beam has no afterimage to build in a still picture. Keep its
  // clock and geometry in step, then expose only the last frame.
  if (still && blind) return;
  const base = Math.max(state.tall ? 0.021 : 0.0185, 0.95 / (tube.look.H / state.L.VH)),
    sig = mix(base, 0.13, seen.focus ** 1.4);
  const reset = changed || still || state.freshSignal;
  state.freshSignal = false;
  tube.expose(out, {
    sigma: sig,
    // Discharge both layers when a new channel replaces the previous signal.
    fast: reset ? 0.00001 : 0.028,
    slow: reset ? 0.00001 : mix(0.08, 1.5, seen.glow ** 2),
    tail: 0.5,
    dt: reset ? Math.max(dt, 0.001) : dt,
    power: 1 + state.buzz * 0.3,
  });
  told();
  if (blind) return;
  hands(dt);
  place();
  tube.draw(still ? 1 : w.t);
  u.uLamp.value = sound.on ? 1 : 0.06;
}
