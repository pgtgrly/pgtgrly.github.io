/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of a stop, painted on the walls behind them. They are taken exactly where the browser has set them and drawn as white on black, so that the room can carry them as paint.
import { STUDIO, pose } from './places.js';

const shown = (e) => {
  const s = getComputedStyle(e);
  return s.display !== 'none' && s.visibility !== 'hidden';
};
function paintWords(cv, copy, W, H, k = 1.5) {
  const w = Math.round(W * k),
    h = Math.round(H * k);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const x = cv.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  x.setTransform(k, 0, 0, k, 0, 0);
  x.fillStyle = x.strokeStyle = '#fff';
  x.textBaseline = 'alphabetic';
  const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    cs = new Map(),
    css = (e) => cs.get(e) || (cs.set(e, getComputedStyle(e)), cs.get(e));
  for (const b of copy.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (r.width < 2 || !shown(b)) continue;
    x.fillStyle = '#fff';
    x.fillRect(r.left, r.top, r.width, r.height);
    x.fillStyle = x.strokeStyle = '#000';
    // an arrow, or a dot
    const arrow = b.querySelector('svg path'),
      m = arrow?.getScreenCTM();
    if (m) {
      x.save();
      x.setTransform(k * m.a, k * m.b, k * m.c, k * m.d, k * m.e, k * m.f);
      x.lineWidth = 2.6;
      x.stroke(new Path2D(arrow.getAttribute('d')));
      x.restore();
    } else if (b.classList.contains('dot')) {
      x.lineWidth = 2;
      x.beginPath();
      x.arc(r.left + r.width / 2, r.top + r.height / 2, 4, 0, 7);
      if (b.hasAttribute('aria-current')) x.fill();
      else x.stroke();
    }
  }
  while (walk.nextNode()) {
    const t = walk.currentNode,
      e = t.parentElement;
    if (!t.data.trim() || e.closest('.vh')) continue;
    const s = css(e);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const inv = e.closest('button');
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    x.fillStyle = inv ? '#000' : '#fff';
    const a = e.closest('a'),
      m = x.measureText('Hg'),
      up = m.fontBoundingBoxAscent,
      all = up + m.fontBoundingBoxDescent;
    for (const q of t.data.matchAll(/\S+/g)) {
      range.setStart(t, q.index);
      range.setEnd(t, q.index + q[0].length);
      const rs = range.getClientRects();
      if (!rs.length) continue;
      const r = rs[0],
        y = r.top + (r.height - all) / 2 + up;
      x.fillText(q[0], r.left, y);
      if (a) {
        const px = parseFloat(s.fontSize),
          last = q.index + q[0].length >= t.data.trimEnd().length;
        x.fillRect(r.left, y + px * 0.13, r.width + (last ? 0 : px * 0.24), Math.max(1.2, px * 0.07));
      }
    }
  }
}

/* two walls' worth: the words of the place you are leaving, and of the one you are coming to */
export class Paint {
  constructor(w) {
    this.w = w;
    this.lens = w.hall.cam.projectionMatrix.clone();
    this.pads = [0, 1].map(() => document.createElement('canvas'));
    this.again();
  }
  again() {
    this.on = [-1, -1];
  }
  /* i: the stop, k: how much of the paint is there */
  words(i, k) {
    const { hall, copies, W, H, small, layout } = this.w,
      pad = i & 1;
    if (this.w.panels || i > copies.length - 1 || !k || (this.changing && i === STUDIO)) {
      hall.paint(pad, null, null, 0);
      return;
    }
    if (this.on[pad] === i) {
      hall.paint(pad, null, null, k);
      return;
    }
    this.on[pad] = i;
    const pixels = hall.basic ? 1.35e6 : 2.1e6;
    paintWords(this.pads[pad], copies[i], W, H, Math.min(small ? 2 : 1.5, Math.sqrt(pixels / (W * H))));
    hall.eye(pose(layout, i, i, 0), this.lens);
    hall.paint(pad, this.pads[pad], this.lens, k);
  }
  /* the words themselves are moving: no paint until they have come to rest */
  hold() {
    const { w } = this;
    clearTimeout(this.timer);
    this.changing = !w.still;
    if (!this.changing) return;
    // One invalidation after the app has settled, even if the tab slept.
    this.timer = setTimeout(() => {
      this.changing = false;
      this.again();
      w.dirty = true;
    }, 460);
  }
}
