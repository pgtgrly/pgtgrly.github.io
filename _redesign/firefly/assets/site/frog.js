/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tree frog sits on a pleated leaf. Both toe pads and the midrib
// stay attached when the leaf dips under the frog's weight.
import {
  stroke,
  max,
  sin,
  cos,
  TAU,
  place,
  brush,
  line,
  oval,
  wash,
  bloom,
  ease,
  random,
} from './paintbox.js';
import { lamp } from './terraces.js';
import { bug } from './pulse.js';

const rim = '#062631',
  ivory = '#ffffce';
export function pearl(c, x, y, r) {
  oval(c, x + 2, y + 3, r * 1.17, r * 0.88, '#000e248a', 0.106);
  oval(
    c,
    x,
    y,
    r,
    r,
    bloom(c, x - r * 0.4, y - r * 0.6, r * 1.73, '#ceeccf96', '#10445284', '#9cfdb5dd'),
    0,
    '#abe3c592',
    1.6,
  );
  oval(c, x - r * 0.36, y - r * 0.4, r * 0.33, r * 0.17, '#fffde1ec', -0.68);
  oval(c, x + r * 0.5, y + r * 0.44, r * 0.16, r * 0.16, '#ffffff90');
}
function lance(c, len, wide, shine) {
  const tint = shine ? ['#43ae72', '#137065', '#063542'] : ['#219166', '#096559', '#0a2942'];
  c.save();
  c.scale(len / 390, wide / 70);
  brush(c, 'M0 0 C94 -49 266 -100 390 -8 C253 -5 131 117 0 0Z', wash(c, 168, -64, 222, 56, ...tint), rim, 2);
  line(c, 'M1 0 Q121 -11 217 -16 T386 -9', '#95d977b7', 4.2);
  for (let j = 0; j < 13; j++) {
    const x = 24 + j * 23,
      y = -4 - 13 * sin(x * 0.0054),
      d = sin((x + 22) * 0.0079);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 30, y - 29 * d, x + 61, y - 39 * d);
    c.moveTo(x + 2, y + 2);
    c.quadraticCurveTo(x + 41, y + 36 * d, x + 69, y + 49 * d);
    c.strokeStyle = '#8bdb9387';
    c.lineWidth = 1.2;
    c.stroke();
  }
  line(c, 'M19 -7 Q231 -109 382 -11', '#80dba5ac', 2);
  c.restore();
}
export function sprig(c, x, y, a, k, sign) {
  place(c, x, y, a, k, () => {
    c.scale(sign, 1);
    for (const i of [-1, 1]) {
      place(c, -24, -7, i > 0 ? -0.72 : 0.78, 0.68, () => lance(c, 228, 44, false));
    }
    lance(c, 205, 68, true);
  });
}

function eye(c, x, y, k, t, shut, follow) {
  place(c, x, y, 0.05, k, () => {
    oval(c, 0, 0, 54, 57, wash(c, -15, -64, 3, 45, '#f5ff79', '#9cd733', '#2c9655'), 0, rim, 4);
    c.scale(1, max(0.045, 1 - shut));
    oval(c, 3, -3, 44, 42, '#492431');
    oval(c, 3, -3, 40, 38, bloom(c, 4, -14, 52, '#ffa028', '#e55813', '#b12c22', '#571423'));
    for (let j = 0; j < 48; j++) {
      const a = (j * TAU) / 48;
      line(
        c,
        'M' +
          (3 + cos(a) * 36) +
          ' ' +
          (-3 + sin(a) * 35) +
          'L' +
          (3 + cos(a) * (21 + (j % 4))) +
          ' ' +
          (-3 + sin(a) * (23 + (j % 5))),
        j % 3 ? '#ffba423b' : '#6819346b',
        2.1,
      );
    }
    const z = 8 + sin(t) * 3 + 7 * follow;
    oval(c, z, -5, 10, 32, '#151335', 0.064);
    oval(c, z - 3, -15, 9.5, 9.5, ivory);
    oval(c, z + 10, -13, 2.4, 2.4, ivory);
    line(c, 'M-29 -24Q-14 -45 12 -39', '#fff4bcac', 2.4);
    line(c, 'M-14 36Q1 45 27 29', '#56221b', 3.7);
  });
}
function toes(c, x, y, s, dir) {
  place(c, x, y, 0, s, () => {
    c.scale(dir, 1);
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 21,
        v = 10 + sin((j + 0.15) * 0.91) * 32;
      const d = 'M0 -7Q' + u * 0.65 + ' -2 ' + u + ' ' + v;
      line(c, d, rim, 14);
      line(c, d, '#f89028', 8);
      oval(c, u, v, 11, 8, '#ed6f1b', 0.01 * j, '#653c20', 2.8);
      oval(c, u - 1, v - 2, 7, 3, '#ffdb68', -0.16);
    }
  });
}

function markings(c) {
  const roll = random(671);
  for (let j = 0; j < 64; j++) {
    const a = roll() * TAU,
      r = roll() ** 0.47;
    const x = -93 + 65 * r * cos(a),
      y = 13 + 82 * r * sin(a);
    const z = 1.3 + roll() * 3.23;
    oval(c, x, y, z, z * 0.81, j % 4 ? '#1b784580' : '#f4f88d');
  }
}

