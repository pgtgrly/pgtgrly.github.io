/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of a leaf, close up: cells side by side, each with its green lenses. The works are in the lens in the middle.
import { TAU, between, dice, disc, down, eyes, oval, thin } from './draw.js';

const R = 132; // half as wide as a cell
export const LENS = 25; // half as high as the lens in the middle
const TILT = -0.18;

const cells = [];
for (let row = -4; row <= 4; row++)
  for (let i = -5; i <= 5; i++) {
    const x = (i + (row % 2 ? 0.5 : 0)) * R * 1.8,
      y = row * R * 1.55,
      n = cells.length,
      mid = !row && !i;
    cells.push({
      x,
      y,
      n,
      mid,
      edge: Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * TAU + TAU / 12,
          far =
            R *
            between(
              Math.round(x + Math.cos(a) * R) * 0.13 + Math.round(y + Math.sin(a) * R) * 0.37,
              0.86,
              0.98,
            );
        return [Math.cos(a) * far, Math.sin(a) * far];
      }),
      lenses: Array.from({ length: mid ? 7 : 5 + (n % 3) }, (_, k) => {
        const a = (k / (mid ? 7 : 5 + (n % 3))) * TAU + dice(n) * 2;
        return [Math.cos(a) * R * 0.56, Math.sin(a) * R * 0.52, between(k + n * 9, 19, 26), a + 1.57];
      }),
    });
  }

export function skinOf(c, s, z, time) {
  c.fillStyle = down(c, 0, s.H, '#2f9f52', '#1c7a4c');
  c.fillRect(0, 0, s.W, s.H);
  const { near } = s;
  for (const q of new Set([c, near])) {
    q.save();
    q.translate(s.W / 2, s.H / 2);
    q.scale(z, z);
  }
  const w = s.W / 2 / z + R * 1.2,
    h = s.H / 2 / z + R * 1.2;
  c.lineJoin = 'round';
  for (const q of cells) {
    if (Math.abs(q.x) > w || Math.abs(q.y) > h) continue;
    const trace = (k, dy = 0) => {
      c.beginPath();
      for (const [a, b] of q.edge) c.lineTo(q.x + a * k, q.y + b * k + dy);
      c.closePath();
    };
    const tone = ['#6fd45e', '#7fdc62', '#63cb5c'][q.n % 3];
    c.lineWidth = 34;
    for (const [k, dy, colour] of [
      [0.86, 7, '#2a8a4c'],
      [0.86, 0, '#c4f58a'],
      [0.8, 1, tone],
    ]) {
      trace(k, dy);
      c.fillStyle = c.strokeStyle = colour;
      c.fill();
      c.stroke();
    }
    oval(c, q.x - R * 0.3, q.y - R * 0.5, R * 0.34, R * 0.11, thin('#ffffff', 0.28), -0.35);
    if (q.mid) mid(c);
    else if (q.n % 2) {
      disc(c, q.x + 8, q.y + 6, 30, '#7a3fd0');
      disc(c, q.x + 4, q.y + 2, 25, '#9d63f0');
      disc(c, q.x + 6, q.y + 4, 10, '#d3bcff');
    } else disc(c, q.x, q.y, 34, thin('#d8ffe9', 0.35));
    for (const [i, [a, b, r, turn]] of q.lenses.entries())
      lens(
        near,
        q.x + a + Math.sin(time * 0.6 + i + q.n) * 3,
        q.y + b + Math.cos(time * 0.5 + i) * 3,
        r,
        turn,
        time + i,
        (i + q.n) % 4 === 0,
      );
  }
  for (const q of new Set([c, near])) q.restore();
}
function lens(c, x, y, r, turn, time, looks) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  oval(c, 0, r * 0.14, r * 1.32, r * 0.84, '#12805f');
  oval(c, 0, 0, r * 1.32, r * 0.84, '#1fae6b');
  for (const k of [-0.62, 0, 0.62]) {
    c.fillStyle = '#4fd46b';
    c.beginPath();
    for (const d of [-0.3, 0, 0.3])
      c.roundRect(r * k - r * 0.2, r * d - r * 0.09, r * 0.4, r * 0.18, r * 0.09);
    c.fill();
  }
  if (looks) {
    c.rotate(-turn);
    eyes(c, 0, 0, r * 0.12, r * 0.25, '#062a33', time);
  }
  c.restore();
}
// the one that is about to open
function mid(c) {
  c.save();
  c.rotate(TILT);
  oval(c, 0, 5, LENS * 1.62, LENS * 1.22, '#0c5f55');
  oval(c, 0, 0, LENS * 1.58, LENS * 1.18, '#7ff0b8');
  oval(c, 0, 0, LENS * 1.5, LENS * 1.1, '#063945');
  c.restore();
}
// the opening, as a path to look through: `r` is LENS on the screen
export function opening(c, x, y, r) {
  c.beginPath();
  c.ellipse(x, y, r * 1.42, r * 1.02, TILT, 0, TAU);
}
