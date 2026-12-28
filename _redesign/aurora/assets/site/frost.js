/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A thin lip of ice catches the moonlight at the tops of the letters.
// The little facets are drawn once and clipped to the face of the type.
import { paper, oval, wash, bloom, cos, random, min, max } from './paintbox.js';

const font = '400 119px "Tenor Sans",sans-serif';
const gap = 9,
  high = 169;
function layout(test, text) {
  const row = Array.from(text.toUpperCase());
  test.font = font;
  const y = 123;
  let w = 0;
  const strikes = row.map((ch) => {
    const { width, actualBoundingBoxAscent: a, actualBoundingBoxDescent: d } = test.measureText(ch);
    const letter = { ch, x: w, y, width, a, d };
    w += width + gap;
    return letter;
  });
  return { strikes, w: w - gap };
}
function facets(c, w) {
  const r = random(1369);
  c.save();
  c.globalCompositeOperation = 'source-atop';
  for (let j = 0; j < 438; j++) {
    const x = w * r(),
      y = high * r();
    const h = 6 + 42 * r();
    const edge = r() < 0.67 ? '#ecffff' : '#386abc';
    c.fillStyle = edge;
    c.globalAlpha = 0.071 + 0.24 * r() ** 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + h * 0.29, y - h);
    c.lineTo(x + h * 0.68, y - h * 0.56);
    c.closePath();
    c.fill();
  }
  for (let i = 0; i < 15; i++) {
    const x = w * r();
    c.globalAlpha = 0.21;
    c.fillStyle = '#fffdf4';
    c.save();
    c.translate(x, 0);
    c.transform(1, 0, -0.46, 1, 0, 0);
    c.fillRect(-8, 0, 18, high);
    c.fillRect(16, 0, 1.7, high);
    c.restore();
  }
  c.restore();
}
function cut(c, ls, w) {
  c.save();
  c.translate(34, 0);
  c.font = font;
  c.lineJoin = 'round';
  const ice = wash(c, 0, 26, 0, 124, '#fffffb', '#fcffff', '#c9f5f6', '#ace3f5', '#d7f9ff');
  const bevel = wash(c, 0, 23, 0, 126, '#f2fff8', '#91bde2', '#4088c2', '#285996', '#86dfe6');
  for (const q of ls) {
    c.strokeStyle = '#0a1b42';
    c.lineWidth = 8.6;
    c.strokeText(q.ch, q.x, q.y + 4);
    c.fillStyle = '#0c3068';
    c.fillText(q.ch, q.x + 2, q.y + 6);
    c.strokeStyle = bevel;
    c.lineWidth = 5.8;
    c.strokeText(q.ch, q.x, q.y + 1.7);
    c.fillStyle = ice;
    c.fillText(q.ch, q.x, q.y);
    c.lineWidth = 1.35;
    c.strokeStyle = '#e2fffe';
    c.strokeText(q.ch, q.x, q.y - 1.3);
  }
  facets(c, w);
  c.restore();
}
function form(test, letters, d) {
  const { strikes, w } = layout(test, letters);
  return { w, strikes, ice: paper(w + 68, high, (c) => cut(c, strikes, w), d) };
}
export function cutIce(name, small, rate) {
  const scan = paper(2, 2, () => {}).getContext('2d');
  const parts = name.trim().split(/\s+/);
  const rows = small && parts.length > 1 ? [parts[0], parts.slice(1).join(' ')] : [name];
  const d = min(1.53, max(0.84, rate));
  return rows.map((q) => form(scan, q, d));
}
function star(c, img, x, y, r, t) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.translate(x, y);
  c.rotate(t * 0.26);
  c.drawImage(img, -r, -r, r * 2, r * 2);
  c.restore();
}

export function title(c, rows, starlet, x, y, w, h, t, flare) {
  const k = min(w / max(...rows.map((q) => q.w)), h / (rows.length * 111));
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  rows.forEach((row, i) => {
    c.save();
    c.translate(-row.w * 0.5, -81 + (i - (rows.length - 1) * 0.5) * 112);
    c.save();
    c.translate(row.w * 0.5, 80);
    c.scale(1, 0.36);
    const aura = bloom(c, 0, 0, row.w * 0.75, '#07193769', '#0b153e5b', '#06153800');
    oval(c, 0, 0, row.w * 0.75, row.w * 0.75, aura);
    c.restore();
    c.drawImage(row.ice, -34, 0, row.w + 68, high);
    for (let k = 0; k < row.strikes.length; k++) {
      const q = row.strikes[k];
      if (q.ch === ' ') continue;
      const a = max(0, cos(t * 1.44 + q.x * 0.17 + i)) ** 8;
      const z = a + flare * 0.26;
      if (z > 0.219) star(c, starlet, q.x + q.width * 0.54, q.y - q.a + 1.38, 6 + z * 31, t);
    }
    c.restore();
  });
  c.restore();
}
