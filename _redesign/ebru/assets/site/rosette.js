/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A marbler's tray. The app's own outline lies in the centre. Its
// neighbours, from piled letters to iron filings, change with it.
import { draw } from './marks.js';
import { spelling } from './words.js';
import { brush, cos, line, min, oval, place, random, sin, TAU, wash } from './paintbox.js';
import { sparkle, metal } from './illuminate.js';

const navy = '#081e33',
  gold = '#ffcb62',
  egg = '#fff5cc';
function orbit(c) {
  for (const [x, y, r, col] of [
    [238, 169, 43, '#fc9a28'],
    [796, 236, 51, '#479ea1'],
    [349, 365, 17, '#ffcf69'],
  ]) {
    place(c, x, y, -0.35, r / 54, () => {
      oval(c, 0, 0, 55, 55, col, 0, navy, 7);
      oval(c, -16, -13, 28, 28, '#ffffee7b');
      line(c, 'M-53 -20C-240 12 -113 49 38 28Q191 10 53 -10', navy, 15);
      line(c, 'M-53 -20C-240 12 -113 49 38 28Q191 10 53 -10', egg, 8);
      line(c, 'M-34 -9Q6 13 46 -16', navy, 4);
    });
  }
  for (const [x, y, r] of [
    [276, 318, 33],
    [789, 354, 21],
    [649, 158, 24],
    [739, 124, 34],
    [362, 141, 13],
  ])
    sparkle(c, x, y, r, egg);
}
function shower(c) {
  for (let i = 0; i < 9; i++) {
    const x = i < 5 ? 188 + i * 43 : 689 + (i - 5) * 44;
    const y = 165 + ((i * 83) % 169);
    place(c, x, y, 0.34, 0.66 + sin(i) * 0.19, () => {
      brush(
        c,
        'M0 -70C-97 69 86 76 0 -70Z',
        wash(c, -18, 0, 16, 0, '#a3f4d5', '#2795ab', '#103c75'),
        navy,
        13,
      );
      line(c, 'M0 -64C-86 61 77 66 0 -64Z', egg, 4);
      line(c, 'M-10 -13Q-21 8 -8 13', egg, 7);
    });
  }
  for (let i = 0; i < 3; i++) {
    place(c, 320, 381 + i * 21, 0, 1, () => {
      const l = 'M0 0Q43 -14 90 0T180 0T270 0T360 0';
      line(c, l, navy, 15);
      line(c, l, i === 1 ? '#45c9c7' : egg, 7);
    });
  }
}
function field(c) {
  for (let i = 0; i < 2; i++) {
    for (let n = 0; n < 3; n++) {
      const x = 163 + 49 * n;
      const l = 'M407 ' + (101 + 32 * n) + 'C' + x + ' 77 ' + (x - 133) + ' 407 384 ' + (354 - 25 * n);
      line(c, l, navy, 17);
      line(c, l, i === 0 ? gold : egg, 7);
    }
    for (let n = 0; n < 3; n++) {
      place(c, 241 + 71 * n, 102 + n * 78, 0.2 * n, 1, () => {
        oval(c, 0, 0, 34, 34, i === 0 ? '#d33221' : '#3b87c5', 0, navy, 6);
        line(c, 'M-11 0H11', egg, 8);
        if (!i) line(c, 'M0 -11V11', egg, 8);
      });
    }
    c.translate(1000, 0);
    c.scale(-1, 1);
  }
}
function types(c, word) {
  const scale = min(1, 446 / (word.length * 101));
  for (const [i, letter] of [...word].entries()) {
    const x = i - (word.length - 1) / 2;
    place(c, 500 + 101 * x * scale, 397 - x * x * 4 * scale, x * -0.11, scale, () => {
      const shape = 'M-44 -43Q-34 -51 37 -45L44 46Q6 55 -45 46Z';
      brush(c, shape, egg, navy, 10);
      line(c, shape, gold, 4);
      c.fillStyle = navy;
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.font = '700 83px "Cormorant Infant", Georgia, serif';
      c.fillText(letter, 0, 3, 78);
    });
  }
  const randomise = random(399);
  for (let i = 0; i < 24; i++) {
    const a = randomise() * TAU;
    const x = 500 + cos(a) * 301,
      y = 232 + sin(a) * 119;
    oval(c, x, y, 8, 15, i % 2 ? gold : '#fb6c3e', a, navy, 4);
  }
}
function emblem(c, app) {
  const { before } = spelling(app);
  const theme = { attract: '#b92b24', orbit: '#483481', pour: '#096f91' };
  const base = theme[app?.motion] || '#a93921';
  c.save();
  c.translate(500, 225);
  const petals = 16,
    stamp = 'M0 -127Q48 -183 0 -164Q-47 -183 0 -127Z';
  for (let j = 0; j < petals; j++) {
    c.rotate(TAU / petals);
    brush(c, stamp, j % 2 ? base : navy, gold, 4);
    sparkle(c, 0, -151, 9, egg);
  }
  oval(c, 0, 0, 145, 145, metal(c, -162, -94, 92, 131), 0, navy, 7);
  oval(c, 0, 0, 128, 127, base, 0, navy, 5);
  oval(c, 0, 0, 118, 118, null, 0, egg, 2);
  if (app) {
    c.fillStyle = navy;
    draw(c, app, 2, 7, 189);
    c.fillStyle = egg;
    draw(c, app, -2, -1, 189);
  } else {
    for (let n = 0; n < 8; n++) {
      c.rotate(TAU / 8);
      oval(c, 0, 50, 17, 48, egg, 0, gold, 4);
    }
    oval(c, 0, 0, 19, 19, gold);
  }
  c.restore();
  if (before) types(c, before);
  else if (app?.motion === 'attract') field(c);
  else if (app?.motion === 'pour') shower(c);
  else if (app?.motion === 'orbit') orbit(c);
  else {
    for (const x of [234, 766]) sparkle(c, x, 239, 78, egg);
  }
}
export const rosette = { area: [61, 38, 884, 422], draw: emblem };
