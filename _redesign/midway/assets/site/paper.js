/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The press makes real cut tickets, with two perforated stubs and a
// copperplate view of the horses, the wheel or the pipe organ.
import { paper, wash, brush, oval, line, cos, sin, TAU } from './paintbox.js';
import { horse } from './horse.js';
import { gold, ink, oak, ruby, ivory, brass, bar, rosette, flare } from './gilt.js';

const ticket =
  'M-155 -84H155Q154 -70 169 -70V-15A15 15 0 0 0 169 15V70Q154 70 155 84H-155Q-154 70 -169 70V15A15 15 0 0 0 -169 -15V-70Q-154 -70 -155 -84Z';
const tones = ['#ffe5be', '#f4bdc0', '#dfdcb7'];
const dyes = ['#a93248', '#813467', '#0f6465'];
function trim(c, i) {
  brush(c, ticket, wash(c, 0, -84, 0, 84, tones[i], '#fff5d5', tones[i]), ink, 2.6);
  c.save();
  c.scale(0.943, 0.887);
  line(c, ticket, dyes[i], 3.3);
  c.restore();
  c.save();
  c.scale(0.927, 0.853);
  line(c, ticket, dyes[i], 1.2);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const X = 106;
    for (let j = -8; j <= 8; j++) {
      bar(c, X, -2 + 9.6 * j, 2.4, 5, ink, null);
    }
    for (const y of [-47, -29, 29, 47]) {
      flare(c, 132, y, 9, dyes[i]);
    }
    oval(c, 132, 0, 15, 15, null, 0, dyes[i], 2.1);
    oval(c, 132, 0, 12, 12, null, 0, dyes[i], 1.3);
    flare(c, 132, 0, 11, dyes[i]);
    c.restore();
  }
}
function engraving(c, i) {
  const dye = dyes[i];
  for (const side of [-1, 1]) {
    flare(c, side * 59, 2, 12, dye);
    flare(c, side * 51, -12, 6, dye);
    flare(c, side * 52, 17, 5, dye);
  }
  if (i === 1) {
    oval(c, 0, -5, 34, 34, null, 0, dye, 3);
    oval(c, 0, -5, 27, 27, null, 0, oak, 1.6);
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * TAU;
      const x = 34 * cos(a),
        y = 34 * sin(a) - 5;
      c.strokeStyle = dye;
      c.lineWidth = 2.25;
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(x, y);
      c.stroke();
      bar(c, x - 5, y - 3, 10, 9, tones[0], dye, 2.6, 3);
    }
    line(c, 'M-29 35H29M-18 34L0 -5L18 34', dye, 5);
    rosette(c, 0, -5, 13, ruby);
  } else {
    brush(c, 'M-43 18V-12Q-14 -24 0 -40Q14 -24 43 -12V18Z', dye, oak, 2.2);
    for (let j = -5; j <= 5; j++) {
      const y = Math.abs(j) * 4.8 - 30,
        x = j * 7.3;
      bar(c, x - 2.4, y, 4.8, 11 - y, ivory, brass, 1.5, 1.1);
      bar(c, x - 2, y + 3, 4, 2, dye, null);
    }
    bar(c, -41, 11, 82, 13, dye, oak, 1.7, 4);
    for (let j = -6; j <= 6; j++) bar(c, j * 5.4 - 2, 12, 4, 8, ivory, null);
    rosette(c, 0, 23, 13, dye);
  }
}
function medallion(c, h, i) {
  const dye = dyes[i];
  for (let j = 0; j < 60; j++) {
    const a = (TAU * j) / 60;
    const q = 1 + 0.067 * sin(a * 7);
    oval(c, 75 * q * cos(a), 43 * q * sin(a), 18, 6, null, a, dye, 0.86);
  }
  oval(c, 0, 0, 87, 48, tones[i], 0, dye, 2.5);
  oval(c, 0, 0, 80, 44, null, 0, dye, 0.99);
  if (!i) c.drawImage(h, -87, -60, 172, 120);
  else engraving(c, i);
}
export function prints(sharp) {
  const h = horse(0, 0.64);
  const tickets = tones.map((_, i) =>
    paper(
      348,
      176,
      (c) => {
        c.translate(174, 88);
        trim(c, i);
        medallion(c, h, i);
      },
      sharp,
    ),
  );
  h.width = h.height = 1;
  return tickets;
}

export function watermark(sharp) {
  return paper(
    176,
    54,
    (c) => {
      for (const x of [28, 88, 148]) rosette(c, x, 27, 23, ruby);
    },
    sharp,
  );
}
export function feed(c, strip, travel) {
  for (let j = 0; j < 3; j++) {
    const a = ((j + travel) * TAU) / 3 - 0.19;
    const h = cos(a) * 41;
    if (h < 1) continue;
    c.drawImage(strip, -88, 97 * sin(a) - 193 - h * 0.5, 176, h);
  }
}
export function spool(sharp) {
  return paper(
    604,
    292,
    (c) => {
      c.translate(302, 145);
      for (const x of [-226, 226]) {
        bar(c, x - 15, -3, 30, 138, ink, oak, 1, 9);
        bar(c, x - 5, -3, 10, 141, brass, oak, 1, 5);
      }
      bar(c, -289, -21, 578, 42, gold(c, -20, 40), oak, 2, 9);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        oval(c, 286, 0, 9, 20, gold(c, -19, 38), 0, oak, 1.6);
        oval(c, 207, 0, 41, 116, gold(c, -104, 221), 0, ink, 2.8);
        oval(c, 205, 0, 38, 111, ruby, 0, brass, 2);
        oval(c, 211, 0, 34, 99, '#84203c', 0, oak, 2.6);
        for (let i = 0; i < 14; i++) {
          const a = (TAU * i) / 14;
          oval(c, 212 + 31 * cos(a), 92 * sin(a), 2.4, 6, ivory);
        }
        oval(c, 232, 0, 18, 41, gold(c, -42, 82), 0, oak, 2.7);
        oval(c, 239, 0, 12, 26, ink, 0, brass, 1.3);
        c.restore();
      }
      bar(
        c,
        -190,
        -102,
        380,
        198,
        wash(c, 0, -104, 0, 92, '#983e3b', '#ffc375', '#ffe0ac', '#fffbe7', '#ecc485', '#7f372e'),
        oak,
        2.5,
        23,
      );
      for (const x of [-164, -151, 151, 164]) bar(c, x - 3, -101, 6, 189, '#953546b3', null, 0);

      // Dashes foreshorten near the top and bottom of the reel.
      for (const x of [-100, 100]) {
        for (let j = -13; j <= 13; j++) {
          const a = j * 0.11;
          bar(c, x - 1.3, 97 * sin(a) - 3, 2.6, 5.6 * cos(a), oak, null);
        }
      }
    },
    sharp,
  );
}
