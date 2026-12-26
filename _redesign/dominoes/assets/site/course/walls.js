/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stones that stand on each other: one wall for each post, with its title across the faces, and a round tower. When they go, they come down like a curtain.
import { H, D } from '../topple.js';
import { rng } from '../kit/shape.js';
import { INK, code } from './ink.js';

const COLUMN = 0.0255;
const ROW = H + 0.0006;
const [WIDE, HIGH] = [1024, 384]; // one wall on the painted sheet, in pixels
const FOOT = 104; // the band with the date on it
const PAIRS = [
  ['red', 'ivory'],
  ['blue', 'yellow'],
  ['green', 'orange'],
  ['orange', 'navy'],
  ['navy', 'sky'],
];
export const DURING = 0.85; // how much later each column of a wall goes than the one before it

/* the sheet: every title once, in the page's own letters */
export function paint(posts, font) {
  const c = document.createElement('canvas');
  c.width = WIDE;
  c.height = HIGH * Math.max(1, posts.length);
  const g = c.getContext('2d');
  posts.forEach(({ title, date }, i) => {
    const [ink] = PAIRS[i % PAIRS.length];
    const y = i * HIGH;
    g.fillStyle = INK.ivory;
    g.fillRect(0, y, WIDE, HIGH);
    g.fillStyle = INK[ink];
    g.fillRect(0, y, WIDE, 26);
    g.fillRect(0, y + HIGH - FOOT, WIDE, FOOT);
    const room = WIDE - 96;
    let lines = [];
    let size = 150;
    for (; size > 60; size -= 4) {
      g.font = font(size, 800);
      lines = [''];
      for (const word of title.split(' ')) {
        const longer = `${lines.at(-1)} ${word}`.trim();
        if (g.measureText(longer).width <= room) lines[lines.length - 1] = longer;
        else lines.push(word);
      }
      if (
        lines.length * size * 0.92 <= HIGH - FOOT - 42 &&
        lines.every((l) => g.measureText(l).width <= room)
      )
        break;
    }
    g.fillStyle = INK.navy;
    g.textBaseline = 'alphabetic';
    const top = y + 26 + (HIGH - FOOT - 26 - lines.length * size * 0.92) / 2;
    lines.forEach((l, k) => g.fillText(l, 48, top + size * (0.78 + k * 0.92)));
    g.fillStyle = INK[ink === 'orange' ? 'navy' : 'ivory'];
    g.font = font(82, 700);
    g.fillText(date, 48, y + HIGH - 24);
  });
  return c;
}

/* a wall w metres long around x, z, facing the visitor; which: its place on the painted sheet, of `of` */
export function wall(set, { x, z, w, rows, from, which, of }) {
  const cols = Math.round(w / COLUMN);
  const r = rng(31 + which);
  const [ink, other] = PAIRS[which % PAIRS.length];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const px = x + (i - (cols - 1) / 2) * COLUMN;
      const far = 0.1 + r() * (0.16 + 0.42 * (j / rows));
      const flips = Math.floor((j / rows) * 2.4 + r() * 0.8);
      set.add(
        px,
        j * ROW,
        z,
        0,
        from + i * DURING + (1 - j / rows) * 2.5 + r() * 3.5,
        flips,
        0.75,
        code('ivory'),
        code(r() < 0.72 ? ink : other),
        {
          land: [
            px + (r() - 0.35) * 0.12,
            D / 2 + Math.max(0, 3.2 - far * 5.5) * D * r(),
            z + far,
            (r() - 0.5) * 3.4,
          ],
          skin: [i / cols, (which + 1 - j / rows) / of, 1 / cols, 1 / rows / of],
        },
      );
    }
  return { x, z, w: cols * COLUMN, h: rows * ROW, to: from + cols * DURING + 8 };
}

/* a round tower: rings of stones, half of them laid across the gaps of the ring below. A skin that begins below zero means plain colour */
export function tower(set, { x, z, r, rows, from }) {
  const d = rng(77);
  const count = Math.floor((2 * Math.PI * r) / 0.034);
  for (let j = 0; j < rows; j++)
    for (let k = 0; k < count; k++) {
      const a = ((k + (j % 2) * 0.5) / count) * Math.PI * 2;
      const band = Math.floor(j / 2) % 4;
      const ink = ['red', 'ivory', 'blue', 'yellow'][band];
      const far = 0.08 + d() * (0.2 + 0.75 * (j / rows));
      const way = a + (d() - 0.5) * 0.7;
      set.add(
        x + Math.sin(a) * r,
        j * ROW,
        z + Math.cos(a) * r,
        a,
        from + (1 - Math.cos(a + 1.2)) * 7 + (1 - j / rows) * 5 + d() * 4,
        Math.floor((j / rows) * 3 + d()),
        0.4,
        code(ink),
        code(band % 2 ? 'orange' : 'green'),
        {
          land: [
            x + Math.sin(way) * (r + far),
            D / 2 + Math.max(0, 5 - far * 7) * D * d(),
            z + Math.cos(way) * (r + far),
            (d() - 0.5) * 4,
          ],
          skin: [-1, 0, 0, 0],
        },
      );
    }
  return { x, z, r, h: rows * ROW, to: from + 60 };
}
