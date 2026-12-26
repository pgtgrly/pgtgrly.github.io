/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, one at a time, on the page and in the scene. Every design loads this by itself (apps-end.html).
//
//   import { apps } from './apps.js';
//   apps.app                        the one being shown, as in words.js: { slug, name, line, when, link, mark, guest, spell }
//   apps.next(); apps.prev(); apps.go(2);
//   apps.on(({ app, was, d }) => …)  told at the moment the words start to change. d is 1 going on, -1 going back.
//                                   Hand back a promise to hold the new words until the scene is ready for them.
//   apps.words = async (from, to, d) => …   a design's own way to change the words, in place of a move from changes.js
//
// Reduced motion gets a plain change. With one app there is nothing to change to, and with none there is nothing here at all.
import { list } from './words.js';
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
async function spell(el, how, ms) {
  const nodes = texts(el).map((node) => ({ node, said: node.data }));
  const all = nodes.reduce((n, t) => n + t.said.length, 0);
  const jumble = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const from = performance.now();
  el.setAttribute('aria-hidden', 'true');
  try {
    for (;;) {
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
      await new Promise(requestAnimationFrame);
    }
  } finally {
    for (const { node, said } of nodes) node.data = said;
    el.removeAttribute('aria-hidden');
  }
}

const play = (el, frames, ms, ease, delay = 0) =>
  el.animate(frames, { duration: ms, easing: ease, delay, fill: 'both' });

export const apps = {
  list,
  at: 0,
  words: null,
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
  async go(to, d) {
    const n = list.length;
    if (n < 2) return;
    const i = ((to % n) + n) % n;
    if (i === this.at) return;
    const was = this.app;
    const way = d ?? (i > this.at ? 1 : -1);
    const from = this.at;
    this.at = i;
    const turn = ++turns;
    for (const box of boxes) mark(box, i);
    document.documentElement.toggleAttribute('data-other-app', i > 0);
    document.dispatchEvent(new CustomEvent('app-shown', { detail: this.app })); // telemetry.js counts it
    const ready = Promise.all([...ears].map((fn) => fn({ app: this.app, was, d: way })));
    await Promise.all(boxes.map((box) => change(box, from, i, way, turn, ready)));
  },
};

const ears = new Set();
const boxes = [...document.querySelectorAll('.apps')];
let turns = 0;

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

async function change(box, from, to, d, turn, ready) {
  const cards = [...box.querySelectorAll('.app')];
  const [old, now] = [cards[from], cards[to]];
  for (const card of cards) card.getAnimations().forEach((a) => a.cancel());
  if (apps.words) {
    show(cards, to);
    old.setAttribute('data-going', '');
    await apps.words(old, now, d);
    old.removeAttribute('data-going');
    return;
  }
  const move = calm.matches
    ? {
        leave: () => [{ opacity: 1 }, { opacity: 0 }],
        arrive: () => [{ opacity: 0 }, { opacity: 1 }],
        ms: 160,
        after: 1,
      }
    : (moves[box.dataset.apps] ?? moves.slide);
  show(cards, to);
  old.setAttribute('data-going', '');
  now.style.opacity = '0';
  const out = move.out ?? move.ms;
  const gone = play(old, move.leave(d), out, move.ease ?? 'ease').finished.catch(() => {});
  await Promise.all([ready, wait(out * move.after)]);
  if (turn !== turns) {
    old.removeAttribute('data-going');
    now.style.opacity = '';
    return;
  }
  now.style.opacity = '';
  const come = move.letters
    ? spell(now, move.letters, move.ms)
    : play(now, move.arrive(d), move.ms, move.ease ?? 'ease').finished.catch(() => {});
  await gone;
  old.removeAttribute('data-going');
  await come;
  if (turn === turns) for (const card of [old, now]) card.getAnimations().forEach((a) => a.cancel());
}

for (const box of boxes) {
  const cards = [...box.querySelectorAll('.app')];
  if (cards.length < 2) continue;
  box.classList.add('one-by-one');
  box.querySelector('.apps-row').setAttribute('aria-live', 'polite');
  show(cards, 0);
  mark(box, 0);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) apps[b.dataset.step > 0 ? 'next' : 'prev']();
    else if (b.dataset.app) apps.go(Number(b.dataset.app));
  });
  box.querySelector('.apps-nav')?.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) apps[d > 0 ? 'next' : 'prev']();
  });
  // a finger drawn across the words
  let start = null;
  box.addEventListener(
    'pointerdown',
    (e) => (start = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]),
  );
  box.addEventListener('pointerup', (e) => {
    if (!start) return;
    const [x, y] = [e.clientX - start[0], e.clientY - start[1]];
    start = null;
    if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.6) apps[x < 0 ? 'next' : 'prev']();
  });
}
