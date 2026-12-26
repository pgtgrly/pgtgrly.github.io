/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two canvases in metres: what is cut into a wall, and what is painted on it. carve.js turns them into stone; the blog's pages show the paint as it is.
import { SIGNS } from './signs.js';

// earth and glass pigments: red and yellow ochre, ground malachite, blue frit, chalk, lamp soot
export const PAINT = {
  red: '#a2432a',
  yellow: '#d8a23a',
  green: '#4e8a63',
  blue: '#2b5f92',
  white: '#e9dfc6',
  black: '#1d1712',
  ochre: '#bd7a2c',
  deep: '#16283f',
  orange: '#c9622a',
  teal: '#2c706c',
  man: '#9c4a2b',
  woman: '#d2a04c',
};

export class Wall {
  constructor(w, h, scale) {
    Object.assign(this, { w, h, W: Math.round(w * scale), H: Math.round(h * scale), k: scale });
    const make = () => {
      const c = document.createElement('canvas');
      c.width = this.W;
      c.height = this.H;
      const x = c.getContext('2d', { willReadFrequently: false });
      x.setTransform(scale, 0, 0, -scale, 0, this.H); // metres, up is up
      x.lineCap = 'butt';
      return x;
    };
    this.cut = make(); // red: cut deep. green: the sunk body of a sign. blue: a fine line
    this.cut.save();
    this.cut.setTransform(1, 0, 0, 1, 0, 0);
    this.cut.fillStyle = '#000';
    this.cut.fillRect(0, 0, this.W, this.H);
    this.cut.restore();
    this.cut.globalCompositeOperation = 'lighter';
    this.dye = make();
    this.spots = null; // give it a list and every sign writes down where it stands
    this.word = 0; // and to which word it belongs
    this.deep = false; // set it when something is cut in red: only then is it measured how far every point is from an edge
  }
  // draw with the same pen on both
  both(f) {
    for (const [x, name] of [
      [this.cut, 'cut'],
      [this.dye, 'dye'],
    ]) {
      x.save();
      f(x, name);
      x.restore();
    }
  }
  // one sign, `h` metres to the full square, standing at x, y
  sign(name, x, y, h, { flip = false, paint = 1 } = {}) {
    const s = SIGNS[name];
    this.spots?.push([this.word, x, y, (s.w * h) / 100, ((s.h ?? 100) * h) / 100]);
    this.both((c, on) => {
      c.translate(x + (flip ? (s.w * h) / 100 : 0), y);
      c.scale(((flip ? -1 : 1) * h) / 100, -h / 100);
      c.translate(0, -100);
      const dye = on === 'dye';
      if (dye) c.globalAlpha = paint;
      for (const [d, tone] of s.fill ?? []) {
        const p = new Path2D(d);
        c.fillStyle = dye ? PAINT[tone] : '#0f0';
        c.fill(p);
      }
      for (const [d, w, tone] of s.line ?? []) {
        c.lineWidth = w;
        c.strokeStyle = dye ? PAINT[tone] : '#0f0';
        c.stroke(new Path2D(d));
      }
      c.lineWidth = dye ? 0.9 : 1.6;
      c.strokeStyle = dye ? PAINT.black : '#00f';
      if (dye) c.globalAlpha = 0.55 * paint;
      for (const d of s.cut ?? []) c.stroke(new Path2D(d));
      if (dye) {
        c.globalAlpha = paint;
        c.fillStyle = PAINT.black;
        for (const [a, b, r] of s.ink ?? []) {
          c.beginPath();
          c.arc(a, b, r, 0, 7);
          c.fill();
        }
      }
    });
    return (s.w * h) / 100;
  }
  /* A figure out of parts laid one over another, h metres to its 100 units, feet at x, y. A part: { d, tone } is filled, { d, tone, line } is a stroke that wide, { d, fine } a thin dark line.
     sketch: only the first red outline of it, nothing carved. */
  figure(parts, x, y, h, { flip = false, sketch = false, paint = 1 } = {}) {
    this.both((c, on) => {
      const dye = on === 'dye';
      if (sketch && !dye) return;
      c.translate(x, y);
      c.scale(((flip ? -1 : 1) * h) / 100, -h / 100);
      c.translate(0, -100);
      c.lineJoin = c.lineCap = 'round';
      c.globalAlpha = dye ? paint : 1;
      for (const { d, tone, line, fine } of parts) {
        const p = new Path2D(d);
        if (sketch) {
          c.strokeStyle = PAINT.red;
          c.lineWidth = fine ? 0.5 : line ? Math.min(line, 1) : 0.9;
          c.stroke(p);
          continue;
        }
        if (fine) {
          c.strokeStyle = dye ? PAINT[tone ?? 'black'] : '#00f';
          c.lineWidth = fine;
          c.stroke(p);
        } else if (line) {
          c.strokeStyle = dye ? PAINT[tone] : '#0f0';
          c.lineWidth = line;
          c.stroke(p);
        } else {
          c.fillStyle = dye ? PAINT[tone] : '#0f0';
          c.fill(p);
          if (dye) {
            c.strokeStyle = '#4a1c10';
            c.lineWidth = 0.45;
            c.stroke(p);
          }
        }
      }
    });
  }
  // a stack of signs, one above another, in the middle of a square q metres wide
  stack(list, x, y, q, o) {
    const real = list.filter(Boolean).map((n) => ({ n, w: SIGNS[n].w, h: SIGNS[n].h ?? 100 }));
    const gap = 9;
    const tall = real.reduce((a, s) => a + s.h, 0) + gap * (real.length - 1);
    const k = Math.min(1, 100 / tall, 100 / Math.max(...real.map((s) => s.w)));
    let at = y + ((100 - tall * k) / 2 / 100) * q * (real.length > 1 || real[0].h < 60 ? 1 : 0);
    for (const s of real.reverse()) {
      this.sign(s.n, x + (q - (s.w * k * q) / 100) / 2, at, q * k, o);
      at += ((s.h + gap) * k * q) / 100;
    }
  }
  // squares of signs in a row: each square is a list of stacks that stand side by side
  squares(list, x, y, q, step, o) {
    list.forEach((sq, i) => {
      const n = sq.length;
      if (n === 1) this.stack(sq[0], x + i * step, y, q, o);
      else {
        const wide = sq.map((st) => Math.max(...st.map((s) => SIGNS[s].w)) + 6);
        const k = Math.min(1, 100 / wide.reduce((a, b) => a + b));
        let at = x + i * step + (q * (1 - (k * wide.reduce((a, b) => a + b)) / 100)) / 2;
        sq.forEach((st, j) => {
          for (const s of st) this.sign(s, at, y, q * Math.min(1, k * 1.02), o);
          at += (wide[j] * k * q) / 100;
        });
      }
    });
  }
}
