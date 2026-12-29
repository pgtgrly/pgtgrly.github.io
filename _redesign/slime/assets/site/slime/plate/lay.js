/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page and the plate are the same surface: links are oats, words are ground the mould will not cross, and places in the page say
// where a word grows, where the bomb goes, and where the two of them live.
import { clamp, rng } from '../../kit/shape.js';
import { before, after, guest, speller } from '../../speller.js';
import { apps } from '../../apps.js';
import { band, canvas, small, still, TOOL_SPACE, $, $$, noise, above } from '../page.js';
import { grid, NEVER } from '../mould/grid.js';
import { feed } from '../mould/food.js';
import { block, sow } from '../mould/ground.js';
import { plate, at, tight, splash } from './plate.js';
import { spell, plant, spores, hollow } from './letters.js';
import { mark } from './mark.js';
import { guards, settle } from './crew.js';
import { oat } from './robot.js';
import { forget } from './dog.js';

// everything it has to go round
export const solid = () => guards().concat(plate.salt.map((s) => [s.x, s.y, s.r]));

const KEEP = small ? 14 : 34, // clear ground in front of a line of words
  SIDE = small ? 12 : 22; // and after it
// is it a line about an app that is not the one being shown?
const waiting = (el) => {
  const card = el.closest('.one-by-one .app');
  return card && !card.hasAttribute('data-on');
};
const wordBoxes = () => {
  const { boxes } = plate,
    y0 = above(),
    add = (r, x, y, left = x, scroll = y0) =>
      r.width && boxes.push([r.left - left, r.top + scroll - y, r.right + x, r.bottom + scroll + y]);
  for (const el of $$('.front .plate :is(p, h2, h3, .apps-nav)')) {
    if (!el.offsetParent || waiting(el)) continue;
    if (el.closest('.first')) add(tight(el), SIDE, 7, KEEP, scrollY);
    else if (el.matches('.apps-nav, .aside')) add(el.getBoundingClientRect(), 10, 6, KEEP);
    else if ([...el.childNodes].some((n) => n.nodeType === 1))
      for (const q of [el, ...el.children]) q === el && $('.oat', el) ? 0 : add(tight(q), SIDE, 7, KEEP);
    else add(tight(el), SIDE, 7, KEEP);
  }
  for (const el of $$('.first .top a, .first .exits a')) add(tight(el), 7, 5, 7, scrollY);
  // no veins between two lines that belong together
  const lines = boxes.slice();
  for (const a of lines)
    for (const b of lines) {
      const gap = b[1] - a[3];
      if (gap > -12 && gap < 46 && a[0] < b[2] && b[0] < a[2])
        boxes.push([Math.max(a[0], b[0]), a[3] - 16, Math.min(a[2], b[2]), b[1] + 16]);
    }
};
const linkOats = () => {
  for (const el of $$('.plate .oat')) {
    if (!el.offsetParent || waiting(el)) continue;
    // in front of the links at the top; in the margin beside the others, or behind them where there is no margin
    const r = tight(el),
      up = el.closest('.top'),
      f = {
        x: up ? r.left - (small ? 21 : 27) : small ? r.right + 32 : r.left - 50,
        y:
          r.top +
          (up ? scrollY : above()) +
          Math.min(r.height, parseFloat(getComputedStyle(el).lineHeight) || 26) / 2,
        r: small ? 12 : up ? 13 : 17,
        seed: (el.textContent.length * 0.137) % 1,
        far: up ? 300 : 380,
        kin: 0,
      };
    if (!feed(plate.net, f)) continue;
    plate.oats.push(f);
    el.onfocus = () => (f.loved = true);
    el.onblur = () => (f.loved = false);
  }
};
// the word on the plate, or the picture of the app that replaced it
export const signFor = (app) => {
  const el = $('.sign');
  if (!el || !app) return null;
  const r = at(el);
  if (!r.w || !r.h) return null;
  // On its side a short plate travels with the text. The sign must
  // still be in sight below the links when a thumb reaches the arrows.
  if (plate.H <= 480 && plate.W > plate.H) {
    const bar = $('.studio .apps-nav');
    if (bar) {
      const row = at(bar);
      r.h = Math.min(r.h, plate.H * 0.2);
      const head = 66 + r.h * 0.2;
      r.y = Math.max(r.y, row.y + row.h + TOOL_SPACE - plate.H + head);
    }
  }
  return app === speller && after ? spell(after, r, before.length) : { ...mark(app, r), born: plate.net.t };
};
const studio = () => {
  const el = $('.grain'),
    sign = signFor(apps.app);
  plate.word = apps.app === speller && after ? sign : null;
  plate.sign = sign;
  if (sign) {
    plate.shapes.push(sign);
    plant(sign);
  }
  if (el) {
    const r = at(el),
      spot = [r.x + r.w / 2, r.y + r.h / 2];
    plate.bomb = {
      spot,
      x: spot[0],
      y: spot[1],
      r: r.w * 0.46,
      place: 'away',
      eaten: NEVER,
      bad: -1,
      ring: [],
    };
  }
  visit();
};
const visit = () => {
  plate.guest = null;
  if (guest === 'fizz' && plate.word) {
    const last = plate.word.homes.at(-1).mid,
      { y, h } = plate.word.rect;
    plate.guest = { x: last[0], y: y + h * 0.5, up: y + h * 0.065, r: Math.min(h * 0.26, 74) };
  }
};
const strip = () => {
  const { W, H, net, boxes } = plate,
    text = canvas.dataset.word,
    nav = 70,
    n = text ? 5 : 9,
    roll = rng(5);
  for (const el of $$('header a, nav a')) {
    const r = tight(el);
    if (r.width && r.top < H) boxes.push([r.left - 12, r.top - 8, r.right + 12, r.bottom + 8]);
  }
  block(net, boxes, []);
  if (text) {
    const w = Math.min(W * 0.8, H * 1.9, 900),
      h = Math.min(H * 0.56, w * 0.42),
      shape = spell(text, { x: (W - w) / 2, y: nav + (H * 0.92 - nav - h) / 2, w, h });
    plate.shapes.push(shape);
    plant(shape);
    hollow();
    spores(shape);
  }
  for (let i = 0; i < n; i++) {
    const f = {
      x: W * (0.06 + (0.88 * (i + 0.5)) / n),
      y: text ? (i % 2 ? H * 0.9 : nav) : nav + (H * 0.84 - nav) * (0.15 + 0.7 * roll()),
      r: 15,
      seed: roll(),
      far: 330,
      kin: 0,
    };
    if (feed(net, f)) plate.oats.push(f);
  }
  sow(net, W * 0.5, H * 0.6);
};
export const lay = () => {
  const { W, H } = plate,
    told = plate.given.some((o) => o.ready && o.told);
  Object.assign(plate, {
    boxes: [],
    shapes: [],
    oats: [],
    given: [],
    salt: [],
    bomb: null,
    guest: null,
    word: null,
    sign: null,
    air: null,
  });
  plate.long = band ? H : Math.ceil($('.studio').getBoundingClientRect().bottom + above() + H * 1.3);
  plate.net = grid(W, plate.long, clamp(W / 56, 15, 26), 11);
  if (band) return strip();
  wordBoxes();
  block(plate.net, plate.boxes, []);
  const names = $$('.first .grown').map((el) => spell(el.dataset.word, at(el)));
  for (const n of names) {
    plate.shapes.push(n);
    plant(n);
  }
  linkOats();
  studio();
  settle();
  block(plate.net, plate.boxes, solid());
  const treat = $('.treat');
  if (treat && !told) {
    const r = at(treat);
    plate.given.push(oat(r.x + r.w / 2, r.y + r.h / 2, { ready: true, r: r.w / 2, seed: 0.37 }));
  }
  // crumbs nobody sees, so that there is always a way on
  for (let y = H * 0.98, k = 0; y < plate.long - 40; y += Math.min(330, H * 0.42), k++)
    feed(plate.net, {
      x: W * (0.5 + 0.36 * Math.sin(k * 2.4 + 1)),
      y,
      far: Math.hypot(W * 0.52, 330),
      kin: 0,
      weight: 0.7,
    });
  hollow();
  names.concat(plate.sign ?? []).forEach(spores);
};
// when the page moves on from one app to the next: the words have moved, and the mould lets go of one picture and takes the next
export const change = (app) => {
  const { net, sign, bomb } = plate;
  if (sign) {
    plate.shapes = plate.shapes.filter((s) => s !== sign);
    if (!still) {
      const { x, y, w, h } = sign.rect;
      splash(x + w * 0.5, y + h * 0.5, { n: 22, fast: Math.min(600, w), up: 60, big: 3, last: 0.22 });
    }
  }
  // Exchange the whole set of link crumbs at once. Keep visitors' oats and the rest of the culture.
  const old = new Set(plate.oats);
  net.food = net.food.filter((f) => !old.has(f) && (!sign || f.shape !== sign));
  plate.oats = [];
  plate.boxes = [];
  wordBoxes();
  linkOats();
  const next = signFor(app);
  plate.word = apps.app === speller && after ? next : null;
  plate.sign = next;
  visit();
  forget();
  if (bomb) Object.assign(bomb, { place: 'away', bad: -1, comb: null });
  block(net, plate.boxes, solid());
  if (next) {
    next.replanted = net.t;
    next.seeds = next.many;
    plate.shapes.push(next);
    plant(next);
    spores(next);
  }
  hollow();
  noise('ooze');
};
