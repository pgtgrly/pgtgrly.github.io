/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing on the sky: stars aimed at the points of a letter, a word at once or as it is typed.
import { GLYPH } from './kit/strokes.js';
import { clamp } from './kit/shape.js';
import { SALT } from './stars.js';
import words, { before, after } from './words.js';
import { letter, wide } from './letters.js';

const STUDIO = (words.studio?.name || '').toUpperCase().replace(/[^A-Z]/g, '');

export const writing = {
  // a pattern shell: every star is aimed at a point of the drawing
  aim(row, x, y, size, o = {}) {
    const p = this.row[row] || row;
    if (!p) return;
    const T = o.rise ?? 1.0;
    const at = this.P(x, y, o.z ?? 0),
      life = o.life ?? 3.2;
    const go = () => {
      this.flash(at, 7, 1.6, 0.07);
      this.noise(at, 'burst', 0.5);
      return this.add({
        kind: 5,
        at,
        lamp: {
          p: at,
          c0: o.c0 || SALT.gold,
          c1: o.c1 || o.c0 || SALT.gold,
          I: 2.6,
          life,
          rise: 0.3,
          R: 34,
          fall: 2,
        },
        c0: o.c0 || SALT.gold,
        c1: o.c1 || o.c0 || SALT.gold,
        n: p.n,
        segs: 3,
        life,
        drag: o.drag ?? 5.5,
        g: (o.g ?? 3.0) * clamp(size / 45, 0.2, 1),
        shut: o.shut ?? 0.42,
        X: [p.row, size, 0, o.implode ?? 0],
        dark: o.dark ?? 0.46,
        gain: o.gain ?? 0.95,
        wide: o.wide ?? 2.3 * clamp(size / 55, 1, 1.8),
        stuff: o.stuff ?? 0,
        tag: o.tag,
      });
    };
    if (T > 0) {
      this.climb(at, T, { tail: 0.5, from: o.from && [...o.from] });
      this.later(T, go, true);
    } else return go();
  },
  // a word across the sky, all of it at once or letter after letter
  write(
    s,
    {
      y = 0.62,
      max = 0.27,
      w = 0.81,
      step = 0.05,
      delay = 0,
      c0 = SALT.gold,
      c1,
      life = 3.4,
      rise = 0.95,
      ...o
    } = {},
  ) {
    s = s.toUpperCase();
    const W = wide(s),
      h = Math.min(this.top * max, (this.half * 2 * w) / Math.max(W, 0.5));
    let x = (-W * h) / 2;
    [...s].forEach((c, i) => {
      const g = letter(c) || GLYPH[' '];
      if (this.row[c]) {
        const X = x + (g[0] * h) / 2;
        this.later(
          delay + i * step,
          () => this.aim(c, X, y * this.top, h, { c0, c1, life, rise, ...o }),
          true,
        );
      }
      x += ((c === ' ' ? 0.06 : g[0]) + 0.28) * h;
    });
    return { h, W: W * h };
  },
  /* typing: each key sends its own letter, and when you stop the whole word goes up together */
  // over the burning name, words go in the strip of sky above it
  clearOf() {
    if (this.cue || this.band) return {};
    const s = this.top - this.roof;
    return { y: (this.roof + s * 0.48) / this.top, max: (s * 0.66) / this.top, w: this.tall ? 0.86 : 0.66 };
  },
  key(c) {
    c = c.toUpperCase();
    const w = this.word;
    if (!letter(c)) return;
    if (this.now - w.at > 1.7 || w.s.length > 13) {
      w.s = '';
      w.x = -0.8 * this.half;
      w.row = 0;
      w.c = [
        [SALT.ice, SALT.white],
        [SALT.gold, SALT.gold],
        [SALT.pink, SALT.white],
        [SALT.green, SALT.gold],
        [SALT.orange, SALT.gold],
      ][this.turn++ % 5];
    }
    w.at = this.now;
    if (c === ' ' && !w.s) return;
    w.s += c;
    const above = !this.cue,
      sky = above && this.roof ? this.top - this.roof : 0,
      h = above && sky ? Math.min(sky * 0.62, this.half * 0.36) : Math.min(this.top * 0.22, this.half * 0.36),
      g = letter(c)[0];
    if (w.x + g * h > this.half * 0.86) {
      w.x = -0.8 * this.half;
      w.row = above ? 0 : 1 - w.row;
    }
    if (c !== ' ')
      this.aim(
        c,
        w.x + (g * h) / 2,
        above && sky ? this.roof + sky * 0.48 : this.top * (0.7 - 0.3 * w.row),
        h,
        { c0: w.c[0], c1: w.c[1], rise: 0.55, life: 2.6 },
      );
    w.x += (g + 0.28) * h;
  },
  whole(s) {
    s = s
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 !?.,'&+:/*#-]/g, '')
      .slice(0, 16);
    if (!s) return;
    this.retire();
    // at the studio's stop the picture that hung there comes back afterwards
    if (this.cue === 1) this.later(5.5, () => this.turnTo(this.shown));
    this.takes = (this.takes || 0) + 1;
    const t = s.replace(/[^A-Z]/g, '');
    this.busy = this.now + 4;
    if (t === 'BOOM' || t === 'BANG') {
      this.write(s, { c0: SALT.white, life: 2.2 });
      return this.later(2.6, () => this.salute(), true);
    }
    if (t === 'HEART' || t === 'LOVE')
      return this.aim('heart', 0, this.top * 0.62, Math.min(this.top * 0.5, this.half * 1.3), {
        c0: SALT.red,
        c1: SALT.pink,
        life: 3.6,
      });
    if (t === 'BOMB' || t === 'CRON' || (t.length > 5 && STUDIO.startsWith(t))) return this.mark();
    if (before && (t === before || t === after)) return this.spell();
    this.write(s, { c0: SALT.gold, c1: SALT.white, step: 0, life: 3.8, max: 0.3, ...this.clearOf() });
    this.later(
      1.0,
      () => {
        for (const k of [-1, 1])
          this.fire('willow', k * 0.72 * this.half, this.top * 0.8, { rise: 0.5, size: 0.8, gain: 0.7 });
      },
      true,
    );
  },
};
