/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A counterweighted hammer and two little automata strike the app's
// own emblem into the hot brass suspended over the foundry.
import { sin, cos, TAU, oval, brush, line, place, wash, bloom } from './paintbox.js';
import { draw } from './marks.js';
import { block } from './relief.js';
import { font } from './faces.js';
import { spelling } from './words.js';

const night = '#171528',
  shade = '#722c23',
  metal = '#dea25c',
  cream = '#fff1bf',
  teal = '#13343b';
const screen = (c, x, y, a, b) => oval(c, x, y, a, b, teal, 0, night, 2);
function joint(c, x, y, r) {
  oval(c, x, y, r, r, metal, 0, night, 3);
  oval(c, x, y, r * 0.43, r * 0.43, night);
}
function robot(c, t, heat) {
  const step = sin(2 * t) * 0.08;
  for (const side of [-1, 1]) {
    block(c, side * 19 - 7, 10, 14, 37, night);
    joint(c, side * 19, 32, 8);
    oval(c, side * 19, 50, 17, 7, metal, 0, night, 3);
  }
  const copper = wash(c, -32, 0, 28, 0, '#c0391f', '#ff9330', '#ffc143', '#e75522');
  oval(c, 0, 4, 35, 30, copper, step, night, 4);
  line(c, 'M-23 14Q0 26 23 15', shade, 4);
  joint(c, -24, 0, 13);
  joint(c, 24, 0, 13);
  place(c, 0, -46, step - 0.095, 1, () => {
    line(c, 'M3 -37L10 -56L-9 -66', night, 5);
    oval(c, -10, -66, 7, 7, cream, 0, shade, 3);
    oval(c, 0, -6, 51, 44, copper, 0, night, 4);
    oval(c, -47, -3, 9, 19, shade, 0, night, 4);
    screen(c, 7, -6, 39, 30);
    line(c, 'M-27 -18Q0 -45 31 -24', '#4f7570', 3);
    for (const xx of [-4, 21]) {
      oval(c, xx, -6, 5.7, 11 + 4 * cos(t * 1.72), cream);
    }
    for (let i = 0; i < 4; i++) block(c, -24 + i * 7, 29, 4, 3, night);
  });
  const q = 0.15 + heat * 1.37 + sin(t * 1.7) * 0.1;
  place(c, 29, 2, q, 1, () => {
    line(c, 'M0 0H24L43 -19', night, 15);
    line(c, 'M0 -2H24L43 -19', metal, 5);
    line(c, 'M46 6V-63', night, 10);
    block(c, 27, -74, 44, 21, night);
    block(c, 28, -73, 39, 6, metal);
    joint(c, 19, 0, 9);
    joint(c, 45, -14, 12);
  });
}
function dog(c, t, heat) {
  for (const x of [-22, 20]) {
    line(c, 'M' + x + ' 18v27h-7', night, 14);
    oval(c, x - 3, 49, 12, 7, cream, 0, night, 3);
  }
  place(c, 28, 8, -0.25 + 0.31 * sin(t * 6), 1, () => {
    line(c, 'M0 8Q35 3 39 -23Q44 -45 27 -41Q12 -39 27 -30', night, 5);
    oval(c, 26, -31, 5, 5, metal);
  });
  const bone = wash(c, -36, 0, 26, 0, '#a4674f', cream, '#ffe9a1', '#edb466');
  oval(c, 0, 11, 38, 23, bone, 0, night, 4);
  joint(c, 18, 14, 13);
  place(c, -24, -17, -0.18 + 0.1 * sin(t * 2) + heat * 0.21, 1, () => {
    oval(c, 5, 5, 29, 12, '#f76a28', 0.18, night, 3);
    oval(c, 8, 12, 6, 7, metal, 0, night, 1);
    oval(c, -2, -25, 38, 33, bone, 0, night, 4);
    screen(c, -14, -27, 28, 21);
    for (const xx of [-26, -9]) oval(c, xx, -29, 4, 8, cream);
    oval(c, -33, -7, 22, 10, bone, 0, night, 3);
    oval(c, -49, -11, 7, 6, night);
    brush(c, 'M20 -50Q60 -44 48 6Q41 18 26 9Q18 4 16 -13Z', teal, night, 3);
    joint(c, 24, -34, 7);
  });
}

