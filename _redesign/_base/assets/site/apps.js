/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, one at a time, on the page and in the scene. Every design loads this by itself (apps-end.html).
//
//   import { apps } from './apps.js';
//   apps.app                        the one being shown, as in words.js: { slug, name, line, when, link, mark, motion, guest, spell }
//   apps.next(); apps.prev(); apps.go(2);
//   apps.on(({ app, was, d }) => …)  told at the moment the words start to change. d is 1 going on, -1 going back.
//                                   A promise can briefly hold the new words while a scene turns.
//   apps.onFrame(fn)                for heavier work. Only the last switch before each paint is sent.
//                                   This does not hold up the words. Unsubscribe to cancel a pending call.
//   apps.words = async (from, to, d) => …   a design's own way to change the words, in place of a move from changes.js
//
// Reduced motion gets a plain change. With one app there is nothing to change to, and with none there is nothing here at all.
import { list, speller } from './words.js';
import { moves } from './changes.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const texts = (el) => {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const out = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim()) out.push(walk.currentNode);
  return out;
};

// letters that arrive one by one, or settle out of a jumble. The words are in the page all along, for whoever has them read aloud
async function spell(el, how, ms, signal) {
  const nodes = texts(el).map((node) => ({ node, said: node.data }));
  const all = nodes.reduce((n, t) => n + t.said.length, 0);
  const jumble = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const from = performance.now();
  let next, resume;
  // Restore the original text synchronously, before the next turn can read or spell it.
  const reset = () => {
    cancelAnimationFrame(next);
    resume?.();
    for (const { node, said } of nodes) node.data = said;
    el.removeAttribute('aria-hidden');
  };
  signal.addEventListener('abort', reset, { once: true });
  el.setAttribute('aria-hidden', 'true');
  try {
    while (!signal.aborted) {
      const done = Math.floor(((performance.now() - from) / ms) * all);
      if (done >= all) break;
      let at = 0;
      for (const { node, said } of nodes) {
        const have = Math.max(0, done - at);
        at += said.length;
        const rest = said.slice(have);
        node.data =
          said.slice(0, have) +
          (how === 'type'
            ? rest.replace(/\S/g, '\u2007')
            : rest.replace(/[^\s]/g, () => jumble[Math.floor(Math.random() * 36)]));
      }
      await new Promise((resolve) => {
        resume = resolve;
        next = requestAnimationFrame(resolve);
      });
    }
  } finally {
    signal.removeEventListener('abort', reset);
    if (!signal.aborted) reset();
  }
}

export const apps = {
  list,
  at: 0,
  words: null,
  // The last arrow in view before a phone turns. A touch need not leave
  // keyboard focus, and the first app can be an intentional selection.
  get visibleArrow() {
    return visibleArrow;
  },
  get app() {
    return list[this.at] ?? null;
  },
  next() {
    return this.go(this.at + 1, 1);
  },
  prev() {
    return this.go(this.at - 1, -1);
  },
  on(fn) {
    ears.add(fn);
    return () => ears.delete(fn);
  },
  onFrame(fn) {
    let frame = 0;
    let before;
    const stop = this.on(({ app, was, d }) => {
      if (!frame) before = was;
      else cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (app !== before) fn({ app, was: before, d });
      });
    });
    return () => {
      stop();
      if (frame) cancelAnimationFrame(frame);
    };
  },
  async go(to, d) {
    const n = list.length;
    if (n < 2 || !Number.isInteger(to)) return;
    const i = ((to % n) + n) % n;
    if (i === this.at) return;
    const was = this.app;
    const way = d ?? (i > this.at ? 1 : -1);
    const from = this.at;
    this.at = i;
    for (const box of boxes) mark(box, i);
    selection(i);
    document.dispatchEvent(new CustomEvent('app-shown', { detail: this.app })); // telemetry.js counts it
    const news = { app: this.app, was, d: way };
    // Make every listener independent. A broken scene must not strand the words halfway through a turn.
    const ready = Promise.all([...ears].map(async (fn) => fn(news))).catch(fault);
    await Promise.all(boxes.map((box) => change(box, from, i, way, ready)));
  },
};

