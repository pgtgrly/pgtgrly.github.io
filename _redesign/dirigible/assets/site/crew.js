/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A copper mechanic with a bent wireless and an ivory terrier with a sprung tail.
import { brush, line, oval, place, wash, bloom, sin, cos } from './paintbox.js';
import { navy, shade, smoke, red, ivory, brass, gilt, stud, metal, box, rod, mount } from './foundry.js';

const orange = '#ee8025',
  chalk = '#fffadb',
  teal = '#236477';
function dial(c, x, y, w, h, blink, face) {
  place(c, x, y, 0, 1, () => {
    box(c, -w * 0.5 - 4, -h * 0.5 - 4, w + 8, h + 8, metal(c, -h * 0.5, h, true), navy, h * 0.37, 3);
    box(
      c,
      -w * 0.5,
      -h * 0.5,
      w,
      h,
      wash(c, 0, -h * 0.5, 0, h * 0.5, '#30495a', '#142131', '#071626', '#193140'),
      navy,
      h * 0.33,
      3,
    );
    line(
      c,
      'M' + (-w * 0.5 + 8) + ' 0 Q' + (-0.5 * w + 6) + ' ' + -h * 0.45 + ' ' + -w * 0.12 + ' ' + -h * 0.41,
      '#b8eced84',
      2.6,
    );
    for (const d of [-1, 1]) {
      const dx = w * (d * 0.17 + face * 0.06);
      const height = h * 0.275 * (1 - blink) + 1.8;
      oval(c, dx, 0, height + 1.6, height + 2, bloom(c, dx, 0, height + 2, '#ffa940a8', '#ffcd6100'));
      box(c, dx - w * 0.041, -height, w * 0.082, height * 2, chalk, null, w * 0.047);
    }
    for (const i of [-1, 1]) stud(c, i * (w / 2 + 5), 0, 2.5);
  });
}
function glove(c, x, y, a, k = 1) {
  place(c, x, y, a, k, () => {
    box(c, -22, -19, 29, 38, metal(c, -19, 38, true), navy, 11, 3);
    brush(c, 'M-3 -12C14 -38 37 -14 32 2L20 -5L12 6L25 16Q16 31 -11 13Z', metal(c, -24, 48), navy, 3);
    stud(c, 1, 0, 6.4);
  });
}
function pilot(c) {
  const shell = wash(c, 0, -70, 0, 64, '#fff798', '#ffb936', orange, '#c84b22', '#8b321e');
  for (const d of [-1, 1]) {
    oval(c, d * 91, 10, 17, 31, metal(c, -29, 69), 0, navy, 4);
    oval(c, d * 99, 10, 9, 21, red, 0, navy, 3);
  }
  box(c, -99, -69, 194, 143, shell, navy, 51, 4);
  line(c, 'M-87 -34Q-78 -57 -39 -59H43Q73 -59 81 -37', ivory, 4.8);
  line(c, 'M-72 55Q-55 66 -21 65H24', gilt, 2.2);
  // Leather helmet and raised goggles.
  brush(
    c,
    'M-102 -8Q-115 -92 -15 -98Q83 -98 104 -25L74 -43Q13 -62 -52 -44L-78 -22L-89 34H-99Z',
    wash(c, -6, -94, 18, -35, '#ce8951', '#87452f', '#633125'),
    navy,
    4,
  );
  line(c, 'M-38 -92Q-88 -76 -87 -21M22 -93Q70 -87 80 -43', '#ecae6c', 2.7);
  line(c, 'M-91 -40Q-12 -101 91 -49', navy, 15);
  line(c, 'M-91 -40Q-12 -101 91 -49', shade, 8);
  for (const d of [-1, 1]) {
    const x = d * 37 + 1;
    oval(c, x, -62, 32, 24, metal(c, -86, 48), d * 0.16, navy, 3);
    oval(c, x, -62, 25, 18, wash(c, 0, -79, 0, -44, '#1b384b', '#4f8992', '#a1cdc2'), d * 0.16, navy, 3);
    line(c, 'M' + (x - 13) + ' -54l12 -20m-4 22l11 -21', ivory, 3);
  }
  stud(c, -92, -3, 4);
}
function tunic(c) {
  box(c, -39, -45, 76, 80, metal(c, -45, 80, true), navy, 11, 3);
  box(
    c,
    -62,
    -43,
    124,
    79,
    wash(c, -64, 0, 62, 0, '#803320', orange, '#ffbf57', '#de5c28', '#9d3b25'),
    navy,
    31,
    3,
  );
  box(c, -38, -23, 76, 53, teal, navy, 11, 3);
  box(c, -32, -17, 64, 42, ivory, navy, 8, 2);
  for (let i = 0; i < 4; i++) box(c, -23 + i * 13, -10, 6, 27, teal, navy, 3);
  brush(c, 'M-54 -45L-41 -20L-21 -11L0 -23L24 -9L51 -19L55 -39Z', red, navy, 3);
  stud(c, 0, -28, 5);
  for (const d of [-1, 1]) {
    oval(c, d * 56, -19, 19, 21, metal(c, -40, 42), 0, navy, 3);
    stud(c, d * 58, -20, 9);
  }
}

