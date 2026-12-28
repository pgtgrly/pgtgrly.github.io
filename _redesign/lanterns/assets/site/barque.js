/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lacquered strakes and couplings. The suspended nameplates swing at a different rate from the hull.
import {
  paper,
  brush,
  line,
  oval,
  wash,
  bloom,
  place,
  sin,
  cos,
  random,
  spray,
  ease,
  min,
} from './paintbox.js';
import { hang, tassel, light } from './silk.js';
import { spelling } from './words.js';
const deep = '#411431',
  red = '#bd172e',
  brass = '#ffd261',
  pale = '#fff888';
function turret(c, x, y) {
  place(c, x, y, 0, 1, () => {
    const edges = wash(c, -18, 0, 18, 0, deep, '#d73b27', '#99292c', '#591631');
    brush(c, 'M-8 -72V13H8V-72Z', edges, brass, 2);
    brush(c, 'M-17 -19L-11 -6H11L17 -19 M-13 -28H13V-23H-13Z', red, brass, 2);
    brush(
      c,
      'M-31 -57Q-5 -68 0 -88Q5 -68 31 -57Q3 -39 -31 -57Z',
      wash(c, 0, -88, 0, -52, brass, '#e41727', deep),
      brass,
      2,
    );
    oval(c, 0, -87, 6, 7, bloom(c, -3, -89, 7, pale, '#ff951d', '#c52929'));
    light(c, 0, -47, 40, 1, 0.32);
  });
}
function carvings(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    const border = 'M-127 -7Q-94 10 -42 -9T5 -3C83 -9 65 4 96 -4Q104 -6 126 -21';
    line(c, border, deep, 10);
    for (let i = -4; i <= 4; i++) {
      const xx = i * 26;
      const arc = 'M' + (xx - 11) + ' 4q7 -10 15 -2q6 8 -1 9q-5 0 -1 -4';
      line(c, arc, brass, 3.2);
    }
    line(c, border, brass, 2.6);
    line(c, 'M-114 14h217 M-86 18h148', red, 3.8);
  });
}
function hull(c) {
  c.translate(487, 199);
  const bow = new Path2D(
    'M-458 -77Q-424 -2 -243 -10L262 -9Q362 -13 447 -69Q386 151 237 159C107 163 -204 160 -246 155Q-396 141 -458 -77',
  );
  brush(c, bow, wash(c, 0, -46, 0, 163, '#ed482c', '#711636', '#cf1b34', '#3c1433'), deep, 9);
  c.save();
  c.clip(bow);
  c.beginPath();
  for (let i = 0; i < 7; i++) {
    c.moveTo(-442, i * 21 - 4);
    c.quadraticCurveTo(0, 111 + i * 13, 445, -4 + i * 21);
  }
  c.strokeStyle = '#5a1235';
  c.lineWidth = 3.6;
  c.stroke();
  spray(c, random(809), 1140, -429, -36, 875, 184, '#ff785344', 2.12);
  c.restore();
  line(c, bow, brass, 3.2);
  const rail = 'M-463 -84Q-388 -2 -222 -11H250Q351 -10 451 -76';
  line(c, rail, deep, 26);
  line(c, rail, '#b41930', 16);
  line(c, rail, brass, 4);
  line(c, 'M-404 52Q-260 163 325 113L391 68', deep, 13);
  line(c, 'M-404 52Q-260 163 325 113L391 68', brass, 3);
  for (let i = 0; i < 3; i++) carvings(c, (i - 1) * 203, i === 1 ? 125 : 112, (1 - i) * 0.098, 0.83);
  for (const d of [-1, 1]) {
    place(c, d * 338, 34, d < 0 ? -0.1 : 0.1, 1, () => {
      c.scale(d, 1);
      brush(
        c,
        'M-27 1Q12 5 76 -49Q41 -7 36 21Q18 43 -31 34Q0 31 3 17Q-21 24 -27 1Z',
        wash(c, -19, 36, 54, -29, '#fa791f', brass, '#ef3e24'),
        deep,
        3.3,
      );
      line(c, 'M-17 12Q8 13 51 -22 M17 21Q26 31 36 11', red, 2.4);
      oval(c, 15, 9, 12, 12, deep, 0, brass, 2);
      oval(c, 16, 6, 5, 5, pale);
    });
    turret(c, d * 399, -44);
  }
}
let boat;
export const prepareBoat = () => (boat ??= paper(969, 382, hull, 1.03));
export function deck(c, t) {
  for (const d of [-1, 1]) {
    const x = d * 350;
    line(c, 'M' + x + ' 118L' + d * 46 + ' -302', deep, 7);
    line(c, 'M' + x + ' 118L' + d * 46 + ' -302', brass, 3);
    const xx = d * 187;
    line(c, 'M' + xx + ' 96V-279', deep, 12);
    line(c, 'M' + xx + ' 96V-279', red, 5);
    turret(c, xx, -225);
    tassel(c, xx, -259, sin(t * 2.7 + d) * 0.27, 0.92);
  }
  const arch = 'M-227 -304Q-198 -267 -158 -278Q0 -321 158 -278Q201 -270 227 -304';
  line(c, arch, deep, 19);
  line(c, arch, red, 11);
  line(c, arch, brass, 3);
  line(c, 'M-376 117H376', deep, 32);
  line(c, 'M-376 116H376', '#b13a1f', 17);
}
function stencil(c, letter) {
  c.font = '400 82px "Zen Antique Soft"';
  c.fillStyle = deep;
  c.textAlign = 'center';
  c.fillText(letter, 0, 29, 74);
  c.lineWidth = 1.6;
  c.strokeStyle = deep;
  c.strokeText(letter, 0, 29, 74);
}
// The letter order belongs to the current title. Only a change of app needs a fresh pair.
let card, words;
export function cabin(c, t, app, open, tone) {
  c.drawImage(prepareBoat(), -487, -62, 969, 382);
  if (!words || app !== card) {
    card = app;
    words = spelling(app);
  }
  const { before, after } = words;
  const text = after || '';
  const n = text.length || 7;
  const size = min(52, 316 / n);
  const count = before.length + (n - before.length) * open;
  for (let i = 0; i < n; i++) {
    const k =
      text && i >= before.length ? ease(1 + open * (n - before.length + 1) - (i - before.length) - 1) : 1;
    if (!k) continue;
    const x = (i - ((text ? count : n) - 1) * 0.5) * size * 1.91;
    const f = sin(t * 1.83 + i * 1.673);
    const y = 200 - 16 * (x / 303) ** 2 + f * 2;
    const gap = 21 + 9 * cos(i * 2.4 + t * 1.9);
    if (text) {
      light(c, x, y, 82, 1, 0.49 * k);
      hang(c, x, y, size * k, f * 0.12, (x) => stencil(x, text[i]), 0, 1, false);
    } else {
      const colour = i % 2 ? tone : 1;
      light(c, x, y, 77, colour, 0.56);
      hang(c, x, y, 31 + gap * 0.23, -f * 0.16, null, f * 0.35, colour, false);
    }
  }
}
