/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tonight's display, put together: the sky, the show, where we stand and your hands on the board.
import { whileVisible } from './visible.js';
import { bookmark, readingApp } from './reader.js';
import { state } from './state.js';
import { pieces, gather } from './crowd.js';
import { root, canvas, band, q, still, fixed, sky, show, words } from './page.js';
import { fit } from './plan.js';
import { start, where } from './walk.js';
import { tick } from './moment.js';
import { run, still0 } from './stills.js';
import { tap } from './hands.js';
import { apps } from './apps.js';
import { game, tiles } from './speller.js';

show.band = band;
// one word to write on the sky for a title: the longest of its names, after the last colon if there is one
const skyWord = (a) => {
  const end = a.textContent.replace(/[’']/g, '').split(':').at(-1),
    all = end.split(/[^A-Za-z0-9]+/).filter((w) => w.length > 2 && w.length < 13),
    names = all.slice(1).filter((w) => /^[A-Z]/.test(w));
  return ((names.length ? names : all).sort((p, q) => q.length - p.length)[0] || 'NEW').toUpperCase();
};
show.titles = [...document.querySelectorAll('[data-title]')].map(skyWord);
show.talks = [...document.querySelectorAll('[data-talk]')].map(skyWord);
// another of the studio's apps: the scene shows it too
if (!band) {
  const cue = document.querySelector('[data-do="light"]');
  const label = (app) => {
    if (cue) cue.textContent = app === game && tiles.length ? 'Light the fuse' : 'Encore';
  };
  show.shown = apps.app;
  label(apps.app);
  let relight = 0;
  apps.onFrame(({ app }) => {
    label(app);
    show.turnTo(app, true);
    // Put the words on screen before the one reflection pass a still
    // needs. A second choice can supersede it without another render.
    if (still) {
      cancelAnimationFrame(relight);
      if (show.cue === 1)
        relight = requestAnimationFrame(() => {
          if (show.cue === 1) tick(0);
        });
    }
  });
}
let last = 0,
  slow = 0;
// Some displays scroll beyond a whole screen. A keyboard visitor may
// arrive at the last link first, and a reader may already be using the
// selector while the city is still being built.
function read(i, target) {
  const cue = words[i]?.closest('.cue');
  if (!cue) return;
  let top = start(i);
  if (target && cue.contains(target) && cue.classList.contains('long')) {
    const free = innerHeight > innerWidth ? 105 : 57;
    const group = target.closest('.apps');
    const useGroup = group && group.offsetHeight < innerHeight - free - 18;
    const box = (useGroup ? group : target).getBoundingClientRect();
    const end = top + Math.max(0, cue.offsetHeight - innerHeight);
    top = Math.max(top, Math.min(end, scrollY + box.bottom - innerHeight + 13));
  }
  scrollTo({ top, behavior: 'instant' });
}
document.addEventListener('focusin', (e) => {
  if (!e.target.matches(':focus-visible')) return;
  const i = words.findIndex((s) => s.contains(e.target));
  if (i < 0) return;
  const r = e.target.getBoundingClientRect();
  const above = innerHeight > innerWidth ? 103 : 53;
  if (i !== state.cur || r.top < above || r.bottom > innerHeight) read(i, e.target);
});

const adapt = (raw) => {
  if (raw > 1.5 || document.hidden || window.loading?.busy) return;
  raw = Math.min(raw, 0.5);
  slow = raw > 1 / 38 ? slow + raw : Math.max(0, slow - raw * 0.5);
  if (slow > 1.4 && sky.scale > 0.5) {
    slow = -1;
    sky.scale = Math.max(0.5, sky.scale * 0.82);
    show.drip *= 0.75;
    show.mult = Math.max(0.45, show.mult * 0.88);
    fit();
  }
};
const frame = (now) => {
  const raw = Math.max(0.001, (now - last) / 1000);
  last = now;
  if (!(band && scrollY > state.H + 40)) {
    const n = raw > 0.07 && raw < 1.5 ? Math.min(3, Math.round(raw / 0.05)) : 1;
    for (let i = 0; i < n - 1; i++) {
      show.step(0.05);
      state.clock += 0.05;
    }
    adapt(raw);
    // Behind the loader nobody sees it, and the people of the last picture are being cut out
    tick(Math.min(0.05, raw), !!window.loading?.busy, Math.min(0.16, raw));
  }
};
// Sky and typefaces are warm at this point. Until then, leave the full
// illustrated programme, its outgoing links and its app switcher in flow.
const restore = band ? null : bookmark('.cue');
if (!band) root.classList.add('js');
fit();
restore?.((i, _cue, target) => read(i, target));
if (!band) {
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const long = target.offsetHeight > innerHeight - 106;
      target.closest('.cue').classList.toggle('long', long);
    }
  });
  for (const word of words) observer.observe(word);
}
const wake = () => root.classList.add('lit', 'ready');
if (state.pin != null) {
  if (!band) scrollTo({ top: start(Math.round(state.pin)), behavior: 'instant' });
  still0(state.pin, q.has('at') ? +q.get('at') : null);
  wake();
  document.title += ' ready';
  window.photograph = (v, warm, secs) => {
    state.pin = v;
    if (!band) scrollTo({ top: start(Math.round(v)), behavior: 'instant' });
    still0(v, secs ?? (warm > 100 ? warm / 20 : null));
    return [Math.round(sky.tris), sky.calls];
  };
} else if (still) {
  still0(where());
  wake();
  let was = state.cur;
  if (!band)
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(state.queued);
        state.queued = requestAnimationFrame(() => {
          const i = Math.round(where());
          if (i !== was) {
            was = i;
            still0(i);
          }
        });
      },
      { passive: true },
    );
} else {
  state.shown = where();
  for (let i = 0; i < 23; i++) tick(0.05, true);
  tick(0.016);
  wake();
  last = performance.now();
  whileVisible(frame, {
    target: band ? canvas : null,
    resume(time) {
      last = time;
    },
  });
}
// the people we stand among at the end are cut to shape while you are still at the first stop
if (!band) {
  const { out } = gather();
  if (state.pin != null) {
    const more = () => {
      if (sky.met) return;
      for (const m of pieces()) sky.folk(m, out);
      sky.folk(null);
    };
    const p = window.photograph;
    window.photograph = (v, ...a) => {
      if (v > 4) more();
      return p(v, ...a);
    };
    if (state.pin > 4) {
      more();
      still0(state.pin, q.has('at') ? +q.get('at') : null);
    }
  } else {
    let there;
    window.loading?.wait(new Promise((go) => (there = go)));
    setTimeout(
      () => {
        try {
          const w = new Worker(new URL('./people.js', import.meta.url), { type: 'module' });
          w.onmessage = (e) => {
            sky.folk(e.data, out);
            if (e.data) return;
            w.terminate();
            there?.();
            if (still && state.shown > 4) still0(state.shown);
          };
          w.onerror = () => {
            w.terminate();
            there?.();
          };
        } catch {
          there?.(); // the plain ones will do
        }
      },
      window.loading?.on || where() > 3 ? 0 : 2500,
    );
  }
}
window.world = { run, show, sky, tap, still0, tick };
addEventListener('resize', () => {
  if (!canvas.clientWidth) return;
  const w0 = state.W,
    h0 = state.H;
  const reading = !band && w0 !== canvas.clientWidth && state.pin == null ? state.cur : -1;
  fit();
  if (reading >= 0) {
    read(reading, readingApp(false, words[reading]) ?? document.activeElement);
    state.shown = reading;
    state.speed = 0;
  }
  if (fixed) still0(state.shown);
  else {
    if (show.cue === 0 && (w0 !== state.W || Math.abs(h0 - state.H) > 120)) {
      show.out();
      show.live = show.live.filter((s) => s.tag !== 'name');
      show.lances();
    }
    tick(0.001);
  }
});
document.addEventListener('visibilitychange', () => {
  last = performance.now();
});
