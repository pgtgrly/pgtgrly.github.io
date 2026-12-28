/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Interchangeable enamel nameplates for the baggage car. The load behaves like its maker's mark.
import { draw as mark } from './marks.js';
import { spelling } from './words.js';
import { place, random, sin, cos, PI, wash, line, brush, min } from './paintbox.js';
import { circle, box, pen, bolt, gold, red, ivory, black, navy, badge, polygon } from './press.js';

const orange = ['#dc4525', '#9d2d26', '#ff8450'];
const blue = ['#2267a5', '#1b3869', '#75d9cd'];
const plum = ['#673666', '#361d47', '#ec8566'];
const teal = ['#108584', '#104a5d', '#80d9b7'];
export function inks(app) {
  switch (app?.motion) {
    case 'pour':
      return teal;
    case 'orbit':
      return plum;
    case 'attract':
      return blue;
    default:
      return orange;
  }
}
function glow(c, x, y, a, t) {
  place(c, x, y, a, 1, () => {
    const g = 9 + sin(t) * 4;
    polygon(c, ivory, [-g, 0, -2, -2, 0, -g * 1.45, 2, -2, g, 0, 2, 2, 0, g * 1.45, -2, 2]);
  });
}
function magnetic(c, t, pulse) {
  const r = random(736);
  for (let i = 0; i < 32; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const time = (r() + t * (0.38 + pulse * 0.62)) % 1;
    const x = side * (67 + 111 * (1 - time) ** 1.78);
    const y = -51 + 86 * r() + 13 * sin(t + i);
    place(c, x, y, 0.5 + time * PI + i * 2, 1, () => {
      polygon(c, navy, [-7, 0, -4, -6, 5, -6, 9, 0, 5, 6, -4, 6], gold, 2);
      circle(c, 1, 0, 2.7, gold);
    });
  }
}
function comet(c, t, pulse, near) {
  const ink = near ? ivory : '#f09d64';
  for (let j = 0; j < 3; j++) {
    const a = t * (0.85 + 0.21 * j) + j * 2.05 + pulse * 0.72;
    if (sin(a) > 0 !== near) continue;
    const x = cos(a) * 155,
      y = sin(a) * 39 - x * 0.119;
    const p = new Path2D();
    for (let i = 0; i <= 20; i++) {
      const k = a - i * 0.089;
      p.lineTo(cos(k) * 155, sin(k) * 39 - cos(k) * 18.45);
    }
    line(c, p, ink, 2);
    polygon(c, ivory, [x, y - 12, x + 10, y, x, y + 12, x - 10, y], gold, 2);
    circle(c, x, y, 2.5, red);
  }
}
function water(c, t, pulse) {
  const r = random(56);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const n = (t * (0.63 + r() * 0.4) + r()) % 1;
      const x = (89 + r() * 78) * d;
      const y = -65 + n * 111;
      const size = (0.4 + r() * 0.54) * (1 + pulse * 0.6);
      place(c, x, y, 0, size, () => {
        brush(c, 'M0 -13Q11 2 0 5Q-11 2 0 -13Z', i % 3 ? '#93e3d1' : '#ffedbb');
      });
    }
    for (let n = 0; n < 3; n++) {
      const p = new Path2D();
      for (let j = 0; j < 30; j++) p.lineTo(d * (80 + j * 3), 46 + n * 6 + 3 * cos(t * 5 - j * 0.68 + n));
      line(c, p, ivory, 2);
    }
  }
}
function tile(c, ch, x, y, k, a, late) {
  place(c, x, y, a, k, () => {
    box(c, -27, -32, 54, 72, black, 7);
    box(c, -27, -35, 54, 68, late ? gold : ivory, 7, navy, 2);
    box(c, -23, -31, 46, 2, '#fff8de');
    c.font = '900 50px "Big Shoulders"';
    c.fillStyle = black;
    c.textAlign = 'center';
    c.fillText(ch, 0, 19, 42);
    bolt(c, 0, -29, 1.9);
  });
}
function tiles(c, app, popped, t, pulse, still) {
  const { before, after } = spelling(app);
  const word = [...(popped ? after : before)];
  const k = min(1, 416 / (word.length * 61));
  for (let i = 0; i < word.length; i++) {
    const late = i >= [...before].length;
    const kick = still ? 0 : pulse * sin(1.1 + i * 0.39);
    const x = 61 * k * (i - (word.length - 1) / 2);
    const y = -13 * k * kick + sin(i * 1.4 + t * 2.14) * 1.24;
    tile(c, word[i], x, y, k, 0.032 * sin(i * 6.63 + t * 2.31) + kick * 0.16, late);
  }
}
export function freight(c, s, popped, pulse, change) {
  const { app, t } = s;
  const [paint, shade] = inks(app);
  box(c, -228, -75, 456, 154, wash(c, 0, -69, 0, 80, shade, paint, shade), 30, navy, 4);
  box(c, -221, -68, 442, 140, '#00000000', 24, ivory, 2);
  for (const d of [-1, 1]) for (const side of [-1, 1]) bolt(c, d * 205, side * 54, 4);
  if (!app) {
    badge(c, 0, 0, 55, gold, navy);
    for (const d of [-1, 1])
      for (let j = 0; j < 3; j++) pen(c, ivory, 6, 76 * d, j * 16 - 16, (183 - j * 12) * d, j * 16 - 16);
    return;
  }
  if (spelling(app).before) {
    tiles(c, app, popped, t, pulse, s.calm);
    return;
  }
  switch (app.motion) {
    case 'attract':
      magnetic(c, t, pulse);
      break;
    case 'orbit':
      comet(c, t, pulse, false);
      break;
    case 'pour':
      water(c, t, pulse);
      break;
    default:
      for (let i = 0; i < 7; i++)
        glow(c, (i % 2 ? 1 : -1) * (96 + 29 * (i % 3)), 39 * cos(i * 4), t * 0.24 + i, t * 2 + i);
  }
  place(c, 0, -3, change * 0.16, 1 + 0.075 * pulse, () => {
    circle(c, 0, 4, 67, black);
    circle(c, 0, 0, 66, navy, gold, 3);
    circle(c, 0, 0, 58, null, shade, 2);
    c.fillStyle = shade;
    mark(c, app, 0, 3, 110);
    c.fillStyle = wash(c, 0, -47, 0, 51, ivory, '#fff3ba', gold);
    mark(c, app, 0, 0, 110);
    glow(c, -40, -40, -0.1, t * 3);
    glow(c, 46, 36, 0.32, t * 2.7);
  });
  if (app.motion === 'orbit') comet(c, t, pulse, true);
}
