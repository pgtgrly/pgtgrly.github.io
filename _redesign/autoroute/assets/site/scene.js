/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The board at work: how the page keeps up with it, what warms up under a pointer, and the clock.
import { early } from './linking.js';
import { effectsButton } from './sound/button.js';
import { state } from './state.js';
import { PORTS } from './board.js';
import { U } from './shade.js';
import { smooth } from './kit/shape.js';
import { D, $, $$, root, Qy, pin, calm, held, stops, title, plug, K } from './main.js';
import { W, B, S, E, ptr, sway, lv, spots, B0, rest, size, span, wantU, onCanvas } from './stage.js';
import { snip, say, overload, reads, label, modules } from './modules.js';
import { bang } from './bang.js';
import { go, listen } from './hands.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';
import { tune } from './signal.js';
import { after } from './speller.js';
import { warm } from './kit/warm.js';
import { step } from './step.js';

plug?.addEventListener('click', () => {
  if (state.still) {
    state.whole = !state.whole;
    S.tiles.forEach((t, i) => {
      if (t.late) {
        t.in = state.whole;
        rest(t);
      }
    });
    label();
    state.dirty = true;
  } else modules(!state.whole);
  say(reads());
});
$('.over')?.addEventListener('click', overload);
export const jump = (v) => S.crew.forEach((o, i) => (o.v = v * (1 - i * 0.15)));
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const i = stops.findIndex((q) => '#' + q.id === a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    go(i);
    if (!a.closest('.line')) {
      const c = $('.copy', stops[i]);
      c.tabIndex = -1;
      c.focus({ preventScroll: true });
    }
  }),
);
D.addEventListener('focusin', (e) => {
  if (!ready) return;
  const i = stops.findIndex((c) => c.contains(e.target));
  if (i >= 0 && Math.abs(wantU() - i) > 0.1 && pin == null)
    scrollTo({ top: i * span(), behavior: 'instant' });
});
const hotOn = (e) => {
  const li = e.target.closest?.('li');
  if (!li) {
    state.hot = null;
    return;
  }
  state.hot = li;
  if (li.dataset.port != null) {
    const n = $$('[data-port]').indexOf(li),
      p = B0(n);
    for (const q of B.parts) if (q.hue && Math.hypot(q.x - p[0], q.z - p[1]) < 34) q.kick = 2.6;
    const c = B.parts.find((q) => PORTS.includes(q.kind) && Math.hypot(q.x - p[0], q.z - p[1]) < 3);
    if (c) {
      S.spark(c.x, 5, c.z + 6, 5, 34, [2, 3, 5]);
      for (const w of c.nets) w.front = 0;
    }
    state.sound?.click();
  }
  state.dirty = true;
};
for (const s of stops) {
  s.addEventListener('click', hotOn);
  s.addEventListener('focusout', () => {
    state.hot = null;
    state.dirty = true;
  });
}
export const heat = () => {
  for (const [k, m] of [
    ['talks', S.oled, B.big.screen],
    ['blog', S.die, B.big.memory],
  ]) {
    const v = m.material.uniforms.uHot.value,
      e = state.hot && state.hot.closest('[data-at]');
    if (!e || e.dataset.at !== k) {
      v.set(0, 0, 0, 0);
      continue;
    }
    const s = spots.get(e),
      sz = m.material.uniforms.uSize.value,
      x0 = s.x - (m.position.x - sz.x / 2),
      z0 = s.z - (m.position.z - sz.y / 2),
      a = state.hot.offsetLeft / K,
      b = state.hot.offsetTop / K,
      w = state.hot.offsetWidth / K,
      h = state.hot.offsetHeight / K;
    v.set(x0 + a + w / 2, z0 + b + h / 2, w / 2 + 1.2, h / 2 + 0.7);
  }
};
// Reuse the hum generator, but leave no live effects on the silent board.
effectsButton(
  $('.sound'),
  () => import('./sound.js'),
  ({ make }) => {
    const hum = make();
    return (on) => {
      state.sound = on ? hum : null;
      hum.on(on);
    };
  },
);
const draw = () => {
    S.render();
    state.dirty = false;
  },
  calmly = () => {
    U.uName.value.y = state.front = 1e4;
    for (const n of B.nets) n.front = 1e3;
  };