// Two 51-point rods meet at the elbow. Solve the triangle at the
// actual handle so the glove never slides through the crank.
function crankArm(c, x, y, angle) {
  const a = 100 + 34 * cos(angle),
    b = -68 + 34 * sin(angle);
  const dx = a - x,
    dy = b - y;
  const span = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(1, 51 * 51 - span * span * 0.25)) / span;
  const X = (x + a) * 0.5 - dy * bend,
    Y = (y + b) * 0.5 + dx * bend;
  rod(c, x, y, X, Y, 20, true);
  rod(c, X, Y, a, b, 17);
  stud(c, x, y, 13);
  stud(c, X, Y, 13);
  const roll = Math.atan2(b - Y, a - X);
  place(c, a, b, roll, 1, () => {
    box(c, -22, -13, 23, 26, metal(c, -13, 26, true), navy, 8, 3);
    oval(c, 0, 0, 15, 16, metal(c, -16, 32), 0, navy, 3);
    line(c, 'M-7 -11Q7 -16 10 -4', ivory, 2);
    stud(c, 0, 0, 7);
  });
}
export function mechanic() {
  const head = mount(
    235,
    202,
    (c) => {
      c.translate(0, 10);
      pilot(c);
    },
    1.38,
  );
  const jersey = mount(162, 108, tunic, 1.38);
  return (c, t, pull, cheer, axle) => {
    const bend = sin(1.67 * t) * 2 + pull * 18;
    for (const d of [-1, 1]) {
      rod(c, 30 * d, -68 + bend, 37 * d, -17, 21, true);
      box(c, 37 * d - 20, -53 + bend * 0.42, 40, 28, metal(c, -51 + bend * 0.42, 23), navy, 9, 3);
      box(c, 38 * d - 20, -21, 53, 21, teal, navy, 10, 3.6);
      line(c, 'M' + (38 * d - 17) + ' -3h43', gilt, 2.7);
    }
    const x = 11 * pull,
      y = -86 + bend;
    rod(c, x - 53, y - 22, -79, y + 26, 19, true);
    rod(c, -79, y + 26, -104, y + 8, 16);
    glove(c, -103, y + 11, -1.65, 0.91);
    rod(c, x, y - 80, x, y - 39, 38, true);
    place(c, x, y, 0.067 * pull, 1, () => jersey(c));
    crankArm(c, x + 50, y - 17, axle);
    place(c, x, -198 + bend, 0.07 * sin(t * 1.2) + pull * 0.08 - 0.11 * cheer, 1, () => {
      const a = -19 + 5 * sin(t * 3) + 13 * cheer;
      const aerial = new Path2D();
      aerial.moveTo(-38, -76);
      aerial.lineTo(-44, -112);
      aerial.lineTo(a, -126);
      line(c, aerial, navy, 8);
      line(c, aerial, gilt, 3);
      oval(c, a, -126, 11, 11, orange, 0, navy, 3);
      oval(c, a - 2, -130, 4, 3, chalk);
      head(c);
      dial(c, 10, 14, 151, 92, Math.max(0, 1 - 32 * Math.abs(((t + 1.2) % 5) - 1.9)), 0.36 + pull * 0.6);
    });
  };
}