export function frog(c, t, age) {
  const recoil = ease(age * 5.4) * (1 - ease((age - 0.27) * 2.7));
  const stretch = ease((age - 0.035) * 5.9) * (1 - ease((age - 0.27) * 4.5));
  const flash = ease((age - 0.24) * 8) * (1 - ease((age - 0.69) * 1.6));
  const sip = 1 - ease((age - 0.26) * 3.6) + ease((age - 1.05) * 1.74);
  const dip = 5 * sin(t * 2.31) - recoil * 10;
  const hover = sin(t * 3.2) * 18;
  const swing = 0.03 * sin(t * 0.89) + 0.012 * cos(3 * t) - recoil * 0.054;
  const closed = max(max(0, 1 - 34 * (1 - cos(t * 1.25))), flash * max(0, 1 - 8 * Math.abs(age - 0.49)));
  place(c, -41, 27, swing, 0.98, () => {
    place(c, -335, 161, -0.807, 0.96, () => lance(c, 341, 53, false));
    place(c, 48, 120, 0.48, 1, () => lance(c, 289, 86, false));
    place(c, -351, 172, -0.126, 1, () => lance(c, 734, 124, true));
    pearl(c, 207, 125, 19);
    pearl(c, 263, 135, 7.8);
    pearl(c, -245, 162, 10);
    oval(c, -23, 125, 188, 32, '#002e31aa', -0.08);
    // Far arm and far knee.
    oval(c, -112, 72, 89, 63, '#198872', -0.28, rim, 4.2);
    line(c, 'M46 -18Q167 -3 144 109', rim, 52);
    line(c, 'M46 -18Q167 -3 144 109', '#71b94c', 43);
    toes(c, 145, 105, 0.88, -1);
    // Belly and flank, with a band of vertical cream stripes.
    brush(
      c,
      'M-164 61C-145 -79 -26 -168 68 -132C147 -91 86 75 25 119Q-66 147 -164 61Z',
      wash(c, -86, -114, -13, 132, '#e6ff6e', '#51c85a', '#168572', '#0d6659'),
      rim,
      6,
    );
    markings(c);
    brush(c, 'M-141 55Q-146 0 -75 -60Q-92 67 12 110 Q-133 131 -141 55Z', '#18406a');
    for (let j = 0; j < 4; j++) {
      const x = -136 + j * 19,
        y = -6 - 13 * j;
      line(c, 'M' + x + ' ' + y + 'q-4 31 26 61', ivory, 10);
    }
    oval(
      c,
      31,
      41 + dip * 0.47,
      61 + flash * 22,
      88,
      wash(c, 29, -51, 24, 127, '#ebf89a', '#fffbd3', '#73bd83'),
      0.32,
      rim,
      3,
    );
    // Folded near leg.
    brush(
      c,
      'M-36 105Q-50 -27 -144 12C-231 42 -224 137 -154 141L-45 131Z',
      wash(c, -150, 9, -178, 131, '#c0ec4e', '#50b343', '#0d7760'),
      rim,
      5,
    );
    line(c, 'M-184 111Q-174 78 -76 62', '#10674c', 5);
    line(c, 'M-189 76Q-156 5 -109 17', '#d1f36d', 5);
    toes(c, -104, 136, 0.93, 1);
    place(c, 18 * recoil, dip, -0.058 * recoil, 1, () => {
      eye(c, 121, -146, 0.83, t, closed, stretch);
      brush(
        c,
        'M-80 -78C-67 -193 59 -197 120 -154Q201 -124 199 -78Q177 -10 70 -12Q-28 -4 -80 -78Z',
        wash(c, 8, -163, 77, -11, '#e1fa53', '#81df3a', '#24af5c', '#067859'),
        rim,
        5,
      );
      brush(
        c,
        'M-44 -64Q54 -11 197 -83Q186 -10 85 -3Q-22 -3 -44 -64Z',
        wash(c, 47, -75, 77, -9, '#bbdf61', '#fffac8', '#82ca89'),
        rim,
        3,
      );
      oval(c, 162, -112, 6, 3.8, '#275632', 0.23);
      oval(c, 165, -118, 9, 1.9, '#f9ffc0b0', 0.12);
      for (let j = 0; j < 7; j++)
        oval(c, -48 + j * 15, -75 - 6 * sin(j * 0.75), 2 + (j % 3), 2 + (j % 3), '#382d3659');
      eye(c, 15, -156, 1.075, t, closed, stretch);
      oval(c, -55, -66, 17, 22, '#349c4b', 0.2, '#99d453', 4);
      const jaw = 20 * stretch;
      c.beginPath();
      c.moveTo(-24, -61);
      c.quadraticCurveTo(58, -21, 199, -82);
      c.quadraticCurveTo(178, -68 + jaw, 124, -49 + jaw);
      c.quadraticCurveTo(42, -25 + jaw, -24, -61);
      c.closePath();
      c.fillStyle = '#9e3737';
      c.fill();
      stroke(c, '#39202c', 3.7);
      if (stretch > 0.015) {
        const endX = 159 + stretch * (126 + hover * 0.45),
          endY = -58 - (118 + hover) * stretch;
        c.beginPath();
        c.moveTo(135, -50);
        c.quadraticCurveTo(253, -75 + 61 * (1 - stretch), endX, endY);
        stroke(c, '#7c2841', 18);
        stroke(c, '#fa7e75', 13);
        oval(c, endX, endY, 15, 12, '#ffc0a2', -0.52, '#9a3051', 3);
      }
    });
    line(c, 'M-22 -25Q-3 30 -6 62Q20 83 46 123', rim, 37);
    line(c, 'M-22 -25Q-3 30 -6 62Q20 83 46 123', '#6dc549', 28);
    line(c, 'M-28 -24Q-13 29 -13 54', '#dcfc81', 5);
    toes(c, 49, 128, 1.04, 1);
    if (sip > 0.01) bug(c, 289 + hover * 0.42, -183 - hover, 0.125, max(0.05, 0.63 * sip), t, 0.6, -1);
    lamp(c, 117, -71, 112, '#f2ff41', 0.1 + 0.25 * flash);
  });
}
