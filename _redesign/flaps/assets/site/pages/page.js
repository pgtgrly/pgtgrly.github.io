/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A page of the wall: what every module shows when nothing is going on. It lays the HTML's words out on the cards that spell them.
import { noise, clamp, smooth } from '../kit/shape.js';
import { C, dot, face, groundOf, inkOf, isLong, plate, solid, valueOf } from '../wall/paint.js';

const BIG = 1.5; // print larger than this stands on two pairs of rows
const ICON = 1.9; // room for the small hand or eye before a note, in letters' height

// how a note about the wall is printed: on a card of its own, so that it isn't taken for Pranav's words
export const NOTE = { on: 'cream', ink: 'night', size: 0.9, weight: 400, centre: false };

export class Page {
  ground = C.pink;
  ink = C.wine;
  side = 'coral'; // the paint inside the wall's boxes
  swell = 1.2;
  posters = []; // words as large as a poster: { text, x, y, w, h, ink, up }
  lines = [];
  figures = []; // what it has on the reel
  t = 0;

  constructor(wall, el) {
    this.wall = wall;
    this.el = el;
  }
  get grid() {
    return this.wall.grid;
  }
  get here() {
    return this.wall.cards.page === this;
  }
  one(selector) {
    return this.el.querySelector(selector);
  }
  all(selector) {
    return [...this.el.querySelectorAll(selector)];
  }

  /* what a page can say for itself */
  backdrop() {} // the ground, before anything else
  place() {} // where the words go
  pictures() {} // everything that has to be drawn first
  arrive() {} // the wall has just turned to it
  live() {} // each frame

