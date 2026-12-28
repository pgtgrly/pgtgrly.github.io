/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letter by letter, the name hangs from a pair of braided cords.
import words from './words.js';
import { whenVisible } from './visible.js';
import { cos, sin, min, max, paper, line } from './paintbox.js';
import { hang, light, tide } from './silk.js';
function stamp(text) {
  const image = paper(
    90,
    90,
    (c) => {
      c.font = '400 76px "Zen Antique Soft"';
      c.textAlign = 'center';
      c.fillStyle = '#fffbd1';
      c.fillText(text, 45, 74, 77);
      c.fillStyle = '#451332';
      c.fillText(text, 45, 71, 77);
      c.strokeStyle = '#41132b';
      c.lineWidth = 1;
      c.strokeText(text, 45, 71, 77);
    },
    2,
  );
  return (c) => c.drawImage(image, -45, -45, 90, 90);
}
await document.fonts.load('400 76px "Zen Antique Soft"');
await whenVisible();
// A letter used twice shares one block. Only the current name is stamped.
const stamps = new Map();
function letter(ch) {
  if (!stamps.has(ch)) stamps.set(ch, stamp(ch));
  return stamps.get(ch);
}
const letters = words.name
  .trim()
  .toUpperCase()
  .split(/\s+/)
  .map((w) => [...w].map(letter));
const joined = letters.flatMap((set, i) => (i ? [null, ...set] : set));
const longest = max(...letters.map((row) => row.length));
const span = (row) => row.reduce((u, x) => u + (x ? 1 : 0.57), 0);
function row(c, text, size, cy, W, phase, t, k) {
  const count = span(text);
  const wide = count * size;
  const bend = size * min(0.75, count * 0.075);
  const high = cy - bend * 0.7;
  const sag = (x) => bend * (1 - ((x * 1.74) / wide) ** 2);
  const cord = new Path2D();
  cord.moveTo(-W * 0.61, high + sag(W * 0.61));
  cord.quadraticCurveTo(0, high + 2 * bend - sag(W * 0.61), W * 0.61, high + sag(W * 0.61));
  line(c, cord, '#481331', max(2.5, size * 0.04));
  line(c, cord, '#ffa43b', max(1.1, size * 0.015));
  let left = -wide * 0.5;
  const r = size * 0.532;
  for (let i = 0; i < text.length; i++) {
    const dx = size * (text[i] ? 1 : 0.57);
    const x = left + dx * 0.5;
    left += dx;
    if (!text[i]) continue;
    const swing = tide(t, i * 0.79 + phase);
    const heat = k * Math.cos(phase + i * 0.94 + t * 4.57);
    const pendulum = sin(t * 0.9 + i * 0.51) * 0.034 + heat * 0.161 + swing * 0.055;
    const y = high + sag(x);
    const q = x - (r + 3) * sin(pendulum),
      v = y + (r * 1.24 + 3) * cos(pendulum);
    light(c, q, v, r * 2.28, 0, 0.63 + heat * 0.23);
    const thread = new Path2D();
    thread.moveTo(x, y);
    thread.lineTo(q, v);
    line(c, thread, '#ffc777', max(1, size * 0.018));
    hang(
      c,
      q,
      v,
      r,
      pendulum,
      text[i],
      -0.21 * swing + 0.14 * cos(phase + t * 2.24 + i * 0.91) + heat * 0.31,
      (i + phase) % 3 === 1 ? 1 : 0,
    );
  }
}
export function cords(s, w, h, t, heat) {
  const two = letters.length === 2 && h > w * 0.7;
  const size = two ? min(w / longest, h * 0.169) : min(w / span(joined), h * 0.204);
  const margin = size * 1.95;
  if (two) {
    row(s.c, letters[0], size, h * 0.5 - margin - size * 1.58, s.W, 0, t, heat);
    row(s.c, letters[1], size, h * 0.5 - margin, s.W, 2, t, heat);
  } else row(s.c, joined, size, h * 0.5 - margin, s.W, 0, t, heat);
  return h - size * (two ? 3.72 : 2.19);
}
