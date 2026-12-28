/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands for an app: its mark, or the letters of its word on tiles, made of strips and packed with coils.
// One app goes and the next one comes out of the same coils: they roll up small, slide over, and open again.
import { Sheet } from './sheet.js';
import { square } from './crew.js';
import { release } from '../gpu.js';
import { Field } from '../letters/field.js';
import { Fill } from '../letters/fills.js';
import { strokes, LETTERS } from '../letters/alphabet.js';
import { loops } from '../marks.js';
import { spelling } from '../words.js';
import { shelf } from '../ink.js';
import { clamp } from '../kit/shape.js';

const { max, min } = Math;
const TOYS = [
  ['#ffd23c', '#ff8a2a', '#e8324a', '#8a1a6a'],
  ['#a6f0d4', '#22b8b0', '#1470b8', '#2a2f8c'],
  ['#ffd0a6', '#ff7a5c', '#d8306a', '#6a1f8c'],
  ['#d6f08a', '#5cb84a', '#0f8a78', '#0f4a6e'],
  ['#ffe0ec', '#f486b8', '#9a52d0', '#3a3a9c'],
].map((c) => shelf(c, 40));
const [DARK, CREAM, RED] = ['#2a1238', '#fff1da', '#e23a3a'];

class Mark extends Sheet {
  constructor(box, x, y, w, t, app, i, late, sizes) {
    super(box, sizes, 300 + i);
    Object.assign(this, { x, y, w, tall: t });
    const { before, after } = spelling(app);
    const word = late ? after : before;
    if (word) this.#word(word, word.length - before.length, i);
    else this.#mark(app, i, late);
    this.done();
    for (const s of this.strips) s.live.full = s.live.long;
  }
  // the outline from the data, y up, 1 high
  #mark(app, i, late) {
    const { u, x, y, h } = this;
    const s = min(this.w, this.tall);
    const shapes = loops(app, 1.6).map((l) => l.map(([a, b]) => [(a + 0.5) * s, (b + 0.5) * s]));
    const field = Field.inside(shapes, s, max(s / 102, 2.4 * max(0.7, u)));
    const dye = { attract: 0, orbit: 4, pour: 1 }[app.motion] ?? i;
    const ink = TOYS[(dye + (late ? 2 : 0)) % TOYS.length];
    const put = (p) => p.map(([a, b]) => [a + x - s / 2, b + y - s / 2]);
    for (const l of field.lines(0, 2.5)) this.strip(put(l), { a: DARK, h: h * 1.55, gap: 2.4 * u, open: -1 });
    for (const l of field.lines(2.4 * u, 2.5)) this.strip(put(l), { a: CREAM, h: h * 1.3, gap: 2.4 * u });
    this.#pack(field, x - s / 2, y - s / 2, s, ink, s * 0.085);
  }
  #pack(field, x, y, s, ink, r) {
    const { u, random } = this;
    const fill = new Fill(field, [], { r, edge: 4 * u, u, random });
    fill.rest(1, 0.1, 500);
    for (const c of fill.list) {
      const t = 1 - c.y / s + (random() - 0.5) * 0.12;
      const a = ink(clamp(t), (random() - 0.5) * 0.06);
      this.coil({ ...c, x: c.x + x, y: c.y + y, a, b: ink(clamp(t + 0.1), 0.05), split: 0.45 });
    }
  }
  /* late: how many letters at the end are new */
  #word(word, late, i) {
    const { u, h } = this;
    const n = word.length;
    const gap = 9 * u;
    const fit = (rows, per = Math.ceil(n / rows)) =>
      min((this.w - gap * (per - 1)) / per, (this.tall - gap * (rows - 1)) / rows, 190 * u);
    const rows = fit(2) > fit(1) ? 2 : 1;
    const per = Math.ceil(n / rows);
    const size = fit(rows);
    [...word].forEach((letter, k) => {
      const row = Math.floor(k / per);
      const inRow = row === rows - 1 ? n - per * (rows - 1) : per;
      const cx = this.x + ((k % per) - (inRow - 1) / 2) * (size + gap);
      const cy = this.y + ((rows - 1) / 2 - row) * (size + gap);
      const fresh = k >= n - late;
      const frame = square(cx, cy, size, size, size * 0.16);
      const inside = square(cx, cy, size - 5 * u, size - 5 * u, size * 0.15);
      this.strip(frame, { a: fresh ? RED : DARK, h: h * 1.5, gap: 2.4 * u, open: -1 }, true);
      this.strip(inside, { a: CREAM, h: h * 1.25, gap: 2.4 * u }, true);
      const [lh, lw] = [size * 0.7, min(size * 0.74, size * 0.64 * (LETTERS[letter]?.wide ?? 0.8))];
      const s = strokes(letter, lw, lh, min(lw * 0.22, lh * 0.155), 0.66);
      const field = new Field(s, lw, lh, 1.8 * max(0.6, u), 6);
      const [x, y] = [cx - lw / 2, cy - lh / 2];
      for (const l of field.lines(0, 2.5))
        this.strip(
          l.map(([a, b]) => [a + x, b + y]),
          { a: fresh ? RED : DARK, h: h * 1.35, gap: 2.4 * u },
        );
      this.#pack(field, x, y, lh, TOYS[(i + (fresh ? 2 : 0)) % TOYS.length], lw * 0.15);
      // a row of small rolls holds the letter in its tile
      const ground = Field.of(size, size, 2.6 * max(0.7, u), (a, b) => {
        const [p, q] = [a - size / 2, b - size / 2];
        const edge = size / 2 - 5.5 * u - max(Math.abs(p), Math.abs(q));
        return min(edge, -field.depth(p + lw / 2, q + lh / 2) - 2.4 * u, 40);
      });
      const pack = new Fill(ground, [], { r: size * 0.075, edge: 0.4 * u, u, random: this.random });
      pack.rest(1, 0.3, 600);
      for (const c of pack.list)
        this.coil({
          ...c,
          x: c.x + cx - size / 2,
          y: c.y + cy - size / 2,
          a: '#fffaf0',
          b: '#f3e2c4',
          split: 0.5,
          h: h * 0.8,
        });
    });
  }
}
export class Marks {
  constructor(box, place, list, sizes) {
    Object.assign(this, { box, place, list, sizes, i: 0, late: false });
    this.made = new Map();
    // Studio.select lays out the current app once, including after a resize.
  }
  #make(i, late) {
    const key = i * 2 + Number(late);
    if (!this.made.has(key)) {
      if (this.made.size === 5) {
        const oldest = this.made.keys().next().value;
        const s = this.made.get(oldest);
        for (const map of [...Object.values(s.coils.maps), s.ribbons.map]) release(map);
        this.made.delete(oldest);
      }
      this.made.set(key, new Mark(this.box, ...this.place, this.list[i], i, late, this.sizes));
    }
    return this.made.get(key);
  }
  ready(i) {
    return this.made.has(i * 2);
  }
  turn(i, late, quick = false) {
    if (!this.list[i]) return;
    this.i = i;
    this.late = late;
    this.now = this.#make(i, late);
    const { springs, strips, x, y } = this.now;
    for (const s of strips) {
      s.live.front = 1e9;
      s.live.back = -1;
    }
    springs.home();
    if (quick) return;
    const role = this.list[i].motion;
    // Newly placed rolls come from the poles, from a carousel, or from
    // above. The thin edge is already legible while the inside opens.
    for (let k = 0; k < springs.n; k++) {
      const c = springs.list[k];
      const dx = c.x - x,
        dy = c.y - y;
      const fromX = role === 'attract' ? Math.sign(dx) * 22 : role === 'orbit' ? -dy * 0.16 : dx * 0.06;
      const fromY = role === 'pour' ? 16 + 8 * Math.sin(k) : role === 'orbit' ? dx * 0.16 : 0;
      springs.set(k, 0.66, fromX, fromY);
    }
    springs.letGo();
  }
  tick(dt) {
    return this.now.tick(dt);
  }
  get sheets() {
    return [this.now];
  }
}
