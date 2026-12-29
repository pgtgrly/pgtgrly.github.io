/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Enamel, neon and rows of marquee lamps. A slight curve to the
// raised letters carries the crown of the board across the name.
import { nameRows } from './words.js';
import { font } from './faces.js';
import {
  backedBy,
  sin,
  cos,
  PI,
  min,
  max,
  brush,
  line,
  oval,
  place,
  paper,
  wash,
  bloom,
} from './paintbox.js';
import { cream, red, dark, gold, midnight, star, panel } from './grounds.js';

const outline =
  'M-441 182V-131L-364 -164H-261Q-177 -220 0 -220Q177 -220 261 -164H364L441 -131V182L391 216H-391Z';
const deck =
  'M-412 161V-110L-352 -137H-251Q-178 -194 0 -194Q178 -194 251 -137H352L412 -110V161L380 186H-380Z';

export function bat(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    brush(
      c,
      'M-6 0Q-9 -98 -17 -157L-20 -253Q-20 -263 -11 -265H10Q20 -263 20 -253L17 -157Q9 -99 6 0Z',
      wash(c, -19, 0, 20, 0, '#aa4a20', '#ffe49e', '#e69449', '#aa542d'),
      dark,
      3.7,
    );
    line(c, 'M-11 -117Q-12 -188 -13 -247', '#ffe49e', 3);
    line(c, 'M-17 -169H17M-17 -161H17', '#a82a2a', 4.8);
    panel(c, -8, -72, 16, 72, midnight);
    for (let m = -67; m < 0; m += 8) line(c, 'M-8 ' + m + 'l16 4', '#7f8879', 1.9);
    oval(c, 0, 0, 15, 5, gold, 0, dark, 3);
  });
}

function varsity(c, row, y, width, height, arch) {
  if (!row) return;
  const n = row.length;
  const step = min(width / n, height * 1.09);
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = font(height * 1.25);
  const cap = c.measureText('H').actualBoundingBoxAscent || height;
  for (const [j, ch] of [...row].entries()) {
    const u = (j + 0.5) / n - 0.5,
      dy = arch * 4 * u * u;
    const size = c.measureText(ch);
    const ratio = (step * 0.81) / max(16, size.width);
    place(c, u * step * n, y + dy, Math.atan2(8 * u * arch, width), 1, () => {
      c.scale(ratio, height / cap);
      c.lineJoin = 'round';
      c.strokeStyle = dark;
      c.lineWidth = 35;
      c.strokeText(ch, 0, 18);
      c.strokeStyle = '#7e182b';
      c.lineWidth = 27;
      c.strokeText(ch, 0, 13);
      c.strokeStyle = '#ff6141';
      c.lineWidth = 19;
      c.strokeText(ch, 0, 9);
      c.strokeStyle = cream;
      c.lineWidth = 14;
      c.strokeText(ch, 0, 0);
      c.fillStyle = wash(c, 0, -cap, 0, 0, '#fffce5', '#ffe9b1', '#fff8e3');
      c.fillText(ch, 0, 0);
      c.strokeStyle = '#ffd986';
      c.lineWidth = 1.6;
      c.strokeText(ch, 0, 0);
    });
  }
}

function board(c) {
  c.translate(482, 253);
  for (const side of [-1, 1]) {
    const x = side * 308;
    panel(c, x - 10, 164, 20, 132, dark);
    panel(c, x, 164, 4, 132, '#3b5060');
  }
  place(c, 0, 17, 0, 1, () => brush(c, outline, '#5b1432', dark, 22));
  brush(c, outline, red, dark, 15);
  line(c, outline, cream, 6);
  brush(c, deck, wash(c, 0, -148, 0, 204, '#153858', '#071934', '#12324e'), dark, 7);
  line(c, deck, gold, 3);
  c.save();
  c.clip(new Path2D(deck));
  for (let m = -180; m <= 182; m += 9) panel(c, -414, m, 830, 1.93, '#22476880');
  c.restore();
  // Seating bolts follow the painted radii on both shoulders.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 13; j++) oval(c, side * 426, -118 + j * 24.5, 4.2, 4.2, cream);
    for (let j = 0; j < 17; j++) oval(c, side * (46 + j * 21.5), 201, 4.2, 4.2, '#ffde75');
    for (let j = 0; j < 18; j++) {
      const x = j * 20.1;
      const y = -207 + min(57, 57 * (x / 258) ** 2);
      oval(c, side * x, y, 4.2, 4.2, cream);
    }
  }
  const [first, second] = nameRows;
  if (first && second) {
    varsity(c, first, -32, 754, 119, 37);
    varsity(c, second, 132, 478, 108, 0);
  } else varsity(c, first || second, 59, 756, 141, 33);
  for (const d of [-1, 1]) {
    place(c, d * 318, 90, 0, 1, () => {
      for (let j = -1; j < 2; j++) {
        const width = j ? 87 : 115;
        panel(c, -width * 0.5, j * 20 - 4, width, 8, '#ea3947');
      }
      star(c, 0, 0, 48, dark);
      star(c, 0, 0, 36, gold);
      star(c, 0, -2, 22, cream);
    });
  }
  oval(c, 0, -202, 47, 46, red, 0, dark, 10);
  oval(c, 0, -202, 39, 39, '#153356', 0, cream, 3.5);
  star(c, 0, -202, 32, cream);
  star(c, 0, -202, 20, gold);
}

// Both panels bow into the wind. Adjacent coloured strips use the
// very same end points, so there is no daylight between them.
export function pennant(c, x, y, side, t, scale = 1) {
  place(c, x, y, 0, scale, () => {
    c.scale(side, 1);
    panel(c, -4, -125, 8, 162, dark);
    panel(c, -2, -125, 3, 162, cream);
    oval(c, 0, -127, 7, 7, gold, 0, dark, 3);
    const wave = (u, v) => -111 + u * 32 + v * 62 * (1 - u) + sin(u * 6 - t * 3) * u * 11;
    const ribbon = (a, b, colour, len) => {
      c.beginPath();
      for (let j = 0; j <= 10; j++) {
        const u = j * 0.1 * len;
        c.lineTo(u * 138, wave(u, a));
      }
      for (let j = 10; j >= 0; j--) {
        const u = j * 0.1 * len;
        c.lineTo(u * 138, wave(u, b));
      }
      c.closePath();
      c.fillStyle = colour;
      c.fill();
    };
    ribbon(0, 1, red, 1);
    ribbon(0.17, 0.83, cream, 0.88);
    ribbon(0.27, 0.73, red, 0.82);
    star(c, 20, -80 + sin(t * 3), 10, cream);
  });
}
export function marquee(s, k) {
  const sign = paper(964, 561, board, min(2.25, max(0.62, s.sharp * k)));
  function draw(c, t) {
    for (const side of [-1, 1]) pennant(c, side * 301, -142, side, t + side * 1.2, 0.95);
    c.drawImage(sign, -482, -253, 964, 561);
    for (let i = 0; i < 5; i++) {
      const x = ((t * 170 + i * 174) % 857) - 429;
      panel(c, x - 30, 171, 60, 60, bloom(c, x, 201, 30, '#fffcd1cf', '#ff773000'));
    }
    for (const n of [-1, 1]) {
      const u = 0.5 + 0.5 * cos(t * 3 + n * PI);
      oval(c, 318 * n, 90, 29, 29, bloom(c, 318 * n, 90, 29, 'rgba(255,246,196,' + u + ')', '#ffcf4b00'));
    }
  }
  return backedBy(draw, sign);
}