// The brass responds to the sign being struck. Only the word game
// owns a drawerful of type. The other seals have their own mechanisms.
function dies(c, app, t, heat, expanded, still) {
  const cycle = (t * 0.5) % 1;
  if (app.spell?.length) {
    const { before, after } = spelling(app);
    const text = expanded || heat > 0.3 || (!still && cycle > 0.56) ? after : before;
    const gap = Math.min(34, 286 / text.length);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = font(0.86 * gap, 700);
    for (let j = 0; j < text.length; j++) {
      const x = (j - (text.length - 1) * 0.5) * gap;
      const y = 111 - 18 * heat * (0.65 + 0.35 * sin(j * 3));
      block(c, x - gap * 0.5, y - 21, gap, 42, night);
      block(c, x - gap * 0.45, y - 19, gap * 0.9, 36, j < before.length ? metal : cream);
      block(c, x - gap * 0.45, y - 19, gap * 0.9, 2, cream);
      c.fillStyle = night;
      c.fillText(text[j], x, y, gap * 0.87);
    }
  } else if (app.motion === 'orbit') {
    for (let j = 0; j < 2; j++) {
      const angle = (j * TAU) / 2 + t * (1.43 + heat);
      const x = 76 * cos(angle),
        y = -6 + 76 * sin(angle);
      oval(c, x, y, 10, 10, cream, 0, night, 2);
      oval(c, x + 1, y + 1, 6, 6, metal);
    }
  } else if (app.motion === 'pour') {
    for (let j = -3; j <= 3; j++) {
      const f = (cycle * 2 + j * j * 0.36) % 1;
      const x = j * 23,
        y = -121 + f * 80;
      if (y > -67 && Math.abs(x) < 50) continue;
      oval(c, x, y, 3 + heat, 7 + heat * 4, cream);
    }
    for (let j = 0; j < 3; j++) oval(c, 0, 104, (cycle + j) * 25, (cycle + j) * 6, null, 0, metal, 2);
  } else if (app.motion === 'attract') {
    for (let j = 0; j < 12; j++) {
      const angle = (j * TAU) / 12;
      const r = 46 + ((cycle + j * 0.421) % 1) * (68 - heat * 27);
      place(c, cos(angle) * r, sin(angle) * r - 6, angle, 1, () => {
        block(c, -8, -3, 16, 6, night);
        block(c, -6, -2, 12, 4, cream);
      });
    }
  }
}
export function mark(c, x, y, k, s, t, heat, expanded) {
  place(c, x, y, 0, k, () => {
    const fire = bloom(c, 0, 62, 175, '#ffed77ac', '#ff712b42', '#b21b0000');
    block(c, -200, -100, 400, 320, fire);
    oval(c, 0, -6, 59, 59, teal);
    if (s.app) {
      c.fillStyle = wash(c, 0, -68, 0, 56, cream, metal, '#fff3bf', '#d0773a');
      draw(c, s.app, 0, -6, 88 + heat * 14);
      dies(c, s.app, t, heat, expanded, s.calm || s.held);
    } else {
      for (let j = 0; j < 8; j++) place(c, 0, -6, (j * TAU) / 8, 1, () => oval(c, 0, -27, 6, 18, metal));
    }
    for (let j = 0; j < 28; j++) {
      const angle = j * 2.39,
        u = (j * 0.174 + t * 0.33) % 1;
      const size = (1.38 + 2.4 * heat) * (1 - u);
      oval(c, sin(angle) * u * 160, 87 - u * (102 + heat * 140), size, size * 1.9, cream);
    }
    place(c, -140, 39 - sin(t * 2) * 2, 0.05, 0.98, () => robot(c, t, heat));
    place(c, 134, 43 - 16 * heat, 0, 1, () => dog(c, t, heat));
  });
}
