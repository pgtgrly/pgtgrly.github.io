/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time, and what the studio’s two do.
import { state } from './state.js';
import { m3 } from './stage.js';
import { point } from './turn.js';
import {
  PI,
  sin,
  cos,
  min,
  max,
  hypot,
  floor,
  exp,
  atan2,
  abs,
  round,
  pin,
  clamp,
  mix,
  step,
  LAST,
} from './insideout.js';
import { band, live, sound, where, spin, dspin, dent, dentTo, hand, at_, lean, drive } from './ball.js';
import { setBlown, clothOf, C, path, sparks, burst } from './blast.js';
import { say } from './hands.js';
import { pinned } from './scene.js';

export const curve = (f) => {
  const phi = f * 2 * PI;
  return [phi, 1.22 * sin(2 * phi + 0.5) * sin(phi * 0.5)];
};
export const stir = (p, tip, size, sh) => {
    let v = [
      p[0] * sh[0] * (1 + sh[2] * p[2] * p[2]),
      p[1] * sh[0] * (1 + sh[2] * p[2] * p[2]),
      p[2] * sh[1],
    ];
    return m3.on(spinM(), m3.on(tip, v)).map((x) => x * size);
  },
  spinM = () => m3.mul(m3.x(spin[0]), m3.y(spin[1]));
export function step_(dt) {
  // everything that moves
  state.time += dt;
  const k = (v) => 1 - exp(-dt * v);
  for (let i = 0; i < 2; i++) lean[i] += (at_[i] - lean[i]) * k(3.5);
  if (live) state.u = where();
  else state.u = round(where());
  if (pin != null && pinned != null) state.u = pinned;
  if (state.intro < 1) {
    state.intro = min(1, state.intro + dt / 2.3);
    if (scrollY > 40) state.intro = 1;
  }
  if (hand.on) {
    if (!state.down) hand.t += hand.v * dt * (hand.ease ? hand.ease(hand.t) : 1);
    if ((hand.v > 0 && hand.t >= hand.to) || (hand.v < 0 && hand.t <= hand.to)) {
      hand.t = hand.to;
      hand.on = false;
      hand.done?.();
      hand.done = null;
    }
    if (abs(state.u - hand.from) > 0.12 && !state.insideTo) {
      hand.on = false;
      hand.done?.();
      hand.done = null;
    }
  }
  if (state.bang) {
    state.bang.t += dt;
    if (state.bang.t < 1.25) {
      burst(2, fuseTip(), 0.5, [1, 0.55, 0.15]);
    } else if (!state.bang.gone) {
      state.bang.gone = true;
      sound.bang();
      burst(170, [0, 0, 0.6], 3.4, [1, 0.5, 0.12]);
      state.dwob += 5;
      drive(2, 'boom', 0.06, 1, 3.4, () => {
        setBlown(true);
        state.bang = null;
        hand.after = true;
      });
      hand.ease = (t) => 1.9 - 1.5 * step(0.1, 0.8, t);
    }
  }
  for (const s of sparks) {
    s.a -= dt * s.d;
    s.v[1] -= dt * 1.6;
    s.p = s.p.map((x, i) => x + s.v[i] * dt);
  }
  for (let i = sparks.length; i--;) if (sparks[i].a <= 0) sparks.splice(i, 1);
  const sewing = state.sew > 0 && state.sew < 1 && state.sewTo && state.turnNow === 0 && state.held;
  if (sewing) {
    const p = m3.on(state.held, point(0, ...curve(state.sew)).p),
      g = atan2(p[0], p[2]);
    state.lon += atan2(sin(g - state.lon), cos(g - state.lon));
    state.idle = 9;
  }
  state.idle += dt;
  tease(dt);
  if (!state.down) {
    for (let i = 0; i < 2; i++) {
      const home = i && sewing ? -state.lon : i && resting() ? round(spin[1] / (2 * PI)) * 2 * PI : 0,
        back = resting() ? (state.idle > 0.9 ? 9 : 0) : i ? 0 : 3;
      dspin[i] += (home - spin[i]) * back * dt;
      dspin[i] *= exp(-dt * (back ? 4.2 : 1.1));
      spin[i] += dspin[i] * dt;
      if (abs(spin[i] - home) < 0.0004 && abs(dspin[i]) < 0.002 && resting() && !sewing) {
        spin[i] = 0;
        dspin[i] = 0;
      }
    }
  }
  for (let i = 0; i < 3; i++) dent[i] += (dentTo[i] - dent[i]) * k(i < 2 ? 14 : 9);
  const v = abs(state.turnNow - state.lastTurn) / max(dt, 0.001);
  state.lastTurn = state.turnNow;
  const speed = v + hypot(...dspin) * 0.25;
  state.dwob += -state.wob * 60 * dt;
  state.dwob *= exp(-dt * 3.2);
  state.wob += state.dwob * dt;
  state.wob = clamp(state.wob, -1, 1);
  state.away += (min(1, v * 1.5) - state.away) * k(5);
  sound.step(min(1, speed * 1.3), face().kind);
  if (!live) state.wob = state.dwob = state.away = 0;
  state.inside += (state.insideTo - state.inside) * k(1.6);
  if (abs(state.inside - state.insideTo) < 0.002) state.inside = state.insideTo;
  if (state.sew !== state.sewTo) {
    const was = floor(state.sew * 60);
    state.sew =
      state.sewTo > state.sew
        ? min(state.sewTo, state.sew + dt / 4.2)
        : max(state.sewTo, state.sew - dt * 1.4);
    if (floor(state.sew * 60) !== was) sound.stitch();
    if (state.sew === 1)
      say('One thread, sewn all the way round. Scroll, and look for the place where it breaks.');
  }
}
const tease = (dt) => {
  state.still_ =
    live &&
    pin == null &&
    !band &&
    state.u < 0.02 &&
    state.intro >= 1 &&
    !hand.on &&
    !state.insideTo &&
    !state.down &&
    !state.sew &&
    state.idle > 0.9
      ? state.still_ + dt
      : 0;
  const c = (state.still_ - 2.6) % 14;
  state.peek =
    state.still_ > 2.6 && c < 5
      ? 0.24 * sin((PI * c) / 5) ** 2
      : state.peek > 0.002
        ? state.peek * exp(-dt * 5)
        : 0;
};
export const resting = () => !hand.on && state.turnNow === 0 && !state.insideTo,
  face = () => C(clothOf(min(LAST, round(state.u)))),
  fuseTip = () => path(max(0.02, 1 - (state.bang ? min(1, state.bang.t / 1.25) : 0)));
export function act() {
  if (band) return { a: 0, b: 1, t: state.u };
  if (hand.on || state.insideTo) return { a: hand.a, b: hand.b, t: hand.t };
  if (state.intro < 1) return { a: 'lining', b: 0, t: mix(0.5, 1, 1 - (1 - state.intro) ** 2.2) };
  const i = min(LAST, floor(state.u + 1e-4)),
    f = state.u - i;
  if (i === LAST) return { a: LAST, b: LAST, t: 0 };
  let t = step(0.1, 0.93, f);
  t = mix(clamp((f - 0.1) / 0.83), t, 0.55);
  if (i === 0) t = max(t, state.peek);
  return { a: clothOf(i), b: clothOf(i + 1), t: t < 4e-4 ? 0 : t > 0.9996 ? 1 : t };
}
