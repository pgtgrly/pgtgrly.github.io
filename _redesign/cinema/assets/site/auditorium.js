/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The aisles narrow towards the footlights. The backs of the nearest
// seats are nearly black, with the spill from the screen along the rim.
import { cos, sin, brush, oval, line, bloom, wash, place, max } from './paintbox.js';
import {
  soot,
  ivory,
  brass,
  ochre,
  gleam,
  rod,
  star,
  panel,
  sheen,
  stamp,
  pair,
  cut,
  gold,
  bulb,
} from './prop.js';

function seat(c) {
  brush(
    c,
    'M-52 103C-61 55 -68 15 -47 1Q-8 -23 38 -5C64 5 67 39 53 101Z',
    wash(c, 0, -14, 0, 98, '#bf2236', '#480926', '#220619', '#100616', '#070613'),
    soot,
    4,
  );
  line(c, 'M-53 70C-69 4 -40 -8 -2 -10Q64 -12 57 50', '#f98741', 3);
  line(c, 'M-46 65C-48 11 -27 10 0 7Q49 4 48 47', '#751226', 2.4);
  for (let i = 0; i < 4; i++) oval(c, 24 * i - 34, 23, 4, 4, '#210712', 0, '#5f0b1c', 1.4);
  panel(c, 50, 24, 20, 60, 8, wash(c, 47, 0, 71, 0, '#160510', '#531221', '#1a0a14'), soot, 3);
  panel(c, 51, 22, 17, 9, 5, gold(c, 51, 26, 68, 30), soot, 1.8);
}
function bank(c) {
  const b = cut(-70, -20, 148, 126, 0.66, seat);
  c.fillStyle = wash(c, 0, 0, 0, 373, '#210517', '#610920', '#130313', '#090613');
  c.fillRect(-4, 0, 716, 418);
  for (let j = 0; j < 6; j++) {
    const k = 0.33 + j * j * 0.032;
    const y = 18 + j * 34 + j * j * 5.4;
    const n = 1 + Math.ceil(613 / (k * 122));
    const gap = 41 + j * 9.6;
    const h = y + 16 * k;
    rod(c, -gap, h, gap, h, '#100714', 12 * k);
    rod(c, -gap, h - 4 * k, gap, h - 4 * k, '#ba4823', 2.7 * k);
    bulb(c, gap - 5 * k, h, 4.1 * k);
    for (let i = n; i >= 0; i--) {
      const x = gap + 73 * k + i * 118 * k;
      if (x - 90 * k >= 695) continue;
      stamp(c, b, x, y - 0.031 * x - 0.000026 * x * x, -x * 0.00013, k);
    }
    c.fillStyle = '#10061217';
    c.fillRect(-731, -21, 1462, 471);
  }
  b.image.width = b.image.height = 1;
  c.fillStyle = wash(c, 0, 37, 0, 390, '#10061200', '#08041526', '#070411af');
  c.fillRect(-716, -14, 1441, 449);
}

