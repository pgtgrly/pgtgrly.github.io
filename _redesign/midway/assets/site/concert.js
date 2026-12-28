/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A punched roll turns on the two spools. Each hole passing the tracker
// opens its own reed and lights that key across the front of the organ.
import { paper, sin, cos, TAU, abs, max, ease, oval, wash, bloom, line } from './paintbox.js';
import { oak, ink, brass, ivory, bar, gold, bulb, flare, jewel } from './gilt.js';
import { casework } from './casework.js';
import { bird, sing, perch } from './bird.js';

const NOTES = [2, 4, 5, 6, 8, 9, 12, 9, 7, 5, 8, 4, 5, 2, 2, 4, 5, 9, 11, 12, 9, 8, 6, 4];
const WIDTH = 132,
  GAP = 13,
  HEIGHT = NOTES.length * GAP;

function score(c) {
  c.fillStyle = '#ffe19c';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < NOTES.length; i++) {
    const y = (i + 0.5) * GAP;
    if (i % 6 === 0) {
      c.fillStyle = '#a6313670';
      c.fillRect(0, y - 0.5, WIDTH, 1);
    }
    for (const j of [0, 14, NOTES[i], (i % 6 === 0 ? 1 : NOTES[i] + 3) % 14]) {
      bar(c, 4 + 8.54 * j, y - 4, 4.8, 8, ink, null, 0, 1.8);
    }
  }
}
function roll(c, b, at) {
  const pos = ((at % NOTES.length) + 0.5) * GAP;
  c.save();
  c.beginPath();
  c.rect(-66, 18, 132, 72);
  c.clip();
  for (const k of [-1, 0, 1]) c.drawImage(b.score, -66, 52 - pos + HEIGHT * k, WIDTH, HEIGHT);
  c.fillStyle = b.shade ??= wash(
    c,
    0,
    17,
    0,
    93,
    '#57132bbb',
    '#eb804100',
    '#ffefb71c',
    '#ed755400',
    '#46122c9f',
  );
  c.fillRect(-66, 17, 132, 78);
  c.restore();
  bar(c, -67, 51, 134, 3, '#ca2c3c8f', null);
}
function beat(c, level) {
  c.save();
  c.translate(277, 165);
  c.rotate(-0.33 + 0.51 * level);
  bar(c, -5, -13, 27, 33, ivory, oak, 3, 5);
  // A brass shaft and a felt pad. Its centre meets the middle of the skin.
  c.rotate(-2.55);
  const reach = 107 + 8 * level;
  bar(c, 0, -5, reach, 10, brass, oak, 2, 2);
  bar(c, 17, -4, reach - 29, 2, ivory, null, 0);
  jewel(c, 0, 0, 15, '#183972');
  oval(c, reach, 1, 16, 19, bloom(c, reach - 7, -5, 24, ivory, '#f26054', '#ae1e38'), 0, oak, 2);
  c.restore();
}
function breathe(c, phase) {
  const slide = 10 * (1 + sin(phase));
  const base = 155,
    first = 109 + slide;
  for (let i = 0; i < 5; i++) {
    const h = (base - first) / 5,
      y = first + i * h;
    bar(c, -59, y, 118, h + 1, '#8a163f', ink, 0.92, 1);
    bar(c, -57, y, 114, h * 0.36, '#ff4750', null);
    bar(c, -48, y, 96, 0.8, brass, null, 0);
  }
  for (const y of [first, base]) bar(c, -62, y - 3, 124, 7, gold(c, y - 4, 8), oak, 1, 2);
  for (const x of [-53, 48]) bar(c, x, first - 5, 5, base - first + 9, ivory, oak, 1);
}

function melody(c, pos, extra) {
  for (let j = -2; j <= 4; j++) {
    const i = (Math.floor(pos) - j + NOTES.length) % NOTES.length;
    const t = pos - Math.floor(pos) + j;
    if (t < 0) continue;
    const x = (NOTES[i] - 7) * 21,
      y = -250 + abs(x) / 2;
    const glow = max(0, 1 - t * 0.34);
    bulb(c, x, -35, 5.7, glow);
    if (t > 3.44) continue;
    const lift = 18 * t + extra * 24 * ease(t);
    c.save();
    c.translate(x + sin(i + t * 2) * (3 + 6 * t), y - lift);
    c.rotate(cos(t * 3 + i) * 0.25);
    c.globalAlpha *= glow;
    bulb(c, 0, -2, 6 + extra * 2, 0.6);
    oval(c, 0, 0, 6, 4.1, ivory, -0.5, oak, 1.1);
    line(c, 'M5 -1V-19Q6 -15 13 -15', ivory, 2.7);
    c.restore();
  }
}

export function orchestra(sharp) {
  return {
    body: casework(sharp),
    stand: perch(sharp),
    blue: bird(sharp, false),
    red: bird(sharp, true),
    score: paper(WIDTH, HEIGHT, score, sharp),
  };
}
export function play(c, b, at, flash) {
  oval(c, 0, 282, 405, 37, '#13092288');
  c.drawImage(b.body, -325, -340, 650, 652);
  roll(c, b, at);
  const q = (at * TAU) / 6;
  breathe(c, q);
  melody(c, at, flash);
  for (const side of [-1, 1]) {
    const left = side < 0;
    const index = at + (left ? 0 : 1.5);
    const strike = max(0, 1 - abs((index % 3) - 1.5) * 2.4) ** 2;
    const pulse = 0.5 + 0.5 * sin((index * TAU) / 3);
    c.save();
    c.scale(side, 1);
    c.drawImage(b.stand, 267, -117, 128, 342);
    c.save();
    c.translate(329, -127 - 2 * pulse);
    c.scale(-1, 1);
    c.rotate(pulse * 0.11 + 0.08 * flash);
    sing(c, left ? b.blue : b.red, pulse + flash * 0.4, index);
    c.restore();
    beat(c, strike);
    if (strike > 0.04) {
      bulb(c, 191, 82, 13, strike * 0.91);
      flare(c, 191, 82, 22 * strike);
    }
    c.restore();
  }
}
