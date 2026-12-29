/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The line score is a bank of hinged plates. A final flag rises
// between the bats as the crowd lights up.
import { nameRows } from './words.js';
import { font } from './faces.js';
import { sin, cos, max, PI, TAU, place, brush, oval, bloom, line, wash, ease } from './paintbox.js';
import { cream, dark, midnight, gold, panel, red, star } from './grounds.js';
import { bat, pennant } from './sign.js';
import { ball } from './pitch.js';

// A series of five games. The lamps below the plates count the runs
// as each score comes over the hinge, including mid-change.
const games = [
  [
    [1, 0, 2, 0, 0, 1, 0, 0, 2],
    [0, 1, 0, 0, 1, 0, 1, 0, 0],
  ],
  [
    [0, 0, 0, 2, 1, 0, 0, 1, 0],
    [1, 0, 0, 0, 2, 0, 0, 0, 2],
  ],
  [
    [2, 1, 0, 1, 0, 1, 3, 0, 0],
    [0, 0, 2, 0, 3, 0, 0, 1, 1],
  ],
  [
    [0, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 2],
  ],
  [
    [0, 1, 0, 0, 3, 0, 1, 0, 0],
    [2, 0, 1, 0, 0, 0, 0, 1, 3],
  ],
];
function number(c, x, y, n, fold, col) {
  place(c, x, y, 0, 1, () => {
    panel(c, -28, -40, 56, 80, dark);
    panel(c, -27, -39, 53, 78, '#304b5a');
    const old = fold < 0.5;
    c.scale(1, max(0.03, Math.abs(cos(fold * PI))));
    panel(c, -25, -37, 49, 74, '#081f2e');
    c.fillStyle = col;
    c.fillText(n, 0, 1, 46);
    panel(c, -25, -2, 49, 4, '#12273c94');
    for (const i of [-1, 1]) panel(c, i * 22 - 2, -7, 4, 14, '#a4996e');
    if (old) panel(c, -24, -36, 48, 36, '#fff1c816');
  });
}
function truss(c, x) {
  for (const i of [-1, 1]) {
    panel(c, x + i * 21 - 4, 120, 8, 161, dark);
    panel(c, x + i * 21 - 3, 120, 3, 161, '#7c9188');
  }
  for (let j = 0; j < 3; j++) {
    line(c, 'M' + (x - 19) + ' ' + (142 + j * 47) + 'l38 45m0 -45 -38 45', dark, 6);
  }
}
export function innings(c, t, age, turn) {
  const n = turn % games.length,
    last = (n + games.length - 1) % games.length;
  for (const f of [-1, 1]) {
    truss(c, f * 202);
    pennant(c, 179 * f, -127, f, t + f * 0.42, 1.18);
  }
  panel(c, -332, -154, 664, 358, dark);
  panel(c, -325, -148, 650, 340, red);
  panel(c, -318, -141, 636, 327, cream);
  panel(c, -313, -136, 626, 316, wash(c, 0, -127, 0, 171, '#10564e', '#0d343c'));
  brush(c, 'M-136 -136Q-104 -242 0 -240Q104 -242 136 -136', red, dark, 7);
  line(c, 'M-122 -136Q-96 -225 0 -225Q96 -225 122 -136', gold, 6);
  ball(c, 0, -179, 49, 0.4 + 4 * ease(age * 1.5), 0.4);
  for (const x of [-1, 1]) star(c, x * 82, -165, 19, cream);
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.lineJoin = 'round';
  c.font = font(30);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = cream;
    c.fillText(i + 1, -247 + i * 62, -92);
  }
  panel(c, -289, -64, 578, 3, cream);
  for (let row = 0; row < 2; row++) {
    let total = 0;
    for (let j = 0; j < 9; j++) {
      const fold = ease((age - 0.034 * j - row * 0.108) * 2.3);
      const v = games[fold < 0.5 ? last : n][row][j];
      total += v;
      c.font = font(53);
      number(c, -247 + j * 62, -4 + row * 92, v, fold, row ? cream : gold);
    }
    for (let j = 0; j < total; j++) oval(c, -252 + row * 321 + 24 * j, 151, 5, 5, row ? cream : gold);
  }
  star(c, 0, 150, 16, gold);
}

// Ballistic sparks share a radial velocity. Their tails point back
// along the previous instant of flight, including the drop.
export function burst(c, x, y, r, v, col, n, phase = 0) {
  if (v < 0 || v >= 1) return;
  const u = 1 - (1 - v) ** 3;
  const g = v * v * r * 0.39;
  const glint = r * (0.1 + 0.45 * u);
  const ink = bloom(c, x, y, glint, col + 'af', col + '00');
  panel(c, x - glint, y - glint, glint * 2, glint * 2, ink);
  c.beginPath();
  for (let j = 0; j < n; j++) {
    const a = (TAU * j) / n + phase;
    const len = r * (0.62 + 0.38 * sin(j * 9.92) ** 2);
    const dx = cos(a) * len,
      dy = sin(a) * len;
    const h = u - 0.13 * (1 - v);
    c.moveTo(x + h * dx, y + h * dy + g * 0.8);
    c.lineTo(x + u * dx, y + u * dy + g);
  }
  c.strokeStyle = col;
  c.lineCap = 'round';
  c.lineWidth = (1 - v) * 5 + 0.1;
  c.stroke();
}
const monogram = nameRows.map((k) => k[0] ?? '').join('');
export function salute(c, t, age, turn, low) {
  const palette = [gold, '#ff6963', '#50e6ee', '#f9f6d3'];
  for (let j = 0; j < 4; j++) {
    const v = (t * 0.45 + 0.29 * j) % 1;
    burst(c, (-1) ** j * (238 - j * 35), -187 + sin(j * 9) * 108, 100 + j * 22, v, palette[j], low ? 18 : 38);
  }
  for (const f of [-1, 1]) bat(c, 153 * f, 252, -f * 0.664, 1.83);
  place(c, 0, 21, 0.15 * sin(3 * t) * 0.27, 1, () => {
    brush(c, 'M-219 -169L0 -214 219 -169V51Q192 173 0 226Q-192 173 -219 51Z', midnight, dark, 19);
    line(c, 'M-206 -159L0 -201 206 -159V45Q180 163 0 211Q-180 163 -206 45Z', cream, 7);
    brush(c, 'M-193 -148L0 -187 193 -148V-86H-193Z', red);
    for (let i = -2; i <= 2; i++) star(c, i * 68, -129 + 4 * i * i, 20, gold);
    for (let i = -2; i <= 2; i++) panel(c, i * 51 - 16, 90, 32, 83 - 18 * Math.abs(i), red);
    c.font = font(184);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.strokeStyle = red;
    c.lineWidth = 10;
    c.strokeText(monogram, 0, 14, 333);
    c.fillStyle = cream;
    c.fillText(monogram, 0, 4, 333);
    ball(c, 0, 163, 46, t * 0.147 + turn, 0.18);
  });
  for (let j = 0; j < 5; j++) {
    const a = j * 2.48 + turn * 0.88;
    burst(
      c,
      cos(a) * 242,
      sin(a) * 185,
      176 + j * 24,
      age * 0.89 - j * 0.144,
      palette[(turn + j) % 4],
      low ? 27 : 58,
      turn * 0.13,
    );
  }
}
