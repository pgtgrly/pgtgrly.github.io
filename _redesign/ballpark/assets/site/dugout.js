/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of players machined in enamel, with cleats, a catcher's mitt
// and one ash bat. A swing starts at the hip and turns through the wrists.
import {
  paper,
  PI,
  TAU,
  sin,
  cos,
  min,
  max,
  oval,
  place,
  line,
  brush,
  wash,
  bloom,
  ease,
} from './paintbox.js';
import { draw } from './marks.js';
import { spelling } from './words.js';
import { font } from './faces.js';
import { red, dark, midnight, cream, gold, teal, panel, star } from './grounds.js';
import { ball } from './pitch.js';
import { bat } from './sign.js';

const steel = '#417787',
  apricot = '#ff9227',
  plum = '#951f32';
function stud(c, x, y, r, col) {
  oval(c, x, y, r, r * 0.993, col, 0, dark, 4);
  oval(c, x, y, r * 0.51, r * 0.51, midnight);
  oval(c, x - 1.1, y - 1, r * 0.2, r * 0.19, cream);
}
function sole(c, x, y, k, colour) {
  place(c, x, y, 0, k, () => {
    for (let i = -1; i <= 1; i++) panel(c, i * 24 - 5, 9, 10, 14, dark);
    brush(c, 'M-33 14Q-37 -2 -26 -23L0 -27L15 -12Q36 -10 40 13Q8 20 -33 14Z', colour, dark, 5);
    line(c, 'M-34 7Q4 12 41 8', cream, 5);
    line(c, 'M-13 -3L-1 -15M-2 -3L8 -12', cream, 3);
  });
}
function peak(c, x, y, k, col) {
  place(c, x, y, 0, k, () => {
    brush(c, 'M-92 8Q-89 -64 -14 -66Q78 -70 90 2Z', col, dark, 6);
    brush(c, 'M-23 -63Q24 -70 64 -41L83 -4H-3Z', red);
    line(c, 'M-59 -1Q-58 -49 -13 -65M62 -4Q58 -35 40 -54', '#ffce7799', 3);
    brush(c, 'M-97 0Q-22 -14 81 -8Q137 -10 135 4Q131 18 74 20L-74 14Q-90 11 -97 0Z', midnight, dark, 5);
    line(c, 'M-64 4Q31 -4 127 2', red, 4);
    oval(c, -10, -64, 12, 6, red, 0, dark, 4);
    star(c, 28, -34, 23, cream);
  });
}
function visor(c, x, y, w, h, look, lid) {
  oval(c, x, y, w + 3, h + 2, dark, 0, cream, 5);
  oval(c, x, y, w, h, bloom(c, x - w * 0.25, y - h * 0.46, w, '#275862', midnight, dark));
  line(
    c,
    'M' +
      (x - w * 0.84) +
      ' ' +
      (y - h * 0.37) +
      'q' +
      w * 0.47 +
      ' ' +
      -h * 0.78 +
      ' ' +
      w * 1.27 +
      ' ' +
      -h * 0.36,
    steel,
    4,
  );
  for (const side of [-1, 1]) {
    const a = x + w * (side * 0.365 + look),
      b = y + h * 0.054;
    oval(c, a, b, 0.142 * w, h * 0.49 * lid, cream);
    oval(c, a - 2, b - 3, 0.072 * w, h * 0.33 * lid, '#fff');
  }
}
function blink(t) {
  return max(0.08, min(1, (1 - cos(t * 1.86)) * 70));
}
const jerseyCut = new Path2D('M-53 -38L-11 -56 11 -56 53 -38 64 30Q6 51 -64 30Z');
function jersey(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    brush(c, jerseyCut, wash(c, -55, 0, 60, 0, '#cc876b', cream, '#fff9e4', '#d7a56e'), dark, 6);
    c.save();
    c.clip(jerseyCut);
    for (let i = -4; i < 5; i++) panel(c, i * 15, -57, 2, 105, '#324a69');
    c.restore();
    line(c, 'M-52 -40L0 -12 52 -40', plum, 9);
    star(c, 28, 4, 16, red);
    brush(c, 'M-60 19Q0 33 60 19L61 33Q0 49 -61 32Z', midnight, dark, 3);
    panel(c, -13, 23, 26, 15, gold);
  });
}
function botch(c, t, swing) {
  const turn = sin(t * 2.9) * 0.025 + swing * 0.23,
    breath = sin(t * 2.31) * 4;
  for (const side of [-1, 1]) {
    const x = side * 41;
    line(c, 'M' + side * 27 + ' 7L' + x + ' 66', dark, 33);
    line(c, 'M' + side * 27 + ' 7L' + x + ' 66', apricot, 21);
    stud(c, x, 47, 16, red);
    sole(c, x, 79, 0.97, red);
  }
  place(c, 1, breath, -turn, 1, () => {
    jersey(c, 0, -17, 0.94);
    const hand = -22 + swing * 104;
    // Keep the barrel behind the helmet until it clears the brim.
    const swingBat = () =>
      place(c, hand, -36 + swing * 7, -0.856 + 2.49 * swing + 0.045 * sin(4 * t), 1, () => {
        bat(c, 0, 41, 0, 0.86);
      });
    if (swing < 0.58) swingBat();
    place(c, -4, -119, turn * 0.71 + 0.09, 1, () => {
      line(c, 'M-49 -44L-78 -105 -116 -101', dark, 9);
      line(c, 'M-50 -44L-78 -105 -116 -101', gold, 3);
      oval(c, -116, -101, 13, 13, apricot, 0, dark, 5);
      oval(c, -120, -104, 4, 4, cream);
      oval(
        c,
        -2,
        -2,
        100,
        88,
        wash(c, -71, -57, 44, 94, '#ffcf51', '#ff9522', '#fc561b', '#b42828'),
        0,
        dark,
        7,
      );
      visor(c, 14, -3, 73, 57, 0.105, blink(t));
      stud(c, -85, -4, 24, apricot);
      line(c, 'M-31 63Q0 78 19 69', plum, 6);
      peak(c, -1, -67, 0.99, plum);
    });
    if (swing >= 0.58) swingBat();
    line(c, 'M-51 -32L-49 -3L' + hand + ' -37', dark, 29);
    line(c, 'M-51 -32L-49 -3L' + hand + ' -37', apricot, 16);
    line(c, 'M57 -25L' + (hand + 11) + ' -17', dark, 26);
    line(c, 'M57 -25L' + (hand + 11) + ' -17', apricot, 15);
    stud(c, -51, -27, 19, red);
    oval(c, hand, -36, 25, 20, cream, 0, dark, 5);
    line(c, 'M' + (hand - 4) + ' -51l-4 20m14 -18 -5 17', '#c88360', 3);
    oval(c, hand + 13 - swing * 29, -14 - swing * 14, 20, 14, cream, -0.29 + swing * 0.7, dark, 4);
  });
}
function fetch(c, t, jump) {
  const lean = -0.15 + sin(t * 3.79) * 0.061;
  place(c, 65, -29, 0.18 * sin(t * 9), 1, () => {
    line(c, 'M0 4C49 16 56 -22 39 -39Q24 -51 21 -35Q22 -17 56 -29Q84 -38 76 -79', dark, 10);
    line(c, 'M0 4C49 16 56 -22 39 -39Q24 -51 21 -35Q22 -17 56 -29Q84 -38 76 -79', teal, 4);
    oval(c, 76, -79, 9, 10, apricot, 0, dark, 4);
  });
  for (const side of [-1, 1]) {
    const x = side * 41;
    line(c, 'M' + x + ' -1v58', dark, 30);
    line(c, 'M' + x + ' -1v58', cream, 21);
    oval(c, x, 20, 21, 26, teal, 0, dark, 5);
    sole(c, x - 4, 61, 0.82, teal);
  }
  const ivory = wash(c, -57, -65, 17, 57, '#fffbea', cream, '#d99659');
  oval(c, 4, -16, 81, 52, ivory, 0, dark, 6);
  stud(c, 49, -10, 27, teal);
  place(c, -19, -51, lean - 0.13 * jump, 1, () => {
    brush(c, 'M-48 -5Q-2 9 46 -4L39 17Q-18 31 -62 11Z', '#ff8120', dark, 5);
    oval(c, -37, 19, 12, 12, gold, 0, dark, 4);
    oval(c, -7, -64, 81, 68, ivory, 0, dark, 6);
    visor(c, -28, -66, 59, 44, -0.101, blink(t + 1.23));
    oval(c, -72, -29, 49, 25, ivory, 0, dark, 5);
    oval(c, -106, -41, 18, 12, dark);
    oval(c, -111, -45, 6, 3, cream);
    line(c, 'M-79 -18Q-66 -12 -57 -26', '#753133', 4);
    place(c, 60, -86, -jump * 0.66, 1, () => {
      brush(c, 'M-13 1Q18 -27 40 23C65 62 57 100 27 95C-5 94 -10 50 -13 1Z', teal, dark, 5);
      line(c, 'M15 10Q48 55 40 74', steel, 6);
      stud(c, 2, 5, 18, teal);
    });
    place(c, 2, -118, 0, 0.77, () => {
      c.scale(-1, 1);
      peak(c, 0, 0, 1, midnight);
    });
  });
  place(c, -84, -26 - jump * 59, -0.6 + jump * 0.44, 0.49, () => mitt(c));
}

