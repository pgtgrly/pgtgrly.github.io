/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A journal on a snow bank. The pages are sky charts. One turns on
// its spine each time the fox sits up and listens to the paper.
import { paper, line, brush, oval, wash, bloom, PI, random, cos, sin } from './paintbox.js';
import { pillow, navy } from './ice.js';
import { fox, read } from './ermine.js';

const leather = '#542b36',
  gold = '#efae58',
  dark = '#261b32';
const bronze = (c, y, w = 173) =>
  wash(
    c,
    -w * 0.52,
    y,
    w * 0.53,
    y + 7,
    '#43273a',
    '#a05436',
    '#efab50',
    '#fff4ab',
    '#c07442',
    '#76402a',
    '#351d31',
  );
const coal = '#481626';

function bluff(c) {
  const r = random(131);
  brush(
    c,
    'M-488 22Q-487 -26 -416 -44Q-381 -102 -329 -83Q-263 -111 -193 -62Q-105 -46 -86 -70Q17 -112 52 -41Q182 -68 206 -51Q305 -111 396 -60Q446 -67 462 -8L482 52L417 124L292 134L220 178L-110 179L-134 213L-329 207L-375 161L-473 146Z',
    wash(c, 0, 3, 0, 214, '#7a93b8', '#425080', '#153960', '#0c274e', '#061b33'),
    navy,
    4,
  );
  for (let i = 0; i < 17; i++) {
    const x = -445 + 53 * i,
      y = 56 + r() * 43;
    c.save();
    c.translate(x, y);
    c.scale(r() > 0.5 ? 1 : -1, 0.61 + r() * 0.61);
    brush(c, 'M-17 17L-31 48L4 84L22 48Z', '#13385a');
    brush(c, 'M-17 13L-31 42L7 90L3 45L18 31Z', '#092240');
    line(c, 'M-27 39L-10 43L-1 68', '#305279', 3);
    c.restore();
  }
  brush(
    c,
    'M-488 24Q-494 -51 -415 -58Q-368 -110 -299 -95Q-255 -101 -199 -67Q-133 -47 -56 -85Q0 -103 88 -68Q197 -99 229 -77Q335 -112 389 -71Q459 -56 476 2Q503 35 464 75Q426 88 349 98Q288 110 272 81Q220 94 162 154Q125 171 66 146Q-52 141 -102 177Q-173 227 -243 157Q-269 124 -332 116Q-443 133 -461 78Z',
    wash(c, 22, -104, 70, 167, '#79aece', '#caf4f5', '#fff8ed', '#dbeef2', '#89b8d9', '#5d86b6'),
    navy,
    2.4,
  );
  oval(c, -243, -9, 161, 66, bloom(c, -264, -32, 143, '#fabe70ee', '#ffe2aa98', '#fdffff00'));
  for (let i = 0; i < 355; i++) {
    const x = r() * 822 - 418,
      y = r() * 146 - 58;
    oval(c, x, y, r() * 10, 0.32 + r(), r() < 0.6 ? '#f6ffff97' : '#3e699737', -0.091);
  }
  for (let i = 0; i < 14; i++)
    oval(c, 74 + 17 * i, 133 - 34 * sin(i * 0.33), 4 + r() * 6, 3 + r() * 3, '#5781ab73', 0.36);
}
function lantern(c) {
  line(c, 'M-62 -153Q-129 -293 -10 -304Q100 -304 62 -155', dark, 12);
  line(c, 'M-63 -153Q-125 -294 -10 -305Q99 -305 65 -155', gold, 4.3);
  brush(
    c,
    'M-72 -190L-61 -45Q-34 -24 63 -45L74 -190Z',
    wash(c, -73, -120, 69, -109, '#a0402b', '#eb6d31', '#ffd75b', '#ff9836', '#b54230'),
    leather,
    5,
  );
  brush(
    c,
    'M-61 -183L-54 -59H51L60 -183Z',
    bloom(c, -8, -96, 95, '#fffeca', '#ffe162', '#ffad44', '#bc4827'),
  );
  brush(c, 'M-74 -194L-59 -214Q-53 -257 0 -259Q44 -258 63 -216L76 -194Z', bronze(c, -224, 151), leather, 3.8);
  pillow(c, -42, -259, 84, 28, bronze(c, -259, 89), 7, 2, coal);
  for (let j = -3; j <= 3; j++) pillow(c, j * 11 - 3, -253, 6, 16, coal, 2, 0);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    line(c, 'M66 -202Q102 -169 87 -77Q79 -52 59 -51', dark, 17);
    line(c, 'M66 -202Q102 -169 87 -77Q79 -52 59 -51', gold, 9);
    line(c, 'M-59 -189L58 -41', leather, 5);
    c.restore();
  }
  for (const y of [-209, -192, -54, -38, -22]) pillow(c, -87, y, 174, 20, bronze(c, y), 7, 2.2, coal);
  pillow(c, -105, -11, 210, 21, bronze(c, -6, 215), 9, 3, coal);
  pillow(c, -19, -86, 38, 31, bronze(c, -70, 44), 5, 2.7, coal);
}
function kindle(c, t, s) {
  c.save();
  c.translate(-268, -18);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const k = 1 + sin(t * 3) * 0.033 + sin(t * 8.6) * 0.09;
  oval(c, 0, -120, 154, 167, bloom(c, 0, -120, 148, '#ffdd679b', '#ff934751', '#ff840400'));
  c.save();
  c.translate(-1, -84);
  c.scale(k, 1 + 0.45 * s.leap);
  c.rotate(0.14 * sin(4 * t));
  brush(c, 'M0 0Q-24 -4 -10 -35Q4 -58 -2 -77Q39 -29 17 -6Z', '#ffeb729f');
  brush(c, 'M-6 0Q-21 -16 2 -42Q24 -11 9 -1Z', '#ffffcb');
  c.restore();
  c.restore();
  c.restore();
}
function chart(c, seed) {
  const r = random(seed);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(86, -64, 175, -26);
  c.lineTo(193, 85);
  c.quadraticCurveTo(56, 58, 0, 118);
  c.closePath();
  c.fillStyle = wash(c, 2, 11, 161, 17, '#a88056', '#ffefb5', '#fff7dd', '#ead2a2');
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#652e33';
  c.stroke();
  c.save();
  c.clip();
  for (let j = 0; j < 5; j++) {
    const y = 13 * j + 13;
    line(c, 'M16 ' + y + 'q58 -26 151 -13', '#91513f6f', 1.41);
  }
  const dots = [];
  for (let j = 0; j < 9; j++) {
    const x = 24 + j * 18,
      y = 23 + r() * 39 - 18 * sin(0.45 * j);
    dots.push([x, y]);
    if (j === 0) c.beginPath();
    c.lineTo(x, y);
  }
  c.strokeStyle = '#16476a';
  c.lineWidth = 2.38;
  c.stroke();
  for (const [x, y] of dots) {
    oval(c, x, y, 4.4, 4.4, '#16476a');
    line(c, 'M' + x + ' ' + (y - 8) + 'v16m-8 -8h16', '#16476a', 1.9);
  }
  c.restore();
}
function book(c, b, s) {
  c.save();
  c.translate(-83, 70);
  c.rotate(-0.047);
  c.scale(0.83, 0.86);
  oval(c, 0, 56, 221, 77, '#2c385784');
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M0 -8Q133 -48 190 -28L209 118L0 136Z', leather, dark, 3.5);
    line(c, 'M1 127L198 111L184 -24', gold, 2);
    brush(c, 'M0 0L173 -14L190 102L0 127Z', '#9c5529', '#5c2835', 2);
    c.drawImage(b.maps[(s.sheet + (side > 0 ? 1 : 0)) % 3], -7, -55, 207, 184);
    c.restore();
  }
  if (s.turn > 0 && s.turn < 1) {
    c.save();
    const a = PI * (1 - s.turn);
    c.transform(cos(a), -0.67 * sin(a), 0, 1, 0, 0);
    c.drawImage(b.maps[(s.sheet + 2) % 3], -7, -55, 207, 184);
    c.restore();
  }
  brush(c, 'M-14 111L4 104L-6 168L-17 151L-30 162Z', '#c9523a');
  c.restore();
}
export function desk(d) {
  return {
    reader: fox(d),
    ground: paper(
      1000,
      357,
      (c) => {
        c.translate(501, 124);
        bluff(c);
      },
      d,
    ),
    lamp: paper(
      231,
      346,
      (c) => {
        c.translate(115, 324);
        lantern(c);
      },
      d,
    ),
    maps: [147, 397, 808].map((j) =>
      paper(
        207,
        184,
        (c) => {
          c.translate(7, 55);
          chart(c, j);
        },
        d,
      ),
    ),
  };
}
export function write(c, b, t, s) {
  c.drawImage(b.ground, -501, -124, 1000, 357);
  oval(c, 144, 8, 290, 41, '#31507873');
  read(c, b.reader, t, s);
  c.drawImage(b.lamp, -383, -342, 231, 346);
  kindle(c, t, s);
  book(c, b, s);
}
