/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is on the page: the panels with their crooked corners, the windows some of them are cut into, and every balloon.
import { clamp } from './kit/shape.js';

const LEVEL = '0,0 0,0 0,0 0,0';
const MODES = { say: 0, cap: 1, burst: 2 };
const JOLT = 15; // how far a corner may move when the page has been blown up
const dice = (i) => (((Math.sin(i * 91.7) * 43758.5) % 1) + 1) % 1;

const cuts = (el, k) => (el.dataset.cut || LEVEL).split(' ').map((p) => p.split(',').map((n) => n * k));
const corners = (el, r, k, jolt) => {
  const c = cuts(el, k);
  return [
    [r.x + c[0][0] + jolt(0), r.y + c[0][1] + jolt(1)],
    [r.x + r.w + c[1][0] + jolt(2), r.y + c[1][1] + jolt(3)],
    [r.x + r.w + c[2][0] + jolt(4), r.y + r.h + c[2][1] + jolt(5)],
    [r.x + c[3][0] + jolt(6), r.y + r.h + c[3][1] + jolt(7)],
  ];
};

/* a ruler that measures from the top left of the comic */
const ruler = (box) => {
  const o = box.getBoundingClientRect();
  return (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };
};

/* fills in x, y, w, h, polys, mids and gut for every panel. wide: the window's width. blown: after the bang */
export function panels(box, views, wide, blown) {
  const at = ruler(box);
  const k = clamp(wide / 1280, 0.42, 1.1);
  views.forEach((v, n) => {
    const r = at(v.el);
    const wins = [...v.el.querySelectorAll('.win')];
    const jolt = (i) => (o) => (blown ? (dice(n * 17 + i * 5 + o) - 0.5) * JOLT * k : 0);
    Object.assign(v, r, { m: Math.round((v.el.dataset.m || 26) * clamp(k, 0.6, 1)) });
    if (!wins.length) {
      v.polys = [corners(v.el, { ...r, x: 0, y: 0 }, k, jolt(0))];
      return;
    }
    const inner = wins.map((el) => {
      const w = at(el);
      return { ...w, x: w.x - r.x, y: w.y - r.y };
    });
    v.polys = wins.map((el, i) => corners(el, inner[i], k, jolt(i)));
    // the middle of each window, and of each gutter between two, from 0 to 1 across the panel
    v.mids = inner.map((w) => (w.x + w.w / 2) / r.w);
    v.gut = inner.slice(1).map((w, i) => (w.x + inner[i].x + inner[i].w) / 2 / r.w);
  });
}

/* every balloon, caption and sign that is on the page now */
export function balloons(box, views) {
  const at = ruler(box);
  return [...box.querySelectorAll('[data-say]')]
    .filter((el) => el.offsetParent && el.dataset.say !== 'none')
    .map((el, i) => ({
      el,
      ...at(el),
      mode: MODES[el.dataset.say],
      col: (el.dataset.col || '0,0,0').split(',').map(Number),
      seed: i * 3.1,
      view: views.find((v) => v.el.contains(el)),
      m: el.dataset.say === 'cap' ? 5 : 8, // how far its line may stick out
      from: el.dataset.from, // who says it: a name in the panel's `anchor`
      linked: el.dataset.link !== undefined, // it carries on from the one before
    }));
}
