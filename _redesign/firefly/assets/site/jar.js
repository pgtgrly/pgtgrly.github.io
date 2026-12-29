/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two collectors borrow a glow from the forest. The jar responds to
// the current app, keeping the letter tiles for its spelling game alone.
import { stroke, sin, cos, PI, min, max, ease, oval, line, place, brush, wash } from './paintbox.js';
import { draw } from './marks.js';
import { spelling } from './words.js';
import { font } from './faces.js';
import { bug } from './pulse.js';
import { deep, lamp, shell, gold } from './terraces.js';
import { pearl, sprig } from './frog.js';
const ink = '#06172e',
  chalk = '#fff5cf',
  aqua = '#1bafb1',
  red = '#d94639',
  brass = '#dca557';
function rivet(c, x, y, r, fill = gold) {
  oval(c, x, y, r, r, fill, 0, ink, 3.8);
  oval(c, x - 0.19 * r, y - 0.31 * r, 0.45 * r, 0.17 * r, '#fff6cfae', -0.48);
}
function helmet(c, x, y, k, angle) {
  place(c, x, y, angle, k, () => {
    brush(
      c,
      'M-74 -4Q-65 -70 0 -73Q64 -74 74 -3Z',
      wash(c, -19, -73, 7, 1, '#faeb89', '#e2af48', '#995a26'),
      ink,
      5,
    );
    line(c, 'M-39 -16Q-36 -68 0 -72Q45 -69 47 -15', '#9a6329', 2.7);
    brush(c, 'M-74 1L-70 -21Q2 -33 69 -21L74 1Z', '#4b3828', ink, 3);
    oval(c, 0, -2, 96, 14, wash(c, 0, -16, 0, 11, '#fef199', '#f8ba5c', '#8c4120'), 0, ink, 5);
    rivet(c, 0, -72, 9, brass);
    for (let j = 0; j < 3; j++) oval(c, -26 + j * 11, -46, 3.4, 3.4, ink);
  });
}
function eyes(c, x, y, k, t) {
  const blink = max(0.055, 1 - 22 * max(0, cos(t * 1.53) - 0.955));
  place(c, x, y, 0, k, () => {
    for (const i of [-1, 1]) {
      oval(c, i * 22, 0, 9.8, 22 * blink, shell, 0.03 * i);
      oval(c, i * 22, 6, 5, 9 * blink, '#fff9dd');
    }
    line(c, 'M-51 -4 Q-49 -29 -19 -27', '#b2ffdf8c', 4);
  });
}
function naturalist(c, t, surprise) {
  // Two climbing shoes with a loop of orange cable behind them.
  const goldBody = wash(c, -29, -95, 8, 38, '#ffc852', '#fe7c26', '#bb2e19');
  for (const i of [-1, 1]) {
    rivet(c, 34 * i, 55, 18, red);
    oval(c, 34 * i, 71, 29, 12, brass, 0, ink, 4);
    oval(c, 34 * i + 7, 66, 19, 10, gold, 0, ink, 3);
  }
  const right = 85 + surprise * 7;
  line(c, 'M-35 -21Q-130 -8 -49 35', ink, 19);
  line(c, 'M-35 -21Q-130 -8 -49 35', '#f7772d', 10);
  rivet(c, -59, 29, 15);
  const hand = -51 - 28 * surprise;
  c.beginPath();
  c.moveTo(48, -17);
  c.quadraticCurveTo(82, -8, right, hand);
  stroke(c, ink, 23);
  stroke(c, brass, 11);
  rivet(c, right, hand, 16);
  oval(c, 0, 1, 57, 55, goldBody, 0, ink, 5);
  brush(c, 'M-38 -28Q12 6 29 -34L41 -24L-7 16Z', '#ce2b29', ink, 3);
  // A field camera.
  brush(c, 'M-23 -3H23L31 4V32H-31V4Z', '#234657', ink, 4);
  rivet(c, 4, 15, 16, aqua);
  oval(c, 4, 15, 9, 9, '#092b45');
  oval(c, 0, 10, 4, 4, '#dbfbee');
  place(c, 4, -92 - 3 * sin(3 * t), 0.08 * sin(2 * t) - surprise * 0.16, 1, () => {
    line(c, 'M-37 -36L-80 -91L-105 -91', ink, 11);
    line(c, 'M-37 -36L-80 -91L-105 -91', brass, 4);
    rivet(c, -104, -91, 12);
    lamp(c, -104, -91, 38, '#fef574', 0.7);
    oval(c, 0, 0, 95, 78, goldBody, 0, ink, 5.2);
    oval(c, 11, 5, 75, 56, wash(c, 0, -49, 0, 66, '#184661', '#06152d', '#091535'), -0.02, ink, 4);
    eyes(c, 22, 6, 1, t);
    rivet(c, -80, -1, 20, red);
    rivet(c, -80, -1, 11, aqua);
    helmet(c, -3, -53, 1.07, 0.045);
  });
}
function dog(c, t, jump) {
  const tipX = 98 + 21 * sin(5 * t),
    tipY = -48 - jump * 27;
  c.beginPath();
  c.moveTo(43, 26);
  c.quadraticCurveTo(106, 41, 103, -27);
  c.quadraticCurveTo(104, -45, tipX, tipY);
  stroke(c, ink, 10);
  stroke(c, brass, 5);
  rivet(c, tipX, tipY, 11, aqua);
  oval(c, 0, 11, 67, 62, wash(c, -32, -48, -6, 68, chalk, '#e1d3aa', '#a27e56'), -0.09, ink, 6);
  rivet(c, 42, 32, 31, aqua);
  rivet(c, 42, 32, 18, '#18868d');
  for (let j = 0; j < 3; j++) line(c, 'M' + (29 + j * 7) + ' 25l7 13', '#184055', 2.9);
  for (const dir of [-1, 1]) {
    oval(c, dir * 36, 69, 26, 13, chalk, 0, ink, 5);
    line(c, 'M' + dir * 36 + ' 62l-3 10', '#91694a', 2);
  }
  place(c, -9, -76 - 17 * jump - 4 * sin(t * 2.6 + 0.08), 0.13 + 0.052 * cos(t * 2) + 0.16 * jump, 1, () => {
    oval(c, 0, 37, 62, 22, '#b3342c', 0.07, ink, 4);
    rivet(c, -38, 45, 12, brass);
    oval(c, 0, -24, 91, 77, wash(c, 0, -74, 0, 44, '#fff8db', '#f2dfab', '#b5754c'), 0, ink, 5.5);
    oval(c, -18, -30, 67, 58, wash(c, 0, -80, 0, 26, '#235365', ink, '#0c2431'), 0, ink, 5);
    eyes(c, -34, -37, 0.83, t + 1.93);
    oval(c, -63, 20, 11, 18, red, -0.09, ink, 3);
    oval(c, -68, -2, 39, 23, chalk, -0.13, ink, 5);
    oval(c, -88, -10, 17, 11, ink);
    oval(c, -82, -15, 4, 3, '#bdede9');
    line(c, 'M-72 4Q-64 16 -51 3', '#643541', 3.6);
    place(c, 54, -71, -jump * 0.89, 0.94, () => {
      brush(
        c,
        'M-15 1Q-4 -35 30 -8C48 15 76 123 18 112C-22 108 -30 30 -15 1Z',
        wash(c, -12, -13, 32, 104, '#61e2c0', '#1fa6b1', '#164b67'),
        ink,
        5,
      );
      line(c, 'M26 13Q59 101 18 99', '#9bffdd9e', 4);
      rivet(c, 8, 14, 13, brass);
    });
    helmet(c, -7, -83, 0.88, -0.07);
  });
}
function current(c, app, t, open) {
  const nature = app?.motion;
  const heat =
    nature === 'pop'
      ? '#fff66a'
      : nature === 'attract'
        ? '#ff9197'
        : nature === 'pour'
          ? '#78ffdd'
          : '#a7edff';
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4 + t * 0.93;
    const u = (i / 18 + 0.26 * t) % 1;
    let x = 78 * cos(a),
      y = -23 + 80 * sin(a);
    if (nature === 'attract') {
      x *= 0.41 + 0.43 * (1 + cos(4 * t));
      y = -27 + sin(a * 0.55) * 84;
    }
    if (nature === 'pour') {
      x = 62 * cos(i * 71) + sin(a) * 11;
      y = 165 * u - 106;
    }
    if (nature === 'pop') {
      x = 73 * cos(i * 84);
      y = -10 - 84 * u + 79 * sin(4 * u + 1.5);
    }
    if (open) {
      x += open * (i % 2 ? 1 : -1) * (26 + 82 * u);
      y -= open * (92 + 85 * u);
    }
    lamp(c, x, y, 7 + 8 * cos(a) * cos(a), heat, 0.87);
  }
  if (app) {
    c.save();
    const size = 126 + 11 * open;
    oval(c, 0, -25, 73, 73, '#092640f1', 0, heat, 2.7);
    c.fillStyle = heat;
    draw(c, app, 0, -25, size);
    c.restore();
  } else bug(c, 0, -36, 0.32, 1.03, t, open);
}
function glass(c, t, app, lift) {
  const shape =
    'M-88 -148Q-86 -120 -101 -117Q-120 -103 -120 -73L-115 108Q-114 148 0 152Q113 149 115 108L120 -73Q119 -104 101 -117Q86 -120 88 -148Z';
  brush(
    c,
    shape,
    wash(c, -122, -16, 122, -16, '#72bda6', '#164e65ed', '#184c5bdf', '#0e696bc4', '#aedfb7'),
    ink,
    6,
  );
  line(c, shape, '#a4efbd', 2.7);
  oval(c, 0, 105, 111, 32, '#305c5d', 0, '#d7f1b7', 4);
  lamp(c, 0, 12, 133, '#97fa51', 0.53);
  current(c, app, t, lift);
  line(c, 'M-98 31V-69Q-98 -86 -85 -99M-98 57V74M102 15V82', '#faffc5aa', 7);
  oval(c, 0, -146, 102, 15, '#134959', 0, '#caffd8', 4);
  place(c, 24 * lift, -165 - 60 * lift, 0.22 * lift, 1, () => {
    brush(
      c,
      'M-102 -1V19Q-61 40 0 34Q68 36 102 16V-2Z',
      wash(c, -102, 0, 102, 0, '#7e381d', '#ffbd65', '#efa555', '#834125'),
      ink,
      4,
    );
    for (let j = -6; j <= 6; j++) line(c, 'M' + j * 15 + ' 6l2 ' + (22 - 8 * (j / 6) ** 2), '#9b512f', 3);
    oval(c, 0, -2, 103, 19, '#ffce78', 0, ink, 4);
    oval(c, 0, -3, 88, 12, '#ba5c32');
    line(c, 'M-62 -8Q4 -18 69 -6', '#f5d477', 3);
  });
  const { before, after } = spelling(app);
  const letters = lift > 0.31 ? after : before;
  if (letters) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = font(44, 900);
    const spacing = min(43, 275 / letters.length);
    for (let i = 0; i < letters.length; i++) {
      const x = (i - 0.5 * (letters.length - 1)) * spacing;
      oval(c, x, 92, spacing * 0.61, 29, i < before.length ? shell : '#b2fc95', 0, ink, 3);
      c.fillStyle = ink;
      c.fillText(letters[i], x, 96, spacing * 0.91);
    }
  }
}
export function jar(c, t, app, age) {
  const lift = ease(age * 2.55) * (1 - ease((age - 1.78) * 2));
  const toast = sin(min(1, age) * PI);
  place(c, 0, 0, 0.015 * sin(t), 1, () => {
    sprig(c, -6, 193, -2.99, 1.58, 1);
    sprig(c, 7, 197, -0.18, 1.55, 1);
    brush(
      c,
      'M-355 121Q-41 280 365 118Q44 380 -355 121Z',
      wash(c, 0, 180, 0, 269, '#83c33a', '#268868', '#0c5159'),
      deep,
      4,
    );
    line(c, 'M-339 137Q12 310 351 126', '#6ed58b', 5);
    pearl(c, -253, 188, 15);
    pearl(c, -219, 195, 7);
    place(c, -216, 64 - 16 * toast, -0.03, 0.966, () => naturalist(c, t, toast));
    place(c, 220, 69 - toast * 29, 0.025, 0.96, () => dog(c, t, toast));
    place(c, 0, 24, 0.012 * sin(t), 1, () => glass(c, t, app, lift));
    if (lift > 0.001) bug(c, 64 + lift * 83, -118 - lift * 86, 0.55, 0.58 * lift, t, lift, 1);
  });
}