// The two gloves use one little print, including the laces and web.
let leather;
export function mitt(c) {
  if (!leather) leather = paper(305, 320, paintGlove, 1.96);
  c.drawImage(leather, -163, -190, 305, 320);
}

function eyelet(c, x, y) {
  oval(c, x, y, 6.3, 6.2, '#ffb466', 0, '#612b2b', 1.5);
  oval(c, x, y, 4, 4, '#3c1920');
}
function lace(c, start, end) {
  const [a, b] = start,
    [x, y] = end;
  eyelet(c, a, b);
  eyelet(c, x, y);
  c.beginPath();
  c.moveTo(a, b);
  c.quadraticCurveTo((x + a) * 0.5 + 1, (y + b) * 0.5 - 4, x, y);
  c.lineWidth = 6.4;
  c.strokeStyle = '#471a21';
  c.stroke();
  c.lineWidth = 2.7;
  c.strokeStyle = '#ffd18c';
  c.stroke();
}
function paintGlove(c) {
  c.translate(163, 190);
  const tan = wash(c, -66, -106, 45, 135, '#ffc870', '#d8772d', '#ab3522', '#631326');
  const bark = '#632428';
  const palm =
    'M-8 118Q-62 111 -99 71L-145 5Q-161 -44 -125 -60Q-109 -68 -76 -39L-84 -94Q-57 -141 26 -137Q104 -135 112 -59Q120 26 70 89Q43 129 -8 118Z';
  brush(c, palm, tan, dark, 7);
  line(c, 'M-136 -9Q-111 61 -64 83 M62 77Q101 50 103 -53', '#ffb55a', 6);
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.245,
      k = [0.91, 1.04, 1, 0.84][i];
    place(c, -6 + 42 * (i - 1.5), -43, a, k, () => {
      const finger = 'M-19 44L-26 -72Q-29 -124 -1 -124Q28 -124 23 -66L19 17Z';
      brush(c, finger, wash(c, -26, 0, 28, 0, '#9b3c24', '#ffbf62', '#df7d2d', '#863124'), bark, 4.3);
      line(c, 'M-16 28L-17 -77Q-17 -112 1 -114', '#ffdc91', 4);
      c.setLineDash([4, 6]);
      line(c, 'M15 6L17 -81Q16 -108 4 -113', bark, 2.3);
      c.setLineDash([]);
      lace(c, [-15, -94], [16, -73]);
      lace(c, [-14, -72], [16, -94]);
      lace(c, [-14, -57], [16, -55]);
    });
  }
  // Laced web between the thumb and first finger.
  brush(c, 'M-124 -45L-95 -99L-48 -56L-34 -10L-81 35Z', bark, dark, 4);
  for (let i = 0; i < 3; i++) {
    const x = -118 + 12 * i,
      y = -40 + 9 * i;
    lace(c, [x, y], [x + 32, y - 45]);
    lace(c, [-105 + 9 * i, -75 + 15 * i], [-74 + 8 * i, -44 + 15 * i]);
  }
  const pocket = 'M-77 30C-89 -32 -51 -69 21 -65Q96 -55 78 26Q71 87 4 83Q-53 84 -77 30Z';
  brush(c, pocket, bloom(c, -17, -21, 110, '#471126', '#852225', '#c35526', '#ec9c43'), bark, 6);
  line(c, 'M-64 29Q-24 82 26 68Q64 64 69 21', '#ffb151ab', 3);
  c.setLineDash([3, 5]);
  line(c, 'M-72 15Q-66 -70 36 -53Q73 -43 70 13', '#fbb268', 2.7);
  c.setLineDash([]);
  oval(c, 2, 26, 29, 23, null, 0, '#781e24', 3);
  oval(c, 2, 29, 29, 23, null, 0, '#ea8d46', 2);
  star(c, 2, 27, 19, '#712127', 0.15);
  star(c, 2, 25, 16, '#df7633', 0.15);
  brush(
    c,
    'M-83 58Q-103 64 -147 6Q-162 -23 -138 -48Q-125 -67 -104 -31L-66 27Z',
    wash(c, -136, 0, -65, -37, '#912a1a', '#ffbd68', '#bf5428'),
    dark,
    5,
  );
  line(c, 'M-142 -23Q-133 9 -94 39', '#ffe48c', 4);
  lace(c, [-138, -23], [-111, -19]);
  lace(c, [-130, -8], [-103, -5]);
  const wrist = 'M-80 57Q-11 96 78 52L64 94Q-2 136 -60 96Z';
  brush(c, wrist, wash(c, -67, 55, -10, 111, '#91211d', '#f69843', '#83362a'), dark, 5);
  c.setLineDash([7, 6]);
  line(c, 'M-65 75Q-1 110 63 69M-54 91Q-3 125 57 88', '#ffcb7a', 3);
  c.setLineDash([]);
  for (let i = 0; i < 5; i++) {
    const a = i * 0.31 - 1.04;
    const x = 9 + 84 * cos(a),
      y = 12 + 86 * sin(a);
    lace(c, [x - 6, y], [x + 9, y - 9]);
  }
  place(c, -3, 92, -0.07, 1, () => {
    oval(c, 0, 0, 28, 14, plum, 0, dark, 3);
    oval(c, 0, 0, 23, 10, null, 0, cream, 1);
    star(c, 1, 0, 9.7, cream);
  });
}

