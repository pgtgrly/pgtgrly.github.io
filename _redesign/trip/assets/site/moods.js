/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the room is at each stop: how strange, and which parts of it give way.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { mix, smooth } from './kit/shape.js';
import { U } from './skin.js';
import { slow, still, V, KEEP } from './page.js';
import { LAST, tr } from './stage.js';

/* how the room is at each stop. s: how strange. The rest is which parts of it give way */
const Z0 = {
  s: 0.05,
  ink: 0,
  breath: 0.01,
  swim: 0,
  twist: 0,
  long: 0,
  curl: 0,
  round: 0,
  climb: 0,
  grow: 0,
  pour: 0,
  lace: 0,
  trail: 0,
  puff: 0.15,
  sea: 0,
  end: 0,
  warm: 1,
  big: 0,
  up: 0,
  studio: 0,
};
export const STATE = [
  Z0,
  {
    ...Z0,
    s: 0.5,
    ink: 0.35,
    breath: 0.055,
    swim: 0.018,
    climb: 0.78,
    grow: 0.42,
    pour: 0.45,
    trail: 0.55,
    puff: 1,
  },
  {
    ...Z0,
    s: 0.56,
    ink: 0.5,
    breath: 0.05,
    swim: 0.02,
    climb: 0.85,
    grow: 0.6,
    pour: 0.8,
    trail: 0.6,
    puff: 1,
    sea: 0.0,
  },
  {
    ...Z0,
    s: 0.5,
    studio: 1,
    ink: 0.45,
    breath: 0.045,
    swim: 0.015,
    climb: 0.8,
    grow: 0.7,
    pour: 0.9,
    trail: 0.5,
    puff: 0.8,
  },
  {
    ...Z0,
    s: 1,
    ink: 1,
    breath: 0.09,
    swim: 0.04,
    twist: 0.035,
    long: 0.42,
    curl: 0.3,
    climb: 1,
    grow: 1,
    pour: 1,
    lace: 0.8,
    trail: 0.9,
    puff: 1.2,
    big: 1,
  },
  { ...Z0, s: 0.07, breath: 0.012, grow: 0.34, puff: 0.3, sea: 1, end: 1, up: 1 },
];
// six inks for each stop, picked so that they shout in colour and stay close in brightness
const INKS = [
  ['#8c9468', '#a89a4e', '#7f9a86', '#b98a4a', '#94a06a', '#a98f6a'],
  ['#d9722a', '#8f9b3c', '#2f9a8a', '#e08f2c', '#5f9e6a', '#d86a4c'],
  ['#e0647e', '#c98f2e', '#3f9c98', '#e8803a', '#7f9f4a', '#d9609a'],
  ['#4f9fc4', '#e08a34', '#6aa06a', '#e2704e', '#3f9fa8', '#d99a3c'],
  ['#ea5a7c', '#ee8a28', '#2aa39c', '#d86ab0', '#93a636', '#f0704a'],
  ['#93a06c', '#c08a52', '#7c9c94', '#c0846a', '#a0a05e', '#8a98a0'],
].map((L) =>
  L.map((h) => {
    const c = new T.Color(h);
    return V(c.r, c.g, c.b);
  }),
);
export const NOW = { ...Z0 };
state.calm =
  slow ||
  (() => {
    try {
      return localStorage.getItem(KEEP) === '1';
    } catch {
      return false;
    }
  })();
state.calmK = state.calm ? 1 : 0;
state.live = !still && !slow;
export function mood() {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1),
    f = state.u - i;
  for (const k in Z0) NOW[k] = mix(STATE[i][k], STATE[j][k], smooth(0.12, 0.92, f));
  if (i === 4) {
    const d = Math.sin(Math.PI * smooth(0.04, 0.96, f));
    const m = smooth(0.42, 0.98, f);
    for (const k in Z0) NOW[k] = mix(STATE[4][k], STATE[5][k], m);
    NOW.round = d;
    NOW.twist += 0.16 * d;
    NOW.long += 1.1 * d;
    NOW.curl *= 1 - smooth(0, 0.4, f);
    NOW.lace = Math.max(NOW.lace, 0.8 * d);
    NOW.up = smooth(0.6, 0.9, f);
    NOW.end = smooth(0.5, 0.8, f);
    NOW.sea = smooth(0.55, 0.85, f);
  }
  const g = 1 - state.calmK;
  state.stay = state.u < 0.5 ? state.stay : 0;
  NOW.s = (NOW.s + (1 - NOW.end) * smooth(4, 45, state.stay) * 0.16) * mix(1, 0.16, state.calmK);
  for (const k of [
    'ink',
    'twist',
    'long',
    'curl',
    'round',
    'lace',
    'trail',
    'swim',
    'climb',
    'pour',
    'big',
    'puff',
  ])
    NOW[k] *= g;
  NOW.breath = mix(NOW.breath, 0.012, state.calmK);
  NOW.grow *= mix(1, 0.55, state.calmK);
  U.uS.value = NOW.s;
  U.uInk.value = NOW.ink;
  U.uBreath.value = NOW.breath;
  U.uSwim.value = NOW.swim;
  U.uTwist.value = NOW.twist * (0.75 + 0.25 * Math.sin(state.time * 0.23));
  U.uLong.value = NOW.long;
  U.uCurl.value = NOW.curl;
  U.uRound.value = NOW.round;
  U.uClimb.value = NOW.climb;
  if (Math.abs(U.uGrow.value - NOW.grow) > 0.012 || (NOW.grow === 0 && U.uGrow.value > 0)) {
    U.uGrow.value = NOW.grow;
    state.dirty = true;
  }
  U.uPour.value = NOW.pour;
  U.uLace.value = NOW.lace;
  U.uPuff.value = NOW.puff;
  U.uSea.value = NOW.sea;
  U.uEnd.value = NOW.end;
  tr.u.uGain.value = still ? 0 : NOW.trail;
  const a = INKS[i],
    b = INKS[j],
    e = smooth(0.2, 0.8, f);
  for (let k = 0; k < 6; k++) U.uPal.value[k].copy(a[k]).lerp(b[k], e);
}
