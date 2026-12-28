/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A dark keyline, beaten gold and ivory left bare on the paper.
import words from './words.js';
import { bloom, brush, line, min, max, oval, place, random, wash, TAU } from './paintbox.js';

const navy = '#091f33',
  cream = '#fff1c1';
export function metal(c, x, y, X, Y) {
  return wash(c, x, y, X, Y, '#9d622a', '#f3ba49', '#ffe9a3', '#ce8723', '#ffdb79', '#93561d');
}
export function sparkle(c, x, y, r, ink) {
  place(c, x, y, 0, r, () =>
    brush(c, 'M0 -1 Q.06 -.13 .71 0 Q.06 .09 0 1 Q-.1 .11 -.71 0 Q-.1 -.11 0 -1Z', ink),
  );
}
export function flecks(c, w, h) {
  const rand = random(310);
  const unit = min(w, h);
  for (let i = 0; i < 15; i++) {
    const x = rand() * w,
      y = rand() * h;
    for (let j = 0; j < 56; j++) {
      const k = rand() * rand();
      const r = (0.00063 + 0.0025 * k) * unit;
      oval(
        c,
        x + (rand() - 0.5) * unit * 0.21,
        y + (rand() - 0.5) * unit * 0.11,
        r,
        r * (0.57 + rand()),
        i % 2 ? '#ffec9eb3' : '#f5ad38cb',
      );
    }
  }
}
function corner(c) {
  brush(c, 'M0 0H100Q81 2 74 8C37 38 38 8 28 28C7 38 40 37 8 74Q2 81 0 100Z', navy, '#f9c359', 1.75);
  const leaf = metal(c, 0, 0, 57, 67);
  for (let i = 0; i < 2; i++) {
    line(c, 'M.4 82 Q35 42 12 32C-3 23 2 19 15 19C28 19 40 17 49 12', leaf, 2.2);
    brush(c, 'M9 61C15 40 2 37 9 26Q11 37 14 40Q19 47 9 61', leaf);
    brush(c, 'M5 5C12 5 10 4 16 14Q6 16 5 5', cream);
    c.transform(0, 1, 1, 0, 0, 0);
  }
  sparkle(c, 21, 21, 7, cream);
}
export function border(c, w, h) {
  const side = min(w, h);
  const e = max(1, side / 400);
  const gold = metal(c, 0, 0, w, h);
  for (const [offset, thick, col] of [
    [4.8, 10, navy],
    [1.3, 2.2, gold],
    [6.1, 1, '#ecc272'],
    [9.5, 1.8, gold],
  ]) {
    c.strokeStyle = col;
    c.lineWidth = thick * e;
    const d = offset * e;
    c.strokeRect(d, d, w - 2 * d, h - 2 * d);
  }
  for (let i = 0; i < 4; i++) {
    place(c, i === 1 || i === 2 ? w : 0, i >= 2 ? h : 0, (i * TAU) / 4, e, () => {
      c.translate(6, 6);
      c.scale(side < 316 ? 0.47 : 0.72, side < 316 ? 0.47 : 0.72);
      corner(c);
    });
  }
}
function arabesque(c, x, y, size, turn) {
  place(c, x, y, turn, size / 340, () => {
    const gold = metal(c, -127, -7, 161, 11);
    for (let side = 0; side < 2; side++) {
      for (const [width, ink] of [
        [8, navy],
        [3.5, gold],
      ]) {
        line(c, 'M0 24 C15 5 44 -1 61 7 C77 16 106 23 124 3Q144 -8 168 4', ink, width);
        line(c, 'M61 7 C29 -11 78 -35 81 -10C88 19 23 -9 52 -15', ink, width);
      }
      brush(c, 'M3 15Q12 -20 35 -23C18 -8 33 -2 3 15Z', gold, navy, 1.62);
      brush(c, 'M95 12Q107 -7 128 -8Q118 8 95 12Z', gold, navy, 1.6);
      oval(c, 145, 12, 4, 4, cream, 0, navy, 1);
      c.scale(-1, 1);
    }
    brush(c, 'M0 -36C-10 -16 -14 -14 0 8C14 -14 10 -16 0 -36Z', '#be341c', cream, 2);
    sparkle(c, 0, -13, 8, cream);
  });
}
const face = (n) => '700 ' + n + 'px "Cormorant Infant", Georgia, serif';
export function signature(c, w, h) {
  flecks(c, w, h);
  const side = min(w, h);
  const text = words.name.trim().split(/\s+/);
  const rows = w / h > 1.88 || text.length < 2 ? [words.name] : [text[0], text.slice(1).join(' ')];
  c.font = face(140);
  const length = max(...rows.map((row) => c.measureText(row).width / 140));
  const size = min((w * 0.83) / length, h * (rows.length === 2 ? 0.434 : 0.799));
  const mid = h / 2;
  const span = size * 0.87;
  c.save();
  c.translate(w * 0.5, mid);
  c.scale(w * 0.57, min(0.52 * h, size * rows.length * 0.77));
  c.fillStyle = bloom(c, 0, 0, 1, '#071931dd', '#03193792', '#03172f00');
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = face(size);
  const fill = wash(c, 0, mid - span, 0, mid + span, '#fff8d9', '#fff9df', '#ffd979');
  const gilt = metal(c, 0, 0, w, h);
  rows.forEach((row, i) => {
    const x = w / 2;
    const y = mid + (i - (rows.length - 1) / 2) * span + size * 0.235;
    for (const [sw, dy, ink] of [
      [0.139, 0.036, '#051928e6'],
      [0.114, 0.021, '#8c2416'],
      [0.093, 0, gilt],
      [0.064, 0, navy],
    ]) {
      c.lineWidth = size * sw;
      c.strokeStyle = ink;
      c.strokeText(row, x, y + dy * size);
    }
    c.fillStyle = fill;
    c.fillText(row, x, y);
  });
  const space = (h - span * rows.length) / 2;
  if (space > side * 0.132) {
    const y = max(0.073 * h, space * 0.53);
    arabesque(c, w / 2, y, min(side * 0.51, space * 2.5), 0);
    arabesque(c, w / 2, h - y, min(side * 0.51, space * 2.5), Math.PI);
  }
  border(c, w, h);
}
