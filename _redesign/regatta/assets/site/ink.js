/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The handful of bright inks and small fittings shared by the harbour prints.
import { random, paper, oval, line, sin, cos, TAU, place, min, max } from './paintbox.js';

export const ink = '#112d47',
  dark = '#063054',
  blue = '#117fb4',
  sail = '#fff6d9',
  sea = '#09c6c4',
  wake = '#c3fff1',
  vermillion = '#e93420',
  scarlet = '#bd211e',
  sun = '#ffbd19',
  gold = '#f78620',
  lemon = '#fff797',
  plum = '#4b2440';

// A few print sizes cover pocket phones through wide, high-density displays.
// Reuse each sheet over a resize. If its grade changed, only repaint it the
// next time that part of the course comes into sight.
let density;
export function gauge(s) {
  const first = s.frame(0);
  const middle = s.frame(2);
  const bow = min(first.w / 990, first.h / 635);
  const sail = min(middle.w / 1066, middle.h / 836);
  const ratio = s.sharp * max(bow, sail);
  density = ratio < 0.44 ? 0.54 : ratio < 0.64 ? 0.77 : ratio < 0.86 ? 0.96 : ratio < 1.08 ? 1.14 : 1.4;
}
export function print(w, h, draw, limit = 1, centre = 0, cells = 1) {
  const sheet = document.createElement('canvas');
  const c = sheet.getContext('2d', { willReadFrequently: true });
  let sampled;
  function expose() {
    sampled = min(limit, density);
    const width = Math.ceil(w * sampled) * cells,
      height = Math.ceil(h * sampled);
    if (sheet.width !== width || sheet.height !== height) {
      sheet.width = width;
      sheet.height = height;
    } else {
      c.resetTransform();
      c.clearRect(0, 0, width, height);
    }
    c.setTransform(
      sheet.width / (w * cells),
      0,
      0,
      sheet.height / h,
      sheet.width / (2 * cells),
      sheet.height / 2 - (centre * sheet.height) / h,
    );
    c.lineJoin = c.lineCap = 'round';
    for (let i = 0; i < cells; i++) {
      c.save();
      if (i) c.translate(i * w, 0);
      draw(c, i);
      c.restore();
    }
  }
  expose();
  return (ink, changed = false, frame = 0) => {
    if (changed || sampled !== min(limit, density)) expose();
    const width = sheet.width / cells;
    ink.drawImage(sheet, frame * width, 0, width, sheet.height, -w / 2, centre - h / 2, w, h);
  };
}
export function dash(c, x, y, X, Y, colour, w) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.stroke();
}
export function patch(c, x, y, w, h, r, colour, edge, stroke = 1.7) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = colour;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = stroke;
    c.stroke();
  }
}
export function knot(c, x, y, r, colour = gold) {
  oval(c, x, y, r, r, colour, 0, dark, 1.8);
  oval(c, x, y, r * 0.58, r * 0.58, dark);
  oval(c, x - r * 0.22, y - r * 0.63, r * 0.34, r * 0.14, sail, -0.49);
}
// White, violet and indigo impressions cut into one tiny square of paper.
export function grain() {
  const r = random(9311);
  const size = 209;
  const impression = paper(size, size, (c) => {
    const page = c.createImageData(size, size);
    const a = page.data;
    for (let i = 0; i < 10200; i++) {
      const j = 4 * Math.floor(r() * size * size);
      const pale = i % 3 === 1;
      a[j] = pale ? 255 : i % 3 === 0 ? 47 : 19;
      a[j + 1] = pale ? 251 : i % 3 === 0 ? 0 : 37;
      a[j + 2] = pale ? 227 : i % 3 === 0 ? 58 : 75;
      a[j + 3] = Math.round((pale ? 48 : 32) * (0.26 + 0.7 * r()));
    }
    c.putImageData(page, 0, 0);
  });
  return ({ c, W, H }) => {
    for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) c.drawImage(impression, x, y);
  };
}
export function gleam(c, x, y, r, colour = sail) {
  place(c, x, y, 0.32, r * 0.1, () => {
    line(c, 'M-8 0Q0 0 0 -11Q0 0 8 0Q0 0 0 11Q0 0 -8 0Z', colour, 1.6);
    oval(c, 0, 0, 1.8, 3.2, colour);
  });
}
export function ripple(c, x, y, r, k, colour = '#dcffffc7') {
  c.beginPath();
  for (let j = 0; j <= 36; j++) {
    const a = (j * TAU) / 36,
      d = r + 0.55 * k * sin(7 * a);
    c.lineTo(x + d * cos(a), y + d * sin(a) * 0.91);
  }
  c.strokeStyle = colour;
  c.lineWidth = 1.65 * k;
  c.stroke();
}
