/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page’s own words: measured where the browser put them, written there by hand, and the real text laid exactly over them.
import { V } from './kit/geo.js';
import { Drawing, TEXT, GREY, RED } from './pen.js';
import { apps } from './apps.js';
import { root, pinned, still } from './page.js';
import { tall, ink, cam, L, G } from './stage.js';
import { W, H, tape } from './view.js';
import { later } from './clocks.js';
const { abs } = Math;

/* words: the page's own text, measured where the browser put it and written there by hand */
export const boxes = [];
for (const b of L.boxes) {
  const el = document.querySelector(b.sel);
  if (!el) continue;
  boxes.push({ ...b, el, strip: el.querySelector('.apps-nav'), key: '' });
}
// only what shows: the studio's other apps wait their turn, unseen
const shows = ({ parentElement: e }) =>
  !e.closest('.one-by-one .app:not([data-on])') &&
  (e.checkVisibility?.({ visibilityProperty: true }) ?? true);
export function measureBoxes() {
  for (const b of boxes) {
    b.el.style.width = b.w * 50 + 'px';
    b.el.style.setProperty('--fs', (b.fs || (tall ? 37 : 26)) + 'px');
    if (b.lh) b.el.style.lineHeight = b.lh * 50 + 'px';
  }
}
export const write = (some = boxes) => {
  for (const b of some) {
    const app =
      b.sel === '.b-studio'
        ? apps.app?.spell?.length
          ? 'letters'
          : 'pin'
        : b.el.querySelector('.apps')
          ? apps.app
          : null;
    if (app && app === b.sheet) continue;
    b.sheet = app;
    b.el.style.transform = 'none';
    b.key = '';
    // Each pad uses the same width in centimetres. A return to this
    // sheet needs no layout reads or another pass through its strokes.
    const stored = app && b.pages?.get(app);
    if (stored) {
      b.el.style.setProperty('--fs', stored.size);
      b.w1 = stored.w;
      b.h1 = stored.h;
      b.words = stored.words;
      b.d.reuse(stored.lines);
      b.zone.onwords?.(b, G);
      continue;
    }
    if (b.h) {
      const least = tall ? 25 : 17,
        most = b.fs || (tall ? 37 : 26);
      const set = (v) => b.el.style.setProperty('--fs', v + 'px');
      // Measure only when necessary. A new card can be shorter too.
      set(most);
      if (b.el.offsetHeight > b.h * 50) {
        let lo = least,
          hi = most;
        while (hi - lo > 1) {
          const k = (hi + lo) >> 1;
          set(k);
          if (b.el.offsetHeight > b.h * 50) hi = k;
          else lo = k;
        }
        set(lo);
      }
    }
    if (!b.d) {
      // Both the pad and the sign change. Keep their backing arrays for the next sheet.
      const max = b.sel === '.b-studio' ? 6000 : app ? 9000 : 0;
      b.d = new Drawing({ seed: 40 + boxes.indexOf(b), max });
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
    if (app) {
      b.pages ??= new Map();
      const lines = d.snapshot();
      // Bound the cost even when a studio has many more titles.
      if (lines.byteLength <= (b.sel === '.b-studio' ? 352256 : 262144)) {
        if (b.pages.size >= 4) b.pages.delete(b.pages.keys().next().value);
        b.pages.set(app, {
          lines,
          words: b.words,
          size: b.el.style.getPropertyValue('--fs'),
          w: b.w1,
          h: b.h1,
        });
      }
    }
    b.zone.onwords?.(b, G);
  }
};
// another app: its words are written where the last one's were
// Hold the old ink until the last turn before a drawing. A fast string
// of taps needs one paper ball, one typesetting pass and one upload.
const notes = boxes.filter((b) => b.el.querySelector('.apps') || b.sel === '.b-studio');
let dirty = false;
apps.words = () => {
  if (!root.classList.contains('set')) return;
  dirty = true;
  if (still || pinned.at != null) later();
};
export const turnPage = () => {
  if (!dirty) return;
  dirty = false;
  for (const b of notes) {
    b.from = -99;
    if (b.sel !== '.b-studio') b.zone.turn?.();
  }
  write(notes);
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
  // A strip of tape hangs off the foot of the pad. Use the lens scale
  // here, instead of shrinking the finger targets with the handwriting.
  if (b.strip) {
    const a = spot(x0, y0 - b.h, b.z),
      c = spot(x1, y0 - b.h, b.z),
      kx = (c[0] - a[0]) / w,
      ky = (a[1] - p[0][1]) / (b.h * 50);
    if (kx > 0 && ky > 0) {
      const n = b.strip.childElementCount;
      const unit = 44 * Math.min(kx, ky);
      // Leave air between neighbours even at the slanted ends of the tape.
      const span = ((44 * n + tape.gap * (n - 1)) * kx) / unit;
      const room = (W - 22) / span;
      // Leave the torn edges on the desk. With more apps than will
      // fit, keep the arrows at full size and step through the pad.
      b.strip.classList.toggle('arrows-only', room < 45);
      const size = Math.max(45, Math.min(54, (c[0] - a[0]) / 7, room));
      const scale = size / unit;
      // On a short screen the tape must still clear the action row.
      const end = b.h * 50 + tape.drop / ky;
      const centre = !tall && (tape.centre || span * size > W * 0.42);
      const x = centre ? (b.zone.cx - x0) * 50 : w / 2;
      b.strip.style.transform = `translate(${x}px,${end}px) scale(${scale}) translate(-50%,-50%)`;
    }
  }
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
    // The shortcut row cannot measure ink once the real words go clear.
    if (b.sel === '.b-studio') b.el.setAttribute('data-menu-clear', '');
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