function collar(c) {
  const shell = wash(c, 0, -40, 0, 41, chalk, '#f9ebbf', '#cdb488', '#825434');
  box(c, -61, -36, 128, 75, shell, navy, 33, 3.9);
  oval(c, 31, 2, 28, 32, teal, 0, navy, 2);
  box(c, -51, -52, 63, 59, shell, navy, 17, 3);
  box(c, -65, -54, 85, 19, red, navy, 7, 3);
  stud(c, -42, -43, 5);
  rod(c, -54, -35, -57, -13, 4);
  oval(c, -56, -18, 13, 13, gilt, 0, navy, 2);
  line(c, 'M-67 -16L-44 -16', navy, 2.5);
}
export function companion() {
  const coat = mount(142, 125, collar, 1.42);
  return (c, t, tilt, call) => {
    place(c, 57, -42, 0.34 * sin(t * 6) - call * 0.27, 1, () => {
      line(c, 'M-6 3L31 -19L21 -52L47 -80', navy, 8);
      line(c, 'M-6 3L31 -19L21 -52L47 -80', brass, 3);
      stud(c, 47, -80, 7.6);
    });
    for (const x of [-43, -15, 24, 45]) {
      const y = -52 + call * 7;
      box(c, x - 10, y, 19, 47, metal(c, y, 47, true), navy, 8, 3);
      box(c, x - 18, -18, 29, 17, ivory, navy, 9, 3);
      stud(c, x, -27, 5);
    }
    place(c, 0, -56 + 7 * call, 0.04 * sin(t * 2.8), 1, () => coat(c));
    place(c, -35, -141 + 6 * call + 2 * sin(2.45 * t), 0.052 + tilt * 0.25 - 0.24 * call, 1, () => {
      const shell = wash(c, 0, -59, 0, 53, '#fffdf4', '#fff2c3', '#d0c697', '#927348');
      box(c, -72, -52, 142, 106, shell, navy, 38, 4);
      box(c, -74, -27, 146, 18, teal, navy, 7, 2);
      place(c, 60, -19, 0.31 * sin(3.8 * t) - 0.63 * call, 1, () => {
        brush(c, 'M-20 -16C35 -36 46 77 11 62Q-19 47 -20 -16Z', teal, navy, 4);
        line(c, 'M-2 -9Q14 1 12 27', smoke, 4);
      });
      dial(c, -19, 0, 101, 64, Math.max(0, 1 - 21 * Math.abs(((t + 0.84) % 4) - 1.64)), -0.64);
      box(c, -86, 22, 74, 33, shell, navy, 16, 3);
      oval(c, -78, 27, 14, 10, navy, -0.35);
      line(c, 'M-75 44 Q-62 50 -48 40', teal, 2.7);
      if (call > 0.4) oval(c, -52, 52, 8, 12, red, 0, navy, 2);
      for (let d = 0; d < 2; d++) {
        oval(c, -40 + 41 * d, -43, 24, 18, metal(c, -60, 38), 0, navy, 2.6);
        oval(c, -40 + 41 * d, -43, 19, 13, teal, 0, navy, 2);
        line(c, 'M' + (-47 + 41 * d) + ' -36l12 -15', ivory, 3);
      }
    });
  };
}
