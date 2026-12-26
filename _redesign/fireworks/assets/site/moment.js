/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment of the night.
import { state, L } from './state.js';
import { clamp } from './kit/shape.js';
import { PLACE } from './city.js';
import { band, fixed, sky, show } from './page.js';
import { mouse, look } from './places.js';
import { where, settle, turn } from './walk.js';
import { burn } from './fuse.js';
import { trail } from './sparkler.js';

// where the two on the raft look, as an offset from straight ahead: at what was just touched, or at the pointer
const seen = () => {
  const mid = L.at[1]?.raft?.x ?? 0,
    [x, y, till] = show.gaze || [0, 0, -1];
  if (till > show.now) return [clamp(x - mid, -1, 1), clamp(y, -1, 1)];
  return mouse.x || mouse.y ? [clamp(mouse.sx - mid, -1, 1), clamp(-mouse.sy, -1, 1)] : null;
};

export function tick(dt, blind) {
  state.clock += dt;
  if (!fixed && !band) settle(dt);
  const pos = where();
  if (fixed) state.shown = pos;
  else {
    state.speed +=
      (clamp(
        (pos - state.shown) * 3.4,
        -1.1 - Math.max(0, state.shown - pos - 1),
        1.1 + Math.max(0, pos - state.shown - 1),
      ) -
        state.speed) *
      Math.min(1, dt * 7);
    state.shown += state.speed * dt;
    if (Math.abs(pos - state.shown) < 0.0015 && Math.abs(state.speed) < 0.01) {
      state.shown = pos;
      state.speed = 0;
    }
  }
  const i = Math.round(state.shown);
  if (i !== state.cur) turn(i);
  if (
    state.cur !== show.cue &&
    Math.abs(pos - state.cur) < 0.4 &&
    Math.abs(pos - state.before) < 1.5 * Math.max(dt, 0.016)
  )
    show.enter(state.cur);
  state.before = pos;
  show.step(dt);
  if (!fixed && !band) {
    const m = Math.floor(Date.now() / 60000);
    if (tick.m && m !== tick.m) {
      show.fire('crossette', 0, show.top * 0.86, { size: 0.8, c0: [1, 0.87, 0.66] });
    }
    tick.m = m;
  }
  for (const k of ['x', 'y']) mouse['s' + k] += (mouse[k] - mouse['s' + k]) * Math.min(1, dt * 2.2);
  look(state.shown);
  if (show.raft) show.raft.step(dt, Math.abs(state.shown - 1) < 0.8, seen());
  mouse.k += ((mouse.on ? 1 : 0) - mouse.k) * Math.min(1, dt * 7);
  sky.near = [mouse.wx || 0, mouse.wy || 0, mouse.k];
  sky.when = [
    band ? 0.3 : 0.22 * clamp(1 - state.shown / 3),
    state.clock,
    show.power,
    clamp(0.5 + 0.1 * Math.sin(state.clock * 0.05) + Math.min(0.12, state.clock * 0.001)),
  ];
  sky.flash = [show.boom * 0.5, show.boom * 0.46, show.boom * 0.4];
  sky.wind = 5 + 2.2 * Math.sin(state.clock * 0.07);
  sky.cheer = show.now - (show.cheered ?? -99);
  state.train += dt * 17;
  if (state.train > PLACE.bridge.L + 40) state.train = -160 - 500 * ((state.clock * 7.7) % 1);
  sky.dir = PLACE.bridge.f;
  sky.train = fixed ? 330 : state.train;
  if (blind) return;
  trail();
  burn(dt);
  show.shine();
  show.drift(sky.eye, sky.axes);
  sky.draw(show.live);
}
