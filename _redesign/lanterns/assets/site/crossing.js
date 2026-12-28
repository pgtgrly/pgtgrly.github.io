/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A timber arch. Seven hanging lamps answer the shock of a landing at different times.
import { paper, place, brush, line, bloom, wash, oval, sin, cos } from './paintbox.js';
import { hang, light } from './silk.js';
const lit = '#ffd254',
  dark = '#3d1330',
  red = '#c82832';
function beam(c) {
  const path = 'M-485 271 Q0 -11 485 271 L485 372 Q0 12 -485 372Z';
  brush(c, path, wash(c, 0, 112, 0, 334, '#902037', '#bb2024', dark), dark, 8);
  line(c, path, lit, 3.7);
  line(c, 'M-490 302 Q0 -6 490 302 M-485 344Q0 9 485 344', dark, 6.1);
  line(c, 'M-485 341Q0 9 485 341', '#ffd66f', 2.8);
  for (let i = -11; i <= 11; i++) {
    const x = i * 43.2,
      y = 155 + 157 * (x / 485) ** 2;
    place(c, x, y, x * 0.00124, 1, () => {
      if (i % 2 === 0) oval(c, 0, 0, 5, 6, '#ff942b', 0, lit, 2);
      else brush(c, 'M-16 -1L0 -9L16 -1L0 9Z', red, lit, 2.4);
    });
  }
  line(c, 'M-485 264Q0 -14 485 264', '#ba1853', 12.5);
}
function parapet(c) {
  c.translate(493, -8);
  for (let i = -5; i <= 5; i++) {
    const x = i * 95,
      y = 126 + (x / 485) ** 2 * 143;
    line(c, 'M' + x + ' ' + (y - 76) + 'v89', dark, 21);
    line(c, 'M' + x + ' ' + (y - 76) + 'v89', red, 13);
    line(c, 'M' + (x - 4) + ' ' + (y - 70) + 'v60', lit, 1.68);
    brush(c, 'M' + (x - 17) + ' ' + (y - 63) + 'h34l-8 14h-18Z', red, lit, 2.3);
    oval(c, x, y - 78, 13, 11, bloom(c, x - 3, y - 82, 18, '#fffeca', '#ffdb57', '#cb4c1e'), 0, dark, 3.1);
  }
  const balustrade = 'M-490 201Q0 -82 490 201';
  line(c, balustrade, dark, 19);
  line(c, balustrade, red, 11);
  line(c, balustrade, lit, 3.2);
  line(c, 'M-490 235Q0 -50 490 235', dark, 5.6);
  beam(c);
  // Stone piers capped with a little tiled roof hide the ends of the timbers.
  for (const x of [-453, 453]) {
    place(c, x, 209, 0, 1, () => {
      const stone = wash(c, -33, 0, 33, 0, dark, '#a23539', red, dark);
      brush(c, 'M-23 -24H23L34 172H-34Z', stone, dark, 4);
      for (const y of [9, 32, 99, 109, 137]) line(c, 'M-28 ' + y + 'h56', lit, 2.4);
      for (const d of [-1, 1]) line(c, 'M' + d * 16 + ' -13l' + d * 4 + ' 167', lit, 1.91);
      oval(c, 0, 66, 15, 18, '#c0142f', 0, lit, 3.15);
      oval(c, 0, 62, 7, 7, lit);
      brush(c, 'M-26 -62H26V-5H-26Z', dark, lit, 2.76);
      brush(c, 'M-23 -59H23V-8H-23Z', bloom(c, 0, -26, 35, '#fffec8', '#ffd55e', '#fb4c1d'));
      line(c, 'M-12 -58v53M0 -58v53M12 -58v53', dark, 4);
      brush(c, 'M-39 -56Q-12 -62 0 -92Q15 -60 39 -56L30 -47Q0 -43 -30 -47Z', dark, lit, 3.2);
      oval(c, 0, -89, 6, 8, lit);
    });
  }
}
let stone;
export function crossing(c, t, wave) {
  c.drawImage((stone ??= paper(985, 386, parapet, 1.13)), -493, 8, 985, 386);
  for (let i = -3; i <= 3; i++) {
    const x = i * 121,
      y = 232 + 154 * (x / 485) ** 2;
    const a = 0.079 * sin(t * 2.45 + i * 0.92) + 0.377 * wave * cos(i + t * 7);
    const xx = x - 53 * sin(a);
    line(c, 'M' + x + ' ' + (y - 76) + 'L' + xx + ' ' + y, dark, 5);
    line(c, 'M' + x + ' ' + (y - 76) + 'L' + xx + ' ' + y, lit, 1.92);
    light(c, xx, y, 71, 0, 0.79);
    hang(c, xx, y, 37, a, null, -a * 1.36, i % 2 === 0 ? 0 : 1);
  }
}