let next = 0,
  ready = false;
function wake() {
  if (!ready || !state.alive || D.hidden || pin != null || next) return;
  next = requestAnimationFrame(frame);
}
function frame(now) {
  next = 0;
  if (!state.alive || D.hidden || !W) return;
  const gap = Math.max(0, now - state.last);
  state.last = now;
  if (state.still) {
    const w = Math.round(wantU());
    if (pin == null && w !== state.u) state.dirty = true;
    if (state.dirty) {
      calmly();
      step(0.05);
      draw();
      state.dirty = false;
    }
    return;
  }
  wake();
  step(Math.min(0.05, gap / 1000), gap / 1000);
  draw();
  if (gap < 1500) {
    state.slow = state.slow * 0.92 + gap * 0.08;
    if (state.slow > 30 && state.dpr > 0.5 && state.time > 2.5) {
      state.dpr = Math.max(0.5, state.dpr * 0.84);
      state.slow = 18;
      size();
      step(0);
      draw();
    }
  }
}
D.addEventListener('visibilitychange', () => {
  state.alive = !D.hidden && !root.classList.contains('flat');
  if (next) cancelAnimationFrame(next);
  next = 0;
  state.last = performance.now();
  wake();
});
addEventListener('scroll', wake, { passive: true });
D.addEventListener('click', wake);
D.addEventListener('focusout', wake);
addEventListener('resize', () => {
  const at = state.u;
  if (ready && size()) {
    if (pin == null && at > 0) scrollTo({ top: at * span(), behavior: 'instant' });
    step(0);
    draw();
  }
});
calm.addEventListener('change', () => {
  state.still = held || calm.matches;
  state.dirty = true;
  wake();
});
window.world = {
  run(k = 1) {
    for (let i = 0; i < k; i++) step(0.05);
    draw();
  },
  get S() {
    return S;
  },
  get B() {
    return B;
  },
  get E() {
    return E;
  },
  get u() {
    return state.u;
  },
  set u(v) {
    state.u = v;
  },
  ptr,
  sway,
  overload,
  bang,
  modules,
  snip,
  step,
  draw,
  set odd(v) {
    state.odd = v;
    state.oddT = 0;
  },
};
window.photograph = (v, warm = 20) => {
  state.u = v;
  for (let i = 0; i < Math.min(warm, 60); i++) step(0.05);
  draw();
  return [S.tris, S.calls];
};
onCanvas(listen);
apps.onFrame(() => {
  if (!S) return;
  state.whole = false;
  state.over = null;
  if (state.odd === 'spell') state.odd = null;
  E.kick[2] = 0;
  say('');
  label();
  tune(S);
  if (!S.radio) {
    S.letters(after);
    for (const t of S.tiles) {
      t.in = !t.late;
      t.t = 1;
      rest(t);
    }
  }
  state.dirty = true;
  wake();
});
// Layout the copper once to make the board, then leave the loose
// pages readable until the browser finishes compiling the shaders.
root.classList.add('js');
size();
if (early(S.look.r.getContext())) {
  root.classList.remove('js');
  await Promise.all([S.sCu, S.sSk, S.scene].map((scene) => warm(S.look.r, scene, S.cam)));
  window.loading?.wait(S.look.fetch(S.scene, S.cam));
} else root.classList.remove('js');
const restore = bookmark();
root.classList.add('js');
size();
restore((i) => scrollTo({ top: i * span(), behavior: 'instant' }));
if (pin == null) state.u = state.still ? Math.round(wantU()) : wantU();
for (let i = 0; i < 40; i++) E.step(0.03);
for (let i = 0; i < 6; i++) lv[i] = smooth(1.2, 7.4, E.v[i]);
for (let i = 0; i < 3; i++) step(state.still ? 0.05 : 0.016);
draw();
root.classList.add('live');
ready = true;
if (pin != null) {
  const w = +(Qy.get('warm') || 0);
  for (let i = 0; i < Math.min(w, 80); i++) step(0.05);
  draw();
  setTimeout(() => {
    D.title = title + ' ready';
  }, 60);
} else {
  state.last = performance.now();
  wake();
}