function lineup(c, app, t, force, hit) {
  const motion = app?.motion;
  oval(c, 0, 0, 97, 97, dark, 0, cream, 4);
  oval(c, 0, 0, 86, 86, red, 0, midnight, 6);
  for (let j = 0; j < 21; j++) {
    const a = (j * TAU) / 21;
    const d = 88;
    oval(c, d * cos(a), d * sin(a), 3, 3, j % 3 === 0 ? gold : cream);
  }
  if (app) {
    c.fillStyle = cream;
    draw(c, app, 0, 0, 117 + 13 * force);
  } else star(c, 0, 0, 68, cream);
  if (motion === 'attract') {
    for (let j = 0; j < 6; j++) {
      const u = (t * 0.49 + j * 0.713) % 1,
        side = j % 2 ? 1 : -1;
      ball(c, side * (109 + 125 * (1 - u) ** 2 * (1 - force)), 39 * cos(u * PI), 12, u * 2);
    }
  } else if (motion === 'orbit') {
    place(c, 0, 0, 0.18, 1, () => {
      for (const dir of [-1, 1]) {
        oval(c, 0, 0, 173, 63, null, 0, '#ffc95aab', 2.6);
        const a = dir * 1.57 + 2.1 * t;
        star(c, 173 * cos(a), 63 * sin(a), 14 + 8 * force, cream, t * dir);
      }
    });
  } else if (motion === 'pour') {
    for (const sign of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const u = (t * 0.79 + i * 0.292) % 1;
        oval(
          c,
          sign * (108 + (i % 5) * 16),
          -68 + u * u * 168,
          5,
          5 + 5 * u + 4 * force,
          i % 3 ? gold : cream,
          sign * 0.21,
        );
      }
  } else {
    for (const dir of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const wave = sin(2.8 * t + j);
        star(
          c,
          dir * (131 + j * 38),
          -19 - 9 * wave,
          23 - j * 3 + force * 7,
          hit ? cream : gold,
          dir * (wave * 0.18 + 0.2),
        );
      }
  }
}
function letters(c, app, t, hit, force) {
  const { before, after } = spelling(app);
  const text = hit ? after : before;
  const w = text ? max(330, text.length * 53 + 40) : 339;
  panel(c, -w / 2, 199, w, 82, dark);
  panel(c, -w / 2 + 4, 203, w - 8, 74, gold);
  panel(c, -w / 2 + 8, 207, w - 16, 66, midnight);
  if (!text) {
    for (let j = -2; j <= 2; j++)
      star(c, j * 57, 240, 14 + 9 * sin(t * 3 + j) ** 2, Math.abs(j) % 2 ? cream : gold, force * 1.51);
    return;
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = font(45, 400);
  for (const [i, l] of [...text].entries()) {
    const x = 53 * (i - (text.length - 1) * 0.5);
    const late = i >= before.length,
      y = 240 - (late ? 12 : 4) * force;
    panel(c, x - 24, y - 29, 48, 59, late ? gold : cream);
    c.fillStyle = late ? plum : midnight;
    c.fillText(l, x, y, 43);
    panel(c, x - 24, y - 2, 48, 2, '#5431254a');
  }
}

export function dugout(c, s, moment, count) {
  const t = s.t;
  const swing = ease((moment - 0.2) * 4.2) * (1 - ease((moment - 0.54) * 2.21));
  const jump = Math.max(0, sin(min(1, moment) * PI));
  const hit = s.calm || s.held ? !!(count % 2) : moment < 1.5 ? moment > 0.36 : sin(2 * t) < 0;
  for (const side of [-1, 1]) {
    oval(c, side * 172, 191, 142, 32, dark + '80');
    line(c, 'M0 189L' + side * 342 + ' 100', cream, 4.3);
  }
  brush(c, 'M-81 149H81V184L0 230 -81 184Z', cream, midnight, 4);
  place(c, 0, -175, 0, 1, () => lineup(c, s.app, t, jump, hit));
  place(c, 158, 115 - jump * 32, 0.05 - jump * 0.11, 0.91, () => fetch(c, t, jump));
  place(c, -168, 93, -0.05 + 0.185 * swing, 0.944, () => botch(c, t, swing));
  if (moment < 1) {
    const rise = ease((moment - 0.373) * 1.86);
    const x = 83 - 115 * min(1, moment / 0.373) + rise * 437;
    ball(c, x, 72 - 49 * sin(6 * moment) - rise * 375, 22 + 61 * rise, 11 * moment);
  } else ball(c, -8, 66 + 8 * sin(2 * t), 31, t * 0.9);
  letters(c, s.app, t, hit, jump);
}
