/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painted backs of the rooms. The studio’s are with its other scenery, in jobs/signs.js.
import { TAU, rng } from '../kit/shape.js';
import { printed } from '../kit/press.js';

export const WALLS = [
  ['#e0a43a', '#c07f22'],
  ['#8fd3f2', '#def5fe'],
  ['#8f1d2c', '#5e0f1f'],
  ['#7fae8c', '#a9cbb0'],
  ['#7db7ea', '#dff0fb'],
];
// a workshop wall with its tools on it
function tools(c) {
  c.strokeStyle = c.fillStyle = '#8a5a17';
  c.lineWidth = 5;
  const line = (...p) => {
    c.beginPath();
    p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
    c.stroke();
  };
  for (const [a, b, s] of [
    [90, 90, 1],
    [170, 80, 0.8],
    [250, 95, 1.1],
    [420, 90, 1],
  ]) {
    line([a, b - 40 * s], [a, b + 60 * s]);
    line([a - 16 * s, b - 40 * s], [a + 16 * s, b - 40 * s]);
  }
  c.beginPath();
  c.arc(340, 90, 34, 0, TAU);
  c.stroke();
  line([340, 66], [340, 90], [358, 96]);
  c.fillRect(40, 36, 432, 7);
}
// a curtain, and the light on it
function curtain(c, W, H) {
  const g = c.createRadialGradient(256, 60, 10, 256, 200, 300);
  g.addColorStop(0, '#ffd9a0aa');
  g.addColorStop(1, '#ffd9a000');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (let a = 0; a < W; a += 26) {
    c.fillStyle = a % 52 ? '#00000022' : '#ffffff12';
    c.fillRect(a, 0, 13, H);
  }
}
// wallpaper and two shelves of books
function study(c, W, H, q) {
  c.strokeStyle = '#5f8f6d';
  c.lineWidth = 3;
  for (let a = 0; a < W; a += 40)
    for (let b = 0; b < H; b += 40) {
      c.beginPath();
      c.arc(a + 20 + ((b / 40) % 2) * 20, b + 26, 9, Math.PI, TAU);
      c.stroke();
    }
  const spines = ['#a3231a', '#14233a', '#e0a43a', '#f4ead2', '#2d6f6a'];
  for (const b of [70, 150]) {
    c.fillStyle = '#5a3b1c';
    c.fillRect(40, b + 40, 170, 7);
    for (let a = 46; a < 196; a += 15 + q() * 8) {
      const h = 24 + q() * 15;
      c.fillStyle = spines[Math.floor(q() * 5)];
      c.fillRect(a, b + 40 - h, 11, h);
    }
  }
}
function clouds(c, W, H) {
  c.fillStyle = '#ffffffee';
  const low = [
    [210, 430, 1.4],
    [460, 445, 1.3],
  ];
  for (const [a, b, s] of [
    [90, 120, 1],
    [400, 90, 1.1],
    ...(H > 435 ? low : []),
    [270, 330, 1.7],
    [80, 380, 1.5],
    [450, 350, 1.4],
  ])
    for (const [u, v, k] of [
      [0, 0, 34],
      [-34, 10, 24],
      [36, 8, 27],
      [14, -14, 26],
    ]) {
      c.beginPath();
      c.arc(a + u * s, b + v * s, k * s, 0, TAU);
      c.fill();
    }
}
const PAINTERS = [tools, null, curtain, study, clouds];

// the back of room i, w wide and h high; nothing for the studio
export function cloth(i, w, h) {
  const paint = PAINTERS[i];
  if (!paint) return null;
  return printed(512, Math.round(h < 2.2 ? 430 : (512 * h) / w), (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    WALLS[i].forEach((colour, n) => g.addColorStop(n, colour));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    paint(c, W, H, rng(i + 5));
  });
}
