/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The nacre itself takes the outline of the current app. A pale reflection
// moves across the layers, and loose pearls respond to the new shape.
import { draw as mark } from './marks.js';
import { list, spelling } from './words.js';
import { place, sin, cos, min, wash, bloom, oval, clip, paper, ease, mix } from './paintbox.js';
import { bead, glint, pulse, low } from './tide.js';

const hues = {
  pop: ['#ffc859', '#fffbb6', '#e38f87'],
  attract: ['#ff716e', '#ffd69f', '#d63677'],
  orbit: ['#83bfff', '#a0fdef', '#a37aea'],
  pour: ['#23efd8', '#c9fffe', '#368dda'],
};
const unsigned = list.filter((entry) => !entry.mark);
// If a game arrives before its emblem, the carver has a scallop,
// a starfish and a reef fish to choose from.
const treasures = [
  'M35 85L31 91H69L65 85C106 59 100 31 85 32Q79 12 64 19Q50 2 36 19Q21 12 15 32C0 31 -6 59 35 85ZM47 27Q50 22 53 27L50 77ZM26 38Q28 32 31 35L43 74ZM69 35Q72 32 74 38L57 74Z',
  'M44 17Q50 -4 56 17C62 45 75 24 91 35Q99 42 82 52C62 62 86 75 76 88Q67 94 57 78Q50 67 43 78Q33 94 24 88C14 75 38 62 18 52Q1 42 9 35C25 24 38 45 44 17ZM57 51A7 7 0 1 0 43 51A7 7 0 1 0 57 51Z',
  'M6 49C14 25 39 22 50 12L58 27L74 41L92 25Q84 50 92 75L74 59L58 73L50 88C39 78 14 75 6 49ZM34 43A6 6 0 1 0 22 43A6 6 0 1 0 34 43ZM42 34Q57 50 42 66Q47 50 42 34Z',
];
let last, outline, edge, pressed, lettersFor, words, carving;
function surface(c, app, t) {
  if (!app.mark) return;
  if (last !== app.mark) {
    last = app.mark;
    outline = new Path2D(last);
  }
  c.save();
  c.translate(-163, -163);
  c.scale(3.26, 3.26);
  c.clip(outline, 'evenodd');
  const drift = sin(t * 1.73);
  c.strokeStyle = wash(c, 19, 14, 62, 86, '#ffffee', '#fff4c38c', '#77456487', '#ac548773', '#ffe8bc');
  c.lineWidth = 4.91;
  c.stroke(outline);
  c.strokeStyle = '#fff3cd9f';
  c.lineWidth = 0.91;
  c.stroke(outline);
  const glow = wash(c, 10, 15, 65, 68, '#ffcfc15a', '#fffffb9b', '#b4ffff19', '#c4ffeea2', '#f2ccba54');
  c.beginPath();
  c.moveTo(-7, 71);
  c.bezierCurveTo(19, 28 + 7 * drift, 77, 73 + 13 * drift, 105, 11);
  c.bezierCurveTo(72, 86 + 13 * drift, 26, 37 + 7 * drift, -7, 78);
  c.fillStyle = glow;
  c.fill();
  oval(c, 33 + 5 * drift, 36, 11, 2.82, '#ffffffc1', -0.24);
  oval(c, 18 + 5 * drift, 43, 3, 2.25, '#fff9d7db', -0.43);
  oval(c, 63 + 10 * drift, 83, 11, 2.1, '#fff7ba81', -0.3);
  c.restore();
}
function carve(c, app, t, swing) {
  const [body, light, shade] = hues[app.motion] || ['#ffadd1', '#fff8d5', '#ac7eca'];
  const d = sin(t * 1.46) * 39;
  const spot = cos(t * 1.19) * 36;
  const size = 326;
  c.fillStyle = bloom(c, -24, -10, 226, light + '6c', body + '31', body + '00');
  c.fillRect(-260, -244, 512, 488);
  // Store only the cut edge of the active emblem. Keep the same sheet
  // while the apps change, and paint the reflection afresh above it.
  edge ??= paper(384, 384, (ctx) => ctx.translate(192, 192), low ? 1 : 1.25);
  if (pressed !== app) {
    const ctx = edge.getContext('2d');
    ctx.clearRect(-192, -192, 384, 384);
    ctx.fillStyle = '#3b2159';
    mark(ctx, app, 10, 19, size + 9);
    for (let j = 6; j >= 0; j--) {
      const v = (16 * j) / 6;
      ctx.fillStyle = j % 2 ? shade : body;
      mark(ctx, app, v * 0.48, v, size);
    }
    pressed = app;
  }
  c.drawImage(edge, -192, -192, 384, 384);
  c.fillStyle = wash(c, -63 + d, -149, 40 + d, 155, shade, body, light, '#fffeeb', light, body, shade);
  mark(c, app, 0, 0, size);
  c.fillStyle = bloom(
    c,
    -44 + d,
    -58 + spot,
    183,
    '#fff8f2a8',
    '#fff5df29',
    '#fffdd606',
    light + '66',
    '#e5ffd800',
  );
  mark(c, app, 0, -3, size * 0.976);
  c.fillStyle = wash(
    c,
    -155 + spot,
    -74,
    139 + spot,
    5,
    '#ff9ad800',
    '#ffcdec26',
    '#a2fffe72',
    '#5fd8ff00',
    '#efedf260',
  );
  mark(c, app, 0, 2, size * 0.945);
  // A travelling line of reflected sunlight curls around the pearl.
  const shine = -196 + 403 * (0.5 + 0.5 * sin(t * 1.53 + swing));
  c.fillStyle = wash(c, shine - 28, -29, shine + 36, 8, '#ffffff00', '#fffef0ce', '#ffffff00');
  mark(c, app, 0, 0, size * 0.98);
  surface(c, app, t);
  const v = sin(t * 2);
  if (v > 0.4) glint(c, 77, -90, 34, (v - 0.4) * 1.42);
}
function letters(c, word, age) {
  const gap = min(63, 433 / word.length);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '800 51px "Baloo Bhai 2",sans-serif';
  for (let j = 0; j < word.length; j++) {
    const a = j - (word.length - 1) * 0.5;
    const u = age * 1.43 - j * 0.061;
    const rise = pulse(clip(u));
    const arc = 0.023 * a * gap;
    const y = 175 - arc * arc * 1.46 - 19 * rise;
    place(c, a * gap, y, -0.14 * rise, gap / 62, () => {
      bead(c, 0, 0, 29.5, '#a6e6d6', '#501941');
      c.fillStyle = '#462053';
      c.fillText(word[j], 0, 3);
    });
  }
}
// The poles pull a chain of iron-coloured pearls up each side.
// Across the rim, two tiny moons follow inclined orbits.
function pull(c, t, open) {
  for (const d of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const u = (t * 0.41 + open * 0.21 + i / 11) % 1;
      const k = ease(u),
        touch = pulse(u);
      const x = d * (129 + 70 * touch - 48 * k) + 5 * cos(u * 23);
      const y = 148 - (344 + 40 * open) * k + 8 * sin(6 * u);
      bead(c, x, y, (10 + 5 * sin(u * 13) ** 2) * Math.sqrt(touch), d > 0 ? '#ffada0' : '#84d5ec');
      if (i === 7) glint(c, x, y, 21, touch);
    }
  }
}
function orbit(c, t, x, y, front) {
  for (let j = 0; j < 2; j++) {
    for (let i = 8; i >= 0; i--) {
      const a = 1.56 * t + j * 3.24 - i * 0.088;
      if (sin(a) > 0 !== front) continue;
      const px = x + 186 * cos(a),
        py = y + 110 * sin(a) - 55 * cos(a);
      bead(c, px, py, i ? 9 - 0.78 * i : 16, j ? '#b69bff' : '#ffbd57');
      if (!i) glint(c, px, py, 31, 0.68);
    }
  }
}
function rain(c, t, x, y, open) {
  // A drop reaches the lip just as it sends a ripple along the sand.
  const pool = 161 + 8 * sin(t * 2.3);
  for (let i = 0; i < 5; i++) {
    const q = (t * 0.83 + i * 0.2) % 1;
    const spot = x + sin(i * 2.51) * 118;
    c.save();
    c.globalAlpha *= 0.78 * (1 - q);
    oval(c, spot, pool, 8 + q * 43, 2 + q * 8, null, 0, '#89fbf4', 2.9);
    c.restore();
    const px = mix(x, spot, q),
      py = mix(y + 117, pool, q * q) - 27 * pulse(q);
    bead(c, px, py, 5 + (10 + 6 * open) * pulse(q), '#47e8e6');
  }
  for (let j = 0; j < 13; j++) {
    const q = (t * 1.29 + j * 0.13) % 1;
    bead(c, x + (j - 6) * 23, pool - (16 + (j % 4) * 11) * pulse(q), 3.5 + 6 * pulse(q), '#65efff');
  }
}
function loose(c, t, swirl) {
  for (let j = 0; j < 17; j++) {
    const a = j - 8,
      x = a * 22;
    const y = 166 - 0.00082 * x * x + 21 * cos(a * 0.87 + t * 2 + swirl);
    bead(c, x, y, j % 2 ? 9.9 : 14, j % 2 ? '#90f9fd' : '#ffc9a1');
  }
}
export function jewel(c, t, app, open, wide, swirl, bounce, age) {
  const mode = app?.motion;
  const lift = -46 - 47 * open + 8 * sin(t * 1.86);
  if (!words || lettersFor !== app) {
    lettersFor = app;
    words = spelling(app);
    carving =
      app && !app.mark
        ? { mark: treasures[Math.max(0, unsigned.indexOf(app)) % treasures.length], motion: app.motion }
        : app;
  }
  const { before, after } = words;
  const move = mode === 'orbit' ? sin(t * 1.68) * 15 : mode === 'attract' ? sin(t * 2.76) * 9 : 0;
  const dip = mode === 'pour' ? 13 * sin(t * 2.08) : 0;
  const x = move + swirl * (mode === 'attract' ? 49 : 18);
  const y = lift + dip - (bounce * 24 + 22 * Math.abs(swirl));
  if (mode === 'orbit') orbit(c, t + swirl * 0.31, x, y, false);
  if (mode === 'attract') pull(c, t, open);
  if (mode === 'pour') rain(c, t, x, y, open);
  place(c, x, y, 0.032 * sin(t * 2) + swirl * (mode === 'orbit' ? 0.23 : 0.09), 0.96 + 0.062 * open, () => {
    if (carving) carve(c, carving, t, swirl);
    else bead(c, 0, 0, 133);
  });
  if (before || after) letters(c, wide ? after : before || after, age);
  else if (mode === 'orbit') orbit(c, t + swirl * 0.31, x, y, true);
  else if (mode !== 'attract' && mode !== 'pour') loose(c, t, swirl + bounce);
}
