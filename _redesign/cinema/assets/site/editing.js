/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the splicer, a light box with an engraved ruler and a moving
// negative. The editor can slide the glass all the way across the plate.
import { TAU, sin, cos, random, brush, line, oval, wash, bloom, place } from './paintbox.js';
import {
  soot,
  ivory,
  brass,
  copper,
  red,
  rod,
  star,
  panel,
  sheen,
  shine,
  screw,
  stamp,
  dust,
  cut,
  gold,
  nickel,
  enamel,
} from './prop.js';
import { print, develop } from './rushes.js';

const black = '#180d1a';
const space = '#102939';

function wood(c) {
  c.fillStyle = wash(c, -381, -328, 469, 127, '#362027', '#853a25', '#4b211c', '#521f17', '#34111b');
  c.fillRect(-549, -370, 1100, 746);
  const r = random(27);
  for (let i = 0; i < 213; i++) {
    const x = r() * 1354 - 790,
      y = -384 + r() * 767;
    const u = x + 94 + r() * 244;
    const path = 'M' + x + ' ' + y + 'Q' + (x + 52) + ' ' + (y - 10 - 11 * r()) + ' ' + u + ' ' + (y - 13);
    line(c, path, i % 3 ? '#32171455' : '#ffa65623', 0.3 + r() * 4);
  }
  dust(c, 331, -510, -350, 1051, 729, 4372);
}
function tin(c) {
  oval(c, 4, 9, 143, 143, '#1a0a0fc9');
  oval(c, 0, 0, 142, 142, nickel(c, -113, -107, 124, 98), 0, black, 5);
  oval(c, 0, 0, 132, 132, space, 0, ivory, 3.7);
  for (let i = 0; i < 19; i++)
    oval(c, 0, 0, 51 + i * 4, 51 + i * 4, null, 0, i % 2 ? '#462338' : '#120812', 2);
  oval(c, 0, 0, 48, 48, nickel(c, -43, -50, 44, 52), 0, black, 5);
  oval(c, 0, 0, 21, 21, black, 0, brass, 3.8);
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    oval(c, 34 * cos(a), 34 * sin(a), 7, 7, black);
  }
}
function pencil(c) {
  panel(c, 0, -12, 290, 23, 3, wash(c, 0, -14, 0, 12, '#fa5', '#ffd34a', '#a12315'), black, 4);
  panel(c, -12, -13, 36, 25, 4, nickel(c, -2, -13, -2, 18), black, 2);
  panel(c, -32, -11, 24, 22, 4, red, black, 3);
  brush(c, 'M290 -11L343 0L290 11Z', '#e69853', black, 4);
  brush(c, 'M317 -6L343 0L317 6Z', black);
}
function table(c) {
  wood(c);
  place(c, -341, -314, 0, 1, () => tin(c));
  const tail = 'M-191 -318Q-63 -347 31 -266T299 -279';
  line(c, tail, black, 85);
  line(c, tail, '#5d321f', 65);
  line(c, tail, black, 34);
  place(c, 81, 292, -0.086, 1, () => pencil(c));
  place(c, -401, 349, -0.137, 0.83, () => pencil(c));
  panel(c, -559, -236, 1125, 493, 16, '#100612b8', black, 9);
  panel(c, -559, -256, 1125, 498, 26, enamel(c, -93, -249, 147, 391), black, 10);
  panel(c, -504, -246, 1014, 470, 17, space, '#5b7580', 7);
  // The luminous table and two counter-sunk rails.
  panel(c, -442, -187, 883, 362, 23, wash(c, 0, -141, 0, 156, '#ff7b22', '#ffe789', '#ff9512'), black, 20);
  panel(c, -435, -179, 868, 341, 21, ivory, brass, 7);
  for (const y of [-151, 125]) {
    panel(c, -510, y, 1020, 28, 6, gold(c, 0, y, 0, y + 28), black, 6.8);
    for (let j = 0; j < 12; j++) {
      screw(c, -480 + j * 88, y + 13, 7.2, j * 0.76);
    }
  }
  panel(c, -496, 166, 912, 44, 4, gold(c, 0, 163, 0, 223), black, 4);
  for (let j = 0; j < 106; j++) {
    const x = -473 + j * 8;
    rod(c, x, 174, x, 184 + (j % 5 ? 0 : j % 10 ? 9 : 17), black, j % 10 ? 1.5 : 3.6);
  }
  for (let j = 0; j < 6; j++) screw(c, -456 + j * 117, -214, 8.4);
  for (let j = 0; j < 3; j++) {
    const x = -401 + j * 32;
    oval(c, x, -213, 11, 11, black, 0, copper, 2);
    oval(c, x, -213, 8, 8, j === 0 ? '#ff531c' : '#761416');
    oval(c, x - 1.8, -216, 4, 3, ivory);
  }
}

