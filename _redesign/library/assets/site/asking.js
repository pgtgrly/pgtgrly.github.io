/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Asking the library for a word.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { $, root, pin, still } from './main.js';
import { P, ans } from './room.js';
import { measure } from './panels.js';
import { stand } from './stand.js';
import { home } from './crossing.js';
import { settle, finish } from './scene.js';

export const nk = $('.nook');

/* ---------- asking ---------- */

export const box = $('#q'),
  form = $('.ask'),
  tell = $('.said'),
  esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// a link that opens the post at the very words
const deep = (id) => {
  const t = state.lib.tokens[id],
    p = state.lib.posts[t.n],
    w = [];
  for (let i = t.i; i < p.words.length && w.length < 4 && p.words[i] !== '¶'; i++) w.push(p.words[i]);
  return p.u + '#:~:text=' + encodeURIComponent(w.join(' ')).replace(/-/g, '%2D');
};
export function ask(q) {
  if (!state.ready) finish(1e9);
  q = q.trim().slice(0, 40);
  if (!q) {
    putBack();
    return;
  }
  if (!ans.busy) {
    ans.base = home();
    ans.busy = true;
    ans.from = scrollY;
  }
  ans.want = q;
  ans.on = true;
  const r = state.lib?.find(q),
    c =
      !r || !r.hits.length
        ? `No book here says “${esc(q)}”, so they’ve spelled it for you.`
        : `${r.count === 1 ? 'Once' : r.count + ' times'}, in ${r.posts === 1 ? 'one post' : r.posts + ' posts'}. Every book in the big word is that word.`;
  tell.innerHTML = c;
  ans.next = `<h2 class="vh">${esc(q)}</h2><p class="sum">${c}</p>${
    r?.hits.length
      ? `<ol class="hits">${r.hits
          .slice(0, state.tall ? 3 : 4)
          .map(
            (h) =>
              `<li><a href="${deep(h.id)}">${state.lib.line(h.id, r.terms)}</a><b>${esc(state.lib.posts[h.n].t)}</b></li>`,
          )
          .join('')}</ol>`
      : ''
  }<p class="go"><button type="button" data-do="shut">Put the books back</button></p>`;
  state.dirty = true;
  if (still) settle();
}
export function putBack() {
  if (!ans.busy) return;
  if (ans.box.contains(document.activeElement)) (small() ? toggle : box).focus({ preventScroll: true });
  ans.on = false;
  ans.want = '';
  ans.box.hidden = true;
  ans.has = null;
  box.value = '';
  state.dirty = true;
  if (still) settle();
}

const toggle = $('.glass');
const small = () => toggle.getClientRects().length;
const shut = () => {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Search the blog');
};
const open = () => {
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Close search');
  box.focus({ preventScroll: true });
};
toggle.addEventListener('click', () => (toggle.getAttribute('aria-expanded') === 'true' ? shut() : open()));
$('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  if (small()) open();
  else box.focus({ preventScroll: true });
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!box.value.trim()) return box.focus();
  if (small()) {
    shut();
    toggle.focus({ preventScroll: true });
  }
  ask(box.value);
});
export function answer(dt) {
  const to = ans.on || (ans.busy && ans.leg && ans.leg.b !== P.pics[ans.base]) ? 1 : 0;
  ans.k = still ? to : clamp(ans.k + (to ? dt / 2.3 : -dt / 2.3));
  if (ans.on && ans.next && ans.pic && !ans.leg && ans.want === ans.shown && ans.k > 0.97) {
    if (ans.has !== ans.next) {
      ans.box.hidden = false;
      ans.box.innerHTML = ans.has = ans.next;
      measure(ans);
      stand();
      ans.a = 0;
    }
  }
  if (ans.want !== ans.shown || ans.leg) ans.a = Math.max(0, (ans.a || 0) - dt * 6);
  else ans.a = still ? 1 : Math.min(1, (ans.a || 0) + dt * 3);
  root.classList.toggle('asked', ans.busy);
  if (ans.busy && ans.on && pin == null && Math.abs(scrollY - ans.from) > state.H * 0.4) putBack();
}
