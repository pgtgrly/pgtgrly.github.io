/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A puppet assembled around one pin. Behind the jaw the flame belongs to the throat.
import {
  paper,
  oval,
  line,
  brush,
  wash,
  bloom,
  place,
  cos,
  sin,
  ease,
  abs,
  random,
  spray,
} from './paintbox.js';
import { light, tassel } from './silk.js';
const wine = '#711439',
  shadow = '#3e112c',
  gold = '#ffcf54',
  ivory = '#fffaca';
function horn(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    const bone = wash(c, -112, -47, 0, -37, '#fff987', '#f89e26', '#e44718', '#ffcb3e');
    brush(
      c,
      'M4 6Q-22 7 -51 -34C-67 -47 -115 -32 -127 -78Q-102 -53 -69 -55Q-85 -68 -78 -88Q-70 -57 -30 -53Q-46 -67 -45 -95Q-37 -56 -13 -45L-24 -27Q-11 -11 8 -7Z',
      bone,
      wine,
      4,
    );
    line(
      c,
      'M4 3Q-26 -6 -38 -28C-51 -50 -96 -29 -123 -74 M-39 -42Q-69 -44 -78 -85 M-28 -43Q-43 -62 -45 -89',
      ivory,
      2.8,
    );
    line(
      c,
      'M-63 -54L-68 -42M-42 -44L-50 -35M-28 -42L-40 -26M-23 -27L-31 -17M-13 -18L-21 -9M-5 -14L-13 -4',
      wine,
      1.6,
    );
  });
}
function plume(c, x, y, a, k, red = false) {
  place(c, x, y, a, k, () => {
    const colours = red ? ['#ff8020', '#ee3925', '#81143b'] : ['#fff673', '#ff911e', '#d81126'];
    brush(
      c,
      'M11 -10C-25 -56 -53 -12 -97 -36Q-81 -15 -59 -10Q-84 0 -119 -6C-95 30 -20 43 11 -10Z',
      wash(c, -100, -33, -7, 5, ...colours),
      wine,
      3.5,
    );
    line(c, 'M-92 -32Q-77 -17 -41 -18 M-115 -3Q-61 24 -15 1', gold, 2.4);
    line(c, 'M-80 14Q-53 27 -32 16 M-49 -13Q-24 -27 -8 -6 M-73 0Q-43 7 -36 -8', '#9f1636', 1.8);
  });
}
function mane(c) {
  for (let i = 0; i < 7; i++) {
    const a = 1.03 - i * 0.325;
    plume(c, -33 - 34 * cos(a), -61 * sin(a), a, 0.97 + sin(i * 2.7) * 0.14, i % 3 === 0);
  }
  for (let i = 0; i < 5; i++) {
    const a = 0.61 - i * 0.33;
    plume(c, -15 - 26 * cos(a), -35 * sin(a), a, 0.77, i % 2 === 1);
  }
}
function cheek(c) {
  const body = new Path2D(
    'M-68 -2Q-76 -62 -18 -76C9 -91 49 -69 59 -38Q69 -22 98 -32C120 -47 147 -32 154 -11C163 15 135 25 113 19Q68 12 37 24Q19 48 -14 61C-39 70 -81 51 -68 -2',
  );
  brush(c, body, bloom(c, 31, -7, 116, '#fff495', '#ffac2c', '#f74c1c', '#c51431', '#691546'), shadow, 5);
  c.save();
  c.clip(body);
  for (let i = -4; i <= 4; i++) {
    const x = 11 * i;
    line(c, 'M' + (x - 21) + ' -91q-32 64 18 150', '#77243b66', 2);
    line(c, 'M' + (x - 18) + ' -91q-32 64 18 150', '#ffbb6763', 1.2);
  }
  for (let i = -4; i <= 4; i++) line(c, 'M-74 ' + i * 16 + 'q152 -31 250 6', '#81203955', 1.6);
  spray(c, random(16), 870, -80, -85, 235, 170, '#75133540', 1.6);
  c.restore();
  line(c, body, gold, 2.1);
  plume(c, -1, -16, 0.3, 0.79, true);
  plume(c, 6, 2, 0.15, 0.87);
  plume(c, 9, 20, -0.11, 0.77, true);
  const j = wash(c, 7, -62, 22, 20, '#fff763', '#f38721', '#ac1034');
  brush(
    c,
    'M-6 -43Q-18 -36 -9 0C-5 15 19 15 6 36Q-11 51 -32 41Q-10 57 11 51Q43 34 59 -2C45 -45 20 -59 -6 -43',
    j,
    wine,
    3.8,
  );
  line(c, 'M-6 38Q18 37 6 16 M30 16Q56 4 67 -10', gold, 3.1);
  for (let i = 0; i < 3; i++) {
    plume(c, 7 - i * 10, 40 + i * 4, -0.22 - i * 0.29, 0.49 + i * 0.038, i % 2 === 1);
  }
}
function snout(c) {
  const lip = wash(c, 89, 6, 97, 32, '#ffea81', '#ff9a26', '#db252d');
  const muzzle =
    'M25 29C35 11 41 4 58 7C88 11 95 -20 117 -6C130 -2 143 -9 152 -18C156 9 141 29 114 23Q65 16 25 29';
  brush(c, muzzle, lip, shadow, 4);
  line(c, 'M29 26Q54 6 69 11Q90 6 110 11T149 -2', ivory, 2.9);
  line(c, 'M65 18Q93 9 118 17Q144 21 151 -5', wine, 2.5);
  const nose = wash(c, 118, -45, 118, 13, '#fbebb4', '#fb5a28', '#b71032', '#7b0b3b');
  brush(c, 'M78 1Q79 -22 105 -28C123 -58 155 -39 151 -17C147 10 126 6 117 2Q99 -5 78 1Z', nose, shadow, 4.3);
  line(c, 'M80 -3Q94 -25 109 -25Q128 -50 146 -32', gold, 3.4);
  oval(c, 131, -21, 10, 7, shadow, -0.58, '#fd9328', 2);
  oval(c, 132, -22, 3.1, 2.2, '#ffaf38', -0.62);
  line(c, 'M88 -9Q112 -23 113 -10Q114 0 102 -6', wine, 2.8);
  for (let i = 0; i < 3; i++) oval(c, 65 + i * 6, -7 - (i % 2) * 3, 1.8, 1.8, wine);
}
function stare(c) {
  const eye = wash(c, 33, -49, 33, 11, '#65fff0', '#0c9c95', '#034361');
  brush(c, 'M-8 -49Q17 -57 38 -47Q62 -41 53 -14Q47 14 12 9L-16 -18Z', eye, shadow, 4);
  line(c, 'M-3 -36Q7 -35 16 -24 M-8 -19Q3 -20 15 -6 M5 -2Q19 -8 22 0', '#ffdb48', 1.8);
  oval(c, 26, -22, 29, 28, bloom(c, 30, -27, 34, ivory, '#ffe37d', '#da5025'), 0, shadow, 3.8);
  oval(c, 30, -22, 21, 21, bloom(c, 31, -14, 22, '#a7ffe2', '#139b88', '#0d3151'), 0, wine, 2);
  oval(c, 32, -24, 13, 17, shadow);
  oval(c, 37, -31, 5.6, 6.4, ivory);
  oval(c, 24, -20, 2.1, 2.4, '#d4fcff');
  const brow =
    'M62 -32Q35 -49 19 -44C-7 -39 -31 -52 -42 -84Q-26 -72 -5 -73Q-26 -81 -24 -107C-8 -89 1 -92 26 -81Q51 -75 62 -32';
  const j = wash(c, 12, -102, 11, -35, '#cfffe8', '#50dbaf', '#0a8386', '#163656');
  brush(c, brow, j, shadow, 4.7);
  line(c, brow, gold, 2.06);
  line(c, 'M53 -45Q31 -75 13 -69Q-7 -61 -29 -75 M35 -71Q17 -83 -6 -86 M47 -50Q21 -62 11 -55', '#b5ffbb', 2);
}
function tusk(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    brush(
      c,
      'M-6 -7Q-10 7 5 13Q11 22 9 26C21 22 16 2 7 -8Z',
      wash(c, 1, 0, 8, 30, '#ffbe68', ivory, '#fff79e'),
      wine,
      1.89,
    );
    line(c, 'M-2 -3Q-2 5 9 13', ivory, 1.89);
  });
}
function upper(c) {
  c.translate(206, 161);
  horn(c, -7, -36, 0.53, 0.89);
  mane(c);
  horn(c, -34, -36, -0.12, 1.04);
  cheek(c);
  for (let i = 0; i < 7; i++) tusk(c, 47 + i * 11, 19 + (i < 3 ? 2 : 0), 0.37 + (i % 2) * 0.18);
  tusk(c, 121, 21, 1.09);
  snout(c);
  stare(c);
}
function lower(c) {
  c.translate(70, 56);
  const shape = 'M-9 -11Q36 -18 88 -1L113 1Q147 -15 133 10Q117 30 64 24Q4 38 -9 -11Z';
  brush(c, shape, wash(c, 51, -15, 47, 34, '#6e1433', '#ec2833', '#ffac2d', '#b8112c'), shadow, 4);
  line(c, shape, gold, 1.91);
  line(c, 'M2 1Q37 -24 96 5 M26 12Q53 24 125 10', ivory, 3);
  c.save();
  c.scale(1, -1);
  for (let i = 0; i < 6; i++) tusk(c, 46 + i * 11, -2, 0.44);
  tusk(c, 105, 1, 0.89);
  c.restore();
  plume(c, 33, 20, -0.55, 0.5);
  plume(c, 42, 21, -0.91, 0.56, true);
  plume(c, 54, 21, -1.31, 0.54);
}
const skull = paper(385, 310, upper, 1.44);
const mandible = paper(225, 162, lower, 1.4);
function breath(c, heat, t) {
  const k = 0.37 + heat * 0.8;
  light(c, 143, 43, 156 * k, 0, 0.77);
  light(c, 126, 48, 121 * k, 1, heat);
  if (heat < 0.08) return;
  place(c, 104, 47, 0, k, () => {
    const throwY = 12 * cos(t * 6.4);
    const flame =
      'M2 4C50 -46 86 ' + (21 + throwY) + ' 126 -16Q121 1 107 5Q126 19 152 7C123 47 52 6 27 20Q7 17 2 4';
    brush(c, flame, wash(c, 2, 0, 144, 0, '#ffffb8', '#ffb139', '#f42a1a'), gold, 1.51);
    brush(c, 'M3 7 Q27 -15 66 9 Q95 15 104 4 Q100 28 52 13Q40 8 3 19', '#fffb80');
  });
}
export function head(c, t, heat) {
  const open = 0.075 + heat * 0.31 + 0.049 * sin(t * 1.88);
  oval(c, 48, 34, 48, 28, shadow, 0, wine, 5);
  const whisker = 'M106 -5Q174 -21 161 -60 C150 -87 177 -98 192 -87';
  const hair =
    'M110 1 C194 15 179 ' +
    (145 + sin(t * 3) * 18) +
    ' 32 ' +
    (132 + cos(t * 2.73) * 17) +
    'Q-19 144 -39 126C-85 90 -107 142 -72 149';
  line(c, whisker, shadow, 6);
  line(c, whisker, '#ffcf57', 3.5);
  oval(c, 192, -87, 5.5, 4, '#ffa428', 0.42, gold);
  place(c, 2, 45, open, 1, () => {
    tassel(c, 73, 23, -0.06 + sin(t * 2.1) * 0.24, 0.99);
    c.drawImage(mandible, -70, -56, 225, 162);
  });
  breath(c, heat, t);
  c.drawImage(skull, -206, -161, 385, 310);
  const blink = ease(1 - abs(((t + 2.34) % 5.81) - 0.16) / 0.16);
  if (blink > 0) {
    c.save();
    oval(c, 26, -22, 28, 27, null);
    c.clip();
    const lid = -52 + 65 * blink;
    const fold = 'M-12 ' + (lid - 9) + 'Q27 ' + (lid + 11) + ' 61 ' + (lid - 8);
    brush(c, fold + 'V-61H-12Z', wash(c, 37, -47, 28, 11, '#9bf7b4', '#158583', '#0b4463'));
    line(c, fold, shadow, 3.55);
    c.restore();
  }
  line(c, hair, shadow, 6.5);
  line(c, hair, gold, 3.94);
  line(c, hair, '#fff6ad', 1.29);
  oval(c, -72, 149, 7, 4, '#ffd254', -0.24, wine, 1.32);
  light(c, 37, -30, 39, 3, 0.11 + heat * 0.83);
}
