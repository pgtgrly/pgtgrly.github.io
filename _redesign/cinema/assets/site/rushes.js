/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eight consecutive cells of a little journey, painted onto one strip.
// The editor's glass magnifies that same strip, with the same registration.
import { PI, TAU, sin, cos, brush, oval, wash, place, paper } from './paintbox.js';
import { ivory, brass, rod, star, panel, sheen, dust } from './prop.js';

const cream = '#fff2b2';
const black = '#1d1420';
const redLead = '#cb3324';
const plum = '#562126';
const auburn = '#972a27';
const width = 283;
const count = 8;

function engine(c, t) {
  // Pilot, boiler and safety valve.
  brush(c, 'M0 10L21 -26H151V10Z', black, black, 2.6);
  panel(c, 14, -47, 105, 33, 11, black);
  panel(c, 18, -44, 82, 20, 6, redLead);
  panel(c, 24, -47, 6, 33, 2, brass);
  rod(c, 21, -36, 102, -36, brass, 2);
  for (let i = 0; i < 3; i++) panel(c, 34 + i * 29, -49, 5, 36, 2, black);
  panel(c, 39, -68, 11, 26, 1, black);
  brush(c, 'M38 -55L29 -74H60L50 -55Z', redLead, black, 4.2);
  panel(c, 62, -55, 18, 11, 4, brass, black, 3.6);
  // Cab and running board.
  panel(c, 102, -72, 48, 62, 4, auburn, black, 5);
  panel(c, 108, -63, 31, 24, 3, cream, black, 3.6);
  rod(c, 123, -62, 123, -39, black, 4);
  panel(c, 94, -79, 65, 11, 3, black);
  star(c, 123, -23, 9, 5, brass, black, 1.4);
  panel(c, 11, -19, 147, 9, 2, brass, black, 3.5);
  // Coupling rods follow the wheel pins.
  const dx = 7 * cos(t),
    dy = 7 * sin(t);
  for (let j = 0; j < 4; j++) {
    const x = 29 + j * 35;
    oval(c, x, 3, 19, 19, redLead, 0, black, 5);
    oval(c, x, 3, 10, 10, brass, 0, black, 2.3);
    for (let i = 0; i < 3; i++) {
      const a = (i * PI) / 3 + t;
      rod(c, x + 14 * cos(a), 3 + 14 * sin(a), x - 14 * cos(a), 3 - 14 * sin(a), black, 2);
    }
  }
  rod(c, 29 + dx, 3 + dy, 134 + dx, 3 + dy, black, 7);
  rod(c, 29 + dx, 3 + dy, 134 + dx, 3 + dy, cream, 3);
  oval(c, 11, -31, 7, 8, cream, 0, black, 4);
  sheen(c, 11, -31, 32, '#ffd94b');
  for (let i = 0; i < 5; i++) {
    const x = 50 + i * 22;
    const y = -89 - 12 * sin(t + i) - i * 11;
    oval(c, x, y, 8 + 5 * i, 7 + 3 * i, '#fff1beaa');
  }
}

function fir(c, x, h) {
  const p = 'M0 0L-9 28H-5L-17 39H-10L-23 56H23L11 39H16L5 28H9Z';
  place(c, x, -h, 0, h / 54, () => brush(c, p, black));
}
function cell(c, index) {
  const t = index / count;
  c.save();
  c.beginPath();
  c.rect(1, 3, 279, 167);
  c.clip();
  c.fillStyle = wash(c, 0, 0, 0, 170, '#da6130', '#ffce55', '#ffe59a');
  c.fillRect(0, 0, 282, 170);
  oval(c, 214, 57, 42, 42, ivory);
  for (let j = 0; j < 2; j++) {
    c.save();
    c.translate(-40 + t * 37 * (1 + j), j * 21);
    brush(
      c,
      'M-60 133L-21 69L13 56L41 82L112 16L149 66L186 52L257 98L304 34L349 86L401 101V184H-61Z',
      j ? auburn : '#e47f32',
    );
    brush(c, 'M77 51L112 16L137 50L111 37L120 53L104 37Z', '#fff1b1a8');
    c.restore();
  }
  for (let i = -3; i < 7; i++) {
    const x = (i + t) * 94;
    place(c, x, 118, 0, 0.8, () => fir(c, 0, 59 + 28 * sin(i)));
  }
  c.fillStyle = plum;
  c.fillRect(-1, 112, 285, 60);
  c.fillStyle = black;
  c.fillRect(-1, 125, 285, 50);
  const dx = (t * 41) % 41;
  for (let x = -63 + dx; x < 310; x += 42) rod(c, x, 136, x + 4, 169, '#c07337', 4);
  rod(c, 0, 136, 293, 136, cream, 3);
  rod(c, 0, 145, 293, 145, brass, 2);
  place(c, 74 + 8 * sin(t * TAU), 117 + 2 * sin(2 * t * TAU), 0, 0.89, () => engine(c, -t * TAU));
  for (let i = -1; i < 3; i++) {
    place(c, (i + t) * 186 - 12, 179, 0, 0.83, () => fir(c, 0, 42 + 27 * sin(i)));
  }
  dust(c, 1234 + index, 0, 0, width, 174, 255);
  c.restore();
}
export function print(rate) {
  return paper(
    width * count,
    244,
    (c) => {
      c.fillStyle = '#260e1a';
      c.fillRect(0, 0, width * count, 244);
      for (let i = 0; i < count; i++) {
        c.save();
        c.translate(i * width, 35);
        cell(c, i);
        for (let j = 0; j < 8; j++) {
          const x = (j * width) / 8;
          for (const y of [-28, 181]) {
            panel(c, x + 7, y, 18, 15, 2.7, cream);
            rod(c, x + 8, y + 3, x + 20, y + 3, brass, 2);
          }
        }
        c.restore();
      }
    },
    Math.min(1, rate),
  );
}
export function develop(c, tape, position) {
  const at = ((position % (width * count)) + width * count) % (width * count);
  // Two copies suffice even when a cell straddles the end of the reel.
  const start = Math.floor((-564 - at) / (width * count)) * width * count + at;
  for (let x = start; x < 561; x += width * count) c.drawImage(tape, x, -122, width * count, 244);
}
