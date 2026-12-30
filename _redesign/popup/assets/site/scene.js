/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The book lies on the desk and opens.
import { bookmark, afterTurn, onRestart } from './reader.js';
import { whenIdle, whileVisible } from './visible.js';
import { sheets, fonts, wipe } from './leaves.js';
import { state } from './state.js';
import { look, lamps, wob, w, scene, cam, tight } from './lamp.js';
import { fit } from './view.js';
import { band, canvas, q, root, still, spare, live, signal } from './page.js';
import { clamp } from './kit/shape.js';
import { ease, tick } from './turning.js';
import { hands, run } from './hands.js';
import { reprint, snug } from './print.js';
import { unfold } from './more.js';
import { apps } from './apps.js';
import { sound } from './noise.js';
import { build, N, pops, step, where } from './place.js';

const spreads = [...document.querySelectorAll('.spread')];
const restore = band ? null : onRestart(() => state.current);
const move = (i) => {
  if (!band) scrollTo({ top: afterTurn(step(i), spreads[i]), behavior: 'instant' });
};
const flat = () => {
  if (signal.aborted) return;
  live.abort();
  state.ready = false;
  cancelAnimationFrame(state.queued);
  clearTimeout(state.warm);
  apps.words = null;
  sound.set(false, { save: false });
  root.classList.remove('js', 'lit', 'flat');
  for (const el of sheets) {
    el.style.removeProperty('transform');
    el.removeAttribute('data-painted');
  }
  unfold();
  const spread = spreads[state.current];
  (spread?.querySelector('.apps') ?? spread)?.scrollIntoView({ behavior: 'instant', block: 'center' });
};
canvas.addEventListener('webglcontextlost', flat, { once: true });

