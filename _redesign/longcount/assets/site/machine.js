/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The count itself: the wheels, and how they are turned a day or a year at a time.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { read, dayOf } from './count.js';
import { view } from './air.js';
import { $, LAST } from './stage.js';
import { C } from './built.js';
import { MON, tell } from './view.js';

/* the machine. n is the day it shows; the rings step from day to day when it goes slowly and run when it goes fast */
export const now = new Date(),
  born = $('[data-born]'),
  said = $('[data-said]'),
  TODAY = dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate()),
  ROUND = 18980,
  OFF = [0, 20, 365, 2600, 0, ROUND],
  T2 = Math.PI * 2;
state.n = TODAY;
state.want = TODAY;
export function machine(dt) {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1),
    f = smooth(0.15, 0.95, state.u - i);
  state.want = state.held != null ? state.held : TODAY + mix(OFF[i], OFF[j], f);
  if (state.held != null) state.want = state.held;
  else state.want += state.flow;
  if (state.wild) state.want = state.n;
  const was = state.n,
    gap = state.want - state.n;
  state.n = state.wild
    ? state.n + state.wild * dt
    : !state.live || Math.abs(gap) < 0.004
      ? state.want
      : state.n + gap * (1 - Math.exp(-dt * state.rate));
  state.speed = dt > 0 ? (state.n - was) / dt : 0;
  const slowly = 1 - smooth(4, 22, Math.abs(state.speed)),
    k = Math.floor(state.n + 1e-6),
    s = mix(state.n, k + smooth(0.12, 0.88, state.n - k), slowly),
    dn = Math.abs(state.n - was);
  const a = [
    (-(((s + 3) % 13) + 0.5) / 13) * T2,
    (-(((s + 19) % 20) + 0.5) / 20) * T2,
    (-((s + 348) % 260) / 260) * T2,
  ];
  C.days.forEach((ring, q) => {
    for (const m of ring) {
      m.rotation.z = a[q];
      m.updateMatrixWorld();
    }
  });
  C.ang.value.set(...a);
  C.year.rotation.z = (((s + 348) % 365) / 365) * T2;
  C.year.updateMatrixWorld();
  const spin = (per, cap) => {
    const v = (dn / per) * T2 * 0.5;
    return v < cap * 0.25 ? 0 : Math.min(v, cap);
  };
  C.days.forEach((ring, q) => {
    ring[0].lit.uniforms.uSpin.value = spin([13, 20, 260][q], [0.3, 0.2, 0.1][q]);
  });
  C.year.lit.uniforms.uSpin.value = spin(365, 0.16);
  view.uTurn.value = mix(view.uTurn.value, clamp(Math.abs(state.speed) / 12), 1 - Math.exp(-dt * 3));
  if (state.shownDay == null || Math.abs(s - state.shownDay) > 0.002) {
    if (
      state.shownDay == null ||
      Math.abs(s - state.shownDay) > 0.05 ||
      Math.floor(s) !== Math.floor(state.shownDay)
    )
      state.dirty = true;
    state.shownDay = s;
    const day = Math.floor(s + 1e-6),
      fr = s - day,
      d = read(day),
      e = read(day + 1),
      roll = (a, b) => (a === b ? a : a + fr);
    C.uDay.value.set(
      roll(d.number - 1, e.number - 1),
      roll(d.sign, e.sign),
      roll(d.day, e.day),
      roll(d.month, e.month),
    );
    C.uCount.value = d.long.map((v, q) => roll(v, e.long[q]));
    C.again();
    tell(day);
  }
}
export const longDate = (g) => `${g.d} ${MON[g.m - 1]} ${g.y}`;