function lamp(c) {
  for (const y of [-94, -77, 63, 73, 83]) panel(c, -29, y, 58, 8, 3, gold(c, -27, 0, 29, 2), soot, 2.4);
  brush(c, 'M-26 -72H25L17 65H-18Z', wash(c, -28, 0, 27, 5, brass, ivory, gleam), soot, 2.9);
  for (let i = -1; i <= 1; i++) rod(c, i * 13, -68, i * 9, 65, brass, 2.4);
  panel(c, -34, -80, 68, 11, 4, gold(c, -31, -2, 33, 0), soot, 1.8);
  star(c, 0, -119, 26, 6, brass, ochre, 2.9);
  sheen(c, 0, -8, 131);
}
function stage(c) {
  const h = 315;
  const sides = '#61192c';
  panel(
    c,
    -839,
    -539,
    1678,
    1012,
    3,
    wash(c, 0, -385, 0, 388, '#120711', '#5f1328', '#380c1e', '#3f1224', '#0d0816'),
  );
  for (let i = 0; i < 23; i++) {
    const x = i * 37;
    rod(c, x, -410, x, 392, '#21061f', 5);
    rod(c, x - 3, -410, x - 3, 392, '#9f56252a', 3);
  }
  {
    c.save();
    brush(c, 'M480 -260L522 -315L668 -329V315L596 376H483Z', sides, soot, 4);
    panel(c, 524, -296, 208, 592, 2, wash(c, 534, 0, 736, 0, '#1d1017', '#34172c', '#190919'));
    for (let j = 0; j < 18; j++) {
      const x = 555 + j * 10;
      rod(c, x, -255, x, 283, j % 4 ? '#170610' : '#894029', 3);
    }
    for (const x of [514, 715]) {
      panel(c, x, -316, 16, 633, 3, gold(c, x, 22, x + 16, 22), soot, 4);
      panel(c, x - 10, -312, 39, 27, 6, gold(c, x, 22, x + 32, 22), soot, 2);
      panel(c, x - 11, 279, 41, 33, 6, gold(c, x, 22, x + 39, 22), soot, 2);
    }
    place(c, 619, -27, 0, 0.98, () => lamp(c));
    for (let j = 0; j < 5; j++) {
      const x = 546 + j * 16;
      line(c, 'M' + x + ' -242L' + (x + 77) + ' -283V-252', brass, 2);
      line(c, 'M' + x + ' 153L' + (x + 80) + ' 232V300', ochre, 3.6);
    }
    c.restore();
  }
  // A carved sun-burst rises over the lintel of the narrow hall.
  {
    c.save();
    for (let i = 0; i < 5; i++) {
      const u = 104 - i * 17,
        v = 394 + i * 14;
      const y = -353 + i * 8;
      rod(c, u, y, v, y, '#7c391d', 4);
      rod(c, u, y - 2, v - 18, y - 2, brass, 2);
      star(c, v + 15, y, 5, 4, brass, ochre, 0.6);
    }
    c.restore();
  }
  oval(c, 0, -306, 91, 91, soot, 0, brass, 4);
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.162;
    rod(c, 0, -302, 85 * sin(a), -302 - 85 * cos(a), i % 2 ? brass : ochre, 6);
  }
  oval(c, 0, -305, 48, 48, soot, 0, brass, 3);
  star(c, 0, -346, 27, 8, brass, soot, 2);
  for (const [d, r, colour] of [
    [36, 4, soot],
    [31, 4, gold(c, -470, -289, 446, -382)],
    [24, 3, '#653116'],
    [20, 2, soot],
    [15, 2, brass],
    [11, 2, '#0a0612'],
  ]) {
    panel(c, -480 - d, -277 - d, 960 + d * 2, 554 + d * 2, r, colour);
  }
  for (let i = 20; i < 42; i++) {
    const x = -487 + i * 23.75;
    bulb(c, x, -298, 4.62);
    bulb(c, x, 298, 4.62);
  }
  for (let j = 0; j < 24; j++) bulb(c, 501, -277 + j * 24, 4.82);
  panel(c, -727, h, 1454, 53, 1, wash(c, 0, h, 0, h + 52, ochre, '#381719', '#652b1b', '#311520', soot));
  panel(c, -763, h + 45, 1526, 23, 2, gold(c, 0, h + 41, 0, h + 68), soot, 4);
  for (let i = 0; i <= 12; i++) {
    panel(c, i * 56 - 13, h + 14, 26, 19, 7, soot, '#672813', 2);
    bulb(c, i * 56, h + 22, 7.4);
  }
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = wash(c, 0, -421, 0, -384, '#000', '#0000');
  c.fillRect(-820, -423, 1640, 40);
  for (const side of [-1, 1]) {
    c.fillStyle = wash(c, side * 809, 0, side * 745, 0, '#000', '#0000');
    c.fillRect(side * 743, -422, side * 82, 850);
  }
  c.restore();
}
export function house(rate) {
  return {
    seats: cut(-2, -23, 708, 419, Math.min(0.84, rate), bank),
    stage: cut(-2, -421, 814, 833, Math.min(1, rate), stage),
  };
}
export function dark(c, W, H, x, y, k) {
  c.fillStyle = '#090716';
  c.fillRect(0, 0, W, H);
  c.fillStyle = bloom(c, x, y, 930 * k, '#7c3135', '#2b0c20', '#150a1a', '#080615');
  c.fillRect(0, 0, W, H);
}
export function aisle(c, b, W, H, y) {
  const h = H - y;
  const k = max(W / 1410, h / 458);
  c.save();
  c.translate(W * 0.505, y);
  c.scale(k, h / 378);
  pair(c, b.seats);
  c.restore();
}
