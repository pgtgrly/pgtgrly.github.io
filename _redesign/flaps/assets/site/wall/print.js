/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything lettered: small print on long cards, words as large as a poster, and words out of little blocks.
import { body, font } from '../faces.js';
import { clamp } from '../kit/shape.js';
import { ink, write } from '../kit/strokes.js';
import { face, solid } from './paint.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

// what the cards that rattle past have on them: the shader's alphabet, 32 to a row
const CHARS = ' !"#%&\'()*+,-./0123456789:;?@ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzéŕ’“”…•→ü';
const PLUMP = 0.235; // how thick a poster's strokes are, for their height

const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
const reading = (c) => c.getContext('2d', { willReadFrequently: true });

export class Print {
  lines = [];
  reset(grid, board) {
    this.grid = grid;
    this.board = board;
    this.lines = [];
    this.size = grid.rh * 1.25; // of ordinary print, in pixels
    this.sheet = { width: Math.round(grid.tall ? 640 : 1344) };
    this.sheet.height = Math.round((this.sheet.width * grid.vh) / grid.vw);
    this.ruler ??= canvas(1, 1).getContext('2d');
    board.letters(this.#alphabet());
  }
  #alphabet() {
    const w = 64;
    const h = Math.round(64 * this.grid.ch);
    const c = canvas(w * 32, h * 8);
    const x = reading(c);
    x.textAlign = 'center';
    x.font = font(h * 0.8, 700);
    [...CHARS].forEach((l, i) => {
      x.save();
      x.translate(((i % 32) + 0.5) * w, (Math.floor(i / 32) + 0.765) * h);
      x.scale(Math.min(1, (w * 0.92) / Math.max(1, x.measureText(l).width)), 1);
      x.fillText(l, 0, 0);
      x.restore();
    });
    return c;
  }

  /* how wide a line of small print is, in modules */
  width(text, size = 1, weight = 700) {
    this.ruler.font = font(this.size * size, weight, body);
    return this.ruler.measureText(text).width / this.grid.cw;
  }
  split(text, wide, size, weight) {
    const lines = [];
    for (const word of text.split(' ')) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && this.width(longer, size, weight) <= wide) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines;
  }
  /* gives a line its place on the sheet of print and says which one that is. Lines that are not above each other share one.
     deep: how many pairs of rows it is high. draw: something else than words */
  line({ text = '', x, wide, indent = 0, size = 1, weight = 700, deep = 1, draw }) {
    const it = { text, x, wide, indent, size, weight, draw, deep };
    if (deep > 1) {
      const first = this.lines.length;
      for (let i = 0; i < deep; i++) this.lines.push([{ ...it, middle: deep / 2 - i }]);
      return first;
    }
    it.middle = 0.5;
    const free = (l) => l.every((q) => q.deep === 1 && (q.x + q.wide + 1 < x - 1 || x + wide + 1 < q.x - 1));
    let k = this.lines.findIndex(free);
    if (k < 0) k = this.lines.push([]) - 1;
    this.lines[k].push(it);
    return k;
  }
  /* all the lines there are, printed on one sheet */
  press() {
    const { vw, rh, cw } = this.grid;
    if (!this.lines.length) this.lines.push([]);
    const k = Math.min(
      (lowPower ? 1480 : 2048) / vw,
      lowPower ? 1.2 : Math.max(1.6, devicePixelRatio || 1),
      (lowPower ? 2304 : 4096) / (this.lines.length * 2 * rh),
    );
    const row = Math.max(1, Math.min(Math.round(2 * rh * k), Math.floor(4096 / this.lines.length)));
    const c = canvas(Math.round(vw * k), row * this.lines.length);
    const x = reading(c);
    x.scale(k, k);
    x.strokeStyle = '#fff';
    x.lineWidth = this.size * 0.028;
    this.lines.forEach((list, i) => {
      for (const q of list) {
        x.save();
        x.beginPath();
        x.rect((q.x - 1) * cw, (i * row) / k, (q.wide + 2) * cw, row / k);
        x.clip();
        x.translate(q.x * cw + q.indent, ((i + q.middle) * row) / k);
        if (q.draw) q.draw(x, { cw, rh });
        else {
          x.font = font(this.size * q.size, q.weight, body);
          const low = this.size * q.size * 0.358;
          x.fillText(q.text, 0, low);
          if (q.weight < 700) x.strokeText(q.text, 0, low); // thin letters get a little more ink
        }
        x.restore();
      }
    });
    this.board.print(c, this.lines.length);
  }

  /* words as large as a poster, each in its box: { text, x, y, w, h, gap } in modules */
  poster(words, { width, height } = this.sheet) {
    const c = canvas(width, height);
    const x = reading(c);
    const [a, v] = [width / this.grid.W, height / this.grid.H];
    x.strokeStyle = x.fillStyle = '#fff';
    for (const word of words) {
      const [w, h] = [word.w * a, word.h * v];
      let gap = word.gap ?? 0.26;
      let strokes;
      let thick;
      for (let k = 0; k < 4; k++) {
        strokes = write([word.text], { height: 1, gap });
        thick = Math.min(h * PLUMP, (w / strokes.box.w) * 0.27);
        if (!word.gap && word.text.length > 1)
          gap = clamp((thick * 1.32) / ((w - thick) / strokes.box.w), 0.2, 0.6);
      }
      const at = [(word.x + word.w / 2) * a, (word.y + word.h / 2) * v];
      ink(x, strokes, ...at, (w - thick) / strokes.box.w, h - thick, thick);
    }
    return c;
  }
  /* for each module: is it inside such letters (2), on their edge (1) or outside (0) */
  mask(words) {
    const { W, H } = this.grid;
    const small = canvas(W * 3, H * 3);
    const x = reading(small);
    x.imageSmoothingQuality = 'high';
    const full = this.poster(words);
    x.drawImage(full, 0, 0, W * 3, H * 3);
    full.width = full.height = 1;
    const d = x.getImageData(0, 0, W * 3, H * 3).data;
    return (cx, cy) => {
      let n = 0;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) n += d[(cx * 3 + i + (cy * 3 + j) * W * 3) * 4 + 3] || 0;
      return n < 160 ? 0 : n > 2140 ? 2 : 1;
    };
  }
  /* the same out of six little blocks a card, ready at once: for what the visitor types */
  blocks(words) {
    const { W, H } = this.grid;
    const c = this.poster(words, { width: W * 2, height: H * 3 });
    const d = reading(c).getImageData(0, 0, W * 2, H * 3).data;
    return (cx, cy, ground, paint) => {
      let m = 0;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++)
          if (d[(cx * 2 + i + (cy * 3 + j) * W * 2) * 4 + 3] > 120) m |= 1 << (i + j * 2);
      return m === 0 ? solid(ground) : m === 63 ? solid(paint) : face(2, m, ground, paint);
    };
  }
}
