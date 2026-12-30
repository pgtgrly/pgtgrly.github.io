/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet: where every hole is, track by track, and the table of them that the graphics card reads.
import { $, $$, band, canvas, paper } from './page.js';
import { cut, TISSUE, TRACKS } from './pictures.js';
import { Punch } from './punch.js';

export const OFF = 1700; // blank paper before the words begin: the piano writes down there what you play yourself
export const TAIL = 1500; // and this much of the tune after them, for whoever stays at the end
const LINE = 4; // the table has a row for every so many px of paper
const INK = '.leaf h2, .leaf p, .leaf a, .leaf button, .leaf [data-cut], .leaf .label, .leaf .apps';

export const TISSUES = new Float32Array(
  TISSUE.flatMap((c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.1)),
);

export class Roll {
  constructor(w) {
    this.w = w;
    this.tracks = [];
    this.long = 900;
    this.holes = 0;
    this.table = null;
  }
  // where a piece of the page is on the sheet
  at(el) {
    const b = el.getBoundingClientRect(),
      o = paper.getBoundingClientRect();
    return { x: b.left - o.left, y: b.top - o.top + OFF, w: b.width, h: b.height };
  }
  fill() {
    const { w } = this,
      { p } = w,
      eighth = p.phone ? 10.5 : 13.5;
    this.speed = (eighth * 164) / 30; // px of paper in a second, when it runs by itself
    const holes = band ? this.#strip(eighth) : this.#sheet(eighth);
    this.holes = holes.length;
    this.tracks = Array.from({ length: TRACKS }, () => []);
    for (const s of holes) this.tracks[s.t]?.push(s);
    this.tracks.forEach((l) => l.sort((a, b) => a.a - b.a));
    this.rows = Math.min(4096, Math.ceil((this.long + OFF + (band ? 400 : TAIL + 100)) / LINE));
    const d = new Float32Array(TRACKS * this.rows * 4);
    this.tracks.forEach((l, t) => this.#column(l, d, TRACKS, t));
    if (this.table) w.card.gl.deleteTexture(this.table);
    this.table = w.card.texture(TRACKS, this.rows, { ...w.card.table, data: d });
  }
  // an inner page: its name cut in the paper, or just the tune
  #strip(eighth) {
    const { p } = this.w,
      { word } = canvas.dataset,
      punch = (this.w.punch = new Punch(eighth, 0));
    this.long = 900;
    if (!word) return punch.holes(0, 900, () => false);
    const h = (p.by - p.yr) * 0.62;
    return cut(
      `word:${word}`,
      { x: p.mar + p.pit * 6, y: OFF + (p.by - p.yr - h) / 2, w: p.pit * 76, h },
      p.mar,
      p.pit,
    );
  }
  #sheet(eighth) {
    const { w } = this,
      { p } = w,
      punch = (w.punch = new Punch(eighth, OFF - eighth * 24));
    this.long = paper.getBoundingClientRect().height;
    const pictures = $$('[data-cut]', paper)
      .filter((e) => e.dataset.cut !== 'stage')
      .flatMap((e) => cut(e.dataset.cut, this.at(e), p.mar, p.pit).map((s) => punch.voice(s)));
    const ink = $$(INK, paper)
      .map((e) => this.at(e))
      .filter((b) => b.w > 2 && b.h > 2);
    if (p.phone) ink.push(this.#links());
    const busy = (t, a, b) => {
      const x = p.mar + t * p.pit;
      return ink.some(
        (k) => a < k.y + k.h + 6 && b > k.y - 6 && x > k.x - p.pit * 1.6 && x < k.x + k.w + p.pit * 0.8,
      );
    };
    return [
      ...pictures,
      ...punch.holes(OFF - eighth * 24, OFF + this.long + TAIL, busy),
      ...w.tape.punched(),
    ];
  }
  // on a phone the two links of every design lie on the strip above the bar when you arrive: no holes under them
  #links() {
    const { p } = this.w,
      b = $('.exits').getBoundingClientRect();
    return { x: b.left - p.PL, y: OFF + p.base - p.yr + b.top + scrollY, w: b.width, h: b.height };
  }
  // one track, written out line by line: the nearest hole to each line
  #column(list, d, wide, x) {
    if (!list.length) return;
    let i = 0;
    for (let j = 0; j < this.rows; j++) {
      const y = j * LINE + LINE / 2,
        far = (s) => Math.max(s.a - y, y - s.b, 0);
      while (i < list.length - 1 && far(list[i + 1]) <= far(list[i])) i++;
      const s = list[i],
        o = (j * wide + x) * 4;
      d[o] = s.a;
      d[o + 1] = s.b;
      d[o + 2] = s.c;
    }
  }
  again(t) {
    this.tracks[t].sort((a, b) => a.a - b.a);
    const d = new Float32Array(this.rows * 4);
    this.#column(this.tracks[t], d, 1, 0);
    this.w.card.write(this.table, t, 0, 1, this.rows, d);
    this.w.fresh.paper = true;
  }
  add(s) {
    this.tracks[s.t].push(s);
    this.again(s.t);
  }
  // the hole on this track that began last, at this place on the sheet
  under(t, y) {
    const l = this.tracks[t];
    if (!l?.length) return -1;
    let lo = 0,
      hi = l.length - 1;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      l[m].a <= y ? (lo = m) : (hi = m - 1);
    }
    return lo;
  }
}
