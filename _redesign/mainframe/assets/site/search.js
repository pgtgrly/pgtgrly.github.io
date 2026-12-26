/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The search: finds a word or a phrase in everything the towers say, and knows on which line of which tower it stands.
import { COLUMN, plain } from './engrave.js';

const tidy = (s) => plain(s).toLowerCase().replace(/\s+/g, ' ').trim();
const AROUND = 74; // how many letters of the sentence to show before and after

// `at`: the pieces of writing, one for each tower. The lines are put back together, and every letter remembers its place on the tower
export function index(at) {
  const books = at.map((piece, shelf) => {
    let flat = '';
    const starts = [];
    for (const line of piece.lines) {
      starts.push(flat.length);
      flat += line + ' ';
    }
    const place = (i) => {
      let row = starts.findLastIndex((s) => s <= i);
      if (row < 0) row = 0;
      return row * COLUMN.step + (i - starts[row]);
    };
    return { shelf, of: piece.of, flat, low: flat.toLowerCase(), place };
  });

  // every place where it stands: whole words first, then the newest
  return function find(asked) {
    const want = tidy(asked);
    if (want.length < 2) return [];
    const hits = [];
    for (const b of books)
      for (let i = b.low.indexOf(want); i >= 0; i = b.low.indexOf(want, i + want.length)) {
        const starts = !/[a-z0-9]/.test(b.low[i - 1] ?? ' ');
        const ends = !/[a-z0-9]/.test(b.low[i + want.length] ?? ' ');
        hits.push({
          shelf: b.shelf,
          of: b.of,
          from: b.place(i),
          to: b.place(i + want.length - 1) + 1,
          whole: starts && ends ? 2 : starts ? 1 : 0,
          ...sentence(b.flat, i, want.length),
        });
      }
    const best = Math.max(0, ...hits.map((h) => h.whole));
    return hits
      .filter((h) => h.whole >= Math.min(best, 1))
      .sort((a, b) => b.whole - a.whole || a.shelf - b.shelf || a.from - b.from);
  };
}

// the words around it: { left, word, right }
function sentence(text, i, n) {
  let a = Math.max(0, i - AROUND);
  let b = Math.min(text.length, i + n + AROUND);
  const stop = text.slice(a, i).search(/[.!?] (?!.*[.!?] )/);
  if (stop >= 0) a += stop + 2;
  else if (a > 0) a = text.indexOf(' ', a) + 1;
  const end = text.slice(i + n, b).search(/[.!?](?= )/);
  if (end >= 0) b = i + n + end + 1;
  else if (b < text.length) b = text.lastIndexOf(' ', b);
  if (a > i) a = i;
  if (b < i + n) b = i + n;
  return {
    left: (a > 0 && stop < 0 ? '… ' : '') + text.slice(a, i),
    word: text.slice(i, i + n),
    right: text.slice(i + n, b) + (end < 0 && b < text.length - 2 ? ' …' : ''),
  };
}

const make = (tag, text, o = {}) => Object.assign(document.createElement(tag), { textContent: text }, o);
const MOST = 3; // how many posts to list at once

// The form and the list of what was found. `go(hit, all)` is called for the place that should be looked at now, `none(word)` when there is nothing, `clear()` when the box is empty again, `key()` for every letter
export function desk(form, { find, go, none, clear, key }) {
  const box = form.querySelector('input');
  const said = document.querySelector('.said');
  const list = document.querySelector('.found');
  const more = document.querySelector('.more');
  let hits = [];
  let at = -1;
  let last = '';
  let waiting = 0;

  function show(n, tell = true) {
    at = n;
    const hit = hits[n];
    const posts = [...new Set(hits.map((h) => h.of))];
    const first = Math.min(Math.max(0, posts.indexOf(hit.of) - 1), Math.max(0, posts.length - MOST));
    const kept = document.activeElement?.closest?.('.found li')?.dataset.of;
    list.replaceChildren(
      ...posts.slice(first, first + MOST).map((of) => {
        const h = of === hit.of ? hit : hits.find((q) => q.of === of);
        const li = make('li', '');
        li.dataset.of = of.title;
        if (h === hit) li.className = 'here-now';
        // The address never holds what was typed, so nothing on the page can pass it on. A plain click takes the reader to the very line, in browsers that keep that part to themselves
        const a = make('a', of.title, { href: of.url });
        a.addEventListener('click', (e) => {
          if (
            of.kind !== 'post' ||
            !document.fragmentDirective ||
            e.button ||
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey ||
            e.altKey
          )
            return;
          e.preventDefault();
          location.assign(`${of.url}#:~:text=${encodeURIComponent(h.word).replace(/-/g, '%2D')}`);
        });
        const p = make('p', h.left);
        p.append(make('mark', h.word), h.right);
        li.append(a, p);
        const look = () => hits[at].of !== of && show(hits.indexOf(h));
        li.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && look());
        a.addEventListener('focus', look);
        return li;
      }),
    );
    if (kept)
      [...list.children]
        .find((li) => li.dataset.of === kept)
        ?.querySelector('a')
        .focus({ preventScroll: true });
    more.hidden = hits.length < 2;
    if (tell)
      said.textContent =
        hits.length === 1
          ? `In one place: ${hit.of.title}.`
          : `Place ${n + 1} of ${hits.length}: ${hit.of.title}.`;
    go(hit, hits);
  }
  function ask() {
    clearTimeout(waiting);
    const word = box.value.trim();
    if (word === last) return;
    last = word;
    hits = find(word);
    if (hits.length) return show(0);
    list.replaceChildren();
    more.hidden = true;
    at = -1;
    if (word.length > 1) {
      said.textContent = `Nothing in the posts or talks says “${word}”. Try another word.`;
      none(word);
    } else {
      said.textContent = '';
      clear();
    }
  }
  box.addEventListener('input', () => {
    key(box.value);
    clearTimeout(waiting);
    waiting = setTimeout(ask, 650);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (hits.length > 1 && box.value.trim() === last) show((at + 1) % hits.length);
    else ask();
  });
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !box.value) return;
    e.preventDefault();
    box.value = '';
    key('');
    ask();
  });
  more.addEventListener('click', () => show((at + 1) % hits.length));
  return { ask: (word) => ((box.value = word), key(word), ask()) };
}