  lay(sheet) {
    const { grid } = this;
    this.sheet = sheet;
    this.f = new Uint32Array(grid.N).fill(solid(this.ground));
    this.r = new Float32Array(grid.N);
    this.lines = [];
    this.backdrop();
    this.#lettering();
    this.place();
    this.#keepClear();
    this.drawn = false;
  }
  /* the poster, its letters standing out */
  #lettering() {
    if (!this.posters.length) return;
    this.mask = this.wall.print.mask(this.posters);
    for (const b of this.posters)
      this.box(b, (x, y, n) => {
        const inside = this.mask(x, y);
        if (inside) this.f[n] = face(3, this.sheet, this.ground, b.ink ?? this.ink);
        this.r[n] = ((b.up ?? 1.5) * inside) / 2;
      });
  }
  etch(...how) {
    const figure = this.wall.reel.etch(...how);
    this.figures.push(figure);
    return figure;
  }
  prepare() {
    if (this.drawn && !this.figures.some((figure) => figure.gone)) return;
    this.drawn = true;
    this.figures = [];
    const { board, print } = this.wall;
    if (this.posters.length) board.sheet(this.sheet, print.poster(this.posters));
    this.pictures();
    board.sheetsDone();
  }

  box({ x, y, w, h }, tell) {
    const { grid } = this;
    for (let j = Math.floor(y); j < y + h; j++)
      for (let i = Math.floor(x); i < x + w; i++) if (grid.has(i, j)) tell(i, j, grid.id(i, j));
  }
  /* dots of another paint that come and go over the ground */
  drift(paint, seed, most) {
    this.grid.every((x, y, n) => {
      const l = Math.round(clamp(noise(x * 0.05, y * 0.08, seed) * 9, 0, most));
      if (l) this.f[n] = dot(l, this.ground, paint);
    });
  }
  frame({ x, y, w, h }, paint, up = 1.7) {
    this.box({ x: x - 1, y: y - 1, w: w + 2, h: h + 2 }, (i, j, n) => {
      if (i >= x && j >= y && i < x + w && j < y + h) return;
      this.f[n] = solid(paint);
      this.r[n] = up;
    });
  }

  /* one of the page's own elements, printed on long cards at x, y and at most w wide. right: it ends w short of the edge there.
     on: a paint to stand on. others: what else it may say later. into: a list that takes the cards
     instead of the page. least: how wide its cards are, however short the words */
  say(
    el,
    { x, y, w, right = false, on, ink, size = 1, weight = 700, others = [], into, centre, least = 0 } = {},
  ) {
    if (!el) return { x, y, n: 0, rows: 0, end: y };
    const { print } = this.wall;
    const { cw, rh, W } = this.grid;
    const note = el.classList.contains('aside');
    const text = (el.dataset.text ??= (el.textContent || el.placeholder || '').trim().replace(/\s+/g, ' '));
    if (size > BIG) size = clamp((w - 0.3) / print.width(text), 1.2, size);
    const deep = size > BIG ? 2 : 1;
    const icon = note ? (print.size * size * ICON) / cw : 0;
    const said = print.split(text, w - icon, size, weight);
    const wide = (s) => print.width(s, size, weight);
    const n = Math.max(least, Math.ceil(icon + Math.max(...[...said, ...others].map(wide))));
    if (right) x = W - x - n;
    const paint = C[ink] ?? this.ink;
    const ground = C[on] ?? this.ground;
    centre ??= !!on && said.length < 2 && !/^H/.test(el.tagName);
    const indent = (s) => (centre ? (n - wide(s)) / 2 : right ? n - wide(s) : icon) * cw;
    const line = (s) => print.line({ text: s, x, wide: n, indent: indent(s), size, weight, deep });
    const cells = { x, y, n, rows: said.length * deep * 2, deep, ink: paint, ground, end: 0 };
    cells.end = y + cells.rows;
    el.cells = cells;
    el.says = Object.fromEntries([said[0], ...others].map((s) => [s, line(s)]));
    const ids = said.map((s, i) => (i ? line(s) : el.says[s]));
    if (deep < 2) this.lines.push(...ids);
    ids.forEach((id, j) => {
      for (let q = 0; q < deep * 2; q++) this.row(cells, y + j * deep * 2 + q, id + (q >> 1), q & 1, into);
    });
    this.#over(el, cells, said, { size, icon, side: centre ? 'center' : right ? 'right' : 'left' });
    el.style.cssText += `;font-weight:${weight};line-height:${deep * 2 * rh}px`;
    return cells;
  }
  row({ x, n, ground, ink }, y, line, half, into) {
    for (let i = -1; i <= n; i++) {
      if (!this.grid.has(x + i, y)) continue;
      const k = this.grid.id(x + i, y);
      const f = plate(line, half, ground, ink);
      if (into) into.push([k, f]);
      else this.f[k] = f;
      this.r[k] = 0;
    }
  }
  /* one line on its two rows of cards */
  strip(cells, y, line, into) {
    for (const q of [0, 1]) this.row(cells, y + q, line, q, into);
  }
  /* the HTML goes on top of its cards, unseen: to be picked, tabbed to and read aloud */
  #over(el, { x, y, n, rows }, said, { size, icon, side }) {
    const { cw, rh } = this.grid;
    const { print } = this.wall;
    // These exact lines were inked on the two halves of each card
    // above. The matching HTML stays transparent and selectable.
    el.setAttribute('data-painted', '');
    el.classList.add('said');
    el.style.cssText = `left:${x * cw}px;top:${y * rh}px;width:${n * cw + 1}px;height:${rows * rh}px;font-size:${print.size * size}px;padding-left:${icon * cw}px;text-align:${side}`;
    // Allow for the tilt of the wall in the corners. The app link
    // borrows its extra touch area from the lines above, never the dots.
    if ((this.grid.tall && el.matches('a,button')) || el.matches('.end a')) {
      const spare = Math.max(0, (this.grid.tall ? 47 : 51) - rows * rh);
      const above = el.matches('.studio .app a') ? spare : spare / 2;
      el.style.top = y * rh - above + 'px';
      el.style.height = rows * rh + spare + 'px';
      el.style.paddingBlock = above + 'px ' + (spare - above) + 'px';
    } else if (el.matches('.studio a,.studio button') && matchMedia('(pointer: coarse)').matches) {
      // A landscape phone has shallower rows. Take the extra space
      // above the line so the lower edge still clears the selector.
      const spare = Math.max(0, 52 - rows * rh);
      el.style.top = y * rh - spare + 'px';
      el.style.height = rows * rh + spare + 'px';
      el.style.paddingTop = spare + 'px';
    }
    const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    el.innerHTML = said.map(safe).join('<br>');
  }
  /* it says something else now, out of `others` */
  resay(el, text) {
    const c = el?.cells;
    if (!c || el.says[text] === undefined) return;
    el.setAttribute('aria-label', text);
    for (let q = 0; q < 2; q++)
      for (let i = -1; i <= c.n; i++) {
        const n = this.grid.id(c.x + i, c.y + q);
        this.f[n] = plate(el.says[text], q, c.ground, c.ink);
        if (this.here) this.wall.cards.set(n, this.f[n]);
      }
  }
  /* another ink for a line that is already there */
  reink(el, ink) {
    const c = el.cells;
    for (let j = 0; j < c.rows; j++)
      for (let i = -1; i <= c.n; i++) {
        const n = this.grid.id(c.x + i, c.y + j);
        const f = this.f[n];
        if (!isLong(f) || groundOf(f) !== c.ground || inkOf(f) === ink || el.beside?.(c.x + i, c.y + j))
          continue;
        this.f[n] = face(4, valueOf(f), c.ground, ink);
        if (this.here) this.wall.cards.set(n, this.f[n], (j >> 1) * 0.06);
      }
  }

  /* the swell keeps clear of the words and of whatever is marked still */
  #keepClear() {
    const { N, TW } = this.grid;
    const far = new Float32Array(N).fill(9);
    this.f.forEach((f, n) => isLong(f) && (far[n] = 0));
    for (const s of [1, -1])
      for (let k = 0; k < N; k++) {
        const n = s > 0 ? k : N - 1 - k;
        const x = (n % TW) - s;
        if (x >= 0 && x < TW) far[n] = Math.min(far[n], far[n - s] + 1);
        const up = n - s * TW;
        if (up >= 0 && up < N) far[n] = Math.min(far[n], far[up] + 1.25);
      }
    this.calm = far.map((d) => smooth(1, 6, d));
  }
  still(box) {
    this.box(box, (x, y, n) => (this.calm[n] = 0));
  }

  /* a drawing becomes part of the page. wave: the cards turn one after another, from one corner */
  hang(figure, i, x0, y0, { wave = false, ground = this.ground, interval = 0.022, direct = false } = {}) {
    const { cards } = this.wall;
    this.box({ x: x0, y: y0, w: figure.w, h: figure.h }, (x, y, n) => {
      const [a, b] = [x - x0, y - y0];
      const f = figure.face(i, a, b, ground);
      if (f < 0) return;
      const same = this.f[n] === f;
      this.f[n] = f;
      this.r[n] = figure.rise(i, a, b);
      this.calm[n] = 0;
      if (!this.here) return;
      const later = wave ? (a + (figure.h - b) * 0.6) * interval : (a * 0.4 + b) * 0.006;
      cards.to[n] = this.r[n];
      if (same && cards.want[n] === f) return;
      cards.want[n] = f;
      cards.due[n] = cards.time + later + Math.random() * 0.05;
      // The selected app goes straight on the next leaf. Extra turns
      // would briefly replace the emblem with unrelated characters.
      if (direct) {
        cards.quick[n] = 1;
        cards.spin[n] = 0;
      } else if (wave) cards.spin[n] = 1;
    });
  }
}
