/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of a leaf, close up: cells side by side, each with its green lenses. The works are in the lens in the middle.
import { TAU, between, blend, dice, disc, eyes, oval, thin } from './draw.js';
import { halo, linear, mist, orb, radial } from './finish.js';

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
  c.fillStyle = linear(c, 0, 0, s.W * 0.4, s.H, [0, '#2fae5c'], [0.5, '#15845a'], [1, '#0a5560']);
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
    const tone = ['#6fd45e', '#8ae05f', '#58c763'][q.n % 3];
    c.lineWidth = 34;
    // its wall, thick and lit along the upper left, and then the bright inside, which is clear in the middle
    for (const [k, dy, colour] of [
      [0.86, 8, '#0f6a55'],
      [
        0.86,
        0,
        linear(c, q.x - R, q.y - R, q.x + R, q.y + R, [0, '#f2ffb0'], [0.45, '#b4f080'], [1, '#4fbf62']),
      ],
      [0.8, 2.5, blend(tone, '#1f9a58', 0.5)],
      [
        0.78,
        4,
        radial(
          c,
          q.x - R * 0.15,
          q.y - R * 0.2,
          0,
          R * 1.25,
          [0, blend(tone, '#f4ffb0', 0.55)],
          [0.5, tone],
          [1, blend(tone, '#12806a', 0.55)],
        ),
      ],
    ]) {
      trace(k, dy);
      c.fillStyle = c.strokeStyle = colour;
      c.fill();
      c.stroke();
    }
    oval(c, q.x - R * 0.36, q.y - R * 0.62, R * 0.3, R * 0.07, thin('#ffffff', 0.5), -0.35);
    oval(c, q.x + R * 0.02, q.y - R * 0.74, R * 0.05, R * 0.04, thin('#ffffff', 0.5), -0.2);
    for (let i = 0; i < 7; i++)
      disc(
        c,
        q.x + (dice(q.n * 7 + i) - 0.5) * R * 1.1,
        q.y + (dice(q.n * 5 + i * 3) - 0.5) * R * 1.1,
        between(i + q.n, 2, 5),
        thin('#f6ffc0', 0.4),
      );
    if (q.mid) mid(c);
    else if (q.n % 2) {
      disc(c, q.x + 9, q.y + 11, 32, thin('#0f6a55', 0.35));
      orb(c, q.x + 6, q.y + 4, 30, ['#9d63f0', '#5a2ac0', '#e6d0ff'], { back: '#c05ae0' });
      disc(c, q.x + 11, q.y + 9, 9, '#6a35cc');
      disc(c, q.x + 9.5, q.y + 7, 7.5, '#d9c2ff');
    } else {
      disc(
        c,
        q.x,
        q.y,
        36,
        radial(c, q.x, q.y, 0, 36, [0, '#eafff0', 0.2], [0.8, '#d8ffe9', 0.4], [1, '#ffffff', 0.7]),
      );
      oval(c, q.x - 14, q.y - 17, 9, 4.5, thin('#ffffff', 0.8), -0.7);
    }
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
  const far = Math.max(s.W, s.H);
  mist(c, s.W * 0.2, s.H * 0.1, far * 0.6, far * 0.45, '#f8ff9a', 0.28, 0.4);
  mist(c, s.W * 0.95, s.H, far * 0.6, far * 0.5, '#064a70', 0.4, 0.4);
}
function lens(c, x, y, r, turn, time, looks) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  oval(c, r * 0.1, r * 0.2, r * 1.34, r * 0.86, thin('#0a5a50', 0.6));
  oval(
    c,
    0,
    0,
    r * 1.32,
    r * 0.84,
    radial(
      c,
      -r * 0.4,
      -r * 0.4,
      0,
      r * 1.9,
      [0, '#5fe08a'],
      [0.4, '#1fb070'],
      [0.85, '#0b7560'],
      [1, '#13a07a'],
    ),
  );
  oval(c, -r * 0.3, -r * 0.58, r * 0.62, r * 0.09, thin('#d8ffc0', 0.6), -0.1);
  for (const k of [-0.62, 0, 0.62]) {
    c.fillStyle = linear(c, 0, -r * 0.5, 0, r * 0.5, [0, '#b8f77a'], [1, '#2fbf6a']);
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
  halo(c, 0, 0, LENS * 1.2, LENS * 2.9, '#d8ffa0', 0.5, '#7fffc0');
  oval(c, 0, 4, LENS * 1.64, LENS * 1.24, '#075a55');
  oval(
    c,
    0,
    0,
    LENS * 1.6,
    LENS * 1.2,
    linear(c, -LENS, -LENS, LENS, LENS, [0, '#eaffd0'], [0.5, '#6fe8b0'], [1, '#1a9a80']),
  );
  oval(c, 0, 0, LENS * 1.5, LENS * 1.1, '#063945');
  c.restore();
}
// the opening, as a path to look through: `r` is LENS on the screen
export function opening(c, x, y, r) {
  c.beginPath();
  c.ellipse(x, y, r * 1.42, r * 1.02, TILT, 0, TAU);
}
