/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The books on the wing, from one picture to the next, and into any word you ask for.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { WIDE, TX } from './light.js';
import { wings } from './noises.js';
import { still } from './main.js';
import { between } from './flock.js';
import { P, stack, flock, ans } from './room.js';
import { shuffle } from './boards.js';

// which way the books go between two stops: where they all pass, how wide the stream is, which way it runs, and from which side a picture comes apart
const HOW = [
    { g: [-0.5, 5.4, 6.6], s: [2.6, 1.5, 2], v: [5, 2, 12], a: -1, b: 1 },
    { g: [8.6, 5.4, 8.6], s: [1.6, 2, 3], v: [15, -1, -4], a: 1, b: -1, ya: 0.3 },
    { g: [TX, 3, WIDE + 0.2], s: [1.1, 1, 0.3], v: [1, 2, 13], a: 1, b: 0, yb: 1 },
    { g: [TX, 3.1, WIDE + 0.2], s: [1.1, 1, 0.3], v: [-3, 1, -13], a: 0, ya: 1, b: 1 },
  ],
  askHow = (i) =>
    i === 3
      ? { g: [TX, 3.1, WIDE + 0.2], s: [1.1, 1, 0.3], v: [-13, 1, -12], a: 0, ya: 1, b: -1 }
      : i === 0
        ? { g: [-4, 5.6, 7], s: [4, 2, 2], v: [-3, 1, 13], a: 1, b: 1 }
        : { g: [1 + i, 5.6, 7.5], s: [2, 2, 2.6], v: [-16, 1, 1], a: 1, b: -1 },
  SELF = { g: [-7.2, 5.4, 9], s: [3.6, 2, 1.6], v: [9, 1, 0], a: 1, b: 1 };

/* ---------- the crossing ---------- */
const go = (f) => clamp((f - 0.07) / 0.83);
export let landed = 0;
export function fly(dt) {
  if (!state.ready) {
    if (flock.on == null) flock.leg(P.pics[0], null, null);
    flock.u.uP.value = 0;
    flock.show(true);
    return;
  }
  const next = [0, 1, 2, 3].find((i) => !flock.kept.has(between(P.pics[i], P.pics[i + 1])));
  if (next != null && stack.tokens) flock.make(P.pics[next], P.pics[next + 1], HOW[next]);
  if (ans.leg) {
    ans.p = still ? 1 : Math.min(1, ans.p + dt / 2.7);
    flock.u.uP.value = ans.p * ans.p * (3 - 2 * ans.p);
    if (ans.p >= 1) {
      const L = ans.leg;
      ans.leg = null;
      if (L.b === P.pics[ans.base]) {
        ans.pic = null;
        ans.busy = false;
      } else ans.pic = L.b;
    }
  }
  if (!ans.leg && ans.want != null && ans.want !== ans.shown) send(ans.want);
  if (!shuffle(dt) && !ans.busy) {
    const v = Math.min(state.u, 3.99999),
      i = Math.floor(v);
    flock.leg(P.pics[i], P.pics[i + 1], HOW[i]);
    flock.u.uP.value = go(v - i > 0.9999 ? 1 : v - i);
  }
  const m = flock.u.uP.value;
  landed = m === 0 || m === 1 ? 1 : 0;
  flock.show(landed && state.bangAt < 0 && state.warm < 1);
  state.warm = Math.max(0, state.warm - 1);
  const sp = Math.abs(m - (fly.m ?? m)) / Math.max(dt, 0.001);
  fly.m = m;
  wings(clamp(sp * 3));
}
export const home = () => Math.min(4, Math.round(state.u));
function send(text) {
  ans.shown = text;
  const from = ans.pic || P.pics[ans.base];
  if (!text) {
    if (!ans.pic) {
      ans.busy = false;
      return;
    }
    ans.leg = flock.leg(ans.pic, P.pics[ans.base], { ...back(askHow(ans.base)) }, false);
  } else {
    const to = P.ask[(send.n = 1 - (send.n || 0))];
    to.spell(text);
    stack.slots(to);
    const t = state.lib && stack.ids.get(state.lib.terms(text)[0]);
    to.word = t;
    ans.leg = flock.leg(from, to, ans.pic ? SELF : askHow(ans.base), false);
    if (t != null) {
      const a = ans.leg.g.attributes.sB,
        k = ans.leg.g.attributes.aT;
      for (let i = 0; i < ans.leg.n; i++) if (k.array[i * 4 + 2] % 2 === 0) a.array[i * 4 + 3] = t;
    }
  }
  ans.p = 0;
  state.dirty = true;
}
const back = (h) => ({ ...h, v: h.v.map((v) => -v), a: h.b, b: h.a, ya: h.yb, yb: h.ya });
