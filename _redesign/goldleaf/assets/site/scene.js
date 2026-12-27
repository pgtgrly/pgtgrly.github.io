/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A painted page of a very old book: what the visitor does to it, and the clock.
import { state } from './state.js';
import { $, root, Q, pin, calm, stops, LAST, restoreReading } from './goldleaf.js';
import { gl, S, stage, snd } from './desk.js';
import { book, bombB } from './sheet.js';
import { light } from './bomb.js';
import { draw } from './draw.js';
import { size, noHover, far, step } from './step.js';

// ---- your side of it
const go = (j, quick) =>
  scrollTo({ top: Math.round((j / LAST) * far()), behavior: calm || quick ? 'instant' : 'smooth' });
addEventListener(
  'pointermove',
  (e) => {
    S.want = [(e.clientX / innerWidth - 0.5) * 0.9, (0.5 - e.clientY / innerHeight) * 0.7];
    S.flameTo = [e.clientX, Math.min(e.clientY, state.L.box[1] + state.L.fh * 0.72)];
    S.flameAt = S.T;
    S.flame = S.flame || [state.W * 0.62, state.H * 0.3];
    const h = hit(e.clientX, e.clientY);
    root.classList.toggle('press', !!h && !e.target.closest?.('a, button'));
  },
  { passive: true },
);
const hit = (x, y) => {
  for (let i = stage.hits.length - 1; i >= 0; i--) {
    const h = stage.hits[i];
    if (Math.abs(x - h.x) < Math.max(h.w * 0.42, 14) && Math.abs(y - h.y) < Math.max(h.h * 0.5, 14)) return h;
  }
  return null;
};
addEventListener('click', (e) => {
  if (e.target.closest('a, button')) return;
  const h = hit(e.clientX, e.clientY);
  if (h) {
    stage.poke[h.id] = S.T;
    snd.play(h.kind);
    if (h.id === 'walker') S.hoist += 0.12;
    if (h.id === 'botch') light();
    if (calm) return;
  }
});
if (LAST > 0) {
  const near = () => Math.round(S.U);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const el = document.getElementById(a.getAttribute('href').slice(1)),
      j = stops.indexOf(el);
    if (j < 0) return;
    e.preventDefault();
    go(j);
    el.focus({ preventScroll: true });
  });
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest?.('.stop'),
      j = stops.indexOf(s);
    if (j >= 0 && Math.abs(S.U - j) > 0.3 && !(e.target === s && near() === j)) go(j);
  });
  for (const [i, e] of book.entries()) {
    e.addEventListener('pointerenter', () => (S.read = i));
    e.addEventListener('focusin', () => (S.read = i));
    e.addEventListener('pointerleave', () => (S.read = -1));
    e.addEventListener('focusout', () => (S.read = -1));
  }
  bombB?.addEventListener('click', light);
  const b = $('[data-sound]');
  b?.addEventListener('click', () => {
    const on = snd.toggle();
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Sound off' : 'Sound on';
  });
  const at = stops.findIndex((s) => '#' + s.id === location.hash);
  if (at > 0 && pin === null) {
    history.scrollRestoration = 'manual';
    setTimeout(() => go(at, true), 0);
  }
}
// keys reach what is hidden, so nothing is ever only for a mouse
if (!size())
  await new Promise((r) => {
    const t = setInterval(() => {
      if (size()) {
        clearInterval(t);
        r();
      }
    }, 200);
  });
S.ready = 1;
restoreReading((i) => go(i, true));
if (LAST > 0 && pin === null) {
  step(0);
  S.u = S.U;
  S.show.fill(0);
  S.show[Math.round(S.u)] = 1;
}
step(0);
draw();
root.classList.add('lit');
let last = performance.now(),
  slow = 0;
const loop = (now) => {
  const gap = Math.max(0, now - last),
    dt = Math.min(0.05, gap / 1000);
  last = now;
  if (!document.hidden && pin === null && !calm && size()) {
    step(dt);
    if (S.flameTo && noHover && S.T - S.flameAt > 2.2)
      S.flameTo = [
        state.W * (0.5 + 0.3 * Math.sin(S.T * 0.23)),
        state.H * (0.24 + 0.08 * Math.sin(S.T * 0.31)),
      ];
    if (S.flameTo)
      for (const j of [0, 1]) S.flame[j] += (S.flameTo[j] - S.flame[j]) * (1 - Math.exp(-dt * 7));
    draw();
    slow = gap > 26 && gap < 400 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 45 && S.q > 0.5) {
      S.q = Math.max(0.5, S.q * 0.84);
      slow = 0;
    }
  }
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
const once = () => {
  if (calm || pin !== null) {
    size();
    step(0);
    draw();
  }
};
addEventListener('resize', once);
addEventListener(
  'scroll',
  () => {
    if (calm && pin === null && LAST > 0) once();
  },
  { passive: true },
);
addEventListener(
  'pointermove',
  () => {
    if (calm && S.read !== S.readWas) {
      S.readWas = S.read;
      once();
    }
  },
  { passive: true },
);
window.world = {
  S,
  stage,
  light,
  get L() {
    return state.L;
  },
  get n() {
    return state.figures;
  },
  run(n = 1) {
    size();
    for (let i = 0; i < n; i++) step(0.05);
    draw();
    gl.finish();
  },
  atlas: () => state.atlas,
};
window.photograph = (u, warm = 0) => {
  S.u = S.U = u;
  world.run(Math.max(1, warm));
  return state.figures;
};
if (pin !== null) world.run(+(Q.get('warm') || 1));
document.title += ' ready';
