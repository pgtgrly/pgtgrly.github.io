/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The book: which plates there are and where they lie, the first sheet that comes off its copper, and what the window shows of all that.
import { clamp, smooth } from './folio/sums.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const PAD = 0.12; // the canvas is a little taller than the window, so that quick scrolling never shows its end
const ROLL = [0.04, 0.5]; // while the sheet is being rolled off, as a part of that
const WIPE = [0.52, 0.92]; // and while the ink is wiped
const WAY = [-0.13, 0.9915]; // which way the sheet lies before it is rolled up
const HOLE = [0.965, 260, 2.6]; // a worm went straight through: how far across, how far down every opening, how wide

export class Book {
  constructor(press, canvas, sheets) {
    Object.assign(this, { press, canvas, sheets, parts: $$('.stop'), pinned: null, extras: [], y: 0 });
    this.first = sheets.find((s) => s.el.dataset.plate === 'name');
    this.rag = null;
    this.lamp = [0, 0];
  }
  measure({ still, soft }) {
    [this.W, this.H] = [document.documentElement.clientWidth, innerHeight];
    this.phone = this.W < 720;
    this.pad = Math.round(this.H * PAD);
    const most = soft ? 1 : 2;
    this.D = Math.min(devicePixelRatio || 1, most);
    const [w, h] = [Math.round(this.W * this.D), Math.round((this.H + this.pad * 2) * this.D)];
    if (this.canvas.width !== w || this.canvas.height !== h) [this.canvas.width, this.canvas.height] = [w, h];
    this.canvas.style.width = `${w / this.D}px`;
    this.canvas.style.height = `${h / this.D}px`;
    const y = scrollY;
    // The sheet and its copper occupy one extra screen, measured with the browser bars in place.
    this.long =
      still || !this.first
        ? 0
        : Math.max(0, this.parts[0].offsetHeight - this.first.el.parentElement.offsetHeight);
    this.tops = this.parts.map((el) => el.getBoundingClientRect().top + y);
    this.ends = this.parts.map((el) => el.getBoundingClientRect().bottom + y);
    this.end = document.documentElement.scrollHeight;
    for (const s of this.sheets) {
      s.measure(this.D, y, this.phone);
      // the first plate stays where it is while the page goes by under it
      if (s === this.first) s.home = s.rect[1] - Math.min(y, this.long);
    }
    this.holes = this.tops.map((t) => t + HOLE[1]);
    // the last leaf ends where the endpaper begins, and the label is pasted on that
    const label = $('.label')?.getBoundingClientRect();
    this.last = this.tops.at(-1);
    this.label = label ? [label.left, label.top + y, label.width, label.height] : [0, 0, 0, 0];
    this.marble?.measure([0, this.last - 12, this.W, this.end - this.last + 12], this.D);
  }
  // how far the first sheet has come off, 0 to 1
  peel(y) {
    return this.long ? clamp(y / this.long) : 0;
  }
  // which stop, and how far on the way to the next
  at(y) {
    const m = this.stops;
    let i = 0;
    while (i < m.length - 1 && y >= m[i + 1]) i++;
    return i + (i < m.length - 1 ? clamp((y - m[i]) / Math.max(1, m[i + 1] - m[i])) : 0);
  }
  get stops() {
    const most = this.end - this.H;
    return this.tops.map((t, i) => (i ? Math.min(most, t + (i === 1 ? 24 : this.phone ? 30 : 60)) : 0));
  }
  scroll(u) {
    const m = this.stops;
    const i = clamp(Math.floor(u), 0, m.length - 1);
    return i < m.length - 1 ? m[i] + (m[i + 1] - m[i]) * (u - i) : m[i];
  }
  // the canvas goes along with the page, so that pictures and words never part; while the first sheet is held it stays with the window
  place(y) {
    this.y = Math.round(y * this.D) / this.D;
    const held = this.long > 0 && y > 0 && y < this.long;
    if (held !== this.pinned) {
      this.pinned = held;
      this.canvas.classList.toggle('held', held);
    }
    this.canvas.style.transform = held ? `translateY(${-this.pad}px)` : `translateY(${this.y - this.pad}px)`;
    // where the first plate is just now
    const f = this.first;
    if (f) f.rect[1] = f.home + Math.min(this.y, this.long);
  }
  // the tissue lies over a plate until it has come far enough up the window
  guards(still) {
    for (const s of this.sheets) {
      if (s.plate.guard === false) {
        s.turned = 1;
        continue;
      }
      const top = s.rect[1] - this.y;
      const from = this.H * (this.phone ? 0.9 : 1.04);
      // A second row of prints often shares the same spread on a wide page.
      // Peel the tissues as that row enters, before readers stop to look at the plate.
      const over = Math.max(this.H * (this.phone ? 0.4 : 0.275), 200);
      const t = still ? 1 : clamp((from - top) / over);
      s.lifted = t !== s.turned;
      s.turned = t;
    }
  }
  draw() {
    const { press, W, H, D, pad, y } = this;
    const view = [0, y - pad, W, H + pad * 2];
    press.page(
      [view[0], view[1], this.canvas.width / D, this.canvas.height / D],
      [this.canvas.width, this.canvas.height],
      W,
    );
    const p = this.peel(y);
    const bottom = view[1] + view[3];
    const paperEnd = this.last ?? this.end;
    const next = this.tops[1] ?? this.end;
    const off = this.long && y < next + pad && p > ROLL[0];
    const holes = this.holes;
    const long = this.sheets.find((s) => s.prints.length > 1);
    this.fold = long ? [long.rect[1], long.rect[3] / long.prints.length, long.prints.length, 1] : null;
    const fold = this.fold;
    if (off) this.unroll(p, view);
    else if (view[1] < (this.long ? next : paperEnd))
      press.sheet([0, view[1], W, Math.min(bottom, this.long ? next + 12 : paperEnd) - view[1]], {
        holes,
        fold,
        hole: [W * HOLE[0], 0, HOLE[2], 0],
      });
    if (this.long && bottom > next)
      press.sheet([0, Math.max(view[1], next), W, Math.min(bottom, paperEnd) - Math.max(view[1], next)], {
        holes,
        fold,
        hole: [W * HOLE[0], 0, HOLE[2], 0],
        edge: [1, next, 0, 0],
      });
    for (const s of this.sheets) {
      if (off && s === this.first) continue;
      this.print(s, view);
    }
    if (this.marble && bottom > this.last) this.close(view);
    for (const more of this.extras) more(view, y);
    for (const s of this.sheets) {
      if (s.turned >= 1 || s.turned < 0 || (off && s === this.first)) continue;
      const [x, t, w, h] = s.rect;
      if (t > bottom || t + h < view[1] || !s.prints[0].pictures) continue;
      const each = h / s.prints.length;
      const m = this.phone ? 8 : 14;
      const { over } = s;
      press.tissue([x - m, t - m - over, w + m * 2, each + m * 2 + over], {
        print: s.prints[0],
        plate: [x, t - over, w, each + over],
        turn: smooth(0, 1, s.turned),
        dark: s.plate.dark ?? 0,
        seen: smooth(1, 0.9, s.turned),
      });
    }
    this.lens?.draw(press);
  }
  // the endpaper, and the label on it
  close(view) {
    const { press, marble, label, last } = this;
    const { rect } = marble;
    const t = marble.out.t;
    // under the ragged edge of the last leaf, so it is laid first and the leaf's end again over it
    press.marbled([0, Math.max(view[1], rect[1]), this.W, view[1] + view[3] - Math.max(view[1], rect[1])], {
      t,
      rect,
      label,
      top: last,
    });
    press.sheet([0, rect[1] - 2, this.W, 14 + 2], {
      edge: [1, rect[1] - 40, last, 1],
      holes: this.holes,
      hole: [this.W * HOLE[0], 0, HOLE[2], 0],
    });
    press.sheet(label, { frame: label });
  }
  print(s, view) {
    const [x, y, w, h] = s.rect;
    const n = s.prints.length;
    const each = h / n;
    s.prints.forEach((print, i) => {
      const top = y + i * each;
      if (!print.pictures || top > view[1] + view[3] + 30 || top + each < view[1] - 30) return;
      const m = 10;
      const over = i ? 0 : s.over;
      const [a, b] = [i ? 0 : m + over, i < n - 1 ? 0 : m];
      this.press.sheet([x - m, top - a, w + m * 2, each + a + b], {
        print,
        plate: s.rect,
        tex: [x, top - over, w, each + over],
        dark: s.plate.dark,
        fold: this.fold,
        holes: this.holes,
        hole: [this.W * HOLE[0], 0, HOLE[2], 0],
      });
    });
  }
  // the first sheet is rolled off its copper, and then the copper is wiped clean
  unroll(p, view) {
    const { press, W, H, first } = this;
    const top = Math.min(this.y, this.long);
    const roll = clamp((p - ROLL[0]) / (ROLL[1] - ROLL[0]));
    const r = Math.min(W, H) * 0.13;
    const long = H + 60;
    const half = (Math.abs(WAY[0]) * W + Math.abs(WAY[1]) * long) / 2;
    const F =
      half + 4 - (half * 2 + r + 8) * (roll < 0.5 ? 2 * roll * roll : 1 - 2 * (1 - roll) * (1 - roll));
    const mid = [W / 2, top + long / 2];
    const line = [mid[0] + WAY[0] * (F + r), mid[1] + WAY[1] * (F + r)];
    if (!first?.prints[0].pictures) return;
    press.bed(
      [
        0,
        Math.max(view[1], 0),
        W,
        Math.min(view[1] + view[3], (this.tops[1] ?? 1e9) + 14) - Math.max(view[1], 0),
      ],
      {
        print: first.prints[0],
        plate: first.rect,
        clean: clamp((p - WIPE[0]) / (WIPE[1] - WIPE[0])),
        lamp: [this.lamp[0], this.lamp[1] + top],
        roll: roll < 1 ? [...line, ...WAY] : [0, top - 4000, 0, 1],
        rag: this.rag?.t,
      },
    );
    if (roll < 1)
      press.sheet([0, top, W, long], {
        print: first.prints[0],
        plate: first.rect,
        dark: first.plate.dark,
        curl: [...WAY, F, r],
        holes: this.holes,
        hole: [W * HOLE[0], 0, HOLE[2], 0],
      });
  }
  // it leaves its copper just now
  rolling(p) {
    return this.long > 0 && p > ROLL[0] && p < ROLL[1];
  }
}
export const wiping = (p) => p > ROLL[1] - 0.03;
