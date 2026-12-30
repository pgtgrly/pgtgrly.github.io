/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time: the day, the running colour, what is spent and what comes back.
import { whileVisible } from './visible.js';
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { mixed } from './pigment.js';
import { canvas, q, pin, still, inner, acts, sum } from './onelitre.js';
import { led, U, A, tops, tallness, places, build, warmTray } from './stage.js';
import { label } from './doings.js';

let stopBuilding;
export function cancelBuild() {
  stopBuilding?.();
  stopBuilding = null;
}
export function later() {
  cancelBuild();
  const next = () => {
    const i = acts.findIndex((_, i) => !places[i]);
    if (i >= 0) build(i);
    else {
      warmTray();
      stopBuilding = null;
      return false;
    }
  };
  const bitByBit = () => (stopBuilding = whileVisible(next, { interval: 90, target: inner ? canvas : null }));
  if (!window.loading?.on) return bitByBit();
  // nobody scrolls yet: make every place now
  let go = true;
  stopBuilding = () => (go = false);
  window.loading.wait(
    (async () => {
      await null;
      while (go && window.loading.on) {
        if (next() === false) return;
        await new Promise((on) => setTimeout(on));
      }
      if (go) bitByBit();
    })(),
  );
}

/* what the page is asking for */
export let stop = -1,
  since = 0;
state.pinned = +q.get('u') || 0;
export const m = { x: 0.5, y: 0.5, on: 0 },
  tilt = [0, 0],
  comb = [0, 0, 0, 0, 0, 0],
  lamp = [1, 1, 1],
  day = [1, 1, 1];

export const name = (i) => (inner ? 'band' : acts[i]?.dataset.place),
  near = (s) => {
    const v = view(),
      y = s.y0 + (s.top + s.bottom) / 2;
    return y > v[1] - 0.1 && y < v[1] + v[3] + 0.1;
  };
const wish = (o, f = state.phase) =>
  o.place !== stop ? null : f === 0 ? o.own : f === 2 ? (o.lit ?? o.want) : o.want;
export const ask = () => {
  led.aims((o) => wish(o));
  if (still && !state.fresh) led.rest();
  label();
};
export const view = () => {
  const vh = canvas.clientHeight / U;
  if (inner) return [0, 0, A, vh];
  const most = tops.at(-1) + tallness.at(-1) - 1,
    i = Math.min(Math.floor(state.pinned), tops.length - 1),
    y = pin ? tops[i] + (state.pinned % 1) * ((tops[i + 1] ?? tops[i]) - tops[i]) : scrollY / U;
  return [0, Math.max(0, Math.min(y, most)), A, vh];
};
export const seen = () => {
  const mid = view()[1] + 0.45;
  let s = 0;
  while (s < tops.length - 1 && mid > tops[s + 1]) s++;
  return s;
};
export function advance(dt) {
  state.t += dt;
  since += dt;
  state.quiet += dt;
  const v = view(),
    s = seen();
  build(s);
  if (s < acts.length - 1 && v[1] + v[3] > tops[s + 1]) build(s + 1);
  if (s !== stop || state.fresh) {
    const first = stop < 0,
      same = s === stop;
    stop = s;
    since = 0;
    state.turn = 0;
    if (!same || first)
      state.phase = name(s) === 'town' && first && !still ? 0 : name(s) === 'end' && still ? 2 : 1;
    const now = state.fresh;
    state.fresh = false;
    ask();
    if (now || still) led.rest();
  }
  if (!still) {
    if (window.loading?.on) since = 0;
    if (state.opening && since > 1.5) {
      state.opening = false;
      if (!state.phase) {
        state.phase = 1;
        ask();
      }
    }
    if (name(stop) === 'end' && state.phase === 1 && since > 3.4 && !state.drained) {
      state.phase = 2;
      state.drained = true;
      ask();
    }
  }
  led.step(dt, {
    rush: since < 6 ? 1.7 : 1,
    seen: [v[1] - 0.06, v[1] + v[3] + 0.06],
  });
  state.shake *= Math.exp(-dt * 5);
  const k = Math.min(1, dt * 3),
    look = m.on > 0;
  tilt[0] += ((look ? (m.x - 0.5) * 0.1 : Math.sin(state.t * 0.2) * 0.03) - tilt[0]) * k;
  tilt[1] += ((look ? (m.y - 0.5) * 0.07 : 0) - tilt[1]) * k;
  m.on = Math.max(0, m.on - dt);
  // the light comes from the sun on the wall, while you can see it
  const sun = led.things.find((o) => o?.name === 'sun'),
    sky = led.things.find((o) => o?.name === 'sky'),
    near0 = sun ? clamp(1.25 - v[1] / 0.7) : 0,
    glow = (o, full, base) => {
      const n = sum(o.a),
        f = clamp(n / full),
        c = n > 1 ? mixed(o.a[0] / n, o.a[1] / n, o.a[2] / n) : [0, 0, 0],
        b = mixed(...base);
      return c.map((x, i) => mix(0.1, clamp((x + 0.06) / (b[i] + 0.06), 0, 1.3), Math.sqrt(f)));
    };
  if (sun) {
    const a = glow(sun, 200, [0, 1, 0]),
      b = glow(sky, 210, [0, 0, 1]);
    for (let i = 0; i < 3; i++) {
      if (Math.abs(mix(1, a[i], near0) - lamp[i]) > 0.01) state.fidget = state.t;
      lamp[i] += (mix(1, a[i], near0) - lamp[i]) * Math.min(1, dt * 2.2);
      day[i] +=
        (mix(1, (0.3 + 0.7 * b[i]) * mix(0.52, 1, clamp(sum(sun.a) / 160)), near0) - day[i]) *
        Math.min(1, dt * 2.2);
    }
  }
  for (const o of led.things)
    if (o?.seen) {
      const want = o.comb ? (comb[o.place] ? 1 : 0) : 1;
      o.stir ??= want;
      if (
        Math.abs(o.sv || 0) > 0.02 ||
        Math.abs(Math.max(want, o.spun || 0) - o.stir) > 0.02 ||
        o.drip > 0.02
      )
        state.fidget = state.t;
      o.stir += (Math.max(want, o.spun || 0) - o.stir) * Math.min(1, dt * 1.3);
      o.spun = Math.max(0, (o.spun || 0) - dt * 0.22);
      o.sv = (o.sv || 0) + (-(o.slope || 0) * 90 - (o.sv || 0) * 2.6) * dt;
      o.slope = clamp((o.slope || 0) + o.sv * dt, -0.5, 0.5);
      o.drip =
        (o.drip || 0) +
        ((o.deep
          ? 0
          : clamp(
              (Math.abs(o.n[0] - o.aim[0]) + Math.abs(o.n[1] - o.aim[1]) + Math.abs(o.n[2] - o.aim[2])) / 40,
            )) -
          (o.drip || 0)) *
          Math.min(1, dt * 4);
    }
}
