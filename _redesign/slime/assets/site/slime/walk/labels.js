/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words stand in the dark air over the thing they name, and the picture goes quiet behind them.
import { clamp, smooth } from '../../kit/shape.js';
import { calm, $, $$ } from '../page.js';
import { trip } from './trip.js';
import { see, narrow } from './lens.js';
import { talks, posts, last, allTalks, reading, at, wide } from './road.js';
import { talked, miles, named } from './oats.js';

const PLACES = 8, // as many quiet places as the shader has room for
  IN_A_ROW = 3,
  GAP = [26, 12];
const seen = new Map(); // which part of the page is in view

let words = [],
  frames = 0;
export const quiet = () => words;
export const nothing = new Array(PLACES * 4).fill(0);

const inView = (part) => {
  if (!part) return 0;
  const r = part.getBoundingClientRect(),
    { H, q } = trip,
    on = r.top < H * 0.02 && r.bottom > H * 0.98 && (part !== talks || q > 0.9);
  if (seen.get(part) !== on) {
    seen.set(part, on);
    part.classList.toggle('here', on);
  }
  return on ? 1 : 0;
};
const shade = (el) => {
  const r = el.getBoundingClientRect(),
    { W, H } = trip;
  if (r.width && r.bottom > 0 && r.top < H && words.length < PLACES * 4)
    words.push((r.left - 14) / W, (r.top - 10) / H, (r.right + 14) / W, (r.bottom + 10) / H);
};
// what is to be set where. seen: 0 to 1. It comes later than it goes, so that it does not flicker
const label = (o, seen, x, foot, top) => {
  const { el } = o,
    was = o.shown;
  o.shown = seen > (was ? 0.3 : 0.5);
  if (was !== o.shown) {
    el.style.opacity = o.shown ? 1 : 0;
    el.classList.toggle('off', !o.shown);
  }
  const w = el.offsetWidth,
    h = el.offsetHeight;
  return { o, w, h, x: x(w), y: Math.max(foot - h, top) };
};
// more than fit side by side: rows of three, in each row as their oats stand from left to right
const inRows = (top, row, pad, shown) => {
  const wide = (trip.W - 2 * pad + GAP[0]) / IN_A_ROW;
  return talked.map((o, i) => {
    const r = Math.floor(i / IN_A_ROW),
      mates = talked.slice(r * IN_A_ROW, (r + 1) * IN_A_ROW).sort((a, b) => a.x - b.x),
      y = top + r * row;
    return label(o, shown(o), () => pad + mates.indexOf(o) * wide, y + o.el.offsetHeight, y);
  });
};
const overTalks = (on, under, pad) => {
  const { H, d } = trip,
    many = talked.length,
    shown = (o) => on * smooth(o.d - 150, o.d - 330, d);
  let foot = under + H * 0.022;
  // on a phone they are a list in the dark, under the heading
  if (narrow())
    return talked.map((o) => {
      const h = o.el.offsetHeight,
        one = label(o, shown(o), () => pad, foot + h, foot);
      foot += h + H * 0.016;
      return one;
    });
  const top = Math.max(H * 0.165, under + 8),
    row = Math.max(...talked.map((o) => o.el.offsetHeight)) + Math.max(H * 0.02, GAP[1] + 2);
  if (many > IN_A_ROW) return inRows(top, row, pad, shown);
  return talked.map((o) => {
    const p = see([o.x, -o.d, o.r * 1.62]);
    return label(o, shown(o), (w) => p[0] - w * 0.5, Math.min(p[1] - 8, H * 0.33), top);
  });
};
const overPosts = (on) => {
  const { H, d } = trip;
  return miles.map((o) => {
    const z = o.d - d,
      p = see([o.x + o.side * 30 * wide, -o.d, 118]),
      shown = on * smooth(860, 700, z) * smooth(150, 235, z);
    return label(o, shown, (w) => p[0] - w * (o.side > 0 ? 0.12 : 0.88), Math.min(p[1], H * 0.37), H * 0.165);
  });
};
// two that are in each other's way: one goes lower on a phone, and on a wide screen both step aside
const apart = (a, b, pad) => {
  const gx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + GAP[0],
    gy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + GAP[1];
  if (gx <= 0 || gy <= 0) return;
  if (narrow()) {
    const low = a.y + a.h > b.y + b.h ? a : b;
    low.y += gy;
    return;
  }
  const s = a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1;
  a.x = clamp(a.x - (s * gx) / 2, pad, trip.W - a.w - pad);
  b.x = clamp(b.x + (s * gx) / 2, pad, trip.W - b.w - pad);
};
export const say = () => {
  if (!calm && frames < 3 && ++frames === 3) document.body.classList.add('placed');
  words = [];
  const head = $('.say', talks).getBoundingClientRect(),
    pad = head.left,
    [on, onPosts] = [talks, posts, last].map(inView),
    all = [...overTalks(on, head.bottom, pad), ...overPosts(onPosts)].filter(({ o }) => o.shown);
  for (const a of all) a.x = clamp(a.x, pad, trip.W - a.w - pad);
  for (let k = 0; k < 14; k++)
    for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) apart(a, b, pad);
  for (const { o, x, y } of all) {
    o.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    shade(o.el);
  }
  $$('.stage .say').forEach(shade);
  words = words.concat(nothing).slice(0, PLACES * 4);
};
// Tab walks to whatever it lands on
document.addEventListener('focusin', ({ target }) => {
  if (!target.matches?.(':focus-visible')) return;
  const o = named.find((o) => o.el.contains(target));
  if (o) scrollTo(0, o.side ? reading(o.d) : allTalks());
  else if (last.contains(target)) scrollTo(0, at.end);
});