function glass(c) {
  c.save();
  c.rotate(-0.83);
  panel(c, -26, 110, 54, 87, 15, gold(c, -31, 0, 29, 11), black, 7);
  panel(c, -39, 178, 78, 199, 22, enamel(c, -41, 163, 36, 177), black, 6);
  for (let i = 0; i < 4; i++) panel(c, -41, 198 + i * 38, 82, 9, 4, nickel(c, -47, 198, 37, 208), soot, 2);
  c.restore();
  for (const [r, hue, weight] of [
    [140, black, 39],
    [140, gold(c, -126, -78, 123, 67), 30],
    [135, black, 11],
    [132, nickel(c, 131, -85, -113, 99), 6],
  ]) {
    oval(c, 0, 0, r, r, null, 0, hue, weight);
  }
  for (const i of [-1, 1]) {
    screw(c, i * 143, 0, 7);
    screw(c, 0, i * 144, 7);
  }
  // The upper corner of a tall window reflected in the glass.
  brush(c, 'M-91 -14Q-78 -91 14 -110Q-73 -115 -106 -43Z', '#fff9e485');
  brush(c, 'M-70 -37Q-56 -76 3 -88Q-30 -72 -60 -26Z', '#ffffff58');
  brush(c, 'M118 12Q90 83 29 90Q99 95 116 57Z', '#fff7d54a');
  shine(c, -99, -104, 19);
}
function clamp(c) {
  panel(c, -39, -224, 78, 477, 19, enamel(c, -44, 0, 46, 0), black, 7);
  panel(c, -27, -126, 54, 257, 9, nickel(c, -19, 0, 33, 0), black, 4);
  for (let j = 0; j < 5; j++) screw(c, 0, -109 + j * 56, 6.7);
  panel(c, -62, -312, 124, 175, 43, gold(c, -58, 0, 68, 0), black, 5);
  panel(c, -48, -296, 96, 119, 23, '#be291b', black, 8);
  panel(c, -39, -282, 79, 45, 22, '#fa5421');
  shine(c, -19, -259, 19);
  star(c, 0, -223, 29, 5, ivory, black, 5);
  panel(c, -54, 134, 109, 61, 14, gold(c, -54, 0, 57, 0), black, 8);
  screw(c, 0, 164, 21);
}

export function cutter(rate) {
  return {
    back: cut(-549, -350, 1098, 711, rate, table),
    grip: cut(-176, -178, 519, 533, rate, glass),
    knife: cut(-77, -329, 154, 592, rate, clamp),
    tape: print(rate),
  };
}

export function splice(c, b, t, d) {
  const x = d.glass + 22 * sin(t * 0.8),
    y = 12 * cos(t * 1.36);
  const position = -141.5 + d.film + 14 * sin(0.66 * t);
  stamp(c, b.back);
  c.save();
  c.beginPath();
  c.rect(-512, -122, 1024, 244);
  c.clip();
  develop(c, b.tape, position);
  c.restore();
  stamp(c, b.knife, 351 + d.cut * 12, -23 + d.cut * 35, 0.016 + d.cut * 0.042);
  oval(c, x + 9, y + 19, 160, 160, '#100614bf');
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, 138, 0, TAU);
  c.clip();
  c.scale(1.63, 1.63);
  c.translate(-x, -y);
  develop(c, b.tape, position);
  c.restore();
  oval(c, x, y, 134, 134, bloom(c, x - 23, y - 19, 149, '#b4ffee23', '#ffffff1e', '#5ad3f642', '#0c1c36a1'));
  stamp(c, b.grip, x, y, -x * 0.0019);
  const v = (t * 0.48) % 1;
  sheen(c, -401, -213, 41 + 15 * sin(v * TAU), '#fb4226');
}
