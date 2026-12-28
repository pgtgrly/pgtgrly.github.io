/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An Arctic fox in its winter coat. Lantern light falls from the left,
// the cold light of the sky from the right. Fur follows the curl of the brush.
import { paper, line, brush, oval, bloom, wash, sin, random } from './paintbox.js';

const snow = '#f2f9ef',
  indigo = '#062247',
  mid = '#7495bf',
  rose = '#ffdc9a';
const coat = (c, x, y, r) =>
  bloom(c, x, y, r, '#ffeccc', '#fffbeb', '#ecf7f5', '#cfe9ee', '#85adca', '#4c76ac');
function tuft(c, p, lines, w, dye) {
  const r = random(lines * 19);
  c.save();
  c.clip(p);
  c.strokeStyle = dye;
  c.lineWidth = w;
  c.beginPath();
  for (let i = 0; i < lines; i++) {
    const x = -180 + r() * 544,
      y = -218 + r() * 482;
    const len = 1 + r() * 13;
    c.moveTo(x, y);
    c.lineTo(x + len * 0.31, y + len);
  }
  c.stroke();
  c.restore();
}
function tail(c) {
  const brushTail = new Path2D(
    'M-29 13C-45 80 83 137 199 116Q228 112 247 95Q235 95 228 92Q334 65 345 -128L328 -115L320 -156Q288 -102 233 -97L241 -103Q201 -85 182 -33Q155 13 113 -4L120 -7Q68 -8 36 -30Q-22 -42 -29 13Z',
  );
  brush(
    c,
    brushTail,
    wash(c, 163, -114, 243, 119, snow, '#dbecf1', '#f7fbee', '#b9d7e9', '#648cc4', '#436299'),
    indigo,
    3,
  );
  tuft(c, brushTail, 1261, 1.1, '#b1cbdb62');
  c.save();
  c.clip(brushTail);
  for (let i = 0; i < 23; i++) {
    const y = i * 5;
    c.beginPath();
    c.moveTo(5, y - 87);
    c.bezierCurveTo(130, y + 15, 283, y + 96, 356, -168 + y * 0.094);
    c.globalAlpha = i % 2 ? 0.22 : 0.34;
    c.strokeStyle = i % 3 ? mid : snow;
    c.lineWidth = 1.6;
    c.stroke();
  }
  c.restore();
}
function foxcoat(c) {
  const shape = new Path2D(
    'M-70 -191C-7 -177 97 -196 152 -108Q193 -43 140 -8L68 -7Q20 -1 -42 -26Q-109 -68 -116 -149Z',
  );
  brush(c, shape, coat(c, -45, -157, 242), indigo, 3);
  tuft(c, shape, 733, 1.65, '#8dabc952');
  // The haunch is tucked under. Little toes catch the warm light.
  oval(c, 104, -62, 68, 67, coat(c, 94, -94, 93));
  brush(
    c,
    'M65 -104Q20 -91 39 -33L3 -24Q-21 5 18 6L99 4Q147 3 144 -43C144 -103 90 -118 65 -104Z',
    coat(c, 46, -50, 110),
    mid,
    1.6,
  );
  line(c, 'M16 -21Q5 -8 14 4M31 -17Q21 -3 24 4', mid, 1.7);
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(-97 + 67 * i, i * 11);
    brush(
      c,
      'M-21 -113L-23 -29Q-56 -29 -48 -4Q-42 7 16 1L34 -97Z',
      wash(c, -24, 0, 28, 3, rose, snow, '#dfecf5', '#91b7d7'),
      mid,
      2.4,
    );
    line(c, 'M-29 -21Q-40 -14 -34 1M-14 -21Q-27 -10 -19 3', mid, 1.7);
    c.restore();
  }
  brush(
    c,
    'M-129 -196Q-148 -127 -121 -85L-121 -100Q-89 -67 -54 -61L-64 -74Q-20 -59 21 -109L18 -100Q60 -134 52 -189Z',
    wash(c, -153, -135, 27, -83, rose, snow, '#c6e4e6', mid),
    mid,
    2.2,
  );
}
function ear(c) {
  brush(c, 'M-46 -91Q-61 -166 -113 -173Q-147 -167 -122 -47L-98 -35Z', coat(c, -131, -139, 161), indigo, 3);
  brush(
    c,
    'M-63 -91Q-82 -148 -112 -152Q-125 -133 -114 -63L-103 -74L-101 -62Z',
    wash(c, -101, -154, -93, -65, '#6185b5', '#e9ada7', '#634b63'),
  );
  line(c, 'M-109 -103L-98 -79M-94 -106L-90 -80M-80 -103L-88 -79', '#e0e9e4', 4.26);
}
function head(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    ear(c);
    c.restore();
  }
  const mask = new Path2D(
    'M-120 -45Q-108 -109 0 -110Q101 -111 121 -45L142 -4L128 -8L146 20L131 19Q137 29 149 33L113 46L122 51Q78 79 31 75Q3 108 -45 78Q-109 64 -121 45L-108 45L-147 31L-132 18L-149 16L-127 -9L-139 -11Z',
  );
  brush(c, mask, coat(c, -82, -72, 253), indigo, 2.57);
  tuft(c, mask, 1082, 1.4, '#82a0c74d');
  brush(
    c,
    'M-130 3Q-51 -36 -16 34Q14 -21 124 14Q109 59 42 63Q-3 87 -41 66Q-104 63 -130 3Z',
    bloom(c, -56, 12, 175, '#fff9df', '#eef8f5', '#cfe6e7'),
  );
  brush(c, 'M-78 14Q-44 15 -34 42Q-69 16 -103 32L-85 17Z', '#97b4c84f');
  line(c, 'M18 -20Q77 -52 95 -19M-100 -26Q-75 -47 -54 -29', '#88a7bb', 2.8);
  oval(c, -23, 58, 56, 34, bloom(c, -37, 37, 77, '#fffde9', '#f2f6ed', '#b3cede'));
  oval(c, -25, 77, 34, 8, '#6387a255');
  line(c, 'M-28 54L-25 68Q-4 84 12 63M-25 68Q-39 76 -54 66', indigo, 3.61);
  brush(
    c,
    'M-54 41Q-50 25 -30 29Q-4 25 -3 39Q-22 65 -36 56Q-51 50 -54 41Z',
    wash(c, -31, 27, -29, 59, '#39495d', '#071b32', '#030d22'),
  );
  oval(c, -37, 34, 9, 2.93, '#d7f5ef', -0.06);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = -24 + side * (47 + 13 * j);
      line(
        c,
        'M' +
          x +
          ' ' +
          (53 + j * 2) +
          'q' +
          side * (22 + j * 3) +
          ' ' +
          (2 - j * 4) +
          ' ' +
          side * 41 +
          ' ' +
          (13 - 6 * j),
        '#48618492',
        1.3,
      );
    }
  }
}
function eyes(c, blink, t) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side > 0 ? 39 : -77, 1);
    c.rotate(-side * 0.19);
    line(c, 'M-19 -3Q0 -16 23 -3', indigo, 4);
    if (blink < 0.95) {
      c.scale(1, 1 - blink);
      oval(c, 0, 0, 18, 14, bloom(c, -2, -9, 23, '#ffd66a', '#d17a37', '#703625'), 0, indigo, 3.25);
      oval(c, -4 + 3 * sin(0.73 * t), 0, 9, 13, indigo);
      oval(c, -7, -6, 4.6, 4, snow);
      oval(c, -2, -2, 1.82, 1.84, mist);
    }
    c.restore();
  }
}
const mist = '#fffffe';
export function fox(d) {
  const cut = (w, h, x, y, fn) =>
    paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        fn(c);
      },
      d,
    );
  return {
    head: cut(328, 309, 166, 189, head),
    body: cut(342, 244, 154, 203, foxcoat),
    tail: cut(402, 316, 43, 173, tail),
  };
}
export function read(c, b, t, s) {
  const p = s.leap;
  c.save();
  c.translate(53, -4);
  c.save();
  c.translate(98, -101);
  c.rotate(0.059 * sin(0.95 * t) - p * 0.29);
  c.drawImage(b.tail, -43, -173, 402, 316);
  c.restore();
  c.drawImage(b.body, -154, -203, 342, 244);
  c.save();
  c.translate(-52, -184 + 3 * sin(2.1 * t) - 19 * p);
  c.rotate(0.12 * sin(t * 0.91) - 0.21 * p);
  c.drawImage(b.head, -166, -189, 328, 309);
  eyes(c, s.blink, t);
  c.restore();
  c.restore();
}
