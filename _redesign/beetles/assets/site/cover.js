/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cabinet lid is lettered in polished shell. Both the serif cuts and the grip of the gold rim survive at phone size.
import words from './words.js';
import { wash, paper, place, sin, cos, min, max, ease } from './paintbox.js';
import { insect, pin } from './beetle.js';
import { gold, low } from './chitin.js';
import { measureAt, sparkle, spray, sides } from './cabinet.js';

const FONT = 180,
  TRACK = 11,
  DIM = 153;
const base = document.createElement('canvas');
base.width = base.height = 1;
const measure = base.getContext('2d');
function relief(text) {
  const letters = Array.from(text.toUpperCase());
  const ruler = measure;
  const family = FONT + 'px "Marcellus SC",serif';
  ruler.font = family;
  let advance = 0;
  const xs = letters.map((glyph) => {
    const x = advance;
    advance += ruler.measureText(glyph).width + TRACK;
    return x;
  });
  advance -= TRACK;
  const w = advance + 30,
    h = DIM + 19;
  const row = paper(
    w,
    h,
    (c) => {
      c.font = family;
      c.translate(14, 142);
      const draw = (mode, y = 0) => letters.forEach((glyph, i) => c[mode](glyph, xs[i], y));
      const edge = (paint, width, y = 0) => {
        c.strokeStyle = paint;
        c.lineWidth = width;
        draw('strokeText', y);
      };
      edge('#070211b5', 12, 9);
      edge('#070211', 9, 5);
      edge('#5f2c1a', 7, 4);
      edge(gold(c, 1, -129, 100, 6), 5);
      edge('#161630', 2.6);
      c.fillStyle = wash(
        c,
        0,
        -131,
        2,
        3,
        '#fffbb8',
        '#ffcb58',
        '#cb8436',
        '#9dffd7',
        '#cff289',
        '#1ba999',
        '#226083',
        '#e29942',
        '#f9f2b3',
        '#9de5a5',
      );
      draw('fillText');
      c.fillStyle = wash(
        c,
        0,
        -80,
        w,
        142,
        '#9bffcc90',
        '#26eded22',
        '#fff5ba85',
        '#ffba4046',
        '#52ccc58a',
        '#fffca358',
      );
      draw('fillText');
      c.translate(0, -1.25);
      edge('#fffbd09e', 1.7);
    },
    low ? min(1, 1220 / w) : min(1.23, 1940 / w),
  );
  return { row, w, h };
}

function lettering(split) {
  const name = words.name.trim().split(/\s+/);
  const rows = (split && name.length > 1 ? [name.shift(), name.join(' ')] : [name.join(' ')]).map(relief);
  const W = max(...rows.map((r) => r.w)),
    H = rows.length * DIM + 19;
  return (c, w, h, bottom, t) => {
    const k = min(w / W, h / H);
    const top = bottom - H * k;
    place(c, 0, top, 0, k, () => {
      rows.forEach(({ row, w, h }, i) => {
        c.drawImage(row, -w * 0.5, i * DIM, w, h);
        sparkle(c, w * (i ? 0.06 : -0.395), i * DIM + 22, 16, 0.28 + 0.51 * max(0, sin(t * 1.9)) ** 9);
      });
    });
    return top;
  };
}
function herald(c, x, y, a, name, k) {
  place(c, x, y, a, k, () => {
    c.save();
    c.globalAlpha *= 0.7;
    spray(c);
    c.restore();
    place(c, 0, 5, 0, 0.42, () => pin(c, name));
  });
}
export function lid() {
  const letteringByWidth = {};
  let raised = true,
    before = 1,
    start = -5;
  function position(s) {
    const to = raised ? 1 : 0;
    return s.calm ? to : before + (to - before) * ease((s.t - start) / 0.79);
  }
  return {
    tap(s) {
      before = position(s);
      raised = !raised;
      start = s.t;
    },
    draw(s, w, h) {
      const { c } = s,
        t = s.calm ? 0.83 : s.t,
        portrait = h > w * 1.035,
        two = portrait || w / h < 1.35;
      const title = (letteringByWidth[two] ??= lettering(two));
      const top = title(c, w * (two ? 0.96 : 0.89), h * (two ? 0.345 : 0.244), h * 0.5, t);
      const band = top + h * 0.5,
        y = (top - h * 0.5) * 0.5;
      const open = position(s),
        lift = sin(open * Math.PI);
      const k = min(w / 685, band / (portrait ? 477 : 459));
      const r = min(band * 0.477, w * 0.43, k * 341);
      c.save();
      c.translate(0, y);
      measureAt(c, r, 0.12 + open * 0.38 + 0.045 * sin(0.4 * t));
      if (w > k * 1060) {
        const margin = w * 0.37;
        const scale = min(band / 653, (margin - 337 * k) / 140);
        for (const d of sides) {
          herald(
            c,
            margin * d,
            -6,
            d * (0.11 + 0.04 * sin(0.58 * t + d) + 0.37 * lift),
            d < 0 ? 'ruby' : 'lapis',
            scale,
          );
        }
      }
      place(c, 0, 4 * k - 5 * k * lift, 0.02 * cos(t * 0.97), k * (1 + 0.078 * (1 - open)), () =>
        insect(c, 'jade', t, {
          open,
          flight: lift * 0.93,
          gait: 0.135 + lift * 0.33,
          foil: (1 - open) * 0.87,
        }),
      );
      for (const d of sides)
        sparkle(
          c,
          d * k * (30 + 82 * open),
          k * (13 - 66 * open),
          max(7, 20 * k),
          0.07 + 0.77 * max(0, sin(1.26 * t + d * 1.2)) ** 9,
        );
      c.restore();
    },
  };
}
