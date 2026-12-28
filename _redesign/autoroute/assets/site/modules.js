/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s corner: mending a cut track, too much current, and the little screens with the apps.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { before, after } from './speller.js';
import { said, mend, tidy, plug } from './main.js';
import { r, B, S, rest, live } from './stage.js';
import { jump } from './scene.js';

export function snip(h) {
  const n = h.n;
  if (n.cut >= 0) {
    n.blob = [h.x, h.z, n.w * 1.9 + 0.35];
    n.cut = -1;
    n.front = Math.max(0, h.s);
    state.sound?.solder();
    S.spark(h.x, 0.6, h.z, 5, 26, [2.4, 2.2, 2]);
  } else {
    n.cut = clamp(h.s, 2.2, Math.max(2.2, n.len - 2.2));
    n.blob = null;
    S.spark(h.x, 0.4, h.z, 16, 70);
    state.sound?.snip();
  }
  live();
  state.dirty = true;
}
const mendAll = () => {
  for (const n of B.nets)
    if (n.cut >= 0) {
      n.front = n.cut;
      n.cut = -1;
    }
  live();
  state.sound?.solder();
};
mend.addEventListener('click', mendAll);
tidy.addEventListener('click', () => {
  const M = B.parts.filter((p) => p.home);
  for (const p of M) B.lift(p);
  for (const p of M) {
    [p.x, p.z] = p.home;
    p.home = null;
    p.vy = 34;
  }
  for (const p of M) B.land(p);
  state.wires = state.prints = true;
  tidy.hidden = true;
  state.sound?.click();
});

/* ---------- the studio's bomb is a capacitor ---------- */
export const say = (t) => {
    if (said) said.textContent = t;
  },
  ODD = [
    ['lost', 'The wires have lost their way.'],
    ['hue', 'Every lamp changed colour.'],
    ['float', 'Gravity took a break.'],
    ['back', 'The current runs backwards.'],
    ['spell', 'The letters needed a moment.'],
    ['dance', 'The parts are dancing.'],
  ].sort(() => r() - 0.5);
export function overload() {
  if (state.over != null) return;
  if (state.still) {
    state.whole = !state.whole;
    if (!S.radio)
      S.tiles.forEach((t, i) => {
        if (t.late) {
          t.in = state.whole;
          rest(t);
        }
      });
    say(`Bang. ${reads()}`);
    label();
    state.dirty = true;
    return;
  }
  state.over = 0;
  say('Charging.');
  state.sound?.charge(1.9);
}
export const reads = () =>
  S.radio
    ? state.whole
      ? 'The signal reversed.'
      : 'The signal is back in phase.'
    : !after
      ? ''
      : state.whole
        ? `It says ${after} now.`
        : `Back to ${before}.`;
export const label = () => {
  if (plug) {
    plug.textContent = state.whole ? 'Unplug them' : 'Plug in the rest';
    plug.setAttribute('aria-pressed', state.whole);
  }
};
export function modules(q) {
  state.whole = q;
  label();
  if (S.radio) return;
  S.tiles.forEach((t, i) => {
    if (t.late && t.in !== q) {
      t.in = q;
      t.t = 0;
      t.wait = (i - before.length) * 0.28;
      t.from = [t.x, t.z, t.y, t.r];
    }
  });
  jump(60);
}