const ears = new Set();
const boxes = [...document.querySelectorAll('.apps')];
const illustrated = () =>
  document.documentElement.matches('.lit, .drawn, .live, .ready, .inked, .painted, .filmed, .driving');
let visibleArrow = null;
if (boxes.length && list.length > 1 && 'IntersectionObserver' in window) {
  // Observe crossings instead of measuring each frame of a scroll.
  const onScreen = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio >= 0.5) visibleArrow = target;
        else if (target === visibleArrow) visibleArrow = null;
      }
    },
    { threshold: 0.5 },
  );
  for (const box of boxes) {
    const next = box.querySelector('.apps-nav [data-step="1"]');
    if (next) onScreen.observe(next);
  }
  let width = innerWidth;
  addEventListener('resize', () => {
    if (width === innerWidth) return;
    width = innerWidth;
    // A lit scene steers its own camera. While it loads or on the plain
    // page, keep an in-view arrow reachable without following a reader
    // who has already scrolled away. Ignore address bar changes.
    if (!visibleArrow?.isConnected || !scrollY || illustrated()) return;
    keepInView(visibleArrow);
  });
}
function keepInView(control) {
  const arrow = control.getBoundingClientRect();
  if (!arrow.width || !arrow.height) return;
  const box = control.closest('.apps').getBoundingClientRect();
  const area = box.height <= innerHeight - 32 && box.height >= arrow.height ? box : arrow;
  if (area.top < 8 || area.bottom > innerHeight - 8)
    scrollBy({ top: (area.top + area.bottom - innerHeight) / 2, behavior: 'instant' });
}
const turning = new WeakMap();
const fault = (error) => console.error('The studio could not finish the app change.', error);

function mark(box, i) {
  box
    .querySelectorAll('[data-app]')
    .forEach((b, k) =>
      k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'),
    );
}
const show = (cards, i) =>
  cards.forEach((card, k) => {
    card.toggleAttribute('data-on', k === i);
    card.inert = k !== i;
  });

// The controls and the accessible selection change on the tap itself. At most one
// transition owns a row, even if a scene is still loading when the visitor moves on.
async function change(box, from, to, d, ready) {
  const cards = [...box.querySelectorAll('.app')];
  const [old, now] = [cards[from], cards[to]];
  if (!old || !now) return;
  const prior = turning.get(box);
  prior?.abort();
  show(cards, to);
  if (!apps.words && (calm.matches || prior)) return;

  const switcher = new AbortController();
  const { signal } = switcher;
  turning.set(box, switcher);
  const row = box.querySelector('.apps-row');
  const ink = now.style.opacity;
  const start = performance.now();
  // A busy graphics driver can hold the next animation frame indefinitely.
  // Leave the new words and link readable even if neither animation finishes.
  const limit = apps.words ? null : setTimeout(() => switcher.abort(), 460);
  const playing = [];
  const play = (card, frames, ms, easing) => {
    const a = card.animate(frames, { duration: ms, easing, fill: 'both' });
    playing.push(a);
    return a.finished.catch(() => {});
  };
  const clean = () => {
    clearTimeout(limit);
    old.removeAttribute('data-going');
    now.style.opacity = ink;
    row.removeAttribute('aria-busy');
    for (const a of playing) a.cancel();
    turning.delete(box);
  };
  signal.addEventListener('abort', clean, { once: true });
  row.setAttribute('aria-busy', 'true');
  old.setAttribute('data-going', '');
  try {
    if (apps.words) {
      await apps.words(old, now, d);
      return;
    }
    const move = moves[box.dataset.apps] ?? moves.slide;
    const out = Math.min(145, move.out ?? move.ms);
    const ease = move.ease ?? 'ease';
    now.style.opacity = '0';
    const gone = play(old, move.leave(d), out, ease);
    // Keep a slow model or a delayed texture from blanking a link. The whole change
    // is skipped for reduced motion and when a second selection interrupts the first.
    const delay = Math.min(90, move.after * out);
    await Promise.race([Promise.all([ready, wait(delay)]), wait(105)]);
    if (signal.aborted || performance.now() - start > 175) return;
    now.style.opacity = ink;
    const come = move.letters
      ? spell(now, move.letters, Math.min(360, move.ms), signal)
      : play(now, move.arrive(d), Math.min(255, move.ms), ease);
    await gone;
    if (signal.aborted) return;
    old.removeAttribute('data-going');
    await come;
  } catch (error) {
    if (!signal.aborted) fault(error);
  } finally {
    if (!signal.aborted) switcher.abort();
  }
}

