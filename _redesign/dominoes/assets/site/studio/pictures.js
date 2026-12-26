/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the studio's field shows: the letters of a word game, or the mark of any other app, drawn large and read off as stones.
import { INK, BIG, sheet, read } from '../course/ink.js';
import { spelling, guest } from '../words.js';
import { draw } from '../marks.js';

const SQUAT = 1.32; // everybody sees the field from the side, so what is drawn on it is taller than it should be
const GROUNDS = [
  ['pale', 'white', 'mint'],
  ['yellow', 'orange', 'red'],
  ['navy', 'blue', 'white'],
  ['ivory', 'sky', 'blue'],
  ['pink', 'ivory', 'red'],
  ['mint', 'ivory', 'green'],
];

function rays(c, W, H, [a, b], n, turn, x = W / 2, y = H / 2) {
  c.fillStyle = INK[a];
  c.fillRect(0, 0, W, H);
  c.fillStyle = INK[b];
  for (let i = 0; i < n; i++) {
    const [p, q] = [turn + (i * 2 * Math.PI) / n, turn + ((i + 0.5) * 2 * Math.PI) / n];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(p) * W * 2, y + Math.sin(p) * W * 2);
    c.lineTo(x + Math.cos(q) * W * 2, y + Math.sin(q) * W * 2);
    c.fill();
  }
}
function rim(c, W, H, ink) {
  c.strokeStyle = INK[ink];
  c.lineWidth = 4 * BIG;
  c.strokeRect(0, 0, W, H);
}
const round = (c, x, y, w, h, r) => (c.beginPath(), c.roundRect(x, y, w, h, r), c.fill());

// the penguin that belongs to one of the games, in the corner
function penguin(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s * SQUAT);
  const oval = (ink, a, b, p, q) => (
    (c.fillStyle = INK[ink]),
    c.beginPath(),
    c.ellipse(a, b, p, q, 0, 0, 7),
    c.fill()
  );
  oval('orange', -0.22, 0.98, 0.2, 0.08);
  oval('orange', 0.22, 0.98, 0.2, 0.08);
  oval('navy', 0, 0.32, 0.56, 0.68);
  oval('navy', 0, -0.36, 0.46, 0.42);
  oval('white', 0, 0.45, 0.36, 0.5);
  oval('white', -0.17, -0.32, 0.2, 0.24);
  oval('white', 0.17, -0.32, 0.2, 0.24);
  oval('black', -0.12, -0.32, 0.07, 0.1);
  oval('black', 0.12, -0.32, 0.07, 0.1);
  oval('orange', 0, -0.13, 0.13, 0.08);
  c.restore();
}

/* a word in letter tiles, each on its own stone. late: how many letters at the end are new */
function word(c, W, H, text, late, font, loud) {
  rays(c, W, H, loud ? ['yellow', 'orange'] : ['pale', 'white'], loud ? 22 : 16, loud ? 0.07 : 0.2);
  if (loud) {
    c.fillStyle = INK.white;
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const [a, q] = [(i / 28) * Math.PI * 2, i % 2 ? 0.5 : 0.36];
      c.lineTo(W / 2 + Math.cos(a) * W * q, H / 2 + Math.sin(a) * H * q * 1.25);
    }
    c.fill();
  }
  const n = text.length;
  const space = BIG * 2;
  const w = Math.min((W - 12 * BIG) / n - space, H * 0.52);
  const h = Math.min(w * SQUAT, H * 0.66);
  const x0 = (W - n * (w + space) + space) / 2;
  const y0 = (H - h) / 2;
  const side = 2.4 * BIG;
  [...text].forEach((letter, i) => {
    const x = x0 + i * (w + space);
    const fresh = i >= n - late;
    c.fillStyle = INK.navy;
    round(c, x + side * 0.3, y0 + side, w, h, w * 0.16);
    c.fillStyle = INK[fresh ? 'red' : 'ivory'];
    round(c, x, y0, w, h, w * 0.16);
    c.save();
    c.font = font(400);
    c.fillStyle = INK[fresh ? 'white' : 'navy'];
    const m = c.measureText(letter);
    const [a, b] = [
      m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
      m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
    ];
    const [sy, sx] = [(h * 0.7) / a, Math.min((w * 0.74) / b, ((h * 0.7) / a) * 1.15)];
    c.translate(
      x + w / 2 - ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * sx,
      y0 + h * 0.15 + m.actualBoundingBoxAscent * sy,
    );
    c.scale(sx, sy);
    c.fillText(letter, 0, 0);
    c.restore();
  });
  rim(c, W, H, loud ? 'red' : 'green');
}
function mark(c, W, H, app, i, late) {
  const ground = GROUNDS[(i + 1 + (late ? 2 : 0)) % GROUNDS.length];
  rays(c, W, H, ground, 18 + i * 4, i);
  const s = H * 0.78;
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(1, SQUAT);
  c.fillStyle = INK[ground[0] === 'navy' ? 'black' : 'navy'];
  for (let k = 5; k > 0; k--) draw(c, app, k * BIG * 0.28, k * BIG * 0.45, s * 0.92);
  c.fillStyle = INK[ground[2]];
  draw(c, app, 0, 0, s * 0.92);
  c.restore();
  rim(c, W, H, ground[2]);
}

/* the picture of one app. late: a word game after its bang */
export function picture(app, i, late, cols, rows, font) {
  const c = sheet(cols * BIG, rows * BIG);
  const [W, H] = [cols * BIG, rows * BIG];
  const { before, after } = spelling(app);
  if (before && !late) word(c, W, H, before, 0, font, false);
  else if (after) word(c, W, H, after, after.length - before.length, font, true);
  else mark(c, W, H, app, i, late);
  if (before && i === 0 && guest === 'fizz') penguin(c, W - H * 0.17, H * 0.76, H * 0.12);
  return read(c);
}
