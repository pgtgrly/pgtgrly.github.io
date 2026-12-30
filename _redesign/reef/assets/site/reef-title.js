/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One colony per line of the name. The distance to open water determines
// the roundness of each letter and the angle of the light on its polyps.
import words from './words.js';
import { max, min, clip, mix, sin, cos, wash, paper, proof, place, random, oval } from './paintbox.js';
import { colony } from './staghorn.js';
import { bubbles, glint, low } from './tide.js';

const TYPE = '800 268px "Baloo Bhai 2",sans-serif';
const MAX = 1e4;
function depth(data, w, h) {
  const d = new Uint16Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = data[4 * i + 3] > 127 ? MAX : 0;
  for (let i = w + 1; i < d.length; i++) {
    if (!d[i]) continue;
    d[i] = min(d[i - w - 1] + 14, d[i - w] + 10, d[i - w + 1] + 14, d[i - 1] + 10);
  }
  for (let i = d.length - w - 2; i > 0; i--) {
    if (!d[i]) continue;
    d[i] = min(d[i], d[i + w + 1] + 14, d[i + w] + 10, d[i + w - 1] + 14, d[i + 1] + 10);
  }
  return d;
}
function light(c, w, h, d, pixels, rng) {
  const p = pixels.data;
  const round = max(5, h * 0.16);
  for (let i = w * 4; i < p.length / 4 - w * 4; i++) {
    if (!p[4 * i + 3]) continue;
    const y = Math.floor(i / w) / h,
      x = i % w;
    const k = clip(d[i] / (10 * round));
    const nx = (d[i + 3] - d[i - 3]) / 60;
    const ny = (d[i + 3 * w] - d[i - 3 * w]) / 60;
    const tilt = 0.45 * nx + 0.92 * ny;
    const gloss = tilt * (0.97 - 0.75 * k);
    const shade = clip(0.88 - y * 0.69 + gloss * 0.58 + 0.05 * sin(x * 0.025 + y * 9));
    const caustic =
      sin(x * 0.063 + y * 21 + sin(x * 0.039 - y * 12)) +
      0.52 * cos(x * 0.023 - y * 27) +
      0.44 * cos(x * 0.05 + y * 14);
    const fleck = rng() * 15 - 6 + max(0, caustic - 1.23) * 28;
    const gleam = max(0, gloss - 0.44) * 230;
    p[i * 4] = mix(144, 255, clip(shade * 2.61)) + fleck + gleam;
    p[i * 4 + 1] = mix(19, 198, shade * shade) + fleck + gleam;
    p[i * 4 + 2] = mix(90, 128, shade) + fleck + gleam * 0.64;
  }
  c.putImageData(pixels, 0, 0);
}
function pores(c, w, h, d, rng) {
  for (let i = 0; i < (w * h) / 72; i++) {
    const x = Math.floor(rng() * w),
      y = Math.floor(rng() * h);
    const k = d[y * w + x];
    if (k < 34) continue;
    const r = ((1 + rng() ** 2 * 4.8) * h) / 198;
    if (k < 18 * r) continue;
    oval(c, x, y, r, r * 0.83, '#8e164767');
    oval(c, x, y + r * 0.32, r * 0.82, r * 0.58, '#ffdc938c');
    oval(c, x, y - r * 0.06, r * 0.68, r * 0.59, '#9c154565');
    oval(c, x - r * 0.51, y - r * 0.81, r * 0.57, r * 0.28, '#fff8c5a1', -0.43);
  }
}
function crown(d, w, h, rng) {
  const out = [];
  let x = 25 + rng() * 32;
  while (x < w - 18) {
    let y = 1;
    while (y < h - 1 && !d[y * w + Math.round(x)]) y++;
    if (y < h * 0.46 && y < h - 1)
      out.push({ x, y: y + 6, size: 0.24 + rng() * 0.28, a: (rng() - 0.5) * 0.79 });
    x += 62 + rng() * 88;
  }
  return out;
}
const shoots = [
  colony(331, 'rose', 3),
  colony(571, 'butter', 3),
  colony(227, 'bone', 3),
  colony(542, 'rose', 4),
];
function build({ text, m, width }, k) {
  const w = Math.ceil(width * k) + 42,
    h = Math.ceil(k * (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)) + 30;
  const rng = random(78601 + w);
  const shell = proof(w, h, (c) => {
    c.font = TYPE;
    c.translate(21, 15 + k * m.actualBoundingBoxAscent);
    c.scale(k, k);
    c.fillStyle = '#e83271';
    c.fillText(text, 0, 0);
  });
  const ctx = shell.getContext('2d');
  ctx.resetTransform();
  const pixels = ctx.getImageData(0, 0, w, h);
  const d = depth(pixels.data, w, h);
  light(ctx, w, h, d, pixels, rng);
  pores(ctx, w, h, d, rng);
  const ends = crown(d, w, h, rng);
  const tile = paper(w + 12, h + 21, (c) => {
    c.fillStyle = wash(c, 0, 0, 0, h, '#cf1956', '#782154', '#48184e');
    for (let i = 19; i >= 1; i -= 6) c.drawImage(shell, i * 0.43, i);
    c.globalCompositeOperation = 'source-atop';
    c.fillRect(0, 0, w + 12, h + 21);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(shell, 0, 0);
  });
  shell.width = shell.height = 1;
  return { tile, w, h, ends };
}
export function nameplate() {
  // Keep just the two compositions. Rotating a phone does not have to
  // repeat the distance transform or flood the canvas pool with masks.
  const all = String(words.name).trim().toUpperCase().split(/\s+/);
  const measure = paper(2, 2, () => {}).getContext('2d');
  measure.font = TYPE;
  const plates = [];
  function layout(split) {
    const lines = split ? [all[0], all.slice(1).join(' ')] : [all.join(' ')];
    const sizes = lines.map((text) => {
      const m = measure.measureText(text);
      const width = max(m.width, m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
      return { m, text, width };
    });
    // Bound the distance field and its colour pass along with the final plate.
    const k = (low ? 0.74 : 1) * min(1.33, (split ? 1044 : 1766) / max(...sizes.map(({ width }) => width)));
    const rows = sizes.map((row) => build(row, k));
    return { rows, ratio: max(...rows.map(({ w, h }) => w / h)) };
  }
  return (s, w, h) => {
    const { c, t } = s;
    const split = w / h < 2.48 && all.length > 1;
    const { rows, ratio } = (plates[+split] ??= layout(split));
    const gap = h * 0.038,
      lines = rows.length;
    const size = min(h / (lines + 0.38), w / ratio);
    for (let i = 0; i < lines; i++) {
      const row = rows[i],
        k = size / row.h;
      const y = (i - (lines - 1) * 0.5) * (size + gap) - size * 0.44;
      place(c, -row.w * k * 0.5, y, 0, k, () => {
        for (let j = 0; j < row.ends.length; j++) {
          const p = row.ends[j];
          const swish = 0.025 * sin(t * 1.31 + p.x * 0.034);
          place(c, p.x, p.y, p.a + swish, (p.size * row.h) / 188, () => shoots[j % 4](c));
        }
        c.drawImage(row.tile, 0, 0);
        if (row.ends.length) {
          const j = i === 0 ? min(row.ends.length - 1, 2) : row.ends.length - 1;
          const p = row.ends[j];
          bubbles(c, p.x + 18, p.y - p.size * 75, t * 0.79 + i, 4, min(193, row.h * 0.96));
          const shine = sin(t * 1.95 + 0.77 * i);
          if (shine > 0.78) glint(c, p.x + 18, p.y + 7, 28, (shine - 0.78) * 4.3);
        }
      });
    }
  };
}
