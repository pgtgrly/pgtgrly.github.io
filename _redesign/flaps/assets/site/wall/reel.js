/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drawn figures cut up for the wall. Every card can hold only two paints, so each piece of a drawing keeps the two it needs most and the
// line between them. The pieces lie in one long reel, and any card can show any piece: that is how a figure walks across the wall.
import { REEL } from './board.js';
import { NAME, PAL, piece, solid } from './paint.js';

const NOTHING = PAL.length; // where the drawing leaves the wall as it is
const RGB = PAL.map((hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)));

const near = new Uint8Array(1 << 18).fill(255); // a colour, and the paint closest to it
const paintOf = (r, g, b) => {
  const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
  let best = near[key];
  if (best === 255) {
    let least = Infinity;
    RGB.forEach((q, i) => {
      const e = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2;
      if (e < least) [least, best] = [e, i];
    });
    near[key] = best;
  }
  return best;
};

/* some drawings of the same size, one after another on the reel */
export class Figure {
  gone = false; // another one lies on its place on the reel: it has to be drawn again
  constructor(it) {
    Object.assign(this, it); // w, h, first, high; pairs: the two paints of each piece; most: which of them there is more of
    this.size = it.w * it.h;
  }
  #at(i, x, y, turned) {
    return i * this.size + (turned ? this.w - 1 - x : x) + y * this.w;
  }
  /* the face of one piece on that ground, or -1 where there is nothing */
  face(i, x, y, ground, turned = false) {
    const k = this.#at(i, x, y, turned);
    const [a, b] = [this.pairs[k * 2], this.pairs[k * 2 + 1]];
    if (a === NOTHING && b === NOTHING) return -1;
    if (a === b) return solid(a);
    return piece(this.first + k, a === NOTHING ? ground : a, b === NOTHING ? ground : b, turned);
  }
  /* how far it stands out there: by what it is painted with, or by a rule of its own */
  rise(i, x, y, turned = false) {
    if (typeof this.high === 'function') return this.high(turned ? this.w - 1 - x : x, y, i);
    const k = this.#at(i, x, y, turned);
    const paint = this.pairs[k * 2 + this.most[k]];
    return paint === NOTHING ? 0 : (this.high[NAME[paint]] ?? this.high.rest ?? 0);
  }
}

export class Reel {
  #next = 0;
  #film = new Uint8Array(0);
  #sheet = document.createElement('canvas');
  #there = []; // [figure, its first row, the row after its last]
  constructor(board) {
    this.board = board;
  }
  clear() {
    for (const [figure] of this.#there) figure.gone = true;
    this.#next = this.#there.length = 0;
    this.#sheet.width = this.#sheet.height = 1;
  }
  /* w, h: its size in cards. ch: how high a card is when it is 1 wide. drawings: each draws on a sheet whose shorter side runs
     from -1 to 1, and is told how far the sheet reaches. high: paints and how far they stand out, or a rule */
  etch(w, h, ch, drawings, high = {}) {
    const cells = w * h * drawings.length;
    const rows = Math.ceil(cells / REEL.cols);
    if (this.#next + rows > REEL.rows) this.#next = 0; // full: the oldest pictures go
    const [top, low] = [this.#next, this.#next + rows];
    const first = top * REEL.cols;
    this.#next = low;
    this.#there = this.#there.filter(([figure, a, b]) => !(figure.gone = a < low && b > top));
    // The board consumes a negative in one upload. Keep a strip for
    // ordinary changes of picture, never a second complete reel.
    const bytes = REEL.cols * REEL.w * rows * REEL.h;
    let film = this.#film;
    if (film.length < bytes) {
      film = new Uint8Array(bytes);
      if (bytes <= 1024 * 1024) this.#film = film;
    } else film.fill(0, 0, bytes);
    const pairs = new Uint8Array(cells * 2);
    const most = new Uint8Array(cells);
    drawings.forEach((draw, i) =>
      cut(sheetOf(this.#sheet, w, h, ch, draw), w, h, i * w * h, film, pairs, most),
    );
    this.board.drawn(first, rows, film);
    const figure = new Figure({ w, h, first, pairs, most, high });
    this.#there.push([figure, top, low]);
    return figure;
  }
}

function sheetOf(c, w, h, ch, draw) {
  if (c.width !== w * REEL.w) c.width = w * REEL.w;
  if (c.height !== h * REEL.h) c.height = h * REEL.h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.save();
  x.clearRect(0, 0, c.width, c.height);
  x.beginPath();
  const half = Math.min(w, h * ch) / 2;
  x.translate(c.width / 2, c.height / 2);
  x.scale(half * REEL.w, (half * REEL.h) / ch);
  draw(x, w / 2 / half, (h * ch) / 2 / half);
  x.restore();
  return x.getImageData(0, 0, c.width, c.height).data;
}

const count = new Uint16Array(NOTHING + 1);
function cut(d, w, h, from, film, pairs, most) {
  const wide = w * REEL.w;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const start = (i * REEL.w + j * REEL.h * wide) * 4;
      count.fill(0);
      for (let y = 1; y < REEL.h; y += 2)
        for (let x = 1; x < REEL.w; x += 2) {
          const o = start + (x + y * wide) * 4;
          count[d[o + 3] < 128 ? NOTHING : paintOf(d[o], d[o + 1], d[o + 2])]++;
        }
      let [a, b] = [0, -1];
      for (let q = 1; q < count.length; q++) if (count[q] > count[a]) a = q;
      for (let q = 0; q < count.length; q++)
        if (q !== a && count[q] > 1 && (b < 0 || count[q] > count[b])) b = q;
      const k = from + i + j * w;
      most[k] = b >= 0 && b < a ? 1 : 0;
      if (b < 0) b = a;
      if (b < a) [a, b] = [b, a];
      pairs[k * 2] = a;
      pairs[k * 2 + 1] = b;
      if (a !== b) line(d, start, wide, a, b, film, k);
    }
}
/* how much of the second paint there is, dot by dot */
function line(d, start, wide, a, b, film, k) {
  const long = REEL.cols * REEL.w;
  const to = (k % REEL.cols) * REEL.w + Math.floor(k / REEL.cols) * REEL.h * long;
  const A = RGB[a];
  const B = b === NOTHING ? A : RGB[b];
  const v = [0, 1, 2].map((q) => B[q] - A[q]);
  const length = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1;
  for (let y = 0; y < REEL.h; y++)
    for (let x = 0; x < REEL.w; x++) {
      const o = start + (x + y * wide) * 4;
      const t =
        b === NOTHING
          ? 1 - d[o + 3] / 255
          : d[o + 3] < 128
            ? 0
            : ((d[o] - A[0]) * v[0] + (d[o + 1] - A[1]) * v[1] + (d[o + 2] - A[2]) * v[2]) / length;
      film[to + x + y * long] = t <= 0 ? 0 : t >= 1 ? 255 : t * 255;
    }
}
