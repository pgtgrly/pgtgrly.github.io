/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A painted page of a very old book: what the visitor does to it, and the clock.
import { bookmark } from './reader.js';
import { state } from './state.js';
import { $, root, Q, pin, calm, stops, LAST } from './goldleaf.js';
import { gl, S, stage, snd } from './desk.js';
import { book, bombB, hand } from './sheet.js';
import { apps } from './apps.js';
import { letters } from './heraldry.js';
import { light } from './bomb.js';
import { draw } from './draw.js';
import { prepared } from './linking.js';
import { size, far, step } from './step.js';

// Let the page keep its place in the book while the inks are being made.
await prepared(gl);
const restoreReading = bookmark();
root.classList.add('deep');

// ---- your side of it
const go = (j, quick) =>
  scrollTo({ top: Math.round((j / LAST) * far()), behavior: calm || quick ? 'instant' : 'smooth' });
const hit = (x, y) => {
  for (let i = stage.hits.length - 1; i >= 0; i--) {
    const h = stage.hits[i];
    if (Math.abs(x - h.x) < Math.max(h.w * 0.42, 14) && Math.abs(y - h.y) < Math.max(h.h * 0.5, 14)) return h;
  }
  return null;
};
addEventListener('click', (e) => {
  if (e.target.closest('a, button')) return;
  if (hand(e.clientX, e.clientY)) return;
  if (!calm) {
    S.want = [(e.clientX / innerWidth - 0.5) * 0.9, (0.5 - e.clientY / innerHeight) * 0.7];
    S.flameTo = [e.clientX, Math.min(e.clientY, state.L.box[1] + state.L.fh * 0.72)];
    S.flameAt = S.T;
    S.flame ??= [state.W * 0.62, state.H * 0.3];
  }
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
    e.addEventListener('focusin', () => {
      S.read = i;
      if (calm) once();
    });
    e.addEventListener('focusout', () => {
      S.read = -1;
      if (calm) once();
    });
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
  slow = 0,
  ticket = 0;
const loop = (now) => {
  ticket = 0;
  const gap = Math.max(0, now - last),
    dt = Math.min(0.05, gap / 1000);
  last = now;
  if (!document.hidden && pin === null && !calm && size()) {
    step(dt, gap / 1000);
    if (S.flameTo && S.T - S.flameAt > 2.2)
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
  wake();
};
function wake() {
  if (!ticket && pin === null && !document.hidden && !calm) ticket = requestAnimationFrame(loop);
}
wake();
const once = () => {
  if (calm || pin !== null) {
    size();
    step(0);
    draw();
  }
};
const say = () => {
  if (!bombB) return;
  bombB.hidden = !apps.app;
  bombB.setAttribute('aria-label', letters() ? 'Light the fuse' : 'Turn the seal');
};
say();
apps.on(() => {
  S.fuse = S.boom = null;
  S.bits.length = 0;
  S.stay[2] = 0;
  S.joy = S.scare = S.jolt = S.shine = 0;
  S.shone = S.T;
  S.once = 0;
  S.gilt.fill(0);
  say();
});
apps.onFrame(once);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(ticket);
    ticket = 0;
  } else {
    last = performance.now();
    wake();
    once();
  }
});
addEventListener('resize', once);
addEventListener(
  'scroll',
  () => {
    if (calm && pin === null && LAST > 0) once();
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
  S.u = S.U = Math.min(u, LAST);
  if (LAST > 0) go(S.u, true);
  world.run(Math.max(1, warm));
  return state.figures;
};
if (pin !== null) world.run(+(Q.get('warm') || 1));
document.title += ' ready';