function selection(i) {
  const root = document.documentElement;
  root.toggleAttribute('data-other-app', i > 0);
  root.toggleAttribute('data-showing-speller', !!speller && apps.app === speller);
}
// A world can rebuild on a turn or after losing its graphics context.
// Restore the card *before* exposing its buttons. The first drawing also
// reads apps.app, so neither a delayed replay nor a synthetic tap is needed.
const key = 'remix-restarting-app';
const here = document.documentElement.dataset.look;
if (here && boxes.length && list.length > 1) {
  document.addEventListener('world-restarting', () => {
    try {
      const box = visibleArrow?.closest('.apps');
      const at = boxes.indexOf(box);
      if ((apps.at > 0 || at >= 0) && apps.app?.slug) {
        sessionStorage.setItem(key, JSON.stringify({ here, slug: apps.app.slug, at, time: Date.now() }));
      } else sessionStorage.removeItem(key);
    } catch {
      /* Storage is optional. */
    }
  });
  restore();
}
if (boxes.length) {
  selection(apps.at);
  document.documentElement.toggleAttribute('data-apps-ready', true);
}
for (const box of boxes) {
  const cards = [...box.querySelectorAll('.app')];
  if (cards.length < 2) continue;
  box.classList.add('one-by-one');
  const row = box.querySelector('.apps-row');
  row.setAttribute('aria-live', 'polite');
  row.setAttribute('aria-atomic', 'true');
  show(cards, apps.at);
  mark(box, apps.at);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) apps[b.dataset.step > 0 ? 'next' : 'prev']();
    else if (b.dataset.app) apps.go(Number(b.dataset.app));
  });
}

function restore() {
  let saved;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return;
    sessionStorage.removeItem(key);
    saved = JSON.parse(raw);
  } catch {
    return;
  }
  const age = Date.now() - saved?.time;
  if (
    saved?.here !== here ||
    !(age >= 0 && age < 120000) ||
    performance.getEntriesByType?.('navigation')[0]?.type !== 'reload'
  )
    return;
  const i = list.findIndex((a) => a.slug && a.slug === saved.slug);
  if (i < 0) return;
  apps.at = i;
  // The browser restores a pixel offset from the other orientation.
  // Until the camera takes over, keep an arrow the visitor could see
  // within reach on the plain page. A new gesture always wins.
  const box = Number.isInteger(saved.at) && boxes[saved.at];
  if (!box) return;
  const control = box.querySelector('.apps-nav [data-step="1"]');
  if (!control) return;
  const stop = new AbortController();
  const { signal } = stop;
  const cancel = () => stop.abort();
  for (const name of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
    addEventListener(name, cancel, { passive: true, capture: true, signal });
  }
  document.addEventListener('app-shown', cancel, { signal });
  const align = () => {
    if (signal.aborted || illustrated() || !control.isConnected) return;
    keepInView(control);
  };
  requestAnimationFrame(align);
  const settled = () =>
    document.fonts.ready.then(() => {
      align();
      cancel();
    });
  if (document.readyState === 'complete') settled();
  else addEventListener('pageshow', settled, { once: true, signal });
}