/* wrap the printed words so the page shows the print, while links, selection and readers keep the text */
for (const el of sheets) {
  const W0 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    L = [];
  while (W0.nextNode()) if (W0.currentNode.data.trim()) L.push(W0.currentNode);
  for (const n of L) {
    const s = document.createElement('span');
    s.className = 'pr';
    n.replaceWith(s);
    s.append(n);
  }
}
// another app: its words are printed at once, and the page changes from the old print to the new one, slat by slat
const change = () => {
  if (!state.ready) return;
  reprint();
  if (still || state.pin != null) {
    wipe.value = 1;
    later(still ? 2 : 9);
  }
};
// The print has its own transition. No page measurements or image copies
// on the input event, even when several applications are selected in a row.
apps.words = (old) => old.removeAttribute('data-going');
signal.addEventListener('abort', apps.onFrame(change), { once: true });
w.sound = (what, o) => sound.play(what, o);
state.last = 0;
state.slow = 0;
state.t0 = 0;
const adapt = (raw) => {
  if (raw > 1.5 || document.hidden || window.loading?.walking) return;
  raw = Math.min(raw, 0.5);
  state.slow = raw > 1 / 38 ? state.slow + raw : Math.max(0, state.slow - raw * 0.5);
  if (state.slow > 1.4 && look.scale > 0.5) {
    state.slow = -1;
    look.scale = Math.max(0.5, look.scale * 0.82);
    if (look.scale < 0.75) look.samples = Math.min(look.samples, 2);
    fit();
  } else if (state.slow > 3 && lamps.filter((l) => l.castShadow).length > 1) {
    state.slow = 0;
    const l = lamps.findLast((l) => l.castShadow);
    l.castShadow = false;
    l.visible = false;
    l.shadow.dispose();
    const on = lamps.filter((l) => l.visible);
    on.forEach((l) => (l.userData.k = 7.0 / on.length));
  }
};
const frame = (now) => {
  const raw = Math.max(0, now - state.last) / 1000;
  state.last = now;
  if (!(band && scrollY > state.H + 40)) {
    const dt = Math.min(0.05, raw);
    // the first spread unfolds when the page opens, and not behind the loader
    if (state.open < 1 && !window.loading?.on) {
      state.t0 += Math.min(raw, 0.3);
      state.open = clamp((state.t0 - 0.35) / 1.5);
      state.open = state.open < 1 ? ease(state.open) : 1;
      if (state.open === 1) wob.v += 9;
    }
    adapt(raw); // before the picture: a new size empties the canvas
    hands(dt);
    tick(dt);
  }
};
state.queued = 0;
export const later = (n = 2) => {
  if (signal.aborted || document.hidden) return;
  cancelAnimationFrame(state.queued);
  state.queued = requestAnimationFrame(() => {
    if (!signal.aborted) run(n);
  });
};
const begin = () => {
  if (signal.aborted) return;
  const place = band ? null : bookmark('.spread');
  root.classList.add('js');
  fit();
  snug(change);
  place?.(move);
  restore?.(move);
  state.ready = true;
  build(Math.round(where()));

  state.version++;
  if (state.pin != null) {
    state.open = 1;
    for (let i = 0; i < N; i++) build(i);
    state.pos = state.pin;
    if (!band) scrollTo({ top: step(state.pin), behavior: 'instant' });
    const pre = +(q.get('pull') ?? 0);
    run(+(q.get('warm') || 40));
    root.classList.add('lit');
    window.world = { run, w, pops, bang: () => pops[1].bang() };
    window.photograph = (u, n = 20) => {
      state.pin = state.pos = u;
      scrollTo({ top: step(u), behavior: 'instant' });
      if (pops[Math.round(u)]?.finish) pops[Math.round(u)].finish();
      run(n);
      return [look.tris, look.calls];
    };
    if (pre) {
      pops[Math.round(state.pin)].pull = pre;
      run(20);
    }
    pops[Math.round(state.pin)].finish?.();
    run(1);
    document.title += ' ready';
    return;
  }
  state.open = still || scrollY > innerHeight * 0.5 || band ? 1 : 0;
  // Nobody turns a page yet: fold them all ahead. A weak phone folds the next one when it is near.
  if (window.loading?.on && !band && !spare)
    window.loading.wait(
      (async () => {
        for (let i = 0; i < N && !signal.aborted; i++) {
          build(i);
          window.loading.to((i + 0.5) / N);
          await new Promise((go) => requestAnimationFrame(go));
        }
        if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) await look.warm(scene, cam);
      })(),
    );
  state.pos = where();
  if (still) {
    run(band ? 6 : spare ? 9 : 24);
    root.classList.add('lit');
    window.world = { run };
    if (!band)
      addEventListener(
        'scroll',
        () => {
          cancelAnimationFrame(state.queued);
          state.queued = requestAnimationFrame(() => {
            const i = Math.round(where()),
              first = !pops[i]?.seen;
            build(i).seen = true;
            pops[i].finish?.();
            run(first ? (spare ? 9 : 24) : 1);
          });
        },
        { passive: true, signal },
      );
  } else {
    tick(0.016);
    root.classList.add('lit');
    state.last = performance.now();
    whileVisible(frame, {
      signal,
      target: band ? canvas : null,
      resume(time) {
        state.last = time;
      },
    });
    window.world = { run };
  }
  const rest = (i) => {
    if (i >= N || signal.aborted) return;
    whenIdle(
      () => {
        if (signal.aborted) return;
        build(i);
        if (!spare && look.r.getContext().getExtension('KHR_parallel_shader_compile')) look.warm(scene, cam);
        if (!spare) rest(i + 1);
      },
      { fallback: 30 },
    );
  };
  if (!band) state.warm = setTimeout(() => rest(spare ? state.current + 1 : 1), still ? 440 : 1900);
};
addEventListener(
  'resize',
  () => {
    if (!state.ready) return;
    if (!band && innerWidth < innerHeight * 0.95 !== tight) return startOver();
    fit();
    if (state.W) snug(change);
    state.version++;
    if (!band) move(Math.max(0, state.current));
    if (still || state.pin != null) later();
    else if (state.W) tick(0.001);
  },
  { signal },
);
document.addEventListener(
  'visibilitychange',
  () => {
    state.last = performance.now();
    if (document.hidden) cancelAnimationFrame(state.queued);
    else if (state.ready && still) later();
  },
  { signal },
);
try {
  await fonts;
  begin();
} catch (error) {
  flat();
  throw error;
}
