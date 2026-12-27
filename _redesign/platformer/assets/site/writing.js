/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page’s own words: measured where the browser put them, written there by hand, and the real text laid exactly over them.
import { V } from './kit/geo.js';
import { Drawing, TEXT, GREY, RED } from './pen.js';
import { apps } from './apps.js';
import { still } from './page.js';
import { tall, ink, cam, L, G } from './stage.js';
import { W, H } from './view.js';
import { settle } from './clocks.js';
const { abs } = Math;

/* words: the page's own text, measured where the browser put it and written there by hand */
export const boxes = [];
for (const b of L.boxes) {
  const el = document.querySelector(b.sel);
  if (!el) continue;
  el.style.width = b.w * 50 + 'px';
  el.style.setProperty('--fs', (b.fs || (tall ? 37 : 26)) + 'px');
  if (b.lh) el.style.lineHeight = b.lh * 50 + 'px';
  boxes.push({ ...b, el, key: '' });
}
// only what shows: the studio's other apps wait their turn, unseen
const shows = ({ parentElement: e }) =>
  !e.closest('.one-by-one .app:not([data-on])') &&
  (e.checkVisibility?.({ visibilityProperty: true }) ?? true);
export const write = (some = boxes) => {
  for (const b of some) {
    b.el.style.transform = 'none';
    b.key = '';
    if (b.h) {
      let k = b.fs || (tall ? 37 : 26);
      while (b.el.offsetHeight > b.h * 50 && k > (tall ? 25 : 17)) b.el.style.setProperty('--fs', --k + 'px');
    }
    if (!b.d) {
      b.d = new Drawing({ seed: 40 + boxes.indexOf(b), max: b.el.querySelector('.apps') ? 9000 : 0 });
      b.d.boil = 0;
    }
    const d = b.d.clear();
    // Addresses, titles and links are in permanent ink before this sheet comes into view.
    if (b.zone.i >= 2) d.t0 = 1e6;
    d.z = b.z;
    const base = b.el.getBoundingClientRect(),
      R = document.createRange(),
      walk = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
    b.w1 = base.width;
    b.h1 = base.height;
    b.words = [];
    const nodes = [];
    while (walk.nextNode())
      if (walk.currentNode.data.trim() && shows(walk.currentNode)) nodes.push(walk.currentNode);
    const X = (v) => b.x + (v - base.left) / 50,
      Y = (v) => b.y - (v - base.top) / 50;
    let order = 0;
    for (const n of nodes) {
      const P = n.parentElement,
        cs = getComputedStyle(P),
        fs = parseFloat(cs.fontSize),
        bold = +cs.fontWeight > 550,
        act = P.closest('a,button'),
        size = (fs * 0.6) / 50;
      let run = null;
      const under = () => {
        if (run && act) {
          d.clock = run.t;
          d.rule(run.x0, run.y - size * 0.3, run.x1, run.y - size * 0.3, {
            w: size * 0.085,
            ink: b.link ?? RED,
            kind: TEXT,
            wob: 0.02,
            press: 0.95,
            taper: 0.2,
          });
        }
        run = null;
      };
      for (const m of n.data.matchAll(/[^\s-]+-?|-/g)) {
        R.setStart(n, m.index);
        R.setEnd(n, m.index + m[0].length);
        const c = R.getClientRects()[0];
        if (!c) continue;
        const x0 = X(c.left),
          x1 = X(c.right),
          asc = (c.height - fs * 1.16) / 2 + fs * 0.86,
          y = Y(c.top + asc);
        if (run && abs(run.y - y) > 0.05) under();
        d.clock = order++ * 0.016 + (b.wait || 0) + (b.from || 0);
        d.speed = 220;
        const word = { x0, x1, y, size, s: m[0] };
        b.words.push(word);
        if (!b.own)
          d.text(m[0], x0, y, size, {
            w: size * (bold ? 0.165 : 0.115),
            ink: b.ink ?? (P.closest('.aside') ? RED : GREY),
          });
        run ? (run.x1 = x1) : (run = { x0, x1, y, t: d.clock });
      }
      under();
    }
    if (!b.m) {
      b.m = d.mesh();
      b.m.renderOrder = b.zone.i + 0.5;
      ink.add(b.m);
      b.zone.art.push(d);
    } else d.send();
    b.zone.onwords?.(b, G);
  }
};
// another app: its words are written where the last one's were
apps.words = async () => {
  const some = boxes.filter((b) => b.el.querySelector('.apps'));
  for (const b of some) b.from = -99; // it was on the next sheet all along
  write(some);
  if (still) settle();
};
// lay the real text exactly over the written text, through the same lens
const v3 = V(),
  spot = (x, y, z) => {
    v3.set(x, y, z).project(cam);
    return [(v3.x * 0.5 + 0.5) * W, (0.5 - v3.y * 0.5) * H];
  };
export const over = (b, on) => {
  const el = b.el;
  if (!on) {
    if (b.key !== 'off') {
      b.key = 'off';
      el.style.transform = 'translate(-200vw,0) scale(.1)';
    }
    return;
  }
  const w = b.w1,
    h = b.h1,
    x0 = b.x,
    y0 = b.y,
    x1 = x0 + w / 50,
    y1 = y0 - h / 50,
    p = [spot(x0, y0, b.z), spot(x1, y0, b.z), spot(x1, y1, b.z), spot(x0, y1, b.z)],
    key = p.map((a) => a.map((v) => Math.round(v * 2)).join()).join();
  if (key === b.key) return;
  b.key = key;
  const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = p,
    d1x = bx - cx,
    d1y = by - cy,
    d2x = dx - cx,
    d2y = dy - cy,
    sx = ax - bx + cx - dx,
    sy = ay - by + cy - dy,
    den = d1x * d2y - d2x * d1y,
    g = (sx * d2y - d2x * sy) / den,
    k = (d1x * sy - sx * d1y) / den;
  el.style.transform = `matrix3d(${[(bx - ax + g * bx) / w, (by - ay + g * by) / w, 0, g / w, (dx - ax + k * dx) / h, (dy - ay + k * dy) / h, 0, k / h, 0, 0, 1, 0, ax, ay, 0, 1].map((v) => +v.toFixed(9)).join()})`;
};
export const wrap = () => {
  for (const b of boxes) {
    const w = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT),
      T0 = [];
    while (w.nextNode()) if (w.currentNode.data.trim()) T0.push(w.currentNode);
    for (const n of T0) {
      const s = document.createElement('span');
      s.className = 'pr';
      n.replaceWith(s);
      s.append(n);
    }
  }
};
